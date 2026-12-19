import { Suspense } from "react";
import { cookies } from "next/headers";
import { eq } from "drizzle-orm";
import { requireAdmin } from "@/lib/session";
import { db } from "@/db";
import { users } from "@/db/schema";
import { getAdminI18n } from "@/lib/i18n/server";
import { AdminFrame } from "@/components/admin/AdminFrame";

async function AdminShell({ children }: { children: React.ReactNode }) {
  const session = await requireAdmin();

  const [user] = await db
    .select({ email: users.email })
    .from(users)
    .where(eq(users.id, session.userId))
    .limit(1);

  const theme =
    (await cookies()).get("admin-theme")?.value === "dark" ? "dark" : "light";
  const { lang, dir, languages, texts } = await getAdminI18n();

  return (
    <AdminFrame
      email={user?.email ?? ""}
      initialTheme={theme}
      lang={lang}
      dir={dir}
      languages={languages.map(({ code, name }) => ({ code, name }))}
      texts={texts}
    >
      {children}
    </AdminFrame>
  );
}

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense fallback={<p className="p-6">...</p>}>
      <AdminShell>{children}</AdminShell>
    </Suspense>
  );
}