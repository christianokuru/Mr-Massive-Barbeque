import type { Metadata } from "next";
import Link from "next/link";
import { CookieSettingsLink } from "@/components/store/consent";
import { InfoPage } from "@/components/store/info-page";
import { siteConfig } from "@/lib/site";
import { getSettings } from "@/server/catalogue";

export const metadata: Metadata = { title: "Privacy policy", description: "How Massive Barbeque collects, uses and protects your personal data, in line with the Nigeria Data Protection Act.", alternates: { canonical: "/privacy" } };

const UPDATED = "3 December 2026";

export default async function Privacy() {
  const { legalName, rcNumber } = await getSettings();
  const mail = <a href={`mailto:${siteConfig.email}`}>{siteConfig.email}</a>;
  return (
    <InfoPage eyebrow="Legal" title="Privacy policy" intro="We collect only what we need to grill, deliver and improve your orders. This policy follows the Nigeria Data Protection Act (NDPA) 2023 and the NDPC General Application and Implementation Directive (GAID) 2025.">
      <p>Last updated: {UPDATED}</p>

      <h2>Who we are</h2>
      <p>
        {legalName ?? siteConfig.name}
        {rcNumber ? ` (CAC ${rcNumber})` : ""}, {siteConfig.pickup.full}, is the data controller for this website. Our data protection contact is reachable at {mail}.
      </p>

      <h2>What we collect</h2>
      <ul>
        <li>Order details: your name, email, phone number, delivery address and what you ordered.</li>
        <li>Account details if you sign up: name, email, saved addresses, favourites and quiz answers.</li>
        <li>Payment status from Paystack. We never see or store your card details.</li>
        <li>Phone alerts, if you turn them on: a technical address for your browser, not your number.</li>
        <li>Analytics (only if you accept cookies): pages visited and device type, via Google Analytics, Microsoft Clarity and Meta Pixel.</li>
      </ul>

      <h2>Why we use it, and our legal basis</h2>
      <ul>
        <li><strong>To take and deliver your order</strong> and send order updates (contract).</li>
        <li><strong>To keep tax and accounting records</strong> (legal obligation).</li>
        <li><strong>To send reminders</strong> about items left in your bag (at most two) and reorder suggestions (legitimate interest). You can stop these anytime.</li>
        <li><strong>To send offers and the newsletter</strong> only if you subscribed or switched it on (consent). You can withdraw consent anytime.</li>
        <li><strong>To prevent fraud and keep the site secure</strong> (legitimate interest).</li>
        <li><strong>Analytics cookies</strong> only after you click Accept (consent).</li>
      </ul>

      <h2>Emails and how to stop them</h2>
      <p>
        Every offer and reminder email has an <strong>Unsubscribe</strong> link at the bottom, and most inboxes show their own Unsubscribe button too. Signed-in customers can also switch offers and reminders off in{" "}
        <Link href="/account/settings#privacy">Account → Settings → Privacy</Link>. Order receipts and delivery updates always arrive because we need them to serve you. If you unsubscribe, we keep your email on a short &ldquo;do not email&rdquo; list so we don&apos;t email you again by mistake.
      </p>

      <h2>Cookies</h2>
      <p>Essential cookies keep your bag and sign-in working. Analytics cookies load only after you click Accept on the cookie banner. You can change your choice anytime: <CookieSettingsLink className="font-bold underline" />.</p>

      <h2>Who we share it with</h2>
      <p>We don&apos;t sell your data. We share only what each provider needs to do its job:</p>
      <ul>
        <li>Paystack (payments, Nigeria).</li>
        <li>Vercel (website hosting) and Neon (database and photo storage), with servers in Frankfurt, Germany.</li>
        <li>Resend (sending emails, United States).</li>
        <li>Google, Apple and Mozilla push services (phone alerts, only if you turn them on).</li>
        <li>Google, Microsoft and Meta (analytics, only if you accept cookies).</li>
      </ul>

      <h2>Data sent outside Nigeria</h2>
      <p>
        Some of these providers store data in the European Union and the United States. We only use providers that protect personal data to a standard the NDPA accepts, through data protection laws in those countries and contract terms with the provider (NDPA Part VIII).
      </p>

      <h2>How long we keep it</h2>
      <ul>
        <li>Orders and payment records: 6 years, for tax and accounting.</li>
        <li>Your account, addresses and favourites: until you delete your account.</li>
        <li>Unpaid orders: cancelled after 60 minutes. Guest bags: deleted after 45 days.</li>
        <li>Newsletter: until you unsubscribe. The &ldquo;do not email&rdquo; list: kept so we keep respecting your choice.</li>
        <li>Security logs and rate limits: about 2 days.</li>
      </ul>

      <h2>Your rights</h2>
      <p>Under the NDPA you can:</p>
      <ul>
        <li>Get a copy of your data, and have it corrected or deleted.</li>
        <li>Take your data elsewhere (download it as a file).</li>
        <li>Object to, or limit, how we use it, including direct marketing.</li>
        <li>Withdraw your consent at any time. This doesn&apos;t affect anything we did before.</li>
        <li>Not be subject to decisions made only by automated means. We don&apos;t make any.</li>
      </ul>
      <p>
        Signed-in customers can do most of this themselves in <Link href="/account/settings#privacy">Account → Settings → Privacy</Link>: switch emails on or off, download your data, or delete your account. Orders are kept for accounting, without your account link. For anything else, email {mail}. We reply within 30 days.
      </p>
      <p>
        If you&apos;re unhappy with how we handle your data, you can complain to the Nigeria Data Protection Commission (NDPC) at{" "}
        <a href="https://ndpc.gov.ng" target="_blank" rel="noopener noreferrer">ndpc.gov.ng</a>.
      </p>

      <h2>Keeping it safe</h2>
      <p>
        We use encrypted connections, hashed passwords, and limited access to the admin dashboard. If a breach puts your data at risk, we&apos;ll tell the NDPC within 72 hours and tell you without delay if it&apos;s likely to harm you.
      </p>

      <h2>Children</h2>
      <p>This website is for people aged 18 and over. We don&apos;t knowingly collect data from children. If you think a child has given us their data, email {mail} and we&apos;ll delete it.</p>

      <h2>Changes</h2>
      <p>If we change this policy, we&apos;ll update the date at the top. Big changes will also be shown on the website or sent by email.</p>

      <h2>Contact</h2>
      <p>Questions or requests: {mail}.</p>
    </InfoPage>
  );
}
