import type { Metadata } from "next";
import Link from "next/link";
import { InfoPage } from "@/components/store/info-page";
import { siteConfig } from "@/lib/site";
import { getSettings } from "@/server/catalogue";

export const metadata: Metadata = { title: "Terms of service", description: "The terms for ordering from Massive Barbeque in Lagos.", alternates: { canonical: "/terms" } };

export default async function Terms() {
  const { legalName, rcNumber, businessPhone } = await getSettings();
  return (
    <InfoPage eyebrow="Legal" title="Terms of service">
      <p>Last updated: 3 December 2026</p>
      <h2>Who we are</h2>
      <p>
        {legalName ?? siteConfig.name}
        {rcNumber ? `, registered with the Corporate Affairs Commission (CAC ${rcNumber})` : ""}. {siteConfig.pickup.full}. Email{" "}
        <a href={`mailto:${siteConfig.email}`}>{siteConfig.email}</a>
        {businessPhone ? <>, phone <a href={`tel:${businessPhone.replace(/[^\d+]/g, "")}`}>{businessPhone}</a></> : null}.
      </p>
      <h2>Age</h2>
      <p>You must be 18 or older to create an account or place an order. If you&apos;re younger, ask a parent or guardian to order for you.</p>
      <h2>Orders</h2>
      <p>An order is confirmed when payment is received through Paystack. Unpaid orders are held for 60 minutes and then cancelled automatically. Items are subject to the day&apos;s availability.</p>
      <h2>Prices</h2>
      <p>Prices are in Nigerian Naira and include VAT where applicable. Delivery fees depend on your zone, and the full total is shown before you pay. We may change prices at any time; you pay the price shown at checkout.</p>
      <h2>Discount codes</h2>
      <p>Codes can be used once per email unless stated otherwise, can&apos;t be combined, and have no cash value. Referral rewards apply to a friend&apos;s first paid order only and can&apos;t be used on your own referral.</p>
      <h2>Delivery</h2>
      <p>Delivery times are estimates. Please make sure someone is available at the address and phone number you give us.</p>
      <h2>Problems and refunds</h2>
      <p>
        If something is wrong with your order, see <Link href="/returns">Refunds &amp; order issues</Link>. We reply within 24 hours. If we can&apos;t sort it out together, you can contact the Federal Competition and Consumer Protection Commission (FCCPC) at{" "}
        <a href="https://fccpc.gov.ng" target="_blank" rel="noopener noreferrer">fccpc.gov.ng</a>.
      </p>
      <h2>Emails</h2>
      <p>
        We send order emails to everyone who orders. Offers and reminders are optional and every one has an Unsubscribe link. See our <Link href="/privacy">privacy policy</Link>.
      </p>
      <h2>Allergies</h2>
      <p>Our kitchen handles fish, peppers and common allergens. Tell us about allergies in your order notes, but we can&apos;t guarantee an allergen-free kitchen.</p>
      <h2>Law</h2>
      <p>These terms are governed by the laws of the Federal Republic of Nigeria and Lagos State.</p>
      <h2>Contact</h2>
      <p><a href={`mailto:${siteConfig.email}`}>{siteConfig.email}</a></p>
    </InfoPage>
  );
}
