"use client";

import { useRouter } from "next/navigation";
import { logout } from "@/app/login/actions";
import { useT } from "./I18nProvider";

export function Header({
  email,
  theme,
  lang,
  languages,
  onThemeToggle,
  onMenuClick,
}: {
  email: string;
  theme: "light" | "dark";
  lang: string;
  languages: { code: string; name: string }[];
  onThemeToggle: () => void;
  onMenuClick: () => void;
}) {
  const t = useT();
  const router = useRouter();
  const isDark = theme === "dark";

  const changeLang = (code: string) => {
    document.cookie = `admin-lang=${code}; path=/; max-age=31536000; samesite=lax`;
    router.refresh();
  };

  return (
    <header className="flex items-center justify-between border-b border-gray-200 bg-white px-4 py-3 dark:border-gray-700 dark:bg-gray-900">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          className="rounded border border-gray-200 px-2 py-1 md:hidden dark:border-gray-700"
          aria-label={t("header.openMenu")}
        >
          ☰
        </button>
        <span className="font-bold">{t("header.title")}</span>
      </div>

      <div className="flex items-center gap-2">
        <select
          value={lang}
          onChange={(e) => changeLang(e.target.value)}
          aria-label={t("header.language")}
          title={t("header.language")}
          className="rounded border border-gray-200 bg-white px-2 py-1 text-sm dark:border-gray-700 dark:bg-gray-900"
        >
          {languages.map((l) => (
            <option key={l.code} value={l.code}>
              {l.name}
            </option>
          ))}
        </select>

        <button
          type="button"
          onClick={onThemeToggle}
          className="rounded border border-gray-200 px-2 py-1 text-sm hover:bg-gray-100 dark:border-gray-700 dark:hover:bg-gray-800"
          aria-label={isDark ? t("header.themeLight") : t("header.themeDark")}
          title={isDark ? t("header.themeLight") : t("header.themeDark")}
        >
          {isDark ? "☀️" : "🌙"}
        </button>

        <details className="relative">
          <summary className="cursor-pointer list-none rounded border border-gray-200 px-3 py-1 text-sm dark:border-gray-700 [&::-webkit-details-marker]:hidden">
            👤 <span dir="ltr">{email}</span>
          </summary>
          <div className="absolute end-0 z-50 mt-2 w-56 rounded border border-gray-200 bg-white p-2 shadow dark:border-gray-700 dark:bg-gray-900">
            <div className="px-2 py-1 text-sm text-gray-400 dark:text-gray-500">
              {t("header.accountSettings")}
            </div>
            <form action={logout}>
              <button
                type="submit"
                className="w-full rounded px-2 py-1 text-start text-sm text-red-600 hover:bg-gray-100 dark:text-red-400 dark:hover:bg-gray-800"
              >
                {t("header.logout")}
              </button>
            </form>
          </div>
        </details>
      </div>
    </header>
  );
}