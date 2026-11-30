import { ReactNode } from "react";

type Prop = {
  children: ReactNode;
  title: string;
  variant?: "info" | "success" | "warning" | "error"; // ✅ Tambah prop baru
};

export const AlertInfo = ({ children, title, variant = "info" }: Prop) => {
  // Tentukan warna berdasarkan variant
  const colors = {
    info: "text-sky-800 bg-sky-200 border-sky-800",
    success: "text-green-800 bg-green-200 border-green-800",
    warning: "text-yellow-800 bg-yellow-200 border-yellow-800",
    error: "text-red-800 bg-red-200 border-red-800",
  };

  return (
    <div
      className={`my-2 rounded-md px-4 py-3 shadow-md border-l-4 ${
        colors[variant]
      }`}
      role="alert"
    >
      <div className="flex gap-2">
        <div>
          <p className="font-bold text-lg">{title}</p>
          <div className="text-sm">{children}</div>
        </div>
      </div>
    </div>
  );
};

