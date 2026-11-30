"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import ComponentCard from "@/components/common/component-card";
import PageBreadcrumb from "@/components/common/page-breadcrumb";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import PasswordCard from "./password-card";
import FingerprintTable from "./fingerprint-table";
import { deviceRequest, messages, type DeviceStatus } from "./data";
export default function LockDashboard() {
  const [key, setKey] = useState("");
  const [session, setSession] = useState("");
  const [device, setDevice] = useState<DeviceStatus | null>(null);
  const [online, setOnline] = useState(false);
  const [working, setWorking] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState("");
  const [deleting, setDeleting] = useState<number | null>(null);
  const [updated, setUpdated] = useState("");
  const inFlight = useRef(false);
  const refresh = useCallback(async (auth: string) => {
    if (inFlight.current) return;
    inFlight.current = true;
    try {
      const value: DeviceStatus = await deviceRequest(auth, "status");
      setDevice((previous) =>
        value.busy && previous ? { ...value, ids: previous.ids } : value,
      );
      setOnline(true);
      setError("");
      setUpdated(new Date().toLocaleTimeString("vi-VN"));
    } catch (e) {
      setOnline(false);
      setError((e as Error).message);
    } finally {
      inFlight.current = false;
    }
  }, []);
  useEffect(() => {
    if (!session) return;
    void refresh(session);
    const timer = setInterval(() => void refresh(session), 2000);
    return () => clearInterval(timer);
  }, [session, refresh]);
  const mutate = async (action: string, body: unknown) => {
    setWorking(true);
    setError("");
    setNotice("");
    try {
      await deviceRequest(session, action, body);
      await refresh(session);
      return true;
    } catch (e) {
      setError((e as Error).message);
      return false;
    } finally {
      setWorking(false);
    }
  };
  const disabled = !session || !online || working || !!device?.busy;
  const free = Array.from({ length: 9 }, (_, i) => i + 1).filter(
    (id) => !device?.ids.includes(id),
  );
  return (
    <div id="overview" className="space-y-6">
      <PageBreadcrumb pageTitle="Quản lý khóa cửa" />
      <div className="rounded-2xl bg-brand-600 p-7 text-white">
        <p className="text-sm text-brand-100">FINGERLOCK / THIẾT BỊ CỦA BẠN</p>
        <h1 className="mt-3 text-3xl font-semibold">
          Quản lý quyền ra vào,
          <br />
          ngay trong tầm tay.
        </h1>
        <p className="mt-3 max-w-xl text-base text-brand-100">
          Theo dõi vân tay đã đăng ký, thêm người dùng và cập nhật mật khẩu mở
          cửa từ một nơi.
        </p>
      </div>
      {!session ? (
        <ComponentCard
          title="Kết nối thiết bị"
          desc="Nhập khóa quản trị đã cấu hình trong ESP32. Khóa này khác mật khẩu mở cửa."
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setSession(key);
            }}
            className="flex flex-wrap items-end gap-3"
          >
            <div className="min-w-64 flex-1">
              <label htmlFor="admin-key" className="mb-2 block text-sm">
                Khóa quản trị
              </label>
              <Input
                id="admin-key"
                type="password"
                minLength={16}
                required
                value={key}
                onChange={(e) => setKey(e.target.value)}
                autoComplete="off"
              />
            </div>
            <Button type="submit">Kết nối ESP32</Button>
          </form>
        </ComponentCard>
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-950">
          <div>
            <p
              className={
                online ? "text-green-600 dark:text-green-400" : "text-red-500"
              }
            >
              {online ? "Đã kết nối ESP32" : "Mất kết nối thiết bị"}
            </p>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              {updated
                ? `Đồng bộ lúc ${updated} · cập nhật mỗi 2 giây`
                : "Đang kiểm tra kết nối…"}
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => void refresh(session)}>
              Đồng bộ
            </Button>
            <Button
              variant="ghost"
              onClick={() => {
                setSession("");
                setKey("");
                setDevice(null);
                setOnline(false);
                setError("");
              }}
            >
              Ngắt kết nối
            </Button>
          </div>
        </div>
      )}
      {error && (
        <p
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-200"
        >
          {error}
        </p>
      )}
      {notice && (
        <p
          role="status"
          className="rounded-xl bg-green-50 p-4 text-sm text-green-700 dark:bg-green-950 dark:text-green-200"
        >
          {notice}
        </p>
      )}
      <div className="grid gap-4 sm:grid-cols-3">
        {[
          ["Vân tay đã đăng ký", device ? String(device.ids.length) : "—"],
          ["Vị trí còn trống", device ? String(9 - device.ids.length) : "—"],
          ["Dung lượng quản lý", "9 vị trí"],
        ].map(([label, value]) => (
          <div
            key={label}
            className="rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-gray-950"
          >
            <p className="text-sm text-gray-500 dark:text-gray-400">{label}</p>
            <p className="mt-3 text-3xl font-semibold">{value}</p>
          </div>
        ))}
      </div>
      <section id="fingerprints" className="scroll-mt-6">
        <ComponentCard
          title="Danh sách vân tay"
          desc="Các vị trí ID 1–9 được đọc trực tiếp từ bộ nhớ cảm biến."
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Input
              aria-label="Tìm ID vân tay"
              placeholder="Tìm theo ID…"
              className="max-w-xs"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <span className="text-sm text-gray-500 dark:text-gray-400">
              {device ? `${device.ids.length} vân tay` : "Chưa có dữ liệu"}
            </span>
          </div>
          {device ? (
            <FingerprintTable
              ids={device.ids.filter(
                (id) =>
                  String(id).includes(query) ||
                  `FP-${String(id).padStart(2, "0")}`
                    .toLowerCase()
                    .includes(query.toLowerCase()),
              )}
              disabled={disabled}
              onDelete={setDeleting}
            />
          ) : (
            <p className="py-8 text-center text-gray-500 dark:text-gray-400">
              Kết nối ESP32 để xem danh sách vân tay.
            </p>
          )}
        </ComponentCard>
      </section>
      <div className="grid items-start gap-6 xl:grid-cols-2">
        <ComponentCard
          title="Thêm vân tay mới"
          desc="Cần có người đặt tay trực tiếp lên cảm biến AS608."
        >
          <div className="space-y-4">
            <label htmlFor="finger-id" className="block text-sm">
              Chọn vị trí lưu
            </label>
            <select
              id="finger-id"
              disabled={disabled}
              value={selected}
              onChange={(e) => setSelected(e.target.value)}
              className="w-full rounded-lg border border-gray-300 bg-white p-3 text-base dark:border-gray-700 dark:bg-gray-900"
            >
              <option value="">Chọn ID còn trống</option>
              {free.map((id) => (
                <option key={id} value={id}>
                  ID {id}
                </option>
              ))}
            </select>
            <Button
              disabled={
                disabled || !selected || !free.includes(Number(selected))
              }
              onClick={async () => {
                if (await mutate("enroll", { id: Number(selected) }))
                  setSelected("");
              }}
            >
              Bắt đầu đăng ký
            </Button>
            <ol className="space-y-3 text-sm text-gray-500 dark:text-gray-400">
              <li>1. Đặt ngón tay lên cảm biến.</li>
              <li>2. Nhấc tay khi có hướng dẫn.</li>
              <li>3. Đặt lại cùng ngón tay để lưu.</li>
            </ol>
            <div
              role="status"
              aria-live="polite"
              className="rounded-xl bg-brand-50 p-4 text-sm text-brand-700 dark:bg-brand-950 dark:text-brand-200"
            >
              {device?.busy && (
                <p className="mb-2 font-semibold">
                  Đang đăng ký ID {device.enrollId} · bước {device.stage}/3
                </p>
              )}
              {messages[device?.result || "idle"] || device?.result}
              {device?.busy && (
                <Button
                  className="mt-3 block"
                  variant="outline"
                  disabled={working || !online}
                  onClick={() => void mutate("cancel", {})}
                >
                  Hủy đăng ký
                </Button>
              )}
            </div>
            {!free.length && (
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Đã hết vị trí. Xóa một vân tay trước khi thêm.
              </p>
            )}
          </div>
        </ComponentCard>
        <PasswordCard
          disabled={disabled}
          onSave={async (values) => {
            const ok = await mutate("password", values);
            if (ok) setNotice("Đã đổi và lưu mật khẩu mở cửa.");
            return ok;
          }}
        />
      </div>
      <p className="text-center text-sm text-gray-500 dark:text-gray-400">
        FingerLock · ESP32 + AS608 · Giao diện sử dụng TailAdmin
      </p>
      <Dialog
        open={deleting !== null}
        onOpenChange={(open) => {
          if (!open && !working) setDeleting(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Xóa vân tay ID {deleting}?</DialogTitle>
            <DialogDescription>
              Vân tay này sẽ không thể mở cửa. Muốn sử dụng lại, bạn cần quét và
              đăng ký lại trên cảm biến.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              disabled={working}
              onClick={() => setDeleting(null)}
            >
              Giữ lại
            </Button>
            <Button
              variant="destructive"
              disabled={disabled}
              onClick={async () => {
                if (await mutate("delete", { id: deleting })) {
                  setDeleting(null);
                  setNotice("Đã xóa vân tay khỏi cảm biến.");
                }
              }}
            >
              Xác nhận xóa
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
