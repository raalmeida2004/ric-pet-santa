import { boolean, integer, pgTable, text, timestamp } from "drizzle-orm/pg-core";
import { user } from "../auth";

// Customer reviews, one per person. Nothing shows on the site by itself:
// a review may be shown only when mayPublish AND approved are both true.
export const review = pgTable("review", {
  id: text("id").primaryKey(),
  userId: text("userId")
    .notNull()
    .unique()
    .references(() => user.id),
  rating: integer("rating").notNull(), // 1 to 5
  comment: text("comment").notNull(),
  displayName: text("displayName").notNull(), // The name the customer chose to show
  mayPublish: boolean("mayPublish").default(false).notNull(), // The customer's OK
  approved: boolean("approved").default(false).notNull(), // The owner's OK
  reply: text("reply"), // The owner's answer
  createdAt: timestamp("createdAt").defaultNow(),
  updatedAt: timestamp("updatedAt").defaultNow(),
}).enableRLS();

export type ReviewType = typeof review.$inferSelect;
