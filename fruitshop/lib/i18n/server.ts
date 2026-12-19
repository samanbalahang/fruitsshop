import { cookies } from "next/headers";
import { defaultTexts, type TextKey } from "./keys";
import { readLanguages, readLocale } from "./store";

export async function getAdminI18n() {
  const { default: def, languages } = await readLanguages();
  const wanted = (await cookies()).get("admin-lang")?.value;

  const current =
    languages.find((l) => l.code === wanted) ??
    languages.find((l) => l.code === def) ??
    languages[0];

  const locale = await readLocale(current.code);
  const texts: Record<string, string> = { ...defaultTexts, ...locale };

  return { lang: current.code, dir: current.dir, languages, texts };
}

export async function getT() {
  const { texts } = await getAdminI18n();
  return (key: TextKey) => texts[key] ?? key;
}
