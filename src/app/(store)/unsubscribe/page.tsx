import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { UnsubscribeForm } from "@/components/store/unsubscribe-form";
import { siteConfig } from "@/lib/site";
import { decodeEmail, EMAIL_KINDS, type EmailKind, optOutsFor, verifyUnsubscribeToken } from "@/server/email-prefs";

export const metadata: Metadata = { title: "Email settings", robots: { index: false } };

/** "a***@gmail.com": enough to recognise, not enough to leak. */
const mask = (email: string) => email.replace(/^(.)[^@]*(@.*)$/, "$1***$2");

async function Unsubscribe({ searchParams }: { searchParams: PageProps<"/unsubscribe">["searchParams"] }) {
  const sp = await searchParams;
  await connection();
  const e = typeof sp.e === "string" ? sp.e.slice(0, 400) : "";
  const t = typeof sp.t === "string" ? sp.t.slice(0, 64) : "";
  const kind: EmailKind = EMAIL_KINDS.includes(sp.k as EmailKind) ? (sp.k as EmailKind) : "offers";
  const email = decodeEmail(e);
  if (!email || !t || !verifyUnsubscribeToken(email, t)) {
    return (
      <div className="rounded-card bg-white p-6" data-testid="unsubscribe-invalid">
        <p className="font-bold">This link isn&apos;t valid.</p>
        <p className="mt-2 text-smoke">
          Signed in? Turn emails off in <Link href="/account/settings#privacy" className="font-bold underline">Account → Settings</Link>. Or email{" "}
          <a href={`mailto:${siteConfig.email}?subject=Unsubscribe`} className="font-bold underline">{siteConfig.email}</a> and we&apos;ll do it for you.
        </p>
      </div>
    );
  }
  const already = await optOutsFor(email);
  return <UnsubscribeForm e={e} t={t} kind={kind} email={mask(email)} already={[...already]} />;
}

export default function UnsubscribePage(props: PageProps<"/unsubscribe">) {
  return (
    <div className="container-page max-w-xl py-10 md:py-16">
      <p className="eyebrow mb-3">Email settings</p>
      <h1 className="text-[length:clamp(30px,8.5vw,44px)] leading-[0.9] md:text-[56px]">Too many emails?</h1>
      <p className="mt-4 mb-8 text-body-lg text-smoke">Pick what to stop. Order receipts and delivery updates always arrive.</p>
      <Suspense fallback={<div className="h-48 animate-pulse rounded-card bg-white" />}>
        <Unsubscribe searchParams={props.searchParams} />
      </Suspense>
    </div>
  );
}
