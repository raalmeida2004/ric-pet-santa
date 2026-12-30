// Tests for buying credits, from /api/checkout through /api/webhook.
//
// Nothing here talks to Stripe or to a real database. The keys below are
// made up, webhooks are signed locally with the fake secret, and the database
// is an in-memory Postgres built from the files in /drizzle.
import { PGlite } from "@electric-sql/pglite";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import type Stripe from "stripe";
import {
  afterAll,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";
import * as schema from "@/db/schema";

const mocks = vi.hoisted(() => ({
  db: undefined as unknown,
  session: null as { user: { id: string; email: string } } | null,
}));

vi.mock("@/db", () => ({
  get db() {
    return mocks.db;
  },
}));
vi.mock("@/lib/auth/get-session", () => ({
  getServerSession: async () => mocks.session,
}));

import { POST as checkoutPost } from "@/app/api/checkout/route";
import { POST as webhookPost } from "@/app/api/webhook/route";
import { getStripe } from "@/lib/billing/stripe";

const WEBHOOK_SECRET = "whsec_fake_for_tests";
const RICK = { id: "user_rick", email: "rick@example.com" };
const OTHER = { id: "user_other", email: "other@example.com" };

const pglite = new PGlite();
const db = drizzle(pglite, { schema });

beforeAll(async () => {
  vi.stubEnv("STRIPE_SECRET_KEY", "sk_test_fake_for_tests");
  vi.stubEnv("STRIPE_WEBHOOK_SECRET", WEBHOOK_SECRET);
  vi.stubEnv("PRICE_ID", "price_fake");
  vi.stubEnv("NEXT_PUBLIC_BASE_URL", "http://localhost:3000");
  vi.spyOn(console, "log").mockImplementation(() => {});
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.spyOn(console, "error").mockImplementation(() => {});
  mocks.db = db;
  await migrate(db, { migrationsFolder: "./drizzle" });
});

afterAll(async () => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
  await pglite.close();
});

beforeEach(async () => {
  mocks.session = { user: RICK };
  await db.delete(schema.creditTransaction);
  await db.delete(schema.payment);
  await db.delete(schema.user);
  await db.insert(schema.user).values(
    [RICK, OTHER].map((u) => ({
      ...u,
      name: u.id,
      emailVerified: true,
      gender: false,
    })),
  );
});

function paidSession(overrides: Record<string, unknown> = {}) {
  return {
    id: "cs_test_1",
    object: "checkout.session",
    payment_status: "paid",
    payment_intent: "pi_test_1",
    amount_total: 1000,
    currency: "usd",
    customer_email: RICK.email,
    metadata: { userId: RICK.id, credits: "200" },
    ...overrides,
  };
}

function webhookRequest(
  session: Record<string, unknown>,
  {
    type = "checkout.session.completed",
    eventId = "evt_test_1",
    secret = WEBHOOK_SECRET,
  } = {},
) {
  const payload = JSON.stringify({
    id: eventId,
    object: "event",
    type,
    data: { object: session },
  });
  const signature = getStripe().webhooks.generateTestHeaderString({
    payload,
    secret,
  });
  return new Request("http://localhost:3000/api/webhook", {
    method: "POST",
    headers: { "stripe-signature": signature },
    body: payload,
  });
}

async function creditsOf(userId: string) {
  const [row] = await db
    .select({ credits: schema.user.credits })
    .from(schema.user)
    .where(eq(schema.user.id, userId));
  return row.credits;
}

async function expectSinglePurchase() {
  expect(await creditsOf(RICK.id)).toBe(200);
  expect(await db.select().from(schema.payment)).toHaveLength(1);
  expect(await db.select().from(schema.creditTransaction)).toHaveLength(1);
}

async function expectNoPurchase() {
  expect(await creditsOf(RICK.id)).toBe(0);
  expect(await creditsOf(OTHER.id)).toBe(0);
  expect(await db.select().from(schema.payment)).toHaveLength(0);
  expect(await db.select().from(schema.creditTransaction)).toHaveLength(0);
}

describe("buying credits", () => {
  it("credits the signed-in user after checkout and the webhook", async () => {
    const create = vi
      .spyOn(getStripe().checkout.sessions, "create")
      .mockResolvedValue({
        url: "https://checkout.stripe.com/fake",
      } as Stripe.Response<Stripe.Checkout.Session>);

    const response = await checkoutPost();
    expect(await response.json()).toEqual({
      url: "https://checkout.stripe.com/fake",
    });

    // Send back exactly what checkout attached, as Stripe would.
    const params = create.mock.calls[0][0] as Stripe.Checkout.SessionCreateParams;
    expect(params.line_items).toEqual([{ price: "price_fake", quantity: 1 }]);
    const webhook = await webhookPost(
      webhookRequest(paidSession({ metadata: params.metadata })),
    );

    expect(webhook.status).toBe(200);
    await expectSinglePurchase();
    expect(await creditsOf(OTHER.id)).toBe(0);
  });

  it("refuses to start checkout when nobody is signed in", async () => {
    mocks.session = null;
    expect((await checkoutPost()).status).toBe(401);
  });
});

describe("duplicate webhooks", () => {
  it("adds credits once when Stripe sends the same event again", async () => {
    for (let i = 0; i < 2; i++) {
      const response = await webhookPost(webhookRequest(paidSession()));
      expect(response.status).toBe(200);
    }
    await expectSinglePurchase();
  });

  it("adds credits once when copies are handled together", async () => {
    const responses = await Promise.all(
      ["evt_a", "evt_b", "evt_c"].map((eventId) =>
        webhookPost(webhookRequest(paidSession(), { eventId })),
      ),
    );
    expect(responses.map((r) => r.status)).toEqual([200, 200, 200]);
    await expectSinglePurchase();
  });

  it("adds credits for each separate purchase", async () => {
    await webhookPost(webhookRequest(paidSession()));
    await webhookPost(webhookRequest(paidSession({ id: "cs_test_2" })));
    expect(await creditsOf(RICK.id)).toBe(400);
  });
});

describe("payments that must not add credits", () => {
  it("waits for a delayed payment, then adds credits once", async () => {
    const response = await webhookPost(
      webhookRequest(paidSession({ payment_status: "unpaid" })),
    );
    expect(response.status).toBe(200);
    await expectNoPurchase();

    const type = "checkout.session.async_payment_succeeded";
    await webhookPost(webhookRequest(paidSession(), { type }));
    await webhookPost(webhookRequest(paidSession(), { type }));
    await expectSinglePurchase();
  });

  it("ignores a payment that did not come from our checkout", async () => {
    const response = await webhookPost(
      webhookRequest(paidSession({ metadata: {} })),
    );
    expect(response.status).toBe(200);
    await expectNoPurchase();
  });

  it("rejects a webhook with the wrong signature", async () => {
    const response = await webhookPost(
      webhookRequest(paidSession(), { secret: "whsec_someone_else" }),
    );
    expect(response.status).toBe(400);
    await expectNoPurchase();
  });
});
