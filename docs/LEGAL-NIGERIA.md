# Nigerian legal checklist · Massive Barbeque

Which Nigerian laws apply to this online shop, what the website already does about each one, and what the owner still has to do off the website.

**Not legal advice.** This is a working checklist written for the developer and the owner. Before launch, have a Nigerian data-protection consultant (a licensed DPCO) or a lawyer confirm the NDPC registration tier and fee.

Last reviewed: 3 December 2026.

---

## Quick status

| # | Area | Law | Website | Owner action |
|---|---|---|---|---|
| 1 | Marketing emails and unsubscribe | NDPA 2023 s.26, s.36 | ✅ Done | Never email people on the "Unsubscribed" list from another tool |
| 2 | Privacy policy (full notice) | NDPA s.27, GAID 2025 | ✅ Done | Check the policy is still true whenever a provider changes |
| 3 | Cookie consent | NDPA s.25–26 | ✅ Done | None |
| 4 | Customer data rights (access, export, delete) | NDPA s.34–38 | ✅ Done | Answer email requests within 30 days |
| 5 | Data sent abroad | NDPA Part VIII (s.41–43) | ✅ Disclosed | Keep the provider list in the privacy policy up to date |
| 6 | Children (under 18) | NDPA s.31 | ✅ 18+ tick at sign-up, line at checkout | None |
| 7 | NDPC registration | NDPA s.44, GAID 2025 | n/a | ⚠️ **Register and pay the yearly fee** |
| 8 | Data protection contact (DPO) | NDPA s.32 | ✅ Contact email in policy | ⚠️ Name a person (can be the owner) |
| 9 | Breach response (72 hours) | NDPA s.40 | ✅ Promised in policy | ⚠️ Know the plan (below) |
| 10 | Business identity | FCCPA 2018, CAMA 2020 | ✅ Fields ready | ⚠️ **Fill in Admin → Settings → Business details** |
| 11 | Full price before payment | FCCPA s.114–125 | ✅ Done | None |
| 12 | Complaints and refunds | FCCPA | ✅ Done | Reply within 24 hours, as promised |
| 13 | Promo and referral rules | FCCPA | ✅ In Terms | Write the rules for any new promo |
| 14 | VAT | Nigeria Tax Act 2025 | Prices say "VAT included where applicable" | ⚠️ Ask an accountant |
| 15 | Paid adverts | ARCON Act 2022 | n/a | Get paid ads vetted |
| 16 | Card security | PCI DSS (through Paystack) | ✅ No card data touches our servers | None |
| 17 | Food safety | Lagos State food rules | n/a | Keep permits and food-handler checks current |

---

## 1. Nigeria Data Protection Act 2023 (NDPA) and GAID 2025

The main law. The Nigeria Data Protection Commission (**NDPC**, ndpc.gov.ng) enforces it. The **General Application and Implementation Directive (GAID)**, in force from 19 September 2025, sets out how to comply.

Fines for serious breaches go up to **₦10 million or 2% of yearly turnover**, whichever is higher, for a data controller "of major importance".

### 1.1 Marketing emails: consent and unsubscribe (NDPA s.26, s.36)

Consent must be freely given, specific and informed, and withdrawing it must be as easy as giving it. People can object to direct marketing at any time.

**What the site does**

| Email | Kind | Legal basis | Can be stopped by |
|---|---|---|---|
| Confirm email, reset password | Account | Contract | Can't (needed for the account) |
| Order confirmed, status updates, refund | Order | Contract | Can't (needed for the order) |
| Back in stock | Requested one-off | Consent (customer asked) | Sent once only |
| Referral reward | Reward owed | Contract | Sent once only |
| Welcome code, newsletter, offers | **offers** | Consent (opt-in only) | Link, inbox button, account switch |
| Bag left behind (max 2), "Craving again?" | **reminders** | Legitimate interest | Link, inbox button, account switch |

- **Opt-in only for offers.** People join through the footer form, the quiz email box or the account switch. Each form says "Unsubscribe anytime".
- **Every offer and reminder email has an Unsubscribe link** (footer) that opens `/unsubscribe`. Customers can stop one kind, or both, without signing in.
- **One-click inbox button:** `List-Unsubscribe` and `List-Unsubscribe-Post` headers (RFC 8058) make Gmail, Yahoo and Apple Mail show their own "Unsubscribe" button, which posts to `/api/unsubscribe`. Gmail and Yahoo also require this from bulk senders.
- **Account switches:** Account → Settings → Privacy has two switches, "Offers & new menu drops" and "Reminders".
- **"Do not email" list:** the `email_opt_out` table holds one row per email and kind. Every offer and reminder email checks it just before sending, and the daily job also filters it out in SQL. The list is **kept after account deletion** so a deleted customer is never emailed offers again.
- **Signed links:** each link carries an HMAC token of the email, keyed with `UNSUBSCRIBE_SECRET`, or `BETTER_AUTH_SECRET` when that isn't set. Nobody can unsubscribe someone else.
- **Fresh consent:** joining the list again, or switching offers back on, removes the opt-out.
- **Admin → Subscribers** shows the "Unsubscribed" list with the date and how each person unsubscribed.

**Owner rule:** if you ever download the subscriber CSV to send a campaign from another tool (Mailchimp, Brevo and so on), that tool must have its own unsubscribe link. Never import anyone on the "Unsubscribed" list.

Code: `src/server/email-prefs.ts`, `src/server/email.ts` (`sendMarketing`), `src/server/cron.ts`, `src/app/(store)/unsubscribe`, `src/app/api/unsubscribe/route.ts`, `src/app/actions/unsubscribe.ts`.

### 1.2 Privacy notice (NDPA s.27)

`/privacy` covers everything s.27 asks for:
- Who the controller is, and a contact for data protection
- What data is collected and why, with the **legal basis** for each use (contract, consent, legitimate interest, legal obligation)
- Who it's shared with, and **which countries** it goes to
- **How long** each type of data is kept
- People's **rights**, and how to use them
- The right to **complain to the NDPC**
- Breach notification, children, and changes to the policy

Keep it true. If you add or change a provider (a new email tool, analytics or hosting), update the "Who we share it with" and "Data sent outside Nigeria" sections, and the date at the top.

### 1.3 Cookies (NDPA s.25–26)

Analytics (GA4, Clarity, Meta Pixel) load **only after Accept** on the cookie banner. "Cookie settings" in the footer lets people change their mind. Essential cookies (bag, sign-in) don't need consent.

### 1.4 Data subject rights (NDPA s.34–38)

| Right | How |
|---|---|
| Access and portability | Account → Settings → **Download my data** (JSON, includes email opt-outs) |
| Correction | Account → Settings (profile, addresses) |
| Erasure | Account → Settings → **Delete account** (password needed). Orders are kept for tax with the account link removed |
| Object, or withdraw consent | Unsubscribe link, account switches, cookie settings |
| Guests (no account) | Email the store. Reply within **30 days** |

### 1.5 Data sent outside Nigeria (NDPA Part VIII)

| Provider | What | Where |
|---|---|---|
| Neon | Database and product photos | Frankfurt, Germany (eu-central-1) |
| Vercel | Hosting | Frankfurt (fra1); US company |
| Resend | Sending emails | United States |
| Paystack | Payments | Nigeria |
| Google, Microsoft, Meta | Analytics (after consent) | United States |
| Google, Apple, Mozilla | Phone alerts (if switched on) | United States / EU |

A transfer is allowed when the destination has adequate protection (the EU's GDPR counts) or when there are proper safeguards such as the provider's data processing agreement. The privacy policy discloses this. **If you move hosting** (for example to Oracle Cloud, decision D7 in `HANDOVER.md`), update the table and the policy.

### 1.6 Children (NDPA s.31)

Children's data needs a parent's or guardian's consent. The site is for adults:
- A required **"I'm 18 or older"** tick at sign-up
- The line "By paying you confirm you're 18 or older" at checkout
- Terms and privacy policy both say 18+, with a way to have a child's data deleted

### 1.7 NDPC registration ⚠️ owner action (NDPA s.44, GAID 2025)

A "data controller of major importance" must register with the NDPC and pay a yearly fee. Under GAID 2025 a business that processes the personal data of **more than 200 people in 6 months** generally falls into the lowest tier ("Ordinary High Level").

At the time of writing, the yearly fee for that tier is about **₦10,000**. Confirm the current tier and fee on ndpc.gov.ng or with a licensed DPCO.

Higher tiers also need a yearly **Compliance Audit Return (CAR)** filed through a licensed Data Protection Compliance Organisation (DPCO). Check whether it applies to you when you register.

### 1.8 Data Protection Officer ⚠️ owner action (NDPA s.32)

Name someone, which can be the owner, who answers data requests and complaints. The privacy policy points to the store email. If you name a different person or email, update `/privacy`.

### 1.9 Data breach plan ⚠️ owner action (NDPA s.40)

If customer data may have leaked (hacked admin account, database exposed, laptop with exports stolen):
1. Stop it: change passwords, rotate `BETTER_AUTH_SECRET` and the database password in Neon, sign out all sessions. (Old unsubscribe links stop working after a secret change; customers can still use their account settings or email you.)
2. Within **72 hours**, notify the NDPC (ndpc.gov.ng): what happened, what data was involved, roughly how many people, and what you've done.
3. If it's likely to harm customers, **tell them without delay** in plain language, with what they should do.
4. Write down what happened and what you changed.

The site already reduces the risk: hashed passwords, admin locked to one verified email, no card data, rate limits, and security headers (see `ARCHITECTURE.md` → Security model).

---

## 2. Federal Competition and Consumer Protection Act 2018 (FCCPA)

Enforced by the **FCCPC** (fccpc.gov.ng).

### 2.1 Who you are ⚠️ owner action
Customers must be able to tell who they're buying from. **Admin → Settings → Business details** has three fields:
- **Registered business name (CAC)**
- **CAC number** (`RC 1234567` for a company, `BN 1234567` for a business name)
- **Customer phone line**

Each one appears in the footer, Terms ("Who we are"), Contact page and privacy policy as soon as it's filled. The pickup address and email are already shown. Until the business is registered with the CAC, the trading name "Massive Barbeque" is used.

### 2.2 Clear prices
- Prices are in Naira, and the full total (items, delivery and discount) is shown before payment. The server computes every price.
- Terms say "include VAT where applicable" (see section 3).
- Never show a "was" price you didn't actually charge before. Combo "save" amounts are computed from real item prices.

### 2.3 Complaints and refunds
- `/returns` explains how to report a problem, the 24-hour reply and 3-working-day fix promise, how refunds work, and the right to go to the FCCPC.
- Keep the promise. If you can't, change the page.

### 2.4 Promotions
- Coupon and referral rules are in `/terms` ("Discount codes").
- Write down the rules for any new promo (dates, minimum spend, one per person), in the coupon's own description or on the page that shows it.

---

## 3. Tax: Nigeria Tax Act 2025 ⚠️ owner action

- VAT is 7.5%. Small businesses under the turnover threshold don't charge it. The thresholds changed with the 2025 tax reform, effective January 2026.
- **Ask an accountant:** (a) whether you must register for and charge VAT; (b) whether menu prices should say "VAT included"; (c) whether receipts need a VAT line or TIN.
- Keep order records for **at least 6 years**. The site keeps them, even after account deletion.

---

## 4. Advertising: ARCON Act 2022

The **Advertising Regulatory Council of Nigeria** expects adverts to be vetted before they run, including paid social media and influencer posts. This doesn't apply to the website itself. Ask your ad agency, or check arcon.gov.ng, before running paid campaigns.

---

## 5. Payments: CBN rules and PCI DSS

Paystack is licensed by the CBN and handles card security (PCI DSS). The site never sees or stores card numbers. It verifies each payment server-to-server and checks the exact amount and currency. Nothing more to do.

---

## 6. Cybercrimes Act 2015 (amended 2024)

Covers hacking, fraud and misuse of systems. The site's security model (admin returns 404 to everyone else, rate limits, input validation, CSP) is the defence. If the site is attacked, also follow the breach plan in 1.9.

---

## 7. Off-website (for completeness)

- **CAC registration** of the business name or company. You need this to fill in 2.1.
- **Lagos State food safety:** environmental health and food-handler permits for the kitchen (Lagos State Environmental Health Monitoring Unit, or local government).
- **Delivery riders:** if you use a logistics company, make sure it's registered.

---

## Developer checklist when changing the site

- [ ] New kind of non-order email? Send it with `sendMarketing(to, kind, …)` in `src/server/email.ts`, never plain `sendEmail`.
- [ ] New way to join the mailing list? Call `optIn(email, "offers")` and say "Unsubscribe anytime" next to the form.
- [ ] New third-party service that sees personal data? Add it to `/privacy` ("Who we share it with" and "Data sent outside Nigeria") and to the table in 1.5.
- [ ] New personal data stored? Add it to the data export (`src/app/(store)/account/export/route.ts`), account deletion (`deleteMyAccount`) and the privacy policy's retention list.
- [ ] Changed a policy page? Update its "Last updated" date.
