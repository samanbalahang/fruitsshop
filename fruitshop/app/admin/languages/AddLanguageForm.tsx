"use client";

import { useActionState } from "react";
import { useT } from "@/components/admin/I18nProvider";
import { addLanguage } from "./actions";

const inputCls =
  "rounded border border-gray-200 bg-white px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-900";

export function AddLanguageForm() {
  const t = useT();
  const [state, action, pending] = useActionState(addLanguage, undefined);

  return (
    <form
      action={action}
      className="rounded-lg border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-900"
    >
      <h2 className="mb-3 font-bold">{t("lang.addTitle")}</h2>

      <div className="flex flex-wrap items-end gap-3">
        <label className="space-y-1 text-sm">
          <span className="block">{t("lang.code")}</span>
          <input
            name="code"
            required
            dir="ltr"
            placeholder="en"
            className={`${inputCls} w-28`}
          />
        </label>

        <label className="space-y-1 text-sm">
          <span className="block">{t("lang.name")}</span>
          <input name="name" required className={`${inputCls} w-44`} />
        </label>

        <label className="space-y-1 text-sm">
          <span className="block">{t("lang.direction")}</span>
          <select name="dir" defaultValue="ltr" className={inputCls}>
            <option value="rtl">{t("lang.rtl")}</option>
            <option value="ltr">{t("lang.ltr")}</option>
          </select>
        </label>

        <button
          type="submit"
          disabled={pending}
          className="rounded bg-green-600 px-4 py-2 text-sm text-white disabled:opacity-50"
        >
          {t("common.add")}
        </button>
      </div>

      <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
        {t("lang.codeHint")}
      </p>

      {state?.error && (
        <p className="mt-2 text-sm text-red-600 dark:text-red-400">
          {t(state.error)}
        </p>
      )}
      {state?.ok && (
        <p className="mt-2 text-sm text-green-700 dark:text-green-400">
          {t("lang.saved")}
        </p>
      )}
    </form>
  );
}