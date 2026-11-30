import assert from "node:assert/strict";
import { createServer } from "node:http";
import { spawn } from "node:child_process";
import { once } from "node:events";
const key = "integration-test-key-only";
const calls = [];
const mock = createServer(async (req, res) => {
  let body = "";
  for await (const chunk of req) body += chunk;
  calls.push({
    url: req.url,
    method: req.method,
    key: req.headers["x-admin-key"],
    body,
  });
  res.setHeader("content-type", "application/json");
  if (req.headers["x-admin-key"] !== key) {
    res.writeHead(401);
    res.end(JSON.stringify({ error: "Sai khoa quan tri" }));
    return;
  }
  res.end(
    JSON.stringify(
      req.url === "/api/status"
        ? {
            ids: [1, 3],
            capacity: 9,
            busy: false,
            stage: 0,
            result: "idle",
            enrollId: 0,
          }
        : { ok: true },
    ),
  );
});
mock.listen(0, "127.0.0.1");
await once(mock, "listening");
const port = mock.address().port;
const next = spawn(
  process.execPath,
  [
    "node_modules/next/dist/bin/next",
    "start",
    "--hostname",
    "127.0.0.1",
    "--port",
    "3107",
  ],
  {
    env: { ...process.env, ESP32_URL: `http://127.0.0.1:${port}` },
    stdio: ["ignore", "pipe", "pipe"],
  },
);
let output = "";
next.stdout.on("data", (d) => (output += d));
next.stderr.on("data", (d) => (output += d));
const base = "http://127.0.0.1:3107";
async function call(action, body, admin = key, extra = {}) {
  return fetch(`${base}/api/lock/${action}`, {
    method: body === undefined ? "GET" : "POST",
    headers: {
      "X-Admin-Key": admin,
      "Content-Type": "application/json",
      ...extra,
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
}
try {
  let ready = false;
  for (let i = 0; i < 80; i++) {
    try {
      if ((await fetch(base)).ok) {
        ready = true;
        break;
      }
    } catch {}
    await new Promise((r) => setTimeout(r, 250));
  }
  assert.ok(ready, output);
  const page = await (await fetch(base)).text();
  assert.match(page, /FingerLock/);
  assert.match(page, /Quản lý khóa cửa/);
  assert.equal((await call("status", undefined, "")).status, 401);
  assert.equal(
    (await call("status", undefined, "incorrect-admin-key")).status,
    401,
  );
  const status = await call("status");
  assert.equal(status.status, 200);
  assert.deepEqual((await status.json()).ids, [1, 3]);
  assert.equal(status.headers.get("cache-control"), "no-store");
  assert.equal((await call("enroll", { id: 2 })).status, 200);
  assert.equal(calls.at(-1).body, "id=2");
  assert.equal((await call("enroll", { id: 10 })).status, 400);
  assert.equal((await call("delete", { id: 0 })).status, 400);
  assert.equal((await call("delete", { id: 3 })).status, 200);
  assert.equal(
    (await call("password", { current: "1234", next: "9876" })).status,
    200,
  );
  assert.equal(calls.at(-1).body, "current=1234&next=9876");
  assert.equal(
    (await call("password", { current: "1234", next: "12ab" })).status,
    400,
  );
  assert.equal((await call("cancel", {})).status, 200);
  assert.equal((await call("unknown")).status, 404);
  assert.equal((await call("enroll")).status, 405);
  assert.equal(
    (
      await call("delete", { id: 3 }, key, {
        Origin: "https://untrusted.example",
      })
    ).status,
    403,
  );
  mock.closeAllConnections();
  await new Promise((resolve) => mock.close(resolve));
  assert.equal((await call("status")).status, 502);
  console.log(
    "PASS: homepage + 14 API cases (authentication, forwarding, validation, origin, device offline).",
  );
} finally {
  next.kill();
  if (mock.listening) mock.close();
}
