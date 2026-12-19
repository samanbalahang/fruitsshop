"use client";

import { useT } from "./I18nProvider";

export function Footer() {
  const t = useT();

  return (
    <footer className="border-t border-gray-200 bg-white px-4 py-3 text-center text-xs text-gray-500 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-400">
      {t("footer.text")}
    </footer>
  );
}
