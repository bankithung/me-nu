'use client';

import Link from 'next/link';
import Image from 'next/image';
import { Order, Restaurant } from '@/lib/types';
import { formatPrice } from '@/lib/cart';

interface OrderItem {
  id: string;
  quantity: number;
  item_note: string | null;
  price_at_order: number;
  menu_item: { name: string } | null;
}

interface Props {
  order: Order;
  restaurant: Restaurant;
  items: OrderItem[];
  tableNumber: string | null;
}

const formatBillDate = (iso: string): string => {
  const d = new Date(iso);
  return d.toLocaleString('en-US', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
};

export function BillView({ order, restaurant, items, tableNumber }: Props) {
  const subtotal = items.reduce(
    (s, i) => s + i.quantity * Number(i.price_at_order),
    0,
  );
  const total = Number(order.total);
  const adjustment = total - subtotal;
  const billNumber = order.id.slice(0, 8).toUpperCase();
  const itemCount = items.reduce((s, i) => s + i.quantity, 0);

  const handlePrint = () => {
    if (typeof window !== 'undefined') window.print();
  };

  const handleShare = async () => {
    if (typeof navigator === 'undefined' || !navigator.share) {
      await navigator.clipboard?.writeText(window.location.href);
      return;
    }
    try {
      await navigator.share({
        title: `${restaurant.name} — Bill #${billNumber}`,
        text: `Your bill from ${restaurant.name} · ${formatPrice(total)}`,
        url: window.location.href,
      });
    } catch {
      /* cancelled */
    }
  };

  return (
    <div className="min-h-screen bg-[var(--background)]">
      <div className="no-print sticky top-0 z-20 border-b border-[var(--border)] bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-5 py-3">
          <Link
            href={`/menu/${restaurant.id}/order/${order.id}`}
            className="inline-flex items-center gap-1 text-sm font-medium text-[var(--muted)] transition-colors hover:text-[var(--foreground)]"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
              <path
                d="m15 18-6-6 6-6"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            Back
          </Link>
          <div className="flex items-center gap-2">
            <button
              onClick={handleShare}
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-2)] bg-white px-3.5 py-1.5 text-xs font-semibold text-[var(--foreground)] transition-colors hover:bg-[var(--background)]"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                <path
                  d="M4 12v7a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7M16 6l-4-4-4 4M12 2v14"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              Share
            </button>
            <button
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 rounded-full bg-[var(--foreground)] px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-black"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                <path
                  d="M6 9V2h12v7M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2M6 14h12v8H6z"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              Print / Save PDF
            </button>
          </div>
        </div>
      </div>

      <main className="mx-auto max-w-2xl px-5 py-8 print:px-0 print:py-0">
        <div className="print-page overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-[var(--border)] print:rounded-none print:shadow-none print:ring-0">
          <div className="relative overflow-hidden bg-gradient-to-br from-[#1c1917] to-[#0c0a09] px-8 py-8 text-white print:bg-white print:text-black">
            <div className="absolute inset-0 opacity-15 print:hidden">
              <div className="absolute -top-20 -right-20 h-64 w-64 rounded-full bg-[var(--brand)] blur-3xl" />
            </div>
            <div className="relative flex items-start gap-4">
              {restaurant.logo_url ? (
                <Image
                  src={restaurant.logo_url}
                  alt={restaurant.name}
                  width={60}
                  height={60}
                  className="h-15 w-15 rounded-xl bg-white object-cover ring-2 ring-white/20"
                />
              ) : (
                <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-white/10 text-2xl font-bold text-white ring-2 ring-white/20 print:bg-[var(--brand-soft)] print:text-[var(--brand)] print:ring-0">
                  {restaurant.name.charAt(0)}
                </div>
              )}
              <div className="flex-1">
                <h1 className="text-xl font-semibold tracking-tight">
                  {restaurant.name}
                </h1>
                {restaurant.address ? (
                  <p className="mt-0.5 text-xs text-white/70 print:text-black/70">
                    {restaurant.address}
                  </p>
                ) : null}
                {restaurant.phone ? (
                  <p className="text-xs text-white/70 print:text-black/70">
                    {restaurant.phone}
                  </p>
                ) : null}
              </div>
            </div>
          </div>

          <div className="px-8 py-6">
            <div className="flex items-baseline justify-between border-b border-dashed border-[var(--border-2)] pb-4">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--muted-2)]">
                  Bill
                </p>
                <p className="mt-0.5 font-mono text-base font-semibold text-[var(--foreground)]">
                  #{billNumber}
                </p>
              </div>
              <div className="text-right">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--muted-2)]">
                  Date
                </p>
                <p className="mt-0.5 text-sm text-[var(--foreground)]">
                  {formatBillDate(order.created_at)}
                </p>
              </div>
            </div>

            <div className="flex items-baseline justify-between py-3 text-sm">
              <span className="text-[var(--muted)]">Table</span>
              <span className="font-semibold text-[var(--foreground)]">
                {tableNumber ?? '—'}
              </span>
            </div>
            <div className="flex items-baseline justify-between pb-4 text-sm">
              <span className="text-[var(--muted)]">Status</span>
              <span className="font-semibold capitalize text-[var(--foreground)]">
                {order.status}
              </span>
            </div>

            <div className="border-t border-[var(--border)] pt-4">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--muted-2)]">
                Items ({itemCount})
              </p>
              <ul className="mt-3 font-mono text-[13px]">
                {items.map(item => {
                  const lineTotal = item.quantity * Number(item.price_at_order);
                  return (
                    <li key={item.id} className="py-1.5">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex-1 min-w-0">
                          <span className="text-[var(--foreground)]">
                            {item.menu_item?.name ?? 'Item'}
                          </span>
                          <span className="ml-2 text-[var(--muted)] tabular-nums">
                            ×{item.quantity}
                          </span>
                        </div>
                        <span className="tabular-nums text-[var(--foreground)]">
                          {formatPrice(lineTotal)}
                        </span>
                      </div>
                      {item.item_note ? (
                        <p className="mt-0.5 text-[11px] text-[var(--muted-2)]">
                          {item.item_note}
                        </p>
                      ) : null}
                      <p className="mt-1 font-sans text-[11px] text-[var(--muted-2)] tabular-nums">
                        @ {formatPrice(Number(item.price_at_order))} each
                      </p>
                    </li>
                  );
                })}
              </ul>
            </div>

            <div className="mt-4 border-t border-dashed border-[var(--border-2)] pt-4 font-mono text-sm">
              <div className="flex justify-between py-1">
                <span className="text-[var(--muted)]">Subtotal</span>
                <span className="tabular-nums text-[var(--foreground)]">
                  {formatPrice(subtotal)}
                </span>
              </div>
              {Math.abs(adjustment) > 0.005 ? (
                <div className="flex justify-between py-1">
                  <span className="text-[var(--muted)]">Adjustment</span>
                  <span className="tabular-nums text-[var(--foreground)]">
                    {formatPrice(adjustment)}
                  </span>
                </div>
              ) : null}
            </div>

            <div className="mt-3 flex items-center justify-between border-t-2 border-double border-[var(--foreground)] pt-4 font-mono">
              <span className="text-sm font-semibold uppercase tracking-wider text-[var(--foreground)]">
                Total
              </span>
              <span className="text-2xl font-semibold tabular-nums text-[var(--foreground)]">
                {formatPrice(total)}
              </span>
            </div>

            {order.customer_note ? (
              <div className="mt-6 rounded-xl bg-[var(--background)] p-3 text-xs">
                <p className="font-semibold text-[var(--foreground)]">
                  Customer note
                </p>
                <p className="mt-0.5 text-[var(--muted)]">
                  {order.customer_note}
                </p>
              </div>
            ) : null}
          </div>

          <div className="border-t border-dashed border-[var(--border-2)] px-8 py-6 text-center">
            <p className="text-sm font-medium text-[var(--foreground)]">
              Thank you for dining with us.
            </p>
            <p className="mt-1 text-[11px] text-[var(--muted-2)]">
              Powered by Me-Nu · Generated {new Date().toLocaleString('en-US', {
                dateStyle: 'short',
                timeStyle: 'short',
              })}
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
