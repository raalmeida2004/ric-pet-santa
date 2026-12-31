/**
 * Adds the tables for reviews, the new-theme email list and ads if they are missing,
 * then makes one account the shop owner. Safe to run more than once.
 *
 *   npm run shop:setup
 */
import { readFile } from "fs/promises";
import { createInterface } from "readline/promises";
import postgres from "postgres";

try {
  const dotenv = await import("dotenv");
  dotenv.config({ path: ".env.local", quiet: true });
  dotenv.config({ quiet: true });
} catch {
  // dotenv is optional
}

const TABLES = [
  ["review", "0004_reviews.sql"],
  ["theme_news_signup", "0005_theme_news.sql"],
  ["ad", "0006_ads.sql"],
];

const url = process.env.DATABASE_URL;
if (!url) {
  console.error("DATABASE_URL is not set. Add it to .env.local first.");
  process.exit(1);
}

const db = postgres(url, { prepare: false, max: 1, idle_timeout: 60, connect_timeout: 15 });

try {
  console.log();
  for (const [table, file] of TABLES) {
    const [{ found }] = await db`select to_regclass(${`public.${table}`}) is not null as found`;
    if (found) {
      console.log(`  ✅ ${table}: already there`);
      continue;
    }
    const script = await readFile(new URL(`../drizzle/${file}`, import.meta.url), "utf8");
    // All or nothing, so a failure can't leave half a table behind.
    await db.begin((tx) => tx.unsafe(script));
    console.log(`  ✅ ${table}: added`);
  }

  const prompt = createInterface({ input: process.stdin, output: process.stdout });
  const email = (await prompt.question("\n  Which email do you sign in to your app with? ")).trim();
  prompt.close();
  const owners = await db`
    update "user" set role = 'owner' where lower(email) = lower(${email}) returning name
  `;
  if (owners.length) {
    console.log(`\n  ✅ ${owners[0].name} is now the shop owner.\n`);
  } else {
    console.log("\n  ❌ No account has that email. Run this again to retry.\n");
    process.exitCode = 1;
  }
} catch (error) {
  console.error(
    error?.code === "ECONNREFUSED"
      ? "\n  ❌ The database isn't running. Start it, then run this again.\n"
      : `\n  ❌ Setup stopped: ${error?.message ?? error}\n`,
  );
  process.exitCode = 1;
} finally {
  await db.end({ timeout: 5 });
}
