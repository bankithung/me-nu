'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { CartItem, Restaurant } from '@/lib/types';
import {
  cartTotal,
  clearCart,
  formatPrice,
  loadCart,
  loadTableToken,
  saveCart,
} from '@/lib/cart';

interface Props {
  restaurant: Restaurant;
}

export function CartClient({ restaurant }: Props) {
  const router = useRouter();
  const [cart, setCart] = useState<CartItem[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [note, setNote] = useState('');
  const [tableId, setTableId] = useState<string | null>(null);
  const [tableNumber, setTableNumber] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const run = async () => {
      const token = loadTableToken(restaurant.id);
      if (!token) {
        setError(
          'No table selected. Scan the QR code at your table to place an order.',
        );
        setHydrated(true);
        return;
      }
      const { data: table } = await supabase
        .from('tables')
        .select('id, table_number')
        .eq('qr_token', token)
        .eq('restaurant_id', restaurant.id)
        .maybeSingle();

      if (!table) {
        setError('Table not found. Please scan the QR code again.');
        setHydrated(true);
        return;
      }
      setTableId(table.id);
      setTableNumber(table.table_number);
      setCart(loadCart(restaurant.id));
      setHydrated(true);
    };
    run();
  }, [restaurant.id]);

  useEffect(() => {
    if (hydrated) saveCart(restaurant.id, cart);
  }, [restaurant.id, cart, hydrated]);

  const total = cartTotal(cart);

  const updateQty = (menuItemId: string, delta: number) => {
    setCart(prev =>
      prev
        .map(c =>
          c.menu_item_id === menuItemId
            ? { ...c, quantity: c.quantity + delta }
            : c,
        )
        .filter(c => c.quantity > 0),
    );
  };

  const submit = async () => {
    if (!tableId || cart.length === 0) return;
    setSubmitting(true);
    setError(null);
    try {
      const { data: order, error: orderErr } = await supabase
        .from('orders')
        .insert({
          restaurant_id: restaurant.id,
          table_id: tableId,
          status: 'pending',
          total,
          customer_note: note.trim() || null,
        })
        .select()
        .single();
      if (orderErr) throw orderErr;
      if (!order) throw new Error('Order creation returned no data');

      const { error: itemsErr } = await supabase.from('order_items').insert(
        cart.map(item => ({
          order_id: order.id,
          menu_item_id: item.menu_item_id,
          quantity: item.quantity,
          item_note: item.note ?? null,
          price_at_order: item.price,
        })),
      );
      if (itemsErr) throw itemsErr;

      clearCart(restaurant.id);
      router.replace(`/menu/${restaurant.id}/order/${order.id}`);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not submit order. Please try again.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (!hydrated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--background)]">
        <div className="text-sm text-[var(--muted)]">Loading…</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--background)] pb-32">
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
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-semibold tracking-tight">
                Your order
              </h1>
              {tableNumber ? (
                <p className="mt-0.5 text-sm text-white/60">
                  {restaurant.name} · Table {tableNumber}
                </p>
              ) : null}
            </div>
            {cart.length > 0 ? (
              <div className="text-right">
                <p className="text-xs text-white/50">
                  {cart.reduce((s, i) => s + i.quantity, 0)} items
                </p>
                <p className="text-lg font-semibold tabular-nums">
                  {formatPrice(total)}
                </p>
              </div>
            ) : null}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-5 pt-6">
        {cart.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-[var(--border-2)] bg-white py-16 text-center">
            <p className="text-base font-semibold text-[var(--foreground)]">
              Your cart is empty
            </p>
            <p className="mt-1 text-sm text-[var(--muted)]">
              Add some items from the menu to get started.
            </p>
            <Link
              href={`/menu/${restaurant.id}`}
              className="mt-5 inline-flex rounded-full bg-[var(--foreground)] px-5 py-2 text-sm font-semibold text-white"
            >
              Browse menu
            </Link>
          </div>
        ) : (
          <>
            <ul className="space-y-2">
              {cart.map(item => (
                <li
                  key={item.menu_item_id}
                  className="flex gap-3 rounded-2xl bg-white p-3 ring-1 ring-[var(--border)]"
                >
                  <div className="relative h-16 w-16 flex-shrink-0 overflow-hidden rounded-xl bg-[var(--border)]/50">
                    {item.image ? (
                      <Image
                        src={item.image}
                        alt={item.name}
                        fill
                        sizes="64px"
                        className="object-cover"
                      />
                    ) : null}
                  </div>
                  <div className="flex flex-1 flex-col justify-between">
                    <div>
                      <p className="font-medium text-[var(--foreground)]">
                        {item.name}
                      </p>
                      <p className="text-xs text-[var(--muted)] tabular-nums">
                        {formatPrice(item.price)} each
                      </p>
                    </div>
                    <div className="mt-1 flex items-center justify-between">
                      <div className="flex items-center gap-1 rounded-full bg-[var(--background)] p-1 ring-1 ring-[var(--border)]">
                        <button
                          onClick={() => updateQty(item.menu_item_id, -1)}
                          className="flex h-6 w-6 items-center justify-center rounded-full text-[var(--foreground)] transition-colors hover:bg-[var(--border)]"
                          aria-label="Remove one"
                        >
                          <svg width="12" height="12" viewBox="0 0 24 24" fill="none">
                            <path
                              d="M5 12h14"
                              stroke="currentColor"
                              strokeWidth="2.5"
                              strokeLinecap="round"
                            />
                          </svg>
                        </button>
                        <span className="min-w-[1.25rem] text-center text-sm font-semibold tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => updateQty(item.menu_item_id, 1)}
                          className="flex h-6 w-6 items-center justify-center rounded-full text-[var(--foreground)] transition-colors hover:bg-[var(--border)]"
                          aria-label="Add one"
                        >
                          <svg width="12" height="12" viewBox="0 0 24 24" fill="none">
                            <path
                              d="M12 5v14M5 12h14"
                              stroke="currentColor"
                              strokeWidth="2.5"
                              strokeLinecap="round"
                            />
                          </svg>
                        </button>
                      </div>
                      <span className="text-sm font-semibold tabular-nums text-[var(--foreground)]">
                        {formatPrice(item.price * item.quantity)}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>

            <div className="mt-6 rounded-2xl bg-white p-4 ring-1 ring-[var(--border)]">
              <label
                htmlFor="note"
                className="block text-xs font-semibold uppercase tracking-wider text-[var(--muted)]"
              >
                Note for the kitchen
              </label>
              <textarea
                id="note"
                value={note}
                onChange={e => setNote(e.target.value)}
                rows={3}
                placeholder="Allergies, preferences, special requests…"
                className="mt-2 w-full resize-none rounded-xl bg-[var(--background)] p-3 text-sm text-[var(--foreground)] outline-none ring-1 ring-[var(--border)] transition-colors focus:bg-white focus:ring-2 focus:ring-[var(--brand)]"
              />
            </div>

            <div className="mt-6 rounded-2xl bg-white p-4 ring-1 ring-[var(--border)]">
              <div className="flex items-baseline justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
                  Total
                </span>
                <span className="text-2xl font-semibold tabular-nums text-[var(--foreground)]">
                  {formatPrice(total)}
                </span>
              </div>
              <p className="mt-1 text-[11px] text-[var(--muted-2)]">
                Pay at the counter once your order is served.
              </p>
            </div>
          </>
        )}

        {error ? (
          <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
            <p className="font-medium">Could not submit</p>
            <p className="mt-0.5 text-xs opacity-90">{error}</p>
          </div>
        ) : null}
      </main>

      {cart.length > 0 ? (
        <div className="fixed inset-x-0 bottom-0 z-30 px-5 pb-5 pt-3">
          <div className="mx-auto max-w-3xl">
            <button
              onClick={submit}
              disabled={submitting || !tableId}
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[var(--brand)] px-5 py-4 text-base font-semibold text-white shadow-xl shadow-[var(--brand)]/30 transition-colors hover:bg-[var(--brand-hover)] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Spinner />
                  Sending order…
                </>
              ) : (
                <>
                  Place order · <span className="tabular-nums">{formatPrice(total)}</span>
                </>
              )}
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function Spinner() {
  return (
    <svg
      className="animate-spin"
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
    >
      <circle
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeOpacity="0.25"
        strokeWidth="3"
      />
      <path
        d="M12 2a10 10 0 0 1 10 10"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}
