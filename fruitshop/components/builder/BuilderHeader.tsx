"use client";

import { useState } from "react";
import { useT } from "@/components/admin/I18nProvider";

type Device = "desktop" | "tablet" | "mobile";

const deviceKey = {
  desktop: "builder.device.desktop",
  tablet: "builder.device.tablet",
  mobile: "builder.device.mobile",
} as const;

// شکل آیکن هر دستگاه (مستطیل با نسبت‌های متفاوت)
const deviceShape: Record<Device, string> = {
  desktop: "h-3.5 w-5",
  tablet: "h-4 w-3.5",
  mobile: "h-4 w-2.5",
};

const btn =
  "rounded border border-gray-200 px-3 py-1.5 text-sm hover:bg-gray-100 dark:border-gray-700 dark:hover:bg-gray-800";

export function BuilderHeader({
  onShowElements,
}: {
  onShowElements: () => void;
}) {
  const t = useT();
  // فقط ظاهر؛ در این فاز اثری روی بوم ندارد
  const [device, setDevice] = useState<Device>("desktop");

  return (
    <header className="flex items-center gap-3 border-b border-gray-200 bg-white px-4 py-2 dark:border-gray-700 dark:bg-gray-900">
      <button
        type="button"
        onClick={onShowElements}
        title={t("builder.addElements")}
        aria-label={t("builder.addElements")}
        className="flex h-9 w-9 items-center justify-center rounded bg-green-600 text-2xl leading-none text-white hover:bg-green-700"
      >
        +
      </button>

      <div className="flex overflow-hidden rounded border border-gray-200 dark:border-gray-700">
        {(["desktop", "tablet", "mobile"] as const).map((d) => (
          <button
            key={d}
            type="button"
            aria-pressed={device === d}
            title={t(deviceKey[d])}
            aria-label={t(deviceKey[d])}
            onClick={() => setDevice(d)}
            className={`flex h-9 w-10 items-center justify-center ${device === d
                ? "bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-300"
                : "text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800"
              }`}
          >
            <span
              className={`block rounded-sm border-2 border-current ${deviceShape[d]}`}
            />
          </button>
        ))}
      </div>

      <div className="flex-1" />

      <input
        type="search"
        placeholder={t("builder.search")}
        className="w-52 rounded border border-gray-200 bg-white px-3 py-1.5 text-sm dark:border-gray-700 dark:bg-gray-900"
      />



      <button type="button" className={btn}>
        {t("builder.structure")}
      </button>
      <button type="button" className={btn}>
        {t("builder.preview")}
      </button>
      <button
        type="button"
        className="rounded bg-green-600 px-4 py-1.5 text-sm text-white hover:bg-green-700"
      >
        {t("builder.publish")}
      </button>

      <details className="relative">
        <summary
          aria-label={t("builder.moreActions")}
          title={t("builder.moreActions")}
          className={`${btn} cursor-pointer list-none [&::-webkit-details-marker]:hidden`}
        >
          ▾
        </summary>
        <div className="absolute inset-e-0 z-50 mt-2 w-48 rounded border border-gray-200 bg-white p-1 shadow dark:border-gray-700 dark:bg-gray-900">
          {(
            ["builder.saveDraft", "builder.saveTemplate", "builder.viewPage"] as const
          ).map((key) => (
            <button
              key={key}
              type="button"
              className="block w-full rounded px-3 py-2 text-start text-sm hover:bg-gray-100 dark:hover:bg-gray-800"
            >
              {t(key)}
            </button>
          ))}
        </div>
      </details>
    </header>
  );
}
