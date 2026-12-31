import { integer, pgTable, text, timestamp } from "drizzle-orm/pg-core";
import { user } from "../auth";

// One row per ad or social post. Its link is the home page with ?ad=<name>.
export const ad = pgTable("ad", {
  name: text("name").primaryKey(), // Lower case, e.g. "facebook-greeta"
  costCents: integer("costCents").default(0).notNull(), // What the owner spent on it
  visits: integer("visits").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow(),
}).enableRLS();

// Which ad brought someone who then created an account.
export const userAd = pgTable("user_ad", {
  userId: text("userId")
    .primaryKey()
    .references(() => user.id, { onDelete: "cascade" }),
  adName: text("adName")
    .notNull()
    .references(() => ad.name),
  createdAt: timestamp("createdAt").defaultNow(),
}).enableRLS();
