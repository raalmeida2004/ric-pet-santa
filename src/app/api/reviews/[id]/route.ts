import { and, eq, inArray, ne } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/db";
import { user } from "@/db/schema/auth";
import { review } from "@/db/schema/review";
import { isOwner, OWNER_ROLE } from "@/lib/auth/owner";

const bodySchema = z.union([
  // `comment` is the text the owner was looking at when they approved it.
  z.object({ approved: z.literal(true), comment: z.string() }).strict(),
  z.object({ approved: z.literal(false) }).strict(),
  z.object({ reply: z.string().trim().max(1000) }).strict(),
]);

// The owner shows or hides a review, or answers it.
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
): Promise<NextResponse> {
  if (!(await isOwner())) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Please keep your reply under 1,000 letters." }, { status: 400 });
  }
  const body = parsed.data;
  const thisOne = eq(review.id, (await params).id);

  if ("approved" in body && body.approved) {
    // Only with the customer's OK, never the owner's own review, and never
    // wording that changed since the owner read it.
    const customers = db.select({ id: user.id }).from(user).where(ne(user.role, OWNER_ROLE));
    const [shown] = await db
      .update(review)
      .set({ approved: true })
      .where(
        and(
          thisOne,
          eq(review.mayPublish, true),
          eq(review.comment, body.comment),
          inArray(review.userId, customers),
        ),
      )
      .returning({ id: review.id });
    return shown
      ? NextResponse.json({ ok: true })
      : NextResponse.json(
          { error: "This review can't be shown, or the customer just changed it. Reload the page and look again." },
          { status: 409 },
        );
  }

  const [saved] = await db
    .update(review)
    .set("reply" in body ? { reply: body.reply || null } : { approved: false })
    .where(thisOne)
    .returning({ id: review.id });
  return saved
    ? NextResponse.json({ ok: true })
    : NextResponse.json({ error: "That review is gone. Reload the page." }, { status: 404 });
}
