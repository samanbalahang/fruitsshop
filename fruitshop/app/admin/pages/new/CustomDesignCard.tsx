"use client";

import { useT } from "@/components/admin/I18nProvider";
import { CustomDesignButton } from "./CustomDesignButton";

export function CustomDesignCard({
  onDesign,
  busy = false,
  hint = false,
}: {
  onDesign: () => void;
  busy?: boolean;
  hint?: boolean; // توضیح «ابتدا پیش‌نویس ذخیره می‌شود»؛ فقط در فرم ایجاد
}) {
  const t = useT();

  return (
    <div className="flex flex-col items-center gap-3 rounded-lg border-2 border-dashed border-gray-300 p-8 text-center dark:border-gray-600">
      <span className="text-4xl">🎨</span>
      <p className="font-bold">{t("page.custom.title")}</p>
      <p className="max-w-md text-sm text-gray-500 dark:text-gray-400">
        {t("page.custom.info")}
      </p>
      {hint && (
        <p className="max-w-md text-xs text-gray-500 dark:text-gray-400">
          {t("page.custom.saveHint")}
        </p>
      )}

      <CustomDesignButton variant="primary" onClick={onDesign} busy={busy} />
    </div>
  );
}

