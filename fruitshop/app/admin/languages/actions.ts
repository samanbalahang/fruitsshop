"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/session";
import { defaultTexts, type TextKey } from "@/lib/i18n/keys";
import {
  CODE_RE,
  deleteLocale,
  readLanguages,
  writeLanguages,
  writeLocale,
} from "@/lib/i18n/store";

type State = { error?: TextKey; ok?: boolean } | undefined;

const refresh = () => revalidatePath("/admin", "layout");

export async function addLanguage(
  _prev: State,
  formData: FormData
): Promise<State> {
  await requireAdmin();

  const code = String(formData.get("code") ?? "").trim().toLowerCase();
  const name = String(formData.get("name") ?? "").trim();
  const dir = formData.get("dir") === "rtl" ? "rtl" : "ltr";

  if (!CODE_RE.test(code)) return { error: "lang.err.code" };
  if (!name || name.length > 40) return { error: "lang.err.name" };

  const data = await readLanguages();
  if (data.languages.some((l) => l.code === code)) {
    return { error: "lang.err.exists" };
  }

  data.languages.push({ code, name, dir });
  await writeLanguages(data);
  refresh();
  return { ok: true };
}

export async function updateLanguage(formData: FormData) {
  await requireAdmin();

  const code = String(formData.get("code") ?? "");
  const name = String(formData.get("name") ?? "").trim();
  const dir = formData.get("dir") === "rtl" ? "rtl" : "ltr";

  const data = await readLanguages();
  const lang = data.languages.find((l) => l.code === code);
  if (!lang || !name || name.length > 40) return;

  lang.name = name;
  lang.dir = dir;
  await writeLanguages(data);
  refresh();
}

export async function setDefaultLanguage(formData: FormData) {
  await requireAdmin();

  const code = String(formData.get("code") ?? "");
  const data = await readLanguages();
  if (!data.languages.some((l) => l.code === code)) return;

  data.default = code;
  await writeLanguages(data);
  refresh();
}

export async function deleteLanguage(formData: FormData) {
  await requireAdmin();

  const code = String(formData.get("code") ?? "");
  const data = await readLanguages();

  // زبان پیش‌فرض و آخرین زبان باقی‌مانده قابل حذف نیستند
  if (code === data.default || data.languages.length <= 1) return;

  data.languages = data.languages.filter((l) => l.code !== code);
  await writeLanguages(data);
  await deleteLocale(code);
  refresh();
}

export async function saveTranslations(formData: FormData) {
  await requireAdmin();

  const code = String(formData.get("code") ?? "");
  const data = await readLanguages();
  if (!data.languages.some((l) => l.code === code)) return;

  const values: Record<string, string> = {};
  for (const key of Object.keys(defaultTexts)) {
    const v = String(formData.get(`t.${key}`) ?? "").trim().slice(0, 500);
    if (v) values[key] = v;
  }

  await writeLocale(code, values);
  refresh();
  redirect(`/admin/languages/${code}?saved=1`);
}
