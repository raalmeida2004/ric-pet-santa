import { randomUUID } from "crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/db";
import { themeNewsSignup } from "@/db/schema/theme-news";

const bodySchema = z.object({
  email: z.string().trim().toLowerCase().max(254).email(),
  // A hidden box people never see. Only spam programs fill it in.
  website: z.string().optional(),
});

// Open to everyone, no account needed.
export async function POST(request: Request): Promise<NextResponse> {
  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
  }

  if (!parsed.data.website) {
    try {
      await db
        .insert(themeNewsSignup)
        .values({ id: randomUUID(), email: parsed.data.email })
        .onConflictDoNothing();
    } catch {
      // Don't log the error itself: it contains the person's email address.
      console.error("[theme-news] could not save a signup. Is the theme_news_signup table there?");
      return NextResponse.json({ error: "Could not sign you up. Please try again later." }, { status: 500 });
    }
  }
  // Same answer for a repeat, so nobody can check whose address is on the list.
  return NextResponse.json({ ok: true });
}
