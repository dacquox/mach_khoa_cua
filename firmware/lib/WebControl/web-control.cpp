#include "web-control.h"
#include <WiFi.h>
#include <WebServer.h>
#include "web-page.h"
#include "../Fingerprint/fingerprint.h"
#include "../Password/password.h"
#if __has_include("lock-config.h")
#include "lock-config.h"
#else
#include "config.example.h"
#endif
extern Adafruit_Fingerprint finger;
static WebServer server(80);
static int stage = 0, enrollId = 0;
static unsigned long started;
static String result = "idle";
static bool enabled = false;
static uint16_t cachedSlots = 0;
// AS608 ReadIndexTable (page 0): ACK byte followed by 32 occupancy bytes.
// Reading the index does not overwrite either enrollment character buffer.
static bool readSlots(uint16_t &slots) {
  uint8_t command[] = {0x1F, 0};
  Adafruit_Fingerprint_Packet packet(FINGERPRINT_COMMANDPACKET, sizeof(command), command);
  finger.writeStructuredPacket(packet);
  if (finger.getStructuredPacket(&packet) != FINGERPRINT_OK ||
      packet.type != FINGERPRINT_ACKPACKET || packet.length != 35 || packet.data[0] != FINGERPRINT_OK) return false;
  slots = 0;
  for (int id=1; id<=9; ++id) if (packet.data[1+id/8] & (1 << (id%8))) slots |= (1 << id);
  cachedSlots = slots;
  return true;
}
static void reply(int code, const String &body) {
  server.sendHeader("Cache-Control", "no-store");
  server.send(code, "application/json", body);
}
static bool authorized() {
  if (server.header("X-FingerLock") == "1") return true;
  reply(401, "{\"error\":\"Yeu cau khong hop le\"}"); return false;
}
static bool idle() {
  if (!stage) return true;
  reply(409, "{\"error\":\"Dang dang ky van tay\"}"); return false;
}
static int requestedId() {
  String s = server.arg("id");
  return s.length() == 1 && s[0] >= '1' && s[0] <= '9' ? s.toInt() : 0;
}
static void finish(const String &s) {
  stage = 0; result = s; LCD_Clear(); LCD_ShowWelcome();
}
bool WebControl_Busy() { return stage != 0; }
void WebControl_Init() {
  // Wi-Fi password is the access control for this local-only dashboard.
  if (String(LOCK_AP_PASSWORD).length() < 8 || String(LOCK_AP_PASSWORD).length() > 63) {
    Serial.println("Wi-Fi password must contain 8-63 characters."); return;
  }
  WiFi.mode(WIFI_AP);
  if (!WiFi.softAP(LOCK_AP_SSID, LOCK_AP_PASSWORD)) {
    Serial.println("Cannot start lock Wi-Fi."); return;
  }
  Serial.print("Wi-Fi: "); Serial.println(LOCK_AP_SSID);
  Serial.print("Open: http://"); Serial.println(WiFi.softAPIP());
  const char *headers[] = {"X-FingerLock"}; server.collectHeaders(headers, 1);
  server.on("/", HTTP_GET, [] {
    server.sendHeader("Cache-Control", "no-store");
    server.send_P(200, "text/html; charset=utf-8", LOCK_PAGE);
  });
  server.on("/api/status", HTTP_GET, [] {
    if (!authorized()) return;
    String ids = "[";
    uint16_t slots = cachedSlots;
    if (!stage && !readSlots(slots)) {
      reply(503, "{\"error\":\"Khong doc duoc danh sach van tay\"}"); return;
    }
    for (int i=1; i<=9; ++i) if (slots & (1 << i)) {
      if (ids.length()>1) ids += ","; ids += String(i);
    }
    ids += "]";
    reply(200, "{\"ids\":"+ids+",\"capacity\":9,\"busy\":"+(stage ? "true":"false")+",\"stage\":"+String(stage)+",\"result\":\""+result+"\",\"enrollId\":"+String(enrollId)+"}");
  });
  server.on("/api/enroll", HTTP_POST, [] {
    if (!authorized() || !idle()) return;
    int id = requestedId();
    if (!id) { reply(400,"{\"error\":\"ID phai tu 1 den 9\"}"); return; }
    uint16_t slots;
    if (!readSlots(slots)) { reply(503,"{\"error\":\"Loi doc cam bien\"}"); return; }
    if (slots & (1 << id)) { reply(409,"{\"error\":\"ID da duoc su dung\"}"); return; }
    enrollId=id; stage=1; started=millis(); result="place_first";
    LCD_Clear(); LCD_Print(0,0,"Dat ngon tay"); reply(202,"{\"ok\":true}");
  });
  server.on("/api/cancel", HTTP_POST, [] {
    if (!authorized()) return; finish("cancelled"); reply(200,"{\"ok\":true}");
  });
  server.on("/api/delete", HTTP_POST, [] {
    if (!authorized() || !idle()) return;
    int id=requestedId(); if (!id) { reply(400,"{\"error\":\"ID khong hop le\"}"); return; }
    if (finger.deleteModel(id) != FINGERPRINT_OK) { reply(503,"{\"error\":\"Xoa that bai\"}"); return; }
    reply(200,"{\"ok\":true}");
  });
  server.on("/api/password", HTTP_POST, [] {
    if (!authorized() || !idle()) return;
    if (!Password_Check(server.arg("current"))) { reply(403,"{\"error\":\"Mat khau hien tai khong dung\"}"); return; }
    if (!Password_Set(server.arg("next"))) { reply(400,"{\"error\":\"Khong luu duoc mat khau 4 chu so\"}"); return; }
    reply(200,"{\"ok\":true}");
  });
  server.onNotFound([] { reply(404,"{\"error\":\"Not found\"}"); });
  server.begin(); enabled=true;
}
void WebControl_Loop() {
  if (!enabled) return;
  server.handleClient();


  if (!stage) return;
  if (millis()-started > 60000) { finish("timeout"); return; }
  int p=finger.getImage();
  if (stage==2) {
    if (p==FINGERPRINT_NOFINGER) { stage=3; result="place_second"; LCD_Clear(); LCD_Print(0,0,"Dat lai tay"); }
    else if (p!=FINGERPRINT_OK) finish("sensor_error");
    return;
  }
  if (p==FINGERPRINT_NOFINGER) return;
  if (p!=FINGERPRINT_OK || finger.image2Tz(stage==1 ? 1 : 2)!=FINGERPRINT_OK) { finish("image_error"); return; }
  if (stage==1) {
    // Reject an already enrolled finger, even under another ID.
    int found=finger.fingerFastSearch();
    if (found==FINGERPRINT_OK) { finish("duplicate_finger"); return; }
    if (found!=FINGERPRINT_NOTFOUND) { finish("sensor_error"); return; }
    stage=2; result="remove_finger"; LCD_Clear(); LCD_Print(0,0,"Nha ngon tay"); return;
  }
  if (finger.createModel()!=FINGERPRINT_OK) { finish("mismatch"); return; }
  finish(finger.storeModel(enrollId)==FINGERPRINT_OK ? "success" : "store_error");
}




