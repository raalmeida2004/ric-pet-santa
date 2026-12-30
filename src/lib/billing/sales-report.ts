import { and, count, countDistinct, desc, eq, like, ne, not, sql, sum } from "drizzle-orm";
import { db } from "@/db";
import { user } from "@/db/schema/auth";
import { creditTransaction, payment } from "@/db/schema/billing";
import { generationTask } from "@/db/schema/generation";
import { review } from "@/db/schema/review";
import { themeNewsSignup } from "@/db/schema/theme-news";
import { OWNER_ROLE } from "@/lib/auth/owner";
import { lookName } from "./usage";

const DAYS = 30;

// Stripe marks practice payments in the session id, so they never count as sales.
const isTestPayment = like(payment.stripeSessionId, "cs\\_test\\_%");
const isRealSale = and(eq(payment.status, "completed"), not(isTestPayment));

export async function getSalesReport(now: Date = new Date()) {
  const since = new Date(now.getTime() - DAYS * 24 * 60 * 60 * 1000);
  const recentSale = sql`${payment.createdAt} >= ${since.toISOString()}::timestamp`;

  const [totals, [buyers], [tests], [customers], latest, usage, reviews, newsEmails] = await Promise.all([
    db
      .select({
        currency: payment.currency,
        sales: count(),
        amount: sum(payment.amount).mapWith(Number),
        recentSales: sql<number>`count(*) filter (where ${recentSale})`.mapWith(Number),
        recentAmount:
          sql<number>`coalesce(sum(${payment.amount}) filter (where ${recentSale}), 0)`.mapWith(Number),
      })
      .from(payment)
      .where(isRealSale)
      .groupBy(payment.currency)
      .orderBy(payment.currency),
    db.select({ n: countDistinct(payment.userId) }).from(payment).where(isRealSale),
    db.select({ n: count() }).from(payment).where(isTestPayment),
    db.select({ n: count() }).from(user).where(ne(user.role, OWNER_ROLE)),
    db
      .select({
        id: payment.id,
        name: user.name,
        amount: payment.amount,
        currency: payment.currency,
        credits: payment.credits,
        createdAt: payment.createdAt,
      })
      .from(payment)
      .innerJoin(user, eq(user.id, payment.userId))
      .where(isRealSale)
      .orderBy(desc(payment.createdAt))
      .limit(10),
    // One credit charge per finished portrait. These rows stay when a portrait is deleted.
    db
      .select({
        outfitId: generationTask.outfitId,
        description: creditTransaction.description,
        byOwner: sql<boolean>`${user.role} = ${OWNER_ROLE}`.as("by_owner"),
        byBuyer: sql<boolean>`exists (
          select 1 from ${payment}
          where ${payment.userId} = ${creditTransaction.userId} and ${isRealSale}
        )`.as("by_buyer"),
        n: count(),
      })
      .from(creditTransaction)
      .innerJoin(user, eq(user.id, creditTransaction.userId))
      .leftJoin(generationTask, eq(generationTask.id, creditTransaction.generationTaskId))
      .where(eq(creditTransaction.type, "usage"))
      .groupBy(
        generationTask.outfitId,
        creditTransaction.description,
        sql`by_owner`,
        sql`by_buyer`,
      ),
    db
      .select({
        id: review.id,
        rating: review.rating,
        comment: review.comment,
        displayName: review.displayName,
        mayPublish: review.mayPublish,
        updatedAt: review.updatedAt,
      })
      .from(review)
      .orderBy(desc(review.updatedAt))
      .limit(50),
    // null means the list can't be read, usually because its table isn't added yet.
    db
      .select({ email: themeNewsSignup.email })
      .from(themeNewsSignup)
      .orderBy(desc(themeNewsSignup.createdAt))
      .then((rows) => rows.map((row) => row.email))
      .catch(() => null),
  ]);

  const looks = new Map<string, { name: string; portraits: number; byBuyers: number }>();
  let ownerPortraits = 0;
  for (const row of usage) {
    if (row.byOwner) {
      ownerPortraits += row.n;
      continue;
    }
    const name = lookName(row.outfitId, row.description) ?? "Not recorded";
    const look = looks.get(name) ?? { name, portraits: 0, byBuyers: 0 };
    look.portraits += row.n;
    if (row.byBuyer) look.byBuyers += row.n;
    looks.set(name, look);
  }

  return {
    days: DAYS,
    totals,
    buyers: buyers.n,
    testPayments: tests.n,
    customers: customers.n,
    latest,
    looks: [...looks.values()].sort(
      (a, b) => b.portraits - a.portraits || a.name.localeCompare(b.name),
    ),
    ownerPortraits,
    reviews,
    newsEmails,
  };
}

export type SalesReport = Awaited<ReturnType<typeof getSalesReport>>;
