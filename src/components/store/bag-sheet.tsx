"use client";

import { useEffect, useSyncExternalStore, type ReactNode } from "react";
import { ShoppingBag } from "lucide-react";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

/* Tiny global store so anything (toasts, "Buy again", links) can open the bag. */
let open = false;
const subs = new Set<() => void>();
function setBagOpen(v: boolean) {
  if (open === v) return;
  open = v;
  subs.forEach((f) => f());
}
const subscribe = (f: () => void) => {
  subs.add(f);
  return () => subs.delete(f);
};

/** Open the bag sheet from anywhere on the client. */
export function openBag() {
  setBagOpen(true);
}

const iconBtn =
  "relative inline-flex size-11 items-center justify-center rounded-full text-char transition hover:bg-sand focus-visible:ring-3 focus-visible:ring-ring/50 outline-none";

/**
 * Bag icon + slide-over sheet. `children` is the server-rendered bag, so it
 * refreshes with the page after every add / qty change (server actions call refresh()).
 */
export function BagSheet({ count, children }: { count: number; children: ReactNode }) {
  const isOpen = useSyncExternalStore(subscribe, () => open, () => false);

  // /cart and ?bag=open (old links, emails) land here with the bag open.
  useEffect(() => {
    const url = new URL(window.location.href);
    if (url.searchParams.get("bag") === "open") {
      url.searchParams.delete("bag");
      window.history.replaceState(window.history.state, "", url.pathname + url.search + url.hash);
      setBagOpen(true);
    }
  }, []);

  return (
    <Sheet open={isOpen} onOpenChange={setBagOpen}>
      <button
        type="button"
        onClick={() => setBagOpen(true)}
        className={iconBtn}
        aria-label={`Bag, ${count} item${count === 1 ? "" : "s"}`}
        data-testid="bag-button"
      >
        <ShoppingBag className="size-5" />
        {count > 0 ? (
          <span
            data-testid="bag-count"
            className="absolute -top-0.5 -right-0.5 inline-flex min-w-5 items-center justify-center rounded-full bg-bonnet px-1 text-[11px] font-bold text-char"
          >
            {count}
          </span>
        ) : null}
      </button>
      <SheetContent
        side="right"
        data-testid="bag-sheet"
        className={cn(
          "w-full gap-0 border-line bg-cream p-0 data-[side=right]:w-full data-[side=right]:sm:max-w-md",
          // Smooth slide: full-width travel, ease-out on open, quicker on close.
          "duration-[420ms] ease-[cubic-bezier(0.22,1,0.36,1)] data-ending-style:duration-[260ms] data-ending-style:ease-in",
          "data-starting-style:opacity-100 data-ending-style:opacity-100",
          "data-[side=right]:data-starting-style:translate-x-full data-[side=right]:data-ending-style:translate-x-full",
          "motion-reduce:transition-none",
        )}
        // Close when a link inside is followed (product, checkout, menu).
        onClickCapture={(e) => {
          const a = (e.target as HTMLElement).closest("a[href]");
          if (a && a.getAttribute("href") !== "#") setBagOpen(false);
        }}
      >
        <div className="px-5 pt-5 pb-4">
          <SheetTitle className="font-sans text-heading-sm font-bold">Your bag</SheetTitle>
          <SheetDescription className="text-sm">
            {count > 0 ? `${count} item${count === 1 ? "" : "s"}` : "Nothing here yet"}
          </SheetDescription>
        </div>
        {children}
      </SheetContent>
    </Sheet>
  );
}

/** A link-styled button that opens the bag (for places that used to link to /cart). */
export function OpenBagButton({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <button type="button" onClick={() => setBagOpen(true)} className={className}>
      {children}
    </button>
  );
}
