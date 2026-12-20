"use client";

import { useEffect, useRef, useState } from "react";
import { useT } from "@/components/admin/I18nProvider";
import { groups, type WidgetId } from "@/lib/builder/catalog";
import type { TextKey } from "@/lib/i18n/keys";

const groupKey = (id: string) => `group.${id}` as TextKey;
const widgetKey = (id: WidgetId) => `widget.${id}` as TextKey;

// یکسان‌سازی برای جستجو: حروف عربی ← فارسی، نیم‌فاصله ← فاصله، حروف کوچک
const norm = (s: string) =>
  s
    .toLowerCase()
    .replace(/ي/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/\u200c/g, " ")
    .trim();

export function ElementsPanel({ onExit }: { onExit: () => void }) {
  const t = useT();
  const [open, setOpen] = useState<Record<string, boolean>>({
    layout: true,
    basic: true,
  });
  const [searching, setSearching] = useState(false);
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  // با باز شدن کادر، مکان‌نما داخل آن می‌رود
  useEffect(() => {
    if (searching) inputRef.current?.focus();
  }, [searching]);

  const toggleSearch = () => {
    if (searching) setQuery(""); // بستن کادر فیلتر را هم پاک می‌کند
    setSearching((v) => !v);
  };

  const q = norm(query);

  // جستجو روی برچسب ترجمه‌شده (زبان فعلی پنل) و شناسه انگلیسی المان
  const visible = groups
    .map((g) => ({
      ...g,
      widgets: q
        ? g.widgets.filter(
            (id) => norm(t(widgetKey(id))).includes(q) || id.includes(q)
          )
        : g.widgets,
    }))
    .filter((g) => g.widgets.length > 0);

  return (
    <>
      <div className="flex items-center gap-3 border-b border-gray-200 px-4 py-3 dark:border-gray-700">
        <button
          type="button"
          onClick={onExit}
          title={t("builder.backToAdmin")}
          aria-label={t("builder.backToAdmin")}
          className="flex h-9 w-9 items-center justify-center rounded border border-gray-200 text-lg hover:bg-gray-100 dark:border-gray-700 dark:hover:bg-gray-800"
        >
          ☰
        </button>

        <span className="flex-1 text-lg font-bold">{t("builder.elements")}</span>

        <button
          type="button"
          onClick={toggleSearch}
          aria-pressed={searching}
          title={t("builder.searchElements")}
          aria-label={t("builder.searchElements")}
          className={`flex h-9 w-9 items-center justify-center rounded border text-base ${
            searching
              ? "border-green-500 bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-300"
              : "border-gray-200 hover:bg-gray-100 dark:border-gray-700 dark:hover:bg-gray-800"
          }`}
        >
          🔍
        </button>
      </div>

      {searching && (
        <div className="border-b border-gray-200 px-3 py-2 dark:border-gray-700">
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Escape") toggleSearch();
            }}
            placeholder={t("builder.search")}
            aria-label={t("builder.searchElements")}
            className="w-full rounded border border-gray-200 bg-white px-3 py-1.5 text-sm dark:border-gray-700 dark:bg-gray-900"
          />
        </div>
      )}

      <div className="flex-1 space-y-2 overflow-y-auto p-3">
        {visible.length === 0 && (
          <p className="px-2 py-4 text-sm text-gray-500 dark:text-gray-400">
            {t("builder.noResults")}
          </p>
        )}

        {visible.map((g) => {
          // هنگام جستجو همه گروه‌های دارای نتیجه باز می‌شوند
          const isOpen = q ? true : !!open[g.id];

          return (
            <section key={g.id}>
              <button
                type="button"
                onClick={() =>
                  setOpen((prev) => ({ ...prev, [g.id]: !prev[g.id] }))
                }
                className="flex w-full items-center gap-2 rounded px-2 py-2 text-sm font-bold hover:bg-gray-100 dark:hover:bg-gray-800"
              >
                <span>{g.icon}</span>
                <span className="flex-1 text-start">{t(groupKey(g.id))}</span>
                <span className="text-xs text-gray-400">{isOpen ? "▲" : "▼"}</span>
              </button>

              {isOpen && (
                <ul className="mt-1 grid grid-cols-2 gap-2">
                  {g.widgets.map((id) => (
                    <li key={id}>
                      {/* data-widget: نقطه اتصال دراگ و دراپ در فاز بعد */}
                      <div
                        data-widget={id}
                        className="flex h-20 flex-col items-center justify-center gap-1 rounded border border-gray-200 bg-gray-50 p-2 text-center text-xs hover:border-green-500 hover:bg-green-50 dark:border-gray-700 dark:bg-gray-950 dark:hover:bg-gray-800"
                      >
                        <span className="text-xl">{g.icon}</span>
                        <span>{t(widgetKey(id))}</span>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          );
        })}
      </div>
    </>
  );
}

