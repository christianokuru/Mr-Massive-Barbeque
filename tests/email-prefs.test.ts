import { eq } from "drizzle-orm";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { db } from "@/db";
import * as s from "@/db/schema";
import { emails } from "@/server/email";
import { decodeEmail, isOptedOut, optIn, optOut, unsubscribeHeaders, unsubscribeQuery, unsubscribeToken, verifyUnsubscribeToken } from "@/server/email-prefs";
import { POST as oneClick } from "@/app/api/unsubscribe/route";
import { cleanup, makeUser, testEmail } from "./helpers";

const logged: string[] = [];
beforeAll(() => {
  process.env.BETTER_AUTH_SECRET ||= "vitest-secret-vitest-secret-vitest";
  delete process.env.RESEND_API_KEY; // dev mode: emails are logged, not sent
  vi.spyOn(console, "info").mockImplementation((m: string) => void logged.push(String(m)));
});
afterAll(cleanup);

describe("unsubscribe links", () => {
  it("signs the email and rejects tampered links", () => {
    const email = testEmail("token");
    const t = unsubscribeToken(email);
    expect(verifyUnsubscribeToken(email, t)).toBe(true);
    expect(verifyUnsubscribeToken(email.toUpperCase(), t)).toBe(true);
    expect(verifyUnsubscribeToken(testEmail("other"), t)).toBe(false);
    expect(verifyUnsubscribeToken(email, t.slice(0, -1) + (t.endsWith("A") ? "B" : "A"))).toBe(false);
    const q = new URLSearchParams(unsubscribeQuery(email, "offers"));
    expect(decodeEmail(q.get("e")!)).toBe(email);
  });

  it("adds one-click List-Unsubscribe headers", () => {
    const h = unsubscribeHeaders(testEmail("hdr"), "reminders");
    expect(h["List-Unsubscribe"]).toMatch(/^<https?:\/\/.+\/api\/unsubscribe\?e=.+&k=reminders&t=.+>, <mailto:/);
    expect(h["List-Unsubscribe-Post"]).toBe("List-Unsubscribe=One-Click");
  });
});

describe("opting out", () => {
  it("offers: leaves the list, turns the account switch off, and blocks the welcome email", async () => {
    const email = testEmail("offers");
    const u = await makeUser(email);
    await db.insert(s.profile).values({ userId: u.id, marketingOptIn: true });
    await db.insert(s.subscriber).values({ email, source: "account" });

    await optOut(email, ["offers"], "link");
    expect(await isOptedOut(email, "offers")).toBe(true);
    expect(await isOptedOut(email, "reminders")).toBe(false);
    expect(await db.select().from(s.subscriber).where(eq(s.subscriber.email, email))).toHaveLength(0);
    const [p] = await db.select().from(s.profile).where(eq(s.profile.userId, u.id));
    expect(p.marketingOptIn).toBe(false);

    logged.length = 0;
    const res = await emails.welcome(email, "WELCOME10");
    expect(res).toMatchObject({ skipped: true });
    expect(logged.join()).not.toContain(email);

    await optIn(email, "offers");
    expect(await isOptedOut(email, "offers")).toBe(false);
  });

  it("reminders: still sent with an unsubscribe link until stopped", async () => {
    const email = testEmail("remind");
    logged.length = 0;
    await emails.abandonedBag(email, "In your bag: 1 × Catfish.", 1);
    expect(logged.join()).toContain("List-Unsubscribe-Post: List-Unsubscribe=One-Click");
    expect(logged.join()).toContain("/unsubscribe?e=");

    await optOut(email, ["reminders"], "account");
    logged.length = 0;
    await emails.abandonedBag(email, "In your bag: 1 × Catfish.", 2);
    await emails.craving(email, "Catfish", "http://localhost/menu/x");
    expect(logged.join()).not.toContain(email);
  });

  it("one-click POST works with a valid link only", async () => {
    const email = testEmail("oneclick");
    const bad = await oneClick(new Request(`http://localhost/api/unsubscribe?${unsubscribeQuery(testEmail("x"), "offers").replace(/t=[^&]+/, "t=nope")}`, { method: "POST" }));
    expect(bad.status).toBe(400);
    const good = await oneClick(new Request(`http://localhost/api/unsubscribe?${unsubscribeQuery(email, "offers")}`, { method: "POST", body: "List-Unsubscribe=One-Click" }));
    expect(good.status).toBe(200);
    expect(await isOptedOut(email, "offers")).toBe(true);
  });
});
