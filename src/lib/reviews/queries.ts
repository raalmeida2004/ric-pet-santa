import { and, desc, eq, ne, sql } from "drizzle-orm";
import { db } from "@/db";
import { user } from "@/db/schema/auth";
import { giftCodeRedemption } from "@/db/schema/billing";
import { review } from "@/db/schema/review";
import { OWNER_ROLE } from "@/lib/auth/owner";

const byOwner = sql<boolean>`${user.role} = ${OWNER_ROLE}`;
// Readers should know when a reviewer was given something for free.
const gotFreeCredits = sql<boolean>`exists (
  select 1 from ${giftCodeRedemption} where ${giftCodeRedemption.userId} = ${review.userId}
)`;

/** Reviews anyone may see: the customer said yes and the owner approved it. */
export function getPublicReviews() {
  return db
    .select({
      id: review.id,
      rating: review.rating,
      comment: review.comment,
      displayName: review.displayName,
      reply: review.reply,
      gotFreeCredits,
    })
    .from(review)
    .innerJoin(user, eq(user.id, review.userId))
    .where(and(eq(review.mayPublish, true), eq(review.approved, true), ne(user.role, OWNER_ROLE)))
    .orderBy(desc(review.updatedAt))
    .limit(12);
}

/** Every review, for the owner's report. */
export function getAllReviews() {
  return db
    .select({
      id: review.id,
      rating: review.rating,
      comment: review.comment,
      displayName: review.displayName,
      mayPublish: review.mayPublish,
      approved: review.approved,
      reply: review.reply,
      updatedAt: review.updatedAt,
      byOwner,
      gotFreeCredits,
    })
    .from(review)
    .innerJoin(user, eq(user.id, review.userId))
    .orderBy(desc(review.updatedAt))
    .limit(50);
}
