import { afterEach, beforeEach, expect, it, vi } from "vitest";

beforeEach(() => {
  vi.resetModules();
});
afterEach(() => {
  vi.unstubAllEnvs();
});

it("loads without a key and explains what is missing when used", async () => {
  vi.stubEnv("STRIPE_SECRET_KEY", "");
  const { getStripe } = await import("./stripe");
  expect(() => getStripe()).toThrow("STRIPE_SECRET_KEY is not set");
});

it("refuses a live key in local development", async () => {
  vi.stubEnv("NODE_ENV", "development");
  vi.stubEnv("STRIPE_SECRET_KEY", "sk_live_fake_for_tests");
  const { getStripe } = await import("./stripe");
  expect(() => getStripe()).toThrow("LIVE key");
});
