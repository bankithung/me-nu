'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { Order, OrderStatus, Restaurant } from '@/lib/types';
import { formatPrice } from '@/lib/cart';

interface OrderItem {
  id: string;
  quantity: number;
  item_note: string | null;
  price_at_order: number;
  menu_item: { name: string } | null;
}

interface Props {
  initialOrder: Order;
  restaurant: Restaurant;
  items: OrderItem[];
  tableNumber: string | null;
}

const STATUS_STEPS: { key: OrderStatus; label: string; hint: string }[] = [
  { key: 'pending', label: 'Order received', hint: 'Your order is with the kitchen' },
  { key: 'preparing', label: 'Preparing', hint: 'Your food is being prepared' },
  { key: 'served', label: 'Served', hint: 'Enjoy your meal!' },
  { key: 'paid', label: 'Paid', hint: 'Thank you for dining with us' },
];

const statusIndex = (status: OrderStatus): number => {
  if (status === 'cancelled') return -1;
  return STATUS_STEPS.findIndex(s => s.key === status);
};

export function OrderStatusClient({
  initialOrder,
  restaurant,
  items,
  tableNumber,
}: Props) {
  const [order, setOrder] = useState<Order>(initialOrder);

  useEffect(() => {
    const channel = supabase
      .channel(`order-status:${order.id}`)
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'orders',
          filter: `id=eq.${order.id}`,
        },
        payload => {
          setOrder(current => ({ ...current, ...(payload.new as Order) }));
        },
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [order.id]);

  const currentIdx = statusIndex(order.status);
  const cancelled = order.status === 'cancelled';
  const currentStep = STATUS_STEPS[currentIdx];

  return (
    <div className="min-h-screen bg-[var(--background)] pb-10">
      <header className="bg-[var(--foreground)] text-white">
        <div className="mx-auto max-w-3xl px-5 py-5">
          <Link
            href={`/menu/${restaurant.id}`}
            className="mb-2 inline-flex items-center gap-1 text-sm text-white/70 transition-colors hover:text-white"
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
            Back to menu
          </Link>
          <h1 className="text-2xl font-semibold tracking-tight">
            {restaurant.name}
          </h1>
          {tableNumber ? (
            <p className="mt-0.5 text-sm text-white/60">
              Table {tableNumber} · Order #{order.id.slice(0, 8).toUpperCase()}
            </p>
          ) : null}
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-5 pt-6 space-y-5">
        <section
          className={`overflow-hidden rounded-3xl ring-1 ${
            cancelled
              ? 'bg-red-50 ring-red-200'
              : 'bg-white ring-[var(--border)]'
          }`}
        >
          {cancelled ? (
            <div className="p-6 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-100">
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
                  <path
                    d="M18 6 6 18M6 6l12 12"
                    stroke="#dc2626"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />
                </svg>
              </div>
              <p className="mt-3 text-lg font-semibold text-red-900">
                Order cancelled
              </p>
              <p className="mt-0.5 text-sm text-red-700">
                This order is no longer being prepared.
              </p>
            </div>
          ) : (
            <>
              <div className="bg-gradient-to-br from-[var(--brand-soft)] to-white p-6">
                <p className="text-xs font-semibold uppercase tracking-wider text-[var(--brand)]">
                  {currentStep?.label ?? 'Processing'}
                </p>
                <p className="mt-1 text-base font-medium text-[var(--foreground)]">
                  {currentStep?.hint}
                </p>
              </div>
              <div className="p-5">
                <ol className="space-y-0">
                  {STATUS_STEPS.map((step, idx) => {
                    const done = idx <= currentIdx;
                    const active = idx === currentIdx;
                    const isLast = idx === STATUS_STEPS.length - 1;
                    return (
                      <li key={step.key} className="relative flex gap-3 pb-5">
                        {!isLast ? (
                          <span
                            className={`absolute left-[11px] top-6 h-full w-[2px] ${
                              idx < currentIdx
                                ? 'bg-[var(--brand)]'
                                : 'bg-[var(--border)]'
                            }`}
                            aria-hidden
                          />
                        ) : null}
                        <span
                          className={`relative z-10 flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                            done
                              ? 'bg-[var(--brand)] text-white'
                              : 'bg-[var(--border)] text-[var(--muted-2)]'
                          }`}
                        >
                          {done && !active ? (
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none">
                              <path
                                d="m5 13 4 4L19 7"
                                stroke="currentColor"
                                strokeWidth="3"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              />
                            </svg>
                          ) : (
                            idx + 1
                          )}
                        </span>
                        <div className="flex-1 pt-0.5">
                          <p
                            className={`text-sm font-semibold ${
                              done ? 'text-[var(--foreground)]' : 'text-[var(--muted-2)]'
                            }`}
                          >
                            {step.label}
                          </p>
                          {active ? (
                            <p className="mt-0.5 text-xs text-[var(--brand)]">
                              <span className="inline-block h-1.5 w-1.5 animate-pulse rounded-full bg-[var(--brand)]" />{' '}
                              In progress
                            </p>
                          ) : null}
                        </div>
                      </li>
                    );
                  })}
                </ol>
              </div>
            </>
          )}
        </section>

        <section className="rounded-3xl bg-white p-5 ring-1 ring-[var(--border)]">
          <div className="mb-4 flex items-baseline justify-between">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
              Order summary
            </h2>
            <span className="text-[11px] text-[var(--muted-2)] tabular-nums">
              #{order.id.slice(0, 8).toUpperCase()}
            </span>
          </div>
          <ul className="divide-y divide-[var(--border)]">
            {items.map(item => (
              <li
                key={item.id}
                className="flex items-start justify-between gap-3 py-3 text-sm first:pt-0 last:pb-0"
              >
                <div className="flex-1">
                  <p>
                    <span className="font-semibold text-[var(--foreground)] tabular-nums">
                      {item.quantity}×
                    </span>{' '}
                    <span className="text-[var(--foreground)]">
                      {item.menu_item?.name ?? 'Item'}
                    </span>
                  </p>
                  {item.item_note ? (
                    <p className="mt-0.5 text-xs text-[var(--muted)]">
                      {item.item_note}
                    </p>
                  ) : null}
                </div>
                <span className="font-medium tabular-nums text-[var(--foreground)]">
                  {formatPrice(item.quantity * Number(item.price_at_order))}
                </span>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex items-baseline justify-between border-t border-dashed border-[var(--border)] pt-4">
            <span className="text-base font-semibold text-[var(--foreground)]">
              Total
            </span>
            <span className="text-xl font-semibold tabular-nums text-[var(--foreground)]">
              {formatPrice(Number(order.total))}
            </span>
          </div>
          {order.customer_note ? (
            <div className="mt-4 rounded-xl bg-[var(--background)] p-3 text-xs text-[var(--foreground)]">
              <span className="font-semibold">Note:</span>{' '}
              <span className="text-[var(--muted)]">{order.customer_note}</span>
            </div>
          ) : null}
        </section>

        {!cancelled ? (
          <Link
            href={`/menu/${restaurant.id}/order/${order.id}/bill`}
            className="flex items-center justify-center gap-2 rounded-2xl border border-[var(--border-2)] bg-white px-5 py-4 text-sm font-semibold text-[var(--foreground)] transition-colors hover:bg-[var(--surface)] hover:border-[var(--foreground)]"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
              <path
                d="M9 2h6a2 2 0 0 1 2 2v16l-3-2-2 2-2-2-2 2-2-2-3 2V4a2 2 0 0 1 2-2ZM9 7h6M9 11h6M9 15h3"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            View bill
          </Link>
        ) : null}
      </main>
    </div>
  );
}
