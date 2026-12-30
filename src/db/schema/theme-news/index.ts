import { pgTable, text, timestamp } from "drizzle-orm/pg-core";

// People who asked to be emailed about new themes. Use it for nothing else, and
// delete the row when someone asks to stop.
export const themeNewsSignup = pgTable("theme_news_signup", {
  id: text("id").primaryKey(),
  email: text("email").notNull().unique(), // Stored in lower case
  createdAt: timestamp("createdAt").defaultNow(),
}).enableRLS();
