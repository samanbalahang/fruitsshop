"use client";

import { useT } from "@/components/admin/I18nProvider";

export type PageMode = "standard" | "custom";

const options = [
  { mode: "standard", key: "page.mode.standard" },
  { mode: "custom", key: "page.mode.custom" },
] as const;

export function ModeSwitch({
  value,
  onChange,
}: {
  value: PageMode;
  onChange: (mode: PageMode) => void;
}) {
  const t = useT();

  return (
    <div
      role="group"
      aria-label={t("page.mode.label")}
      className="ms-auto flex overflow-hidden rounded border border-gray-200 text-xs dark:border-gray-700"
    >
      {options.map((o) => (
        <button
          key={o.mode}
          type="button"
          aria-pressed={value === o.mode}
          onClick={() => onChange(o.mode)}
          className={`px-3 py-1 ${
            value === o.mode
              ? "bg-green-100 font-bold text-green-800 dark:bg-green-900/40 dark:text-green-300"
              : "text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800"
          }`}
        >
          {t(o.key)}
        </button>
      ))}
    </div>
  );
}