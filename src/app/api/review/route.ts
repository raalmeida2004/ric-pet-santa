import { randomUUID } from "crypto";
import { and, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/db";
import { generationTask } from "@/db/schema/generation";
import { review } from "@/db/schema/review";
import { getServerSession } from "@/lib/auth/get-session";

const bodySchema = z.object({
  rating: z.number().int().min(1).max(5),
  comment: z.string().trim().min(1).max(1000),
  displayName: z.string().trim().min(1).max(40),
  mayPublish: z.boolean(),
});

// The signed-in customer's own review, so the form can be filled in for changes.
export async function GET(): Promise<NextResponse> {
  const session = await getServerSession();
  if (!session?.user) {
    return NextResponse.json({ error: "Please log in first." }, { status: 401 });
  }

  const [mine] = await db
    .select({
      rating: review.rating,
      comment: review.comment,
      displayName: review.displayName,
      mayPublish: review.mayPublish,
      reply: review.reply,
    })
    .from(review)
    .where(eq(review.userId, session.user.id))
    .limit(1);
  return NextResponse.json({ review: mine ?? null });
}

export async function POST(request: Request): Promise<NextResponse> {
  const session = await getServerSession();
  if (!session?.user) {
    return NextResponse.json({ error: "Please log in first." }, { status: 401 });
  }

  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please pick a star rating, write a few words, and add a name." },
      { status: 400 },
    );
  }

  const userId = session.user.id;
  // Deleting a portrait later doesn't remove the review.
  const [[portrait], [mine]] = await Promise.all([
    db
      .select({ id: generationTask.id })
      .from(generationTask)
      .where(
        and(
          eq(generationTask.userId, userId),
          eq(generationTask.status, "success"),
        ),
      )
      .limit(1),
    db.select({ id: review.id }).from(review).where(eq(review.userId, userId)).limit(1),
  ]);
  if (!portrait && !mine) {
    return NextResponse.json(
      { error: "Please make a portrait first, then tell us what you think." },
      { status: 403 },
    );
  }

  await db
    .insert(review)
    .values({ id: randomUUID(), userId, ...parsed.data })
    .onConflictDoUpdate({
      target: review.userId,
      // A changed review has to be approved again before it can be shown.
      set: { ...parsed.data, approved: false, updatedAt: new Date() },
    });
  return NextResponse.json({ ok: true });
}
