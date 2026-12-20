"use client";

import { useT } from "@/components/admin/I18nProvider";
import { layoutPresets, type ContainerNode } from "@/lib/builder/model";

export function ContainerView({
  node,
  onRemove,
}: {
  node: ContainerNode;
  onRemove: () => void;
}) {
  const t = useT();
  const preset = layoutPresets.find((p) => p.id === node.preset);
  if (!preset) return null;

  const wrapStyle: React.CSSProperties =
    preset.mode === "flex"
      ? { display: "flex", gap: "1rem" }
      : {
          display: "grid",
          gap: "1rem",
          gridTemplateColumns: `repeat(${preset.cols}, minmax(0, 1fr))`,
        };

  return (
    <section
      data-container={node.id}
      className="group relative rounded-lg border border-transparent p-2 hover:border-green-500"
    >
      <button
        type="button"
        onClick={onRemove}
        title={t("builder.removeContainer")}
        aria-label={t("builder.removeContainer")}
        className="absolute -top-3 end-2 z-10 hidden rounded bg-red-600 px-2 py-0.5 text-xs text-white group-hover:block"
      >
        🗑
      </button>

      <div style={wrapStyle}>
        {node.cells.map((cell, i) => (
          // data-cell: محل رها کردن المان در فاز بعد
          <div
            key={cell.id}
            data-cell={cell.id}
            style={
              preset.mode === "flex"
                ? { flex: `${preset.ratios[i] ?? 1} 1 0%`, minWidth: 0 }
                : undefined
            }
            className="flex min-h-28 items-center justify-center rounded border border-dashed border-gray-300 bg-white/60 p-3 text-center text-xs text-gray-400 dark:border-gray-600 dark:bg-gray-900/60"
          >
            {t("builder.dropHint")}
          </div>
        ))}
      </div>
    </section>
  );
}
