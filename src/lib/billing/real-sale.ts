import { and, eq, like, not } from "drizzle-orm";
import { payment } from "@/db/schema/billing";

// Stripe marks practice payments in the session id, so they never count as sales.
export const isTestPayment = like(payment.stripeSessionId, "cs\\_test\\_%");
export const isRealSale = and(eq(payment.status, "completed"), not(isTestPayment));
