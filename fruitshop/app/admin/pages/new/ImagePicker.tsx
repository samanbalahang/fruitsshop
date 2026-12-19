"use client";

import { useRef, useState } from "react";
import { useT } from "@/components/admin/I18nProvider";

export function ImagePicker({
  label,
  hint,
  value,
  onChange,
  shapeCls,
}: {
  label: string;
  hint: string;
  value: string | null;
  onChange: (url: string | null) => void;
  shapeCls: string;
}) {
  const t = useT();
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);

  async function upload(file: File) {
    setBusy(true);
    setError(false);
    try {
      const body = new FormData();
      body.append("file", file);
      const res = await fetch("/api/admin/upload", { method: "POST", body });
      if (!res.ok) throw new Error("upload failed");
      const { url } = (await res.json()) as { url: string };
      onChange(url);
    } catch {
      setError(true);
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  const btn =
    "rounded border border-gray-200 px-3 py-1 text-sm hover:bg-gray-100 disabled:opacity-50 dark:border-gray-700 dark:hover:bg-gray-800";

  return (
    <div className="space-y-2">
      <div className="text-sm font-bold">{label}</div>

      <div
        className={`flex items-center justify-center overflow-hidden rounded border border-dashed border-gray-300 bg-gray-50 dark:border-gray-600 dark:bg-gray-950 ${shapeCls}`}
      >
        {value ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={value} alt="" className="h-full w-full object-cover" />
        ) : (
          <span className="px-2 text-center text-xs text-gray-400 dark:text-gray-500">
            {hint}
          </span>
        )}
      </div>

      <div className="flex gap-2">
        <button
          type="button"
          disabled={busy}
          onClick={() => inputRef.current?.click()}
          className={btn}
        >
          {busy
            ? t("page.imageUploading")
            : value
              ? t("page.imageChange")
              : t("page.imageChoose")}
        </button>

        {value && (
          <button
            type="button"
            onClick={() => onChange(null)}
            className={`${btn} text-red-600 dark:text-red-400`}
          >
            {t("common.delete")}
          </button>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) upload(file);
        }}
      />

      {error && (
        <p className="text-xs text-red-600 dark:text-red-400">
          {t("page.imageError")}
        </p>
      )}
    </div>
  );
}

