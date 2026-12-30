import { eq } from "drizzle-orm";
import { db } from "@/db";
import { user } from "@/db/schema/auth";
import { getServerSession } from "@/lib/auth/get-session";

// Set by hand in the database; nobody can give it to themselves on the site.
export const OWNER_ROLE = "owner";

/** Whether the signed-in person owns the shop. Server only. */
export async function isOwner(): Promise<boolean> {
  const session = await getServerSession();
  if (!session?.user) return false;
  const [account] = await db
    .select({ role: user.role })
    .from(user)
    .where(eq(user.id, session.user.id))
    .limit(1);
  return account?.role === OWNER_ROLE;
}
