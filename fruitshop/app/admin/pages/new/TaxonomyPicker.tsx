"use client";

import { useState } from "react";
import { useT } from "@/components/admin/I18nProvider";

type Term = { id: number; name: string };

export function TaxonomyPicker({
  title,
  items,
  selectedIds,
  newNames,
  onChange,
}: {
  title: string;
  items: Term[];
  selectedIds: number[];
  newNames: string[];
  onChange: (ids: number[], names: string[]) => void;
}) {
  const t = useT();
  const [draft, setDraft] = useState("");

  const toggle = (id: number) =>
    onChange(
      selectedIds.includes(id)
        ? selectedIds.filter((x) => x !== id)
        : [...selectedIds, id],
      newNames
    );

  function addNew() {
    const name = draft.trim();
    if (!name || name.length > 60) return;

    const existing = items.find(
      (i) => i.name.toLowerCase() === name.toLowerCase()
    );
    if (existing) {
      if (!selectedIds.includes(existing.id)) {
        onChange([...selectedIds, existing.id], newNames);
      }
    } else if (!newNames.some((n) => n.toLowerCase() === name.toLowerCase())) {
      onChange(selectedIds, [...newNames, name]);
    }
    setDraft("");
  }

  return (
    <div className="space-y-2">
      <div className="text-sm font-bold">{title}</div>

      <div className="max-h-40 space-y-1 overflow-y-auto rounded border border-gray-200 p-2 text-sm dark:border-gray-700">
        {items.length === 0 && newNames.length === 0 && (
          <p className="text-xs text-gray-400 dark:text-gray-500">
            {t("page.noItems")}
          </p>
        )}

        {items.map((item) => (
          <label key={item.id} className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={selectedIds.includes(item.id)}
              onChange={() => toggle(item.id)}
            />
            {item.name}
          </label>
        ))}

        {newNames.map((name) => (
          <label key={name} className="flex items-center gap-2">
            <input
              type="checkbox"
              checked
              onChange={() =>
                onChange(
                  selectedIds,
                  newNames.filter((n) => n !== name)
                )
              }
            />
            {name}
          </label>
        ))}
      </div>

      <input
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault(); // جلوگیری از ارسال فرم
            addNew();
          }
        }}
        placeholder={t("page.addPlaceholder")}
        maxLength={60}
        className="w-full rounded border border-gray-200 bg-white px-3 py-1.5 text-sm dark:border-gray-700 dark:bg-gray-900"
      />
    </div>
  );
}