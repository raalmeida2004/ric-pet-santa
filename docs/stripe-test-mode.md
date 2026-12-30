# Buy credits with a Stripe test card

This walks through one pretend purchase on your own computer. Test mode never moves real money.

**Keep the secret keys private.** They go in `.env.local` only. Don't paste them into a chat, an email or GitHub. Git is already told to ignore `.env.local`.

## How the pieces fit

1. You click **Buy 200 Credits**. The app asks Stripe for a payment page and tells Stripe which user is buying.
2. You pay on Stripe's page.
3. Stripe calls the app back at `/api/webhook` to say the payment went through. This call is a *webhook*: one program calling another when something happens.
4. The app checks that the call really came from Stripe, then adds the credits.

Stripe can't reach `localhost` from the internet, so a small program called the Stripe CLI passes the calls along while you test.

## Set up (once)

1. Sign in to the [Stripe Dashboard](https://dashboard.stripe.com/sandboxes) and open a sandbox (Stripe's name for a test area). Stay in that same sandbox for every step below.
2. Go to **More > Product catalog** and click **+Add product**. Name it `200 credits`, choose **One time**, and set the price to **10.00 USD**. Save it.
3. Open the product, find its price, and copy the **price ID**. It starts with `price_`. (The product ID starts with `prod_` and won't work.)
4. Open the [API keys](https://dashboard.stripe.com/apikeys) page and copy the **secret key**. It must start with `sk_test_`.
5. Open `.env.local` in the project folder and fill in these lines. If they are already there, change them instead of adding a second copy:

   ```bash
   STRIPE_SECRET_KEY="sk_test_..."
   PRICE_ID="price_..."
   NEXT_PUBLIC_BASE_URL="http://localhost:3000"
   ```

6. Install the Stripe CLI, then close the terminal and open a new one.

   - Windows (PowerShell): `irm https://cli.stripe.com/install.ps1 | iex`
   - Mac: `curl -fsSL https://cli.stripe.com/install.sh | sh`

7. Run `stripe login`. A browser page opens. Check that the code matches, and choose the same sandbox. If Stripe says CLI access is off, turn it on under [MCP and CLI access](https://dashboard.stripe.com/settings/mcp-and-cli-access).

## Make a test purchase

1. In one terminal, start passing Stripe's calls to the app, and leave it running. Type this as one line:

   ```bash
   stripe listen --events checkout.session.completed,checkout.session.async_payment_succeeded --forward-to localhost:3000/api/webhook
   ```

2. It prints a signing secret that starts with `whsec_`. Put it in `.env.local`:

   ```bash
   STRIPE_WEBHOOK_SECRET="whsec_..."
   ```

3. In a second terminal, in the project folder, run `pnpm install` and then `pnpm dev`. If the app was already running, stop it with Ctrl+C and start it again so it reads the new settings.
4. Open <http://localhost:3000>, sign in with Google, and note the credits on the **Billing** page.
5. Go to **Pricing** and click **Buy 200 Credits**.
6. On Stripe's page, use card `4242 4242 4242 4242`, any future expiry date, any 3-digit CVC, and any ZIP code. Pay.
7. You land back on **Billing**. Click **Refresh** if needed. You should see 200 more credits and one new payment.

## Check that a repeat adds nothing

1. In the `stripe listen` window, find the `checkout.session.completed` line and copy the ID that starts with `evt_`.
2. In another terminal, run `stripe events resend evt_...` with that ID.
3. Refresh **Billing**. The credits must not change. The `pnpm dev` window shows `duplicate session ... skipped`.

## If something goes wrong

| What you see | Likely cause |
| --- | --- |
| `STRIPE_SECRET_KEY is not set` | The key is missing from `.env.local`, or the app wasn't restarted. |
| `STRIPE_SECRET_KEY is a LIVE key` | You copied the real-money key. Use the one that starts with `sk_test_`. |
| `No such price` | `PRICE_ID` belongs to a different sandbox than the secret key, or it is a `prod_` ID. |
| Payment works but no credits, and the `stripe listen` window shows nothing | The CLI is signed in to a different sandbox. Run `stripe login --new-session`. |
| `stripe listen` shows `[400]` | `STRIPE_WEBHOOK_SECRET` doesn't match the one `stripe listen` printed, or the app wasn't restarted. |
| `stripe listen` shows `[500]` | Read the error in the `pnpm dev` window. A missing `STRIPE_WEBHOOK_SECRET` or a database problem are the usual causes. |
| `unknown flag` or an error about `--events` | The Stripe CLI is old. Install it again. |
