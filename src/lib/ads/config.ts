import { z } from "zod";

// Remembers in the visitor's browser which ad brought them. Holds only the ad's name.
export const AD_COOKIE = "from_ad";
export const AD_COOKIE_DAYS = 30;

export const adNameSchema = z
  .string()
  .trim()
  .toLowerCase()
  .regex(/^[a-z0-9][a-z0-9_-]{0,39}$/);

// Ad links must work for everyone, so they never use a "localhost" address.
const base = process.env.NEXT_PUBLIC_BASE_URL ?? "";
const site = /^https:\/\//.test(base) ? base.replace(/\/$/, "") : "https://costumemypet.com";
export const adLink = (name: string) => `${site}/?ad=${name}`;
