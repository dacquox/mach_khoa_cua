import type { NextRequest } from "next/server";
const actions: Record<string, string> = {
  status: "GET",
  enroll: "POST",
  cancel: "POST",
  delete: "POST",
  password: "POST",
};
async function handle(
  request: NextRequest,
  context: { params: Promise<{ action: string }> },
) {
  const { action } = await context.params;
  if (!actions[action])
    return Response.json({ error: "Không tìm thấy thao tác" }, { status: 404 });
  if (actions[action] !== request.method)
    return Response.json({ error: "Sai phương thức" }, { status: 405 });
  const key = request.headers.get("X-Admin-Key");
  if (!key || key.length < 16)
    return Response.json(
      { error: "Nhập khóa quản trị ít nhất 16 ký tự" },
      { status: 401 },
    );
  const origin = request.headers.get("origin");
  if (origin && origin !== request.nextUrl.origin)
    return Response.json(
      { error: "Nguồn yêu cầu không hợp lệ" },
      { status: 403 },
    );
  const device = process.env.ESP32_URL;
  if (!device)
    return Response.json(
      { error: "Chưa cấu hình ESP32_URL trong .env.local" },
      { status: 503 },
    );
  try {
    let body: string | undefined;
    if (request.method === "POST") {
      const data = await request.json();
      const params = new URLSearchParams();
      if (action === "enroll" || action === "delete") {
        if (!Number.isInteger(data.id) || data.id < 1 || data.id > 9)
          return Response.json(
            { error: "ID phải từ 1 đến 9" },
            { status: 400 },
          );
        params.set("id", String(data.id));
      }
      if (action === "password") {
        if (!/^\d{4}$/.test(data.current) || !/^\d{4}$/.test(data.next))
          return Response.json(
            { error: "Mật khẩu phải gồm 4 chữ số" },
            { status: 400 },
          );
        params.set("current", data.current);
        params.set("next", data.next);
      }
      body = params.toString();
    }
    const upstream = await fetch(new URL(`/api/${action}`, device), {
      method: request.method,
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(10000),
      headers: {
        "X-Admin-Key": key,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body,
    });
    const data = await upstream.json();
    return Response.json(data, {
      status: upstream.status,
      headers: { "Cache-Control": "no-store" },
    });
  } catch {
    return Response.json(
      {
        error:
          "Không kết nối được ESP32. Kiểm tra nguồn điện, Wi-Fi và ESP32_URL. Hãy đồng bộ lại trước khi thử thao tác lần nữa.",
      },
      { status: 502 },
    );
  }
}
export const GET = handle;
export const POST = handle;
