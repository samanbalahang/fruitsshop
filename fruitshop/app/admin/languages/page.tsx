import Link from "next/link";
import { requireAdmin } from "@/lib/session";
import { getAdminI18n } from "@/lib/i18n/server";
import { readLanguages, readLocale } from "@/lib/i18n/store";
import { defaultTexts, SOURCE_LANG, type TextKey } from "@/lib/i18n/keys";
import {
  deleteLanguage,
  setDefaultLanguage,
  updateLanguage,
} from "./actions";
import { AddLanguageForm } from "./AddLanguageForm";

const inputCls =
  "rounded border border-gray-200 bg-white px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-900";
const btnCls =
  "rounded border border-gray-200 px-3 py-2 text-sm hover:bg-gray-100 dark:border-gray-700 dark:hover:bg-gray-800";

export default async function LanguagesPage() {
  await requireAdmin();

  const { texts } = await getAdminI18n();
  const t = (key: TextKey) => texts[key] ?? key;

  const { default: def, languages } = await readLanguages();
  const total = Object.keys(defaultTexts).length;

  const rows = await Promise.all(
    languages.map(async (l) => ({
      ...l,
      done:
        l.code === SOURCE_LANG
          ? total
          : Object.keys(await readLocale(l.code)).length,
    }))
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">{t("lang.title")}</h1>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          {t("lang.intro")}
        </p>
      </div>

      <AddLanguageForm />

      <div className="space-y-3">
        {rows.map((l) => (
          <div
            key={l.code}
            className="rounded-lg border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-900"
          >
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <span className="font-bold">{l.name}</span>
              <span
                dir="ltr"
                className="rounded bg-gray-100 px-2 py-0.5 text-xs dark:bg-gray-800"
              >
                {l.code}
              </span>
              {l.code === def && (
                <span className="rounded bg-green-100 px-2 py-0.5 text-xs text-green-800 dark:bg-green-900/40 dark:text-green-300">
                  {t("lang.default")}
                </span>
              )}
              <span className="text-xs text-gray-500 dark:text-gray-400">
                {t("lang.progress")}:{" "}
                <span dir="ltr">
                  {l.done}/{total}
                </span>
              </span>
            </div>

            <form action={updateLanguage} className="flex flex-wrap gap-2">
              <input type="hidden" name="code" value={l.code} />
              <input
                name="name"
                defaultValue={l.name}
                required
                className={inputCls}
              />
              <select name="dir" defaultValue={l.dir} className={inputCls}>
                <option value="rtl">{t("lang.rtl")}</option>
                <option value="ltr">{t("lang.ltr")}</option>
              </select>
              <button type="submit" className={btnCls}>
                {t("common.save")}
              </button>
            </form>

            <div className="mt-3 flex flex-wrap gap-2">
              <Link href={`/admin/languages/${l.code}`} className={btnCls}>
                {t("lang.translate")}
              </Link>

              {l.code !== def && (
                <>
                  <form action={setDefaultLanguage}>
                    <input type="hidden" name="code" value={l.code} />
                    <button type="submit" className={btnCls}>
                      {t("lang.setDefault")}
                    </button>
                  </form>
                  <form action={deleteLanguage}>
                    <input type="hidden" name="code" value={l.code} />
                    <button
                      type="submit"
                      className={`${btnCls} text-red-600 dark:text-red-400`}
                    >
                      {t("common.delete")}
                    </button>
                  </form>
                </>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
