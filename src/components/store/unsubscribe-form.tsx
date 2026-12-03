"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { CheckCircle2, Loader2 } from "lucide-react";
import { unsubscribe } from "@/app/actions/unsubscribe";
import { cn } from "@/lib/utils";

type Kind = "offers" | "reminders";
const LABEL: Record<Kind, { title: string; desc: string }> = {
  offers: { title: "Offers & new menu drops", desc: "Newsletter, welcome code and specials." },
  reminders: { title: "Reminders", desc: "Items left in your bag and “craving again?” nudges." },
};
const pill = "inline-flex h-12 items-center justify-center gap-2 rounded-full px-6 font-bold disabled:opacity-60";

export function UnsubscribeForm({ e, t, kind, email, already }: { e: string; t: string; kind: Kind; email: string; already: string[] }) {
  const [done, setDone] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const other: Kind = kind === "offers" ? "reminders" : "offers";

  const run = (kinds: Kind[]) =>
    start(async () => {
      setError(null);
      const res = await unsubscribe({ e, t, kinds });
      if (res.ok) setDone(res.message);
      else setError(res.error);
    });

  if (done) {
    return (
      <div className="rounded-card bg-white p-6" data-testid="unsubscribe-done" role="status">
        <CheckCircle2 className="mb-3 size-8 text-oxblood" />
        <p className="text-heading-sm">You&apos;re unsubscribed</p>
        <p className="mt-2 text-smoke">{done} It can take a day for anything already queued to stop.</p>
        <p className="mt-4 text-sm text-smoke">
          Changed your mind? Turn emails back on in <Link href="/account/settings#privacy" className="font-bold underline">Account → Settings</Link>, or join the list again from the bottom of any page.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5 rounded-card bg-white p-6">
      <p className="text-sm text-smoke">
        For <strong className="text-char">{email}</strong>
      </p>
      <div className="rounded-xl bg-sand p-4">
        <p className="font-bold">{LABEL[kind].title}</p>
        <p className="text-sm text-smoke">{LABEL[kind].desc}</p>
        {already.includes(kind) ? <p className="mt-2 text-sm font-bold text-oxblood">Already off.</p> : null}
      </div>
      {error ? <p className="font-bold text-chili" role="alert">{error}</p> : null}
      <div className="flex flex-col gap-3 sm:flex-row">
        <button type="button" disabled={pending} onClick={() => run([kind])} className={cn(pill, "bg-bonnet text-char")} data-testid="unsubscribe-one">
          {pending ? <Loader2 className="size-4 animate-spin" /> : null}
          Unsubscribe
        </button>
        <button type="button" disabled={pending} onClick={() => run([kind, other])} className={cn(pill, "border-2 border-oxblood text-oxblood")} data-testid="unsubscribe-all">
          Stop offers and reminders
        </button>
      </div>
    </div>
  );
}
