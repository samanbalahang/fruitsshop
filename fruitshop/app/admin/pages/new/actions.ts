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
import { QuotaError, translateHtml, translateText } from "@/lib/translate";
import type { TextKey } from "@/lib/i18n/keys";

const FIELDS = ["title", "excerpt", "content"] as const;
type Field = (typeof FIELDS)[number];
type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0];

const MAX_LEN: Record<Field, number> = {
  title: 200,
  excerpt: 600,
  content: 500_000,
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

export async function createPage(
  _prev: State,
  formData: FormData
): Promise<State> {
  await requireAdmin();

  let data: unknown;
  try {
    data = JSON.parse(String(formData.get("payload") ?? ""));
  } catch {
    return { error: "page.err.generic" };
  }
  if (!isObj(data)) return { error: "page.err.generic" };

  const { default: sourceLang, languages } = await readLanguages();

  const slug =
    typeof data.slug === "string" ? data.slug.trim().toLowerCase() : "";
  if (slug.length > 100 || !SLUG_RE.test(slug)) {
    return { error: "page.err.slug" };
  }

  const status = data.status === "published" ? "published" : "draft";
  const texts = isObj(data.texts) ? data.texts : {};
  const autoRaw = isObj(data.auto) ? data.auto : {};

  const rows = languages.map(({ code }) => {
    const rawText = texts[code];
    const src = isObj(rawText) ? rawText : {};
    const values = {
      title: str(src.title, MAX_LEN.title),
      excerpt: str(src.excerpt, MAX_LEN.excerpt),
      content: typeof src.content === "string" ? src.content : "",
    };

    const rawAuto = autoRaw[code];
    const autoFields =
      code !== sourceLang && Array.isArray(rawAuto)
        ? FIELDS.filter((f) => rawAuto.includes(f) && values[f])
        : [];

    return { lang: code, ...values, autoFields };
  });
  if (rows.some((r) => r.content.length > MAX_LEN.content)) {
    return { error: "page.err.contentTooLong" };
  }

  const source = rows.find((r) => r.lang === sourceLang);
  if (!source || !source.title.trim()) return { error: "page.err.title" };

  const keep = rows.filter(
    (r) => r.lang === sourceLang || r.title || r.excerpt || r.content
  );

  const [exists] = await db
    .select({ id: pages.id })
    .from(pages)
    .where(eq(pages.slug, slug))
    .limit(1);
  if (exists) return { error: "page.err.slugExists" };

  try {
    await db.transaction(async (tx) => {
      const [page] = await tx
        .insert(pages)
        .values({
          slug,
          status,
          sourceLang,
          imageDesktop: image(data.imageDesktop),
          imageMobile: image(data.imageMobile),
          publishedAt: status === "published" ? new Date() : null,
        })
        .returning({ id: pages.id });

      await tx
        .insert(pageTranslations)
        .values(keep.map((r) => ({ pageId: page.id, ...r })));

      const catIds = await resolveCategoryIds(
        tx,
        idList(data.categoryIds),
        nameList(data.newCategories)
      );
      if (catIds.length) {
        await tx
          .insert(pageCategories)
          .values(catIds.map((categoryId) => ({ pageId: page.id, categoryId })));
      }

      const tagIds = await resolveTagIds(
        tx,
        idList(data.tagIds),
        nameList(data.newTags)
      );
      if (tagIds.length) {
        await tx
          .insert(pageTags)
          .values(tagIds.map((tagId) => ({ pageId: page.id, tagId })));
      }
    });
  } catch (e) {
    if (isUniqueViolation(e)) return { error: "page.err.slugExists" };
    console.error("createPage failed", e);
    return { error: "page.err.generic" };
  }

  redirect(`/admin/pages/new?saved=${encodeURIComponent(slug)}`);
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
  const results: { lang: string; field: Field; text: string }[] = [];
  let failed = false;
  let total = 0;

  for (const item of input.items.slice(0, 60)) {
    if (!isObj(item)) continue;
    const { lang, field, text } = item;

    if (typeof lang !== "string" || lang === from || !codes.includes(lang)) {
      continue;
    }
    if (!isField(field) || typeof text !== "string" || !text.trim()) continue;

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