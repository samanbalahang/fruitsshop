import { asc } from "drizzle-orm";
import { db } from "@/db";
import { categories, tags } from "@/db/schema";
import { requireAdmin } from "@/lib/session";
import { getT } from "@/lib/i18n/server";
import { readLanguages } from "@/lib/i18n/store";
import { PageForm } from "./PageForm";
import { Suspense } from "react";

function PageLoader() {
  return (
    <div className="flex min-h-100 items-center justify-center">
      <div className="h-10 w-10 animate-spin rounded-full border-4 border-gray-200 border-t-blue-600" />
    </div>
  );
}

export default function NewPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string }>;
}) {
  return (
    <Suspense fallback={<PageLoader />}>
      <NewPageContent searchParams={searchParams} />
    </Suspense>
  );
}

async function NewPageContent({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string }>;
}) {
  await requireAdmin();

  const t = await getT();
  const { saved } = await searchParams;
  const { default: sourceLang, languages } = await readLanguages();

  const [cats, tgs] = await Promise.all([
    db.select().from(categories).orderBy(asc(categories.name)),
    db.select().from(tags).orderBy(asc(tags.name)),
  ]);

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">{t("page.new.title")}</h1>

      {saved && (
        <p className="rounded bg-green-100 px-3 py-2 text-sm text-green-800 dark:bg-green-900/40 dark:text-green-300">
          {t("page.saved")}: <span dir="ltr">{saved}</span>
        </p>
      )}

      <PageForm
        key={saved ?? "new"}
        languages={languages}
        sourceLang={sourceLang}
        categories={cats.map(({ id, name }) => ({ id, name }))}
        tags={tgs.map(({ id, name }) => ({ id, name }))}
        siteUrl={process.env.SITE_URL ?? "siteurl"}
      />
    </div>
  );
}