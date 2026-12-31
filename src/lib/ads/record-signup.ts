import { eq } from "drizzle-orm";
import { db } from "@/db";
import { ad, userAd } from "@/db/schema/ads";
import { AD_COOKIE, adNameSchema } from "./config";

/** Notes which ad brought a new account. Never throws, so it can't block a sign-up. */
export async function recordAdSignup(userId: string, cookieHeader?: string | null) {
  const value = cookieHeader?.match(new RegExp(`(?:^|;\\s*)${AD_COOKIE}=([^;]*)`))?.[1];
  const name = adNameSchema.safeParse(value);
  if (!name.success) return;
  try {
    const [found] = await db.select({ name: ad.name }).from(ad).where(eq(ad.name, name.data)).limit(1);
    if (found) await db.insert(userAd).values({ userId, adName: found.name }).onConflictDoNothing();
  } catch (error) {
    console.error("[ads] could not note which ad brought a new account:", error);
  }
}
