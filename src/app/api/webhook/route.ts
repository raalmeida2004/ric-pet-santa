import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { user } from "@/db/schema/auth";
import { getStripe } from "@/lib/billing/stripe";
import { recordPaymentAndGrantCredits } from "@/lib/billing/credits";

const PAYMENT_EVENTS = new Set<Stripe.Event.Type>([
  "checkout.session.completed",
  "checkout.session.async_payment_succeeded",
]);

async function resolveCheckoutUserId(
  checkoutSession: Stripe.Checkout.Session,
): Promise<string | null> {
  const metadataUserId = checkoutSession.metadata?.userId;

  if (metadataUserId) {
    const [account] = await db
      .select({ id: user.id })
      .from(user)
      .where(eq(user.id, metadataUserId))
      .limit(1);

    if (account) {
      return account.id;
    }
  }

  const email =
    checkoutSession.customer_details?.email ?? checkoutSession.customer_email;

  if (!email) {
    return null;
  }

  const [account] = await db
    .select({ id: user.id })
    .from(user)
    .where(eq(user.email, email))
    .limit(1);

  if (account && metadataUserId && account.id !== metadataUserId) {
    console.warn(
      `[webhook] resolved stale checkout userId ${metadataUserId} to ${account.id} by email ${email}.`,
    );
  }

  return account?.id ?? null;
}

// Stripe needs the raw, unparsed body to verify the signature, so we must not
// let any framework body parsing run before us. Reading request.text() gives
// us the exact bytes Stripe signed.
export async function POST(request: Request): Promise<NextResponse> {
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!webhookSecret) {
    console.error("[webhook] STRIPE_WEBHOOK_SECRET is not set.");
    return NextResponse.json({ error: "Webhook not configured." }, { status: 500 });
  }

  const signature = request.headers.get("stripe-signature");
  if (!signature) {
    return NextResponse.json({ error: "Missing signature." }, { status: 400 });
  }

  let stripe: Stripe;
  try {
    stripe = getStripe();
  } catch (error) {
    console.error("[webhook]", (error as Error).message);
    return NextResponse.json({ error: "Webhook not configured." }, { status: 500 });
  }

  const rawBody = await request.text();

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(rawBody, signature, webhookSecret);
  } catch (error) {
    console.error("[webhook] signature verification failed:", error);
    return NextResponse.json(
      { error: `Webhook Error: ${(error as Error).message}` },
      { status: 400 },
    );
  }

  if (PAYMENT_EVENTS.has(event.type)) {
    const checkoutSession = event.data.object as Stripe.Checkout.Session;

    // Card payments are already paid when checkout completes. Slower methods
    // (such as bank debits) complete as "unpaid" and send
    // checkout.session.async_payment_succeeded once the money arrives.
    if (checkoutSession.payment_status === "unpaid") {
      console.log(
        `[webhook] session ${checkoutSession.id} is not paid yet, no credits added.`,
      );
      return NextResponse.json({ received: true });
    }

    // /api/checkout always attaches both of these. Without them, the payment
    // was for something else sold through the same Stripe account.
    const credits = Number(checkoutSession.metadata?.credits);
    if (
      !checkoutSession.metadata?.userId ||
      !Number.isSafeInteger(credits) ||
      credits <= 0
    ) {
      console.warn(
        `[webhook] session ${checkoutSession.id} is not a credit purchase, ignored.`,
      );
      return NextResponse.json({ received: true });
    }

    try {
      const userId = await resolveCheckoutUserId(checkoutSession);

      if (!userId) {
        console.error(
          `[webhook] session ${checkoutSession.id} was paid but has no matching user.`,
        );
        // Acknowledge so Stripe stops retrying an event we can't act on.
        return NextResponse.json({ received: true });
      }

      const newBalance = await recordPaymentAndGrantCredits({
        userId,
        stripeSessionId: checkoutSession.id,
        stripePaymentIntentId:
          typeof checkoutSession.payment_intent === "string"
            ? checkoutSession.payment_intent
            : (checkoutSession.payment_intent?.id ?? null),
        amount: checkoutSession.amount_total ?? 0,
        currency: checkoutSession.currency ?? "usd",
        credits,
      });

      if (newBalance === null) {
        console.log(`[webhook] duplicate session ${checkoutSession.id}, skipped.`);
      } else {
        console.log(
          `[webhook] granted ${credits} credits to user ${userId}, new balance ${newBalance}.`,
        );
      }
    } catch (error) {
      console.error("[webhook] failed to grant credits:", error);
      // Return 500 so Stripe retries delivery.
      return NextResponse.json(
        { error: "Failed to process payment." },
        { status: 500 },
      );
    }
  }

  return NextResponse.json({ received: true });
}
