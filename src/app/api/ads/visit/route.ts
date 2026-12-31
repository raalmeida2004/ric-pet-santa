import { eq, sql } from "drizzle-orm";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/db";
import { ad } from "@/db/schema/ads";
import { AD_COOKIE, AD_COOKIE_DAYS, adNameSchema } from "@/lib/ads/config";
import { isOwner } from "@/lib/auth/owner";

const bodySchema = z.object({ ad: adNameSchema });

// Someone arrived through an ad link. The latest ad gets the credit for a sign-up.
export async function POST(request: Request): Promise<NextResponse> {
  const done = NextResponse.json({ ok: true });
  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return done;

  const name = parsed.data.ad;
  // Don't count the same person twice, or the owner trying out a link.
  if ((await cookies()).get(AD_COOKIE)?.value === name) return done;
  try {
    if (await isOwner()) return done;
    const [counted] = await db
      .update(ad)
      .set({ visits: sql`${ad.visits} + 1` })
      .where(eq(ad.name, name))
      .returning({ name: ad.name });
    if (!counted) return done; // Not one of the owner's ads
  } catch (error) {
    console.error("[ads] could not count a visit:", error);
    return done;
  }

  done.cookies.set(AD_COOKIE, name, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: AD_COOKIE_DAYS * 24 * 60 * 60,
    path: "/",
  });
  return done;
}
