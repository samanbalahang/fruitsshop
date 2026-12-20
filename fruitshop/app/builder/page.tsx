import { cookies } from "next/headers";
import { requireAdmin } from "@/lib/session";
import { getAdminI18n } from "@/lib/i18n/server";
import { BuilderShell } from "@/components/builder/BuilderShell";

export default async function BuilderPage() {
  await requireAdmin();

  const { lang, dir, texts } = await getAdminI18n();
  const theme =
    (await cookies()).get("admin-theme")?.value === "dark" ? "dark" : "light";

  return <BuilderShell lang={lang} dir={dir} theme={theme} texts={texts} />;
}
