"use server";

import { redirect } from "next/navigation";
import { eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import {
  categories,
  pageCategories,
  pages,
  pageTags,
  pageTranslations,
  tags,
} from "@/db/schema";
import { requireAdmin } from "@/lib/session";
import { readLanguages } from "@/lib/i18n/store";
import { hasRealContent } from "@/lib/pages/content";
import { QuotaError, translateHtml, translateText } from "@/lib/translate";
import type { TextKey } from "@/lib/i18n/keys";

const FIELDS = ["title", "excerpt", "content"] as const;
type Field = (typeof FIELDS)[number];
type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0];

const MAX_LEN: Record<Field, number> = {
  title: 200,
  excerpt: 600,
  content: 500_000, // شامل تگ‌های HTML
};
const SLUG_RE = /^[\p{L}\p{N}]+(?:-[\p{L}\p{N}]+)*$/u;
const IMAGE_RE = /^\/media\/pages\/[a-f0-9-]{36}\.(jpg|png|webp|gif|avif)$/;

const isObj = (v: unknown): v is Record<string, unknown> =>
  typeof v === "object" && v !== null && !Array.isArray(v);
const isField = (v: unknown): v is Field =>
  typeof v === "string" && (FIELDS as readonly string[]).includes(v);
const str = (v: unknown, max: number) =>
  typeof v === "string" ? v.slice(0, max) : "";
const image = (v: unknown) =>
  typeof v === "string" && IMAGE_RE.test(v) ? v : null;

const idList = (v: unknown): number[] =>
  Array.isArray(v)
    ? [
      ...new Set(
        v.filter((x): x is number => Number.isInteger(x) && x > 0)
      ),
    ].slice(0, 200)
    : [];

const nameList = (v: unknown): string[] =>
  Array.isArray(v)
    ? [
      ...new Set(
        v
          .filter((x): x is string => typeof x === "string")
          .map((x) => x.trim())
          .filter((x) => x && x.length <= 60)
      ),
    ].slice(0, 50)
    : [];

function isUniqueViolation(e: unknown) {
  const err = e as { code?: string; cause?: { code?: string } };
  return err?.code === "23505" || err?.cause?.code === "23505";
}

async function resolveCategoryIds(tx: Tx, existing: number[], created: string[]) {
  if (created.length) {
    await tx
      .insert(categories)
      .values(created.map((name) => ({ name })))
      .onConflictDoNothing();
  }
  const fromNames = created.length
    ? await tx
      .select({ id: categories.id })
      .from(categories)
      .where(inArray(categories.name, created))
    : [];
  const fromIds = existing.length
    ? await tx
      .select({ id: categories.id })
      .from(categories)
      .where(inArray(categories.id, existing))
    : [];
  return [...new Set([...fromNames, ...fromIds].map((r) => r.id))];
}

async function resolveTagIds(tx: Tx, existing: number[], created: string[]) {
  if (created.length) {
    await tx
      .insert(tags)
      .values(created.map((name) => ({ name })))
      .onConflictDoNothing();
  }
  const fromNames = created.length
    ? await tx
      .select({ id: tags.id })
      .from(tags)
      .where(inArray(tags.name, created))
    : [];
  const fromIds = existing.length
    ? await tx
      .select({ id: tags.id })
      .from(tags)
      .where(inArray(tags.id, existing))
    : [];
  return [...new Set([...fromNames, ...fromIds].map((r) => r.id))];
}

type State = { error?: TextKey } | undefined;

type SaveResult =
  | { ok: true; id: number; slug: string }
  | { ok: false; error: TextKey };

function parsePayload(raw: string): Record<string, unknown> | null {
  try {
    const value: unknown = JSON.parse(raw);
    return isObj(value) ? value : null;
  } catch {
    return null;
  }
}

// forDesign = true وقتی کاربر دکمه «طراحی اختصاصی» را می‌زند:
// صفحه همیشه با حالت اختصاصی و به‌صورت پیش‌نویس ذخیره می‌شود
async function persistPage(
  data: Record<string, unknown>,
  forDesign: boolean
): Promise<SaveResult> {
  const { default: sourceLang, languages } = await readLanguages();

  const slug =
    typeof data.slug === "string" ? data.slug.trim().toLowerCase() : "";
  if (slug.length > 100 || !SLUG_RE.test(slug)) {
    return { ok: false, error: "page.err.slug" };
  }

  const layoutMode =
    forDesign || data.layoutMode === "custom" ? "custom" : "standard";
  const status =
    !forDesign && data.status === "published" ? "published" : "draft";

  const texts = isObj(data.texts) ? data.texts : {};
  const autoRaw = isObj(data.auto) ? data.auto : {};

  const rows = languages.map(({ code }) => {
    const rawText = texts[code];
    const src = isObj(rawText) ? rawText : {};
    const values = {
      title: str(src.title, MAX_LEN.title),
      excerpt: str(src.excerpt, MAX_LEN.excerpt),
      content: typeof src.content === "string" ? src.content : "", // بدون برش
    };

    const rawAuto = autoRaw[code];
    const autoFields =
      code !== sourceLang && Array.isArray(rawAuto)
        ? FIELDS.filter((f) => rawAuto.includes(f) && values[f])
        : [];

    return { lang: code, ...values, autoFields };
  });

  if (rows.some((r) => r.content.length > MAX_LEN.content)) {
    return { ok: false, error: "page.err.contentTooLong" };
  }

  // محتوای عادی و طراحی اختصاصی هرگز با هم نیستند (سمت سرور هم اعمال می‌شود)
  if (layoutMode === "custom" && rows.some((r) => hasRealContent(r.content))) {
    return { ok: false, error: "page.err.customHasContent" };
  }

  // برای صفحه اختصاصی، باقی‌مانده‌های خالی ویرایشگر (مثل <p>&nbsp;</p>) هم تمیز می‌شود
  const finalRows =
    layoutMode === "custom"
      ? rows.map((r) => ({
          ...r,
          content: "",
          autoFields: r.autoFields.filter((f) => f !== "content"),
        }))
      : rows;

  const source = finalRows.find((r) => r.lang === sourceLang);
  if (!source || !source.title.trim()) {
    return { ok: false, error: "page.err.title" };
  }

  const keep = finalRows.filter(
    (r) => r.lang === sourceLang || r.title || r.excerpt || r.content
  );

  const imageDesktop = image(data.imageDesktop);
  const imageMobile = image(data.imageMobile);
  const categoryIdsIn = idList(data.categoryIds);
  const newCategoryNames = nameList(data.newCategories);
  const tagIdsIn = idList(data.tagIds);
  const newTagNames = nameList(data.newTags);

  const [exists] = await db
    .select({ id: pages.id })
    .from(pages)
    .where(eq(pages.slug, slug))
    .limit(1);
  if (exists) return { ok: false, error: "page.err.slugExists" };

  let pageId = 0;

  try {
    await db.transaction(async (tx) => {
      const [page] = await tx
        .insert(pages)
        .values({
          slug,
          status,
          layoutMode,
          sourceLang,
          imageDesktop,
          imageMobile,
          publishedAt: status === "published" ? new Date() : null,
        })
        .returning({ id: pages.id });

      pageId = page.id;

      await tx
        .insert(pageTranslations)
        .values(keep.map((r) => ({ pageId: page.id, ...r })));

      const catIds = await resolveCategoryIds(
        tx,
        categoryIdsIn,
        newCategoryNames
      );
      if (catIds.length) {
        await tx
          .insert(pageCategories)
          .values(catIds.map((categoryId) => ({ pageId: page.id, categoryId })));
      }

      const tagIds = await resolveTagIds(tx, tagIdsIn, newTagNames);
      if (tagIds.length) {
        await tx
          .insert(pageTags)
          .values(tagIds.map((tagId) => ({ pageId: page.id, tagId })));
      }
    });
  } catch (e) {
    if (isUniqueViolation(e)) return { ok: false, error: "page.err.slugExists" };
    console.error("persistPage failed", e);
    return { ok: false, error: "page.err.generic" };
  }

  return { ok: true, id: pageId, slug };
}

// دکمه «ذخیره صفحه» فرم
export async function createPage(
  _prev: State,
  formData: FormData
): Promise<State> {
  await requireAdmin();

  const data = parsePayload(String(formData.get("payload") ?? ""));
  if (!data) return { error: "page.err.generic" };

  const res = await persistPage(data, false);
  if (!res.ok) return { error: res.error };

  redirect(`/admin/pages/new?saved=${encodeURIComponent(res.slug)}`);
}

// دکمه «طراحی اختصاصی این صفحه»: ذخیره پیش‌نویس و برگرداندن شناسه
export async function saveDraftForDesign(payload: string): Promise<SaveResult> {
  await requireAdmin();

  const data = parsePayload(payload);
  if (!data) return { ok: false, error: "page.err.generic" };

  return persistPage(data, true);
}


const plainLength = (html: string) => html.replace(/<[^>]*>/g, "").length;

export async function translateFields(input: unknown): Promise<{
  results: { lang: string; field: Field; text: string }[];
  error?: "quota" | "failed";
}> {
  await requireAdmin();

  const { languages } = await readLanguages();
  const codes = languages.map((l) => l.code);

  if (
    !isObj(input) ||
    typeof input.from !== "string" ||
    !codes.includes(input.from) ||
    !Array.isArray(input.items)
  ) {
    return { results: [], error: "failed" };
  }

  const from = input.from;
  const skipContent = input.layoutMode === "custom";
  const items: unknown[] = input.items;
  const results: { lang: string; field: Field; text: string }[] = [];
  let failed = false;
  let total = 0;

  for (const item of items.slice(0, 60)) {
    if (!isObj(item)) continue;
    const { lang, field, text } = item;

    if (typeof lang !== "string" || lang === from || !codes.includes(lang)) {
      continue;
    }
    if (!isField(field) || typeof text !== "string" || !text.trim()) continue;
    if (field === "content" && skipContent) continue;
    // متن‌های خیلی طولانی سهمیه را یک‌جا می‌سوزانند؛ رد می‌شوند
    total += field === "content" ? plainLength(text) : text.length;
    if (text.length > MAX_LEN[field] || total > 30_000) {
      failed = true;
      continue;
    }

    try {
      const translated =
        field === "content"
          ? await translateHtml(text, from, lang)
          : await translateText(text, from, lang);
      results.push({ lang, field, text: translated });
    } catch (e) {
      if (e instanceof QuotaError) return { results, error: "quota" };
      console.error("translate failed", e);
      failed = true;
    }
  }

  return failed ? { results, error: "failed" } : { results };
}