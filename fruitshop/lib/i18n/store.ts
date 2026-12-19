import { promises as fs } from "fs";
import path from "path";
import { defaultTexts } from "./keys";

export type Language = { code: string; name: string; dir: "rtl" | "ltr" };
export type LanguagesData = { default: string; languages: Language[] };

// فقط حروف کوچک انگلیسی؛ این الگو جلوی نوشتن در مسیرهای دلخواه را هم می‌گیرد
export const CODE_RE = /^[a-z]{2,3}(-[a-z0-9]{2,8})?$/;

const DATA_DIR = path.join(process.cwd(), "data");
const LANG_FILE = path.join(DATA_DIR, "languages.json");
const LOCALES_DIR = path.join(DATA_DIR, "locales");

const FALLBACK: LanguagesData = {
  default: "fa",
  languages: [{ code: "fa", name: "فارسی", dir: "rtl" }],
};

export async function readLanguages(): Promise<LanguagesData> {
  try {
    const raw = JSON.parse(await fs.readFile(LANG_FILE, "utf8"));
    const languages: Language[] = (raw.languages ?? []).filter(
      (l: Language) =>
        CODE_RE.test(l?.code) &&
        typeof l?.name === "string" &&
        (l.dir === "rtl" || l.dir === "ltr")
    );
    if (languages.length === 0) return FALLBACK;
    const def = languages.some((l) => l.code === raw.default)
      ? raw.default
      : languages[0].code;
    return { default: def, languages };
  } catch {
    return FALLBACK;
  }
}

export async function writeLanguages(data: LanguagesData) {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(LANG_FILE, JSON.stringify(data, null, 2), "utf8");
}

export async function readLocale(code: string): Promise<Record<string, string>> {
  if (!CODE_RE.test(code)) return {};
  try {
    const raw = JSON.parse(
      await fs.readFile(path.join(LOCALES_DIR, `${code}.json`), "utf8")
    );
    const out: Record<string, string> = {};
    for (const key of Object.keys(defaultTexts)) {
      if (typeof raw[key] === "string" && raw[key].trim()) out[key] = raw[key];
    }
    return out;
  } catch {
    return {};
  }
}

export async function writeLocale(code: string, values: Record<string, string>) {
  if (!CODE_RE.test(code)) return;
  await fs.mkdir(LOCALES_DIR, { recursive: true });
  await fs.writeFile(
    path.join(LOCALES_DIR, `${code}.json`),
    JSON.stringify(values, null, 2),
    "utf8"
  );
}

export async function deleteLocale(code: string) {
  if (!CODE_RE.test(code)) return;
  await fs.rm(path.join(LOCALES_DIR, `${code}.json`), { force: true });
}