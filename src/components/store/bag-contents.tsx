import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ShoppingBag } from "lucide-react";
import type { CartLine } from "@/server/cart";
import { getAllProductCards, getFreeDeliveryFrom } from "@/server/catalogue";
import { formatNaira } from "@/lib/money";
import { CartLines, FreeDeliveryBar, type CartLineView } from "./cart-view";
import { QuickAdd } from "./quick-add";

/** The bag inside the slide-over sheet (server-rendered, refreshed by cart actions). */
export async function BagContents({ lines }: { lines: CartLine[] }) {
  if (!lines.length) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
        <span className="inline-flex size-16 items-center justify-center rounded-full bg-sand">
          <ShoppingBag className="size-7" />
        </span>
        <p className="text-heading-sm font-bold">Your bag is empty</p>
        <p className="text-muted-foreground">The grill is hot and waiting. Start with a best seller.</p>
        <Link href="/menu" className="inline-flex h-12 items-center rounded-full bg-bonnet px-6 font-bold">Browse the menu</Link>
      </div>
    );
  }

  const [freeFrom, cards] = await Promise.all([getFreeDeliveryFrom(), getAllProductCards()]);
  const view: CartLineView[] = lines.map((l) => ({
    itemId: l.itemId,
    href: l.kind === "variant" ? `/menu/${l.productSlug}` : `/combos/${l.comboSlug}`,
    name: l.name,
    size: l.size,
    imageUrl: l.imageUrl,
    unitKobo: l.unitKobo,
    qty: l.qty,
    stock: l.stock,
    available: l.available,
  }));
  const subtotal = lines.reduce((s, l) => s + l.unitKobo * l.qty, 0);
  const blocked = lines.some((l) => !l.available);
  const inBag = new Set(lines.flatMap((l) => (l.kind === "variant" ? [l.productId] : [])));
  const upsell = cards.filter((c) => c.isSide && !inBag.has(c.id) && c.totalStock > 0 && c.defaultVariantId).slice(0, 3);

  return (
    <>
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5">
        <CartLines lines={view} />
        {upsell.length ? (
          <section className="py-6">
            <h2 className="mb-3 font-sans text-subheading font-bold">Add a side?</h2>
            <ul className="flex flex-col gap-3">
              {upsell.map((p) => (
                <li key={p.id} className="flex items-center gap-3 rounded-2xl bg-white p-2.5">
                  <Link href={`/menu/${p.slug}`} className="relative size-14 shrink-0 overflow-hidden rounded-xl bg-sand">
                    {p.image ? <Image src={p.image.url} alt="" fill sizes="56px" className="object-cover" /> : null}
                  </Link>
                  <div className="min-w-0 flex-1">
                    <Link href={`/menu/${p.slug}`} className="block truncate font-bold hover:underline">{p.name}</Link>
                    <p className="text-sm text-muted-foreground">{formatNaira(p.fromKobo)}</p>
                  </div>
                  <QuickAdd variantId={p.defaultVariantId!} name={p.name} priceKobo={p.fromKobo} />
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </div>

      <div className="flex flex-col gap-3 border-t border-line bg-white px-5 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
        <FreeDeliveryBar subtotalKobo={subtotal} thresholdKobo={freeFrom} />
        <dl className="flex justify-between text-body-lg">
          <dt>Subtotal</dt>
          <dd className="font-bold" data-testid="cart-subtotal">{formatNaira(subtotal)}</dd>
        </dl>
        <p className="-mt-2 text-sm text-muted-foreground">Delivery and discounts are calculated at checkout.</p>
        {blocked ? (
          <p className="rounded-xl bg-[#f6d6d0] p-3 text-sm font-bold text-[#7a1a0c]">Some items are sold out or low. Update your bag to continue.</p>
        ) : null}
        <Link
          href={blocked ? "#" : "/checkout"}
          aria-disabled={blocked}
          className={`inline-flex h-13 items-center justify-center gap-2 rounded-full bg-bonnet font-bold text-char ${blocked ? "pointer-events-none opacity-50" : ""}`}
          data-testid="checkout-link"
        >
          Checkout <ArrowRight className="size-4" />
        </Link>
      </div>
    </>
  );
}
