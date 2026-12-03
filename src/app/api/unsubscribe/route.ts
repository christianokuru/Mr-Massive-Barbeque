import { z } from "zod";
import { decodeEmail, EMAIL_KINDS, optOut, verifyUnsubscribeToken } from "@/server/email-prefs";

/**
 * RFC 8058 one-click unsubscribe. Gmail, Yahoo and Apple Mail POST here when
 * someone taps the inbox "Unsubscribe" button (List-Unsubscribe-Post header).
 * No page, no sign-in: the signed token in the URL is the proof.
 */
export async function POST(req: Request) {
  const sp = new URL(req.url).searchParams;
  const kind = z.enum(EMAIL_KINDS).safeParse(sp.get("k"));
  const email = decodeEmail(sp.get("e") ?? "");
  const token = sp.get("t") ?? "";
  if (!kind.success || !email || token.length > 64 || !verifyUnsubscribeToken(email, token)) {
    return new Response("Invalid link", { status: 400 });
  }
  await optOut(email, [kind.data], "one-click");
  return new Response("Unsubscribed", { status: 200 });
}
