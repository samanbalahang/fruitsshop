"use client";

import { useActionState, useState } from "react";
import { useT } from "@/components/admin/I18nProvider";
import type { TextKey } from "@/lib/i18n/keys";
import { createPage, translateFields } from "./actions";
import { ImagePicker } from "./ImagePicker";
import { TaxonomyPicker } from "./TaxonomyPicker";
import dynamic from "next/dynamic";

// CKEditor به APIهای مرورگر نیاز دارد، پس فقط سمت کلاینت بارگذاری می‌شود
const RichEditor = dynamic(() => import("./RichEditor"), {
  ssr: false,
  loading: () => (
    <div className="h-80 animate-pulse rounded border border-gray-200 bg-gray-50 dark:border-gray-700 dark:bg-gray-950" />
  ),
});


type Lang = { code: string; name: string; dir: "rtl" | "ltr" };
type Term = { id: number; name: string };
type Field = "title" | "excerpt" | "content";
type Texts = Record<Field, string>;
type Msg = { tone: "ok" | "warn"; key: TextKey };

const FIELDS: Field[] = ["title", "excerpt", "content"];
const LABEL: Record<Field, TextKey> = {
  title: "page.title",
  excerpt: "page.excerpt",
  content: "page.content",
};

const card =
  "rounded-lg border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-900";
const inputCls =
  "w-full rounded border border-gray-200 bg-white px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-900";
const toneCls = {
  ok: "text-green-700 dark:text-green-400",
  warn: "text-amber-700 dark:text-amber-400",
};

const emptyTexts = (): Texts => ({ title: "", excerpt: "", content: "" });
function slugify(value: string) {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s-]/gu, "")
    .replace(/[\s_]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

export function PageForm({
  languages,
  sourceLang,
  categories,
  tags,
  siteUrl,
}: {
  languages: Lang[];
  sourceLang: string;
  categories: Term[];
  tags: Term[];
  siteUrl: string;
}) {
  const t = useT();
  const [state, formAction, pending] = useActionState(createPage, undefined);

  const source = languages.find((l) => l.code === sourceLang) ?? languages[0];
  const targets = languages.filter((l) => l.code !== source.code);
  const ordered = [source, ...targets];

  const [slug, setSlug] = useState("");
  const [slugTouched, setSlugTouched] = useState(false);
  const [status, setStatus] = useState<"draft" | "published">("draft");
  const [active, setActive] = useState(source.code);

  const [texts, setTexts] = useState<Record<string, Texts>>(() =>
    Object.fromEntries(languages.map((l) => [l.code, emptyTexts()]))
  );
  // فیلدهایی که ترجمه خودکار هستند (برای هر زبان)
  const [auto, setAuto] = useState<Record<string, Field[]>>(() =>
    Object.fromEntries(languages.map((l) => [l.code, [] as Field[]]))
  );

  const [catIds, setCatIds] = useState<number[]>([]);
  const [newCats, setNewCats] = useState<string[]>([]);
  const [tagIds, setTagIds] = useState<number[]>([]);
  const [newTags, setNewTags] = useState<string[]>([]);

  const [imageDesktop, setImageDesktop] = useState<string | null>(null);
  const [imageMobile, setImageMobile] = useState<string | null>(null);

  const [translating, setTranslating] = useState(false);
  const [msg, setMsg] = useState<Msg | null>(null);

  const current = languages.find((l) => l.code === active) ?? source;
  const [editorVersion, setEditorVersion] = useState(0);

  function setField(lang: string, field: Field, value: string) {
    setTexts((prev) => ({ ...prev, [lang]: { ...prev[lang], [field]: value } }));

    if (lang !== source.code) {
      // ویرایش دستی، فیلد را از حالت «خودکار» خارج می‌کند
      setAuto((prev) => ({
        ...prev,
        [lang]: prev[lang].filter((f) => f !== field),
      }));
    } else if (field === "title" && !slugTouched) {
      setSlug(slugify(value));
    }
  }

  async function handleTranslate() {
    setMsg(null);

    const src = texts[source.code];
    const items: { lang: string; field: Field; text: string }[] = [];

    for (const l of targets) {
      for (const f of FIELDS) {
        if (!src[f].trim()) continue;
        // فقط فیلد خالی یا قبلاً خودکار؛ ترجمه دستی دست‌نخورده می‌ماند
        if (!texts[l.code][f].trim() || auto[l.code].includes(f)) {
          items.push({ lang: l.code, field: f, text: src[f] });
        }
      }
    }

    if (items.length === 0) {
      setMsg({ tone: "warn", key: "page.translate.nothing" });
      return;
    }

    setTranslating(true);
    try {
      const res = await translateFields({ from: source.code, items });

      if (res.results.length > 0) {
        setTexts((prev) => {
          const next = { ...prev };
          for (const r of res.results) {
            next[r.lang] = { ...next[r.lang], [r.field]: r.text };
          }
          return next;
        });
        setAuto((prev) => {
          const next = { ...prev };
          for (const r of res.results) {
            if (!next[r.lang].includes(r.field)) {
              next[r.lang] = [...next[r.lang], r.field];
            }
          }
          return next;
        });
      }
      if (res.results.length > 0) setEditorVersion((v) => v + 1);
      if (res.error === "quota") {
        setMsg({ tone: "warn", key: "page.translate.quota" });
      } else if (res.error) {
        setMsg({ tone: "warn", key: "page.translate.error" });
      } else {
        setMsg({ tone: "ok", key: "page.translate.done" });
      }
    } catch {
      setMsg({ tone: "warn", key: "page.translate.error" });
    } finally {
      setTranslating(false);
    }
  }

  const payload = JSON.stringify({
    slug,
    status,
    texts,
    auto,
    categoryIds: catIds,
    newCategories: newCats,
    tagIds,
    newTags,
    imageDesktop,
    imageMobile,
  });

  function badge(lang: string, field: Field) {
    if (lang === source.code || !texts[lang][field].trim()) return null;
    return auto[lang].includes(field)
      ? t("page.badge.auto")
      : t("page.badge.manual");
  }

  const base = siteUrl.replace(/\/$/, "");

  return (
    <form
      action={formAction}
      className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]"
    >
      <input type="hidden" name="payload" value={payload} />
      {/* نوار بالای فرم: روی هر دو ستون کشیده می‌شود */}
      <div className="flex lg:col-span-2">
        <button
          type="button"
          className="flex items-center justify-center gap-2 rounded border border-gray-200 bg-white px-4 py-2 text-sm hover:bg-gray-100 dark:border-gray-700 dark:bg-gray-900 dark:hover:bg-gray-800 cursor-pointer w-full text-center"
        >
          <span>🎨</span>
          {t("page.customDesign")}
        </button>
      </div>

      {/* ستون اصلی */}
      <div className="space-y-4">
        <section className={`${card} space-y-2`}>
          <label htmlFor="slug" className="text-sm font-bold">
            {t("page.slug")}
          </label>
          <div className="flex items-center gap-2" dir="ltr">
            <p className="text-xs text-gray-500 dark:text-gray-400">
              <span dir="ltr" className="inline-block">
                /{active}/
              </span>
            </p>

            <input
              id="slug"
              dir="ltr"
              value={slug}
              maxLength={100}
              onChange={(e) => {
                setSlugTouched(true);
                setSlug(
                  e.target.value
                    .toLowerCase()
                    .replace(/[^a-z0-9-]/g, "")
                );
              }}
              className={inputCls}
            />
          </div>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            {t("page.slugHint")}
          </p>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            {t("page.urlPreview")}:{" "}
            <span dir="ltr" className="inline-block">
              {base}/{active}/{slug || "..."}
            </span>
          </p>
        </section>

        <section className={card}>
          <div className="mb-4 flex flex-wrap gap-1 border-b border-gray-200 dark:border-gray-700">
            {ordered.map((l) => (
              <button
                key={l.code}
                type="button"
                onClick={() => setActive(l.code)}
                className={`rounded-t px-4 py-2 text-sm ${active === l.code
                  ? "border-b-2 border-green-600 font-bold text-green-700 dark:text-green-400"
                  : "text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800"
                  }`}
              >
                {l.name}
                {l.code === source.code && (
                  <span className="ms-1 text-xs">({t("page.langSource")})</span>
                )}
              </button>
            ))}
          </div>

          <div className="space-y-4">
            {FIELDS.map((f) => {
              const b = badge(active, f);
              const common = {
                id: `f-${f}`,
                dir: current.dir,
                lang: current.code,
                value: texts[active][f],
                className: inputCls,
              };

              return (
                <div key={`${active}-${f}`} className="space-y-1">
                  <div className="flex items-center gap-2 text-sm">
                    <label htmlFor={`f-${f}`}>{t(LABEL[f])}</label>
                    {b && (
                      <span className="rounded bg-gray-100 px-1.5 py-0.5 text-xs dark:bg-gray-800">
                        {b}
                      </span>
                    )}
                  </div>

                  {f === "title" && (
                    <input
                      {...common}
                      maxLength={200}
                      onChange={(e) => setField(active, f, e.target.value)}
                    />
                  )}
                  {f === "excerpt" && (
                    <textarea
                      {...common}
                      rows={3}
                      maxLength={600}
                      onChange={(e) => setField(active, f, e.target.value)}
                    />
                  )}
                  {f === "content" && (
                    <RichEditor
                      key={`${active}-${editorVersion}`}
                      initialValue={texts[active].content}
                      dir={current.dir}
                      lang={current.code}
                      onChange={(html) => setField(active, "content", html)}
                    />
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* ستون کناری (در پنل راست‌چین سمت چپ می‌افتد) */}
      <aside className="space-y-4">
        <section className={card}>
          <h2 className="mb-3 font-bold">{t("page.publish")}</h2>

          <div className="space-y-2 text-sm">
            <select
              value={status}
              onChange={(e) =>
                setStatus(e.target.value as "draft" | "published")
              }
              className={inputCls}
            >
              <option value="draft">
                {t("page.status.draft")}
              </option>
              <option value="published">
                {t("page.status.published")}
              </option>
            </select>
          </div>

          {state?.error && (
            <p className="mt-3 text-sm text-red-600 dark:text-red-400">
              {t(state.error)}
            </p>
          )}

          <button
            type="submit"
            disabled={pending}
            className="mt-3 w-full rounded bg-green-600 py-2 text-sm text-white disabled:opacity-50"
          >
            {t("page.save")}
          </button>
        </section>

        <section className={`${card} space-y-4`}>
          <TaxonomyPicker
            title={t("page.categories")}
            items={categories}
            selectedIds={catIds}
            newNames={newCats}
            onChange={(ids, names) => {
              setCatIds(ids);
              setNewCats(names);
            }}
          />
          <TaxonomyPicker
            title={t("page.tags")}
            items={tags}
            selectedIds={tagIds}
            newNames={newTags}
            onChange={(ids, names) => {
              setTagIds(ids);
              setNewTags(names);
            }}
          />
        </section>

        <section className={`${card} space-y-4`}>
          <ImagePicker
            label={t("page.imageDesktop")}
            hint={t("page.imageDesktopHint")}
            value={imageDesktop}
            onChange={setImageDesktop}
            shapeCls="aspect-[3/1] w-full"
          />
          <ImagePicker
            label={t("page.imageMobile")}
            hint={t("page.imageMobileHint")}
            value={imageMobile}
            onChange={setImageMobile}
            shapeCls="aspect-[3/4] w-36"
          />
        </section>

        <section className={`${card} space-y-2`}>
          <h2 className="font-bold">{t("page.translate.title")}</h2>

          {targets.length === 0 ? (
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {t("page.translate.noTargets")}
            </p>
          ) : (
            <>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                {t("page.translate.info")}
              </p>
              <p className="text-xs" dir="ltr">
                {source.name} ➜ {targets.map((l) => l.name).join(", ")}
              </p>
              <button
                type="button"
                onClick={handleTranslate}
                disabled={translating}
                className="w-full rounded border border-gray-200 py-2 text-sm hover:bg-gray-100 disabled:opacity-50 dark:border-gray-700 dark:hover:bg-gray-800"
              >
                {translating
                  ? t("page.translate.running")
                  : t("page.translate.button")}
              </button>
              {msg && (
                <p className={`text-sm ${toneCls[msg.tone]}`}>{t(msg.key)}</p>
              )}
            </>
          )}
        </section>
      </aside>
    </form>
  );
}