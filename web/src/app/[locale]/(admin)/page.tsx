import type { Metadata } from "next";
import LockDashboard from "@/components/lock";
export const metadata: Metadata = {
  title: "FingerLock | Quản lý khóa cửa",
  description: "Quản lý vân tay và mật khẩu khóa cửa ESP32",
};
export default function Page() {
  return <LockDashboard />;
}
