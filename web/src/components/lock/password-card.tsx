"use client";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import ComponentCard from "@/components/common/component-card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
const schema = z
  .object({
    current: z.string().regex(/^\d{4}$/, "Nhập đúng 4 chữ số"),
    next: z.string().regex(/^\d{4}$/, "Nhập đúng 4 chữ số"),
    confirm: z.string(),
  })
  .refine((v) => v.next === v.confirm, {
    path: ["confirm"],
    message: "Mật khẩu xác nhận chưa khớp",
  })
  .refine((v) => v.current !== v.next, {
    path: ["next"],
    message: "Chọn mật khẩu khác mật khẩu hiện tại",
  });
type Values = z.infer<typeof schema>;
interface Props {
  disabled: boolean;
  onSave: (data: { current: string; next: string }) => Promise<boolean>;
}
export default function PasswordCard({ disabled, onSave }: Props) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<Values>({ resolver: zodResolver(schema) });
  return (
    <section id="security" className="scroll-mt-6">
      <ComponentCard
        title="Đổi mật khẩu mở cửa"
        desc="Mật khẩu 4 chữ số dùng trên bàn phím của mạch. Lưu lại sau khi khởi động lại."
      >
        <form
          className="space-y-5"
          onSubmit={handleSubmit(async (values) => {
            if (await onSave(values)) reset();
          })}
        >
          {(
            [
              ["current", "Mật khẩu hiện tại"],
              ["next", "Mật khẩu mới"],
              ["confirm", "Nhập lại mật khẩu mới"],
            ] as const
          ).map(([name, label]) => (
            <div key={name}>
              <label htmlFor={name} className="mb-2 block text-sm">
                {label}
              </label>
              <Input
                id={name}
                type="password"
                inputMode="numeric"
                maxLength={4}
                autoComplete={
                  name === "current" ? "current-password" : "new-password"
                }
                {...register(name)}
                aria-invalid={!!errors[name]}
              />
              {errors[name] && (
                <p className="mt-1 text-sm text-red-500">
                  {errors[name]?.message}
                </p>
              )}
            </div>
          ))}
          <Button type="submit" disabled={disabled || isSubmitting}>
            {isSubmitting ? "Đang lưu…" : "Lưu mật khẩu mới"}
          </Button>
        </form>
      </ComponentCard>
    </section>
  );
}
