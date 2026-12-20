"use client";

import { useState } from "react";
import { useT } from "@/components/admin/I18nProvider";
import type { ContainerNode, LayoutPreset } from "@/lib/builder/model";
import { ContainerView } from "./ContainerView";
import { LayoutPicker } from "./LayoutPicker";

export function Canvas({
  containers,
  onAdd,
  onRemove,
}: {
  containers: ContainerNode[];
  onAdd: (preset: LayoutPreset) => void;
  onRemove: (id: string) => void;
}) {
  const t = useT();
  const [picking, setPicking] = useState(false);

  return (
    <div className="mx-auto max-w-6xl space-y-4 ">
      {containers.map((c) => (
        <ContainerView key={c.id} node={c} onRemove={() => onRemove(c.id)} />
      ))}

      {/* کادر + : در حالت خالی بزرگ و وسط صفحه، بعد از افزودن چیدمان کوچک‌تر */}
      <button
        type="button"
        onClick={() => setPicking(true)}
        aria-label={t("builder.canvas.add")}
        className={`flex w-full flex-col cursor-pointer items-center justify-center rounded-lg border-2 border-dashed border-gray-300 text-gray-400 hover:border-green-500 hover:text-green-600 dark:border-gray-600 ${
          containers.length === 0 ? "min-h-[60vh]" : "min-h-24"
        }`}
      >
        <span className="text-5xl leading-none">+</span>
        <span className="mt-2 text-sm">{t("builder.canvas.add")}</span>
      </button>

      {picking && (
        <LayoutPicker
          onPick={(preset) => {
            onAdd(preset);
            setPicking(false);
          }}
          onClose={() => setPicking(false)}
        />
      )}
    </div>
  );
}
