"use client";
import { useMemo } from "react";
import {
  useTable,
  tableFeatures,
  flexRender,
  type ColumnDef,
} from "@tanstack/react-table";
import { Button } from "@/components/ui/button";
const features = tableFeatures({});
interface Props {
  ids: number[];
  disabled: boolean;
  onDelete: (id: number) => void;
}
export default function FingerprintTable({ ids, disabled, onDelete }: Props) {
  const columns = useMemo<ColumnDef<typeof features, { id: number }>[]>(
    () => [
      {
        id: "id",
        header: "ID vân tay",
        cell: ({ row }) => (
          <span className="font-semibold">
            FP-{String(row.original.id).padStart(2, "0")}
          </span>
        ),
      },
      {
        id: "status",
        header: "Trạng thái",
        cell: () => (
          <span className="rounded-full bg-green-50 px-3 py-1 text-sm text-green-700 dark:bg-green-950 dark:text-green-300">
            Đã đăng ký
          </span>
        ),
      },
      { id: "storage", header: "Nơi lưu", cell: () => "Cảm biến AS608" },
      {
        id: "action",
        header: "Thao tác",
        cell: ({ row }) => (
          <Button
            variant="destructive"
            size="sm"
            disabled={disabled}
            onClick={() => onDelete(row.original.id)}
          >
            Xóa
          </Button>
        ),
      },
    ],
    [disabled, onDelete],
  );
  const data = useMemo(() => ids.map((id) => ({ id })), [ids]);
  const table = useTable({ features, data, columns });
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-start text-sm">
        <thead>
          {table.getHeaderGroups().map((group) => (
            <tr
              key={group.id}
              className="border-b border-gray-200 text-gray-500 dark:border-gray-800 dark:text-gray-400"
            >
              {group.headers.map((h) => (
                <th key={h.id} className="px-3 py-4 text-start font-medium">
                  {flexRender(h.column.columnDef.header, h.getContext())}
                </th>
              ))}
            </tr>
          ))}
        </thead>
        <tbody>
          {table.getRowModel().rows.map((row) => (
            <tr
              key={row.id}
              className="border-b border-gray-100 dark:border-gray-800"
            >
              {row.getAllCells().map((cell) => (
                <td key={cell.id} className="px-3 py-5">
                  {flexRender(cell.column.columnDef.cell, cell.getContext())}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {!ids.length && (
        <p className="py-10 text-center text-gray-500 dark:text-gray-400">
          Chưa có vân tay nào được đăng ký.
        </p>
      )}
    </div>
  );
}
