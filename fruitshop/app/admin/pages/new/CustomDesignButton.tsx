"use client";

import { useT } from "@/components/admin/I18nProvider";

const styles = {
  outline:
    "flex items-center justify-center gap-2 rounded border border-gray-200 bg-white px-4 py-2 text-sm hover:bg-gray-100 dark:border-gray-700 dark:bg-gray-900 dark:hover:bg-gray-800 w-full",
  primary:
    "flex items-center justify-center gap-2 rounded bg-green-600 px-5 py-2 text-sm text-white hover:bg-green-700 w-full",
};

export function CustomDesignButton({
  variant = "outline",
  onClick,
  busy = false,
}: {
  variant?: keyof typeof styles;
  onClick: () => void;
  busy?: boolean;
}) {
  const t = useT();

  return (
    <button
      type="button" // بدون این، کلیک فرم را ارسال می‌کرد
      onClick={onClick}
      disabled={busy}
      className={`${styles[variant]} disabled:cursor-not-allowed disabled:opacity-50`}
    >
      <span>🎨</span>
      {busy ? t("page.custom.saving") : t("page.customDesign")}
    </button>
  );
}
