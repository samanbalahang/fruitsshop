import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/session";
import { getAdminI18n } from "@/lib/i18n/server";
import { readLanguages, readLocale } from "@/lib/i18n/store";
import { defaultTexts, SOURCE_LANG, type TextKey } from "@/lib/i18n/keys";
import { saveTranslations } from "../actions";

export default async function TranslatePage({
  params,
  searchParams,
}: {
  params: Promise<{ code: string }>;
  searchParams: Promise<{ saved?: string }>;
}) {
  await requireAdmin();

  const { code } = await params;
  const { saved } = await searchParams;

  const { languages } = await readLanguages();
  const language = languages.find((l) => l.code === code);
  if (!language) notFound();

  const { texts } = await getAdminI18n();
  const t = (key: TextKey) => texts[key] ?? key;

  const locale = await readLocale(code);
  const keys = Object.keys(defaultTexts) as TextKey[];

  return (
    <div className="space-y-4">
      <Link
        href="/admin/languages"
        className="text-sm text-green-700 hover:underline dark:text-green-400"
      >
        {t("lang.back")}
      </Link>

      <div>
        <h1 className="text-2xl font-bold">
          {t("lang.translateTitle")}: {language.name}
        </h1>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          {t("lang.translateIntro")}
        </p>
      </div>

      {saved && (
        <p className="rounded bg-green-100 px-3 py-2 text-sm text-green-800 dark:bg-green-900/40 dark:text-green-300">
          {t("lang.saved")}
        </p>
      )}

      <form action={saveTranslations}>
        <input type="hidden" name="code" value={code} />

        <div className="rounded-lg border border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-900">
          <div className="hidden grid-cols-2 gap-4 border-b border-gray-200 px-4 py-2 text-xs font-bold text-gray-500 md:grid dark:border-gray-700 dark:text-gray-400">
            <span>{t("lang.sourceText")}</span>
            <span>{t("lang.translation")}</span>
          </div>

          {keys.map((key) => (
            <div
              key={key}
              className="grid gap-2 border-b border-gray-100 px-4 py-3 last:border-b-0 md:grid-cols-2 md:gap-4 dark:border-gray-800"
            >
              <div>
                <div dir="rtl" className="text-sm">
                  {defaultTexts[key]}
                </div>
                <div
                  dir="ltr"
                  className="mt-0.5 text-xs text-gray-400 dark:text-gray-500"
                >
                  {key}
                </div>
              </div>

              <input
                name={`t.${key}`}
                dir={language.dir}
                defaultValue={
                  locale[key] ?? (code === SOURCE_LANG ? defaultTexts[key] : "")
                }
                className="w-full rounded border border-gray-200 bg-white px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-900"
              />
            </div>
          ))}
        </div>

        <div className="sticky bottom-0 mt-4 bg-gray-50 py-3 dark:bg-gray-950">
          <button
            type="submit"
            className="rounded bg-green-600 px-5 py-2 text-sm text-white"
          >
            {t("common.save")}
          </button>
        </div>
      </form>
    </div>
  );
}