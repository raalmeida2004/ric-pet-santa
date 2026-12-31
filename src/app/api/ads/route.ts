import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/db";
import { ad } from "@/db/schema/ads";
import { adNameSchema } from "@/lib/ads/config";
import { isOwner } from "@/lib/auth/owner";

const bodySchema = z.object({
  name: adNameSchema,
  cost: z.number().min(0).max(100_000), // Dollars
});

// The owner adds an ad, or saves a new cost for one that is already there.
export async function POST(request: Request): Promise<NextResponse> {
  if (!(await isOwner())) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Use letters, numbers and dashes for the name, with no spaces, and a cost of 0 or more." },
      { status: 400 },
    );
  }

  const costCents = Math.round(parsed.data.cost * 100);
  await db
    .insert(ad)
    .values({ name: parsed.data.name, costCents })
    .onConflictDoUpdate({ target: ad.name, set: { costCents } });
  return NextResponse.json({ ok: true });
}
