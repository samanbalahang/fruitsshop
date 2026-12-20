"use client";

import { useEffect, useState } from "react";
import { useT } from "@/components/admin/I18nProvider";
import {
  layoutPresets,
  presetLabel,
  type LayoutMode,
  type LayoutPreset,
} from "@/lib/builder/model";

const bar = "rounded-sm bg-gray-300 dark:bg-gray-600";

// پیش‌نمایش کوچک یک چیدمان
function Thumb({ preset }: { preset: LayoutPreset }) {
  if (preset.mode === "flex") {
    return (
      <div className="flex h-14 w-full gap-1">
        {preset.ratios.map((r, i) => (
          <div key={i} style={{ flex: `${r} 1 0%` }} className={bar} />
        ))}
      </div>
    );
  }

  return (
    <div
      className="grid h-14 w-full gap-1"
      style={{
        gridTemplateColumns: `repeat(${preset.cols}, minmax(0, 1fr))`,
        gridTemplateRows: `repeat(${preset.rows}, minmax(0, 1fr))`,
      }}
    >
      {Array.from({ length: preset.cols * preset.rows }, (_, i) => (
        <div key={i} className={bar} />
      ))}
    </div>
  );
}

const modes = [
  {
    mode: "flex",
    title: "builder.picker.flex",
    hint: "builder.picker.flexHint",
    sample: "flex-2",
  },
  {
    mode: "grid",
    title: "builder.picker.grid",
    hint: "builder.picker.gridHint",
    sample: "grid-2x2",
  },
] as const;

export function LayoutPicker({
  onPick,
  onClose,
}: {
  onPick: (preset: LayoutPreset) => void;
  onClose: () => void;
}) {
  const t = useT();
  const [mode, setMode] = useState<LayoutMode | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const presets = mode ? layoutPresets.filter((p) => p.mode === mode) : [];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl rounded-lg bg-white p-6 shadow-xl dark:bg-gray-900"
      >
        {mode === null ? (
          <>
            <h2 className="mb-4 text-lg font-bold">
              {t("builder.picker.modeTitle")}
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              {modes.map((m) => {
                const sample = layoutPresets.find((p) => p.id === m.sample);
                return (
                  <button
                    key={m.mode}
                    type="button"
                    onClick={() => setMode(m.mode)}
                    className="space-y-3 rounded-lg border border-gray-200 p-4 text-start hover:border-green-500 dark:border-gray-700"
                  >
                    {sample && <Thumb preset={sample} />}
                    <div className="font-bold">{t(m.title)}</div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {t(m.hint)}
                    </p>
                  </button>
                );
              })}
            </div>
          </>
        ) : (
          <>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-bold">
                {t("builder.picker.presetTitle")}
              </h2>
              <button
                type="button"
                onClick={() => setMode(null)}
                className="rounded border border-gray-200 px-3 py-1 text-sm hover:bg-gray-100 dark:border-gray-700 dark:hover:bg-gray-800"
              >
                {t("builder.picker.back")}
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {presets.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => onPick(p)}
                  className="space-y-2 rounded-lg border border-gray-200 p-3 hover:border-green-500 dark:border-gray-700"
                >
                  <Thumb preset={p} />
                  <div dir="ltr" className="text-center text-xs text-gray-500 dark:text-gray-400">
                    {presetLabel(p)}
                  </div>
                </button>
              ))}
            </div>
          </>
        )}

        <div className="mt-5 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="rounded px-3 py-1 text-sm text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800"
          >
            {t("builder.picker.close")}
          </button>
        </div>
      </div>
    </div>
  );
}
