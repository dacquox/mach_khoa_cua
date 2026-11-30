"use client";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useTheme } from "@/context/theme-context";
export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { theme, setThemeMode } = useTheme();
  const [tab, setTab] = useState("overview");
  return (
    <div
      lang="vi"
      className="min-h-screen bg-gray-50 text-gray-800 dark:bg-gray-900 dark:text-gray-100"
    >
      <aside className="border-e border-gray-200 bg-white p-6 lg:fixed lg:inset-y-0 lg:w-64 dark:border-gray-800 dark:bg-gray-950">
        <a
          href="#overview"
          className="text-2xl font-bold tracking-tight text-brand-500"
        >
          ◉ FingerLock
        </a>
        <p className="mt-2 mb-8 text-sm text-gray-500 dark:text-gray-400">
          Bảng điều khiển khóa cửa
        </p>
        <nav aria-label="Điều hướng" className="flex gap-2 lg:flex-col">
          {[
            ["overview", "Tổng quan"],
            ["fingerprints", "Quản lý vân tay"],
            ["security", "Mật khẩu"],
          ].map(([id, label]) => (
            <a
              key={id}
              href={`#${id}`}
              onClick={() => setTab(id)}
              className={`rounded-lg px-4 py-3 text-sm ${tab === id ? "bg-brand-50 text-brand-600 dark:bg-brand-950 dark:text-brand-300" : "text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800"}`}
            >
              {label}
            </a>
          ))}
        </nav>
        <div className="mt-8 rounded-xl bg-gray-50 p-4 text-sm text-gray-500 dark:bg-gray-900 dark:text-gray-400">
          ESP32 · AS608
          <br />
          Mẫu vân tay được lưu trên cảm biến.
        </div>
      </aside>
      <div className="lg:ms-64">
        <header className="flex items-center justify-between border-b border-gray-200 bg-white px-6 py-4 dark:border-gray-800 dark:bg-gray-950">
          <span className="text-sm text-gray-500 dark:text-gray-400">
            HỆ THỐNG KIỂM SOÁT RA VÀO
          </span>
          <Button
            variant="outline"
            onClick={() => setThemeMode(theme === "dark" ? "light" : "dark")}
          >
            Đổi sáng / tối
          </Button>
        </header>
        <main className="mx-auto max-w-7xl p-4 md:p-8">{children}</main>
      </div>
    </div>
  );
}
