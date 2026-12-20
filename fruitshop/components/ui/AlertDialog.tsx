"use client";

import { useEffect, useId, useRef } from "react";

export type AlertIcon = "warning" | "success" | "error" | "info" | "question";
export type AlertButton = {
  label: string;
  variant?: "confirm" | "danger" | "cancel";
  onClick: () => void;
};

const icons: Record<AlertIcon, { symbol: string; cls: string }> = {
  warning: { symbol: "!", cls: "border-amber-300 text-amber-500" },
  success: { symbol: "✓", cls: "border-green-300 text-green-500" },
  error: { symbol: "✕", cls: "border-red-300 text-red-500" },
  info: { symbol: "i", cls: "border-sky-300 text-sky-500" },
  question: { symbol: "?", cls: "border-gray-300 text-gray-500" },
};

const variants = {
  confirm: "bg-green-600 text-white hover:bg-green-700",
  danger: "bg-red-600 text-white hover:bg-red-700",
  cancel:
    "bg-gray-200 text-gray-800 hover:bg-gray-300 dark:bg-gray-700 dark:text-gray-100 dark:hover:bg-gray-600",
};

export function AlertDialog({
  open,
  icon = "warning",
  title,
  text,
  buttons,
  onClose,
}: {
  open: boolean;
  icon?: AlertIcon;
  title: string;
  text?: string;
  buttons: AlertButton[]; // دکمه اول هنگام باز شدن فوکوس می‌گیرد؛ آن را بی‌خطرترین گزینه بگذارید
  onClose: () => void; // Esc یا کلیک روی پس‌زمینه
}) {
  const titleId = useId();
  const firstRef = useRef<HTMLButtonElement>(null);

  // فوکوس فقط هنگام باز شدن
  useEffect(() => {
    if (open) firstRef.current?.focus();
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  const ic = icons[icon];

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onClick={(e) => e.stopPropagation()}
        className="swal-pop w-full max-w-md rounded-xl bg-white p-6 text-center shadow-2xl dark:bg-gray-900"
      >
        <div
          className={`mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full border-4 text-4xl font-bold ${ic.cls}`}
        >
          {ic.symbol}
        </div>

        <h2 id={titleId} className="mb-2 text-xl font-bold">
          {title}
        </h2>
        {text && (
          <p className="text-sm text-gray-600 dark:text-gray-300">{text}</p>
        )}

        <div className="mt-6 flex flex-wrap justify-center gap-3">
          {buttons.map((b, i) => (
            <button
              key={b.label}
              ref={i === 0 ? firstRef : undefined}
              type="button"
              onClick={b.onClick}
              className={`rounded px-5 py-2 text-sm font-bold ${
                variants[b.variant ?? "confirm"]
              }`}
            >
              {b.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
