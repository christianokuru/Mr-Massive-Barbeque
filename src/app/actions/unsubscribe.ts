"use server";

import { z } from "zod";
import { decodeEmail, EMAIL_KINDS, optOut, verifyUnsubscribeToken } from "@/server/email-prefs";
import { enforceRateLimit, RateLimitError } from "@/server/rate-limit";

export type UnsubscribeResult = { ok: true; message: string } | { ok: false; error: string };

const schema = z.object({
  e: z.string().min(4).max(400),
  t: z.string().min(10).max(64),
  kinds: z.array(z.enum(EMAIL_KINDS)).min(1).max(2),
});

/** From the /unsubscribe page (link in a marketing email). The signed token proves the link came from us. */
export async function unsubscribe(input: z.input<typeof schema>): Promise<UnsubscribeResult> {
  try {
    await enforceRateLimit("unsubscribe", 20, 600);
    const d = schema.parse(input);
    const email = decodeEmail(d.e);
    if (!email || !verifyUnsubscribeToken(email, d.t)) return { ok: false, error: "This link isn't valid any more." };
    await optOut(email, d.kinds, "link");
    return {
      ok: true,
      message: d.kinds.length === 2 ? "You won't get offers or reminders from us." : d.kinds[0] === "offers" ? "You won't get offer emails from us." : "You won't get reminder emails from us.",
    };
  } catch (err) {
    if (err instanceof RateLimitError) return { ok: false, error: err.message };
    if (err instanceof z.ZodError) return { ok: false, error: "This link isn't valid any more." };
    console.warn("[unsubscribe]", err);
    return { ok: false, error: "Couldn't update your settings. Please try again." };
  }
}
