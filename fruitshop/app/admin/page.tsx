import { eq } from "drizzle-orm";
import { requireAdmin } from "@/lib/session";
import { db } from "@/db";
import { users } from "@/db/schema";
import { getT } from "@/lib/i18n/server";



export default async function AdminPage() {
  const session = await requireAdmin();
  const t = await getT();

  const [user] = await db
    .select({ email: users.email })
    .from(users)
    .where(eq(users.id, session.userId))
    .limit(1);

  return (
    <div>
      <h1 className="text-2xl font-bold">{t("dashboard.title")}</h1>
      <p className="mt-2">
        {t("dashboard.welcome")} <span dir="ltr">{user?.email}</span>
      </p>
    </div>
  );
}
