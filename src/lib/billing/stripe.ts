import Stripe from "stripe";

let client: Stripe | undefined;

/**
 * Returns the shared Stripe client, creating it on first use.
 *
 * It is not created when the file loads because `new Stripe("")` throws. That
 * used to crash the checkout and webhook routes, and `pnpm build`, with a
 * confusing message whenever STRIPE_SECRET_KEY was missing.
 */
export function getStripe(): Stripe {
  if (client) return client;

  const secretKey = process.env.STRIPE_SECRET_KEY?.trim();
  if (!secretKey) {
    throw new Error(
      "STRIPE_SECRET_KEY is not set. Add your Stripe test key to .env.local and restart the server.",
    );
  }

  // Safety net: a live key on a developer's machine would charge real cards.
  if (
    process.env.NODE_ENV === "development" &&
    /^(sk|rk)_live_/.test(secretKey)
  ) {
    throw new Error(
      "STRIPE_SECRET_KEY is a LIVE key. Use a test key (sk_test_...) for local development.",
    );
  }

  client = new Stripe(secretKey, { typescript: true });
  return client;
}
