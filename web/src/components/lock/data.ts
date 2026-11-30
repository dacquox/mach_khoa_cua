export interface DeviceStatus {
  ids: number[];
  capacity: number;
  busy: boolean;
  stage: number;
  result: string;
  enrollId: number;
}
export const messages: Record<string, string> = {
  idle: "Sẵn sàng đăng ký",
  place_first: "Đặt ngón tay lên cảm biến (lần 1)",
  remove_finger: "Nhấc ngón tay khỏi cảm biến",
  place_second: "Đặt lại cùng ngón tay (lần 2)",
  success: "Đã lưu vân tay thành công",
  cancelled: "Đã hủy đăng ký",
  timeout: "Hết 60 giây chờ. Hãy đăng ký lại.",
  sensor_error: "Lỗi kết nối cảm biến",
  image_error: "Không đọc được ảnh. Hãy thử lại.",
  duplicate_finger: "Ngón tay này đã được đăng ký",
  mismatch: "Hai lần quét không trùng khớp",
  store_error: "Không lưu được mẫu vân tay",
};
export async function deviceRequest(
  key: string,
  action: string,
  body?: unknown,
) {
  const response = await fetch(`/api/lock/${action}`, {
    method: body === undefined ? "GET" : "POST",
    headers: { "X-Admin-Key": key, "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
    cache: "no-store",
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || "Thao tác thất bại");
  return data;
}
