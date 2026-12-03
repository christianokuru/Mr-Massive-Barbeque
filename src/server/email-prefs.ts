import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { and, eq, inArray, sql } from "drizzle-orm";
import { db } from "@/db";
import * as s from "@/db/schema";
import { siteConfig } from "@/lib/site";

/**
 * Email consent (NDPA 2023 s.26/s.36: consent can be withdrawn as easily as it
 * was given). Two kinds of non-order email, each with its own opt-out:
 * - offers: newsletter, welcome code, promos (needs opt-in first)
 * - reminders: abandoned-bag and "craving again?" nudges
 * Order receipts, status updates and account emails are service emails and always go.
 */
export const EMAIL_KINDS = ["offers", "reminders"] as const;
export type EmailKind = (typeof EMAIL_KINDS)[number];
export type OptOutSource = "link" | "one-click" | "account" | "admin";

const appUrl = () => (process.env.NEXT_PUBLIC_APP_URL ?? siteConfig.url).replace(/\/$/, "");
const norm = (email: string) => email.trim().toLowerCase();

function secret() {
  const k = process.env.UNSUBSCRIBE_SECRET || process.env.BETTER_AUTH_SECRET;
  if (!k) throw new Error("BETTER_AUTH_SECRET is not set");
  return k;
}

/** Signs the email only, so one link can stop either kind (or both). */
export function unsubscribeToken(email: string) {
  return createHmac("sha256", secret()).update(`unsubscribe:${norm(email)}`).digest("base64url").slice(0, 32);
}

export function verifyUnsubscribeToken(email: string, token: string) {
  const want = Buffer.from(unsubscribeToken(email));
  const got = Buffer.from(token);
  return got.length === want.length && timingSafeEqual(got, want);
}

const encodeEmail = (email: string) => Buffer.from(norm(email)).toString("base64url");
export const decodeEmail = (e: string) => {
  try {
    return Buffer.from(e, "base64url").toString("utf8");
  } catch {
    return "";
  }
};

export function unsubscribeQuery(email: string, kind: EmailKind) {
  return new URLSearchParams({ e: encodeEmail(email), k: kind, t: unsubscribeToken(email) }).toString();
}

/** Page link (footer of the email) + RFC 8058 one-click URL (inbox "Unsubscribe" button). */
export function unsubscribeUrls(email: string, kind: EmailKind) {
  const q = unsubscribeQuery(email, kind);
  return { page: `${appUrl()}/unsubscribe?${q}`, oneClick: `${appUrl()}/api/unsubscribe?${q}` };
}

/** Headers Gmail/Yahoo/Apple Mail use to show their own Unsubscribe button. */
export function unsubscribeHeaders(email: string, kind: EmailKind): Record<string, string> {
  const { oneClick } = unsubscribeUrls(email, kind);
  return {
    "List-Unsubscribe": `<${oneClick}>, <mailto:${siteConfig.email}?subject=unsubscribe>`,
    "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
  };
}

/** Stop a kind of email. Offers also leaves the subscriber list and turns the account switch off. */
export async function optOut(emailRaw: string, kinds: readonly EmailKind[], source: OptOutSource) {
  const email = norm(emailRaw);
  if (!email || !kinds.length) return;
  await db
    .insert(s.emailOptOut)
    .values(kinds.map((kind) => ({ email, kind, source })))
    .onConflictDoNothing();
  if (kinds.includes("offers")) {
    await db.delete(s.subscriber).where(eq(s.subscriber.email, email));
    await db
      .update(s.profile)
      .set({ marketingOptIn: false })
      .where(inArray(s.profile.userId, db.select({ id: s.user.id }).from(s.user).where(sql`lower(${s.user.email}) = ${email}`)));
  }
}

/** Fresh consent (account switch on, newsletter form) clears the opt-out for that kind. */
export async function optIn(emailRaw: string, kind: EmailKind) {
  await db.delete(s.emailOptOut).where(and(eq(s.emailOptOut.email, norm(emailRaw)), eq(s.emailOptOut.kind, kind)));
}

export async function isOptedOut(emailRaw: string, kind: EmailKind) {
  const [row] = await db
    .select({ k: s.emailOptOut.kind })
    .from(s.emailOptOut)
    .where(and(eq(s.emailOptOut.email, norm(emailRaw)), eq(s.emailOptOut.kind, kind)));
  return !!row;
}

export async function optOutsFor(emailRaw: string) {
  const rows = await db.select().from(s.emailOptOut).where(eq(s.emailOptOut.email, norm(emailRaw)));
  return new Set(rows.map((r) => r.kind));
}
