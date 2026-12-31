import { countDistinct, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { ad, userAd } from "@/db/schema/ads";
import { giftCode, giftCodeRedemption, payment } from "@/db/schema/billing";
import { isRealSale } from "@/lib/billing/real-sale";
import { adLink } from "./config";

const sales = (userId: unknown, after?: unknown) => sql<number>`(
  select coalesce(sum(${payment.amount}), 0) from ${payment}
  where ${payment.userId} = ${userId} and ${payment.currency} = 'usd' and ${isRealSale}
  ${after ? sql`and ${payment.createdAt} >= ${after}` : sql``}
)`;

/** What each ad brought in. Money is in US cents. */
export async function getAdReport() {
  const amount = sales(userAd.userId);
  const rows = await db
    .select({
      name: ad.name,
      costCents: ad.costCents,
      visits: ad.visits,
      signups: countDistinct(userAd.userId),
      buyers: sql<number>`count(*) filter (where ${amount} > 0)`.mapWith(Number),
      salesCents: sql<number>`coalesce(sum(${amount}), 0)`.mapWith(Number),
    })
    .from(ad)
    .leftJoin(userAd, eq(userAd.adName, ad.name))
    .groupBy(ad.name)
    .orderBy(ad.createdAt);
  return rows.map((row) => ({ ...row, link: adLink(row.name) }));
}

/** What people bought after using each gift code. Money is in US cents. */
export async function getGiftReport() {
  const amount = sales(giftCodeRedemption.userId, giftCodeRedemption.createdAt);
  return db
    .select({
      code: giftCode.code,
      credits: giftCode.credits,
      maxUses: giftCode.maxUses,
      used: countDistinct(giftCodeRedemption.userId),
      buyers: sql<number>`count(*) filter (where ${amount} > 0)`.mapWith(Number),
      salesCents: sql<number>`coalesce(sum(${amount}), 0)`.mapWith(Number),
    })
    .from(giftCode)
    .leftJoin(giftCodeRedemption, eq(giftCodeRedemption.giftCodeId, giftCode.id))
    .groupBy(giftCode.id)
    .orderBy(giftCode.createdAt);
}
