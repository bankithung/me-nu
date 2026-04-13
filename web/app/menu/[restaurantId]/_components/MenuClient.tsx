'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useMemo, useRef, useState } from 'react';
import { CartItem, Category, MenuItem, Restaurant, Table } from '@/lib/types';
import {
  cartCount,
  cartTotal,
  formatPrice,
  loadCart,
  saveCart,
  saveTableToken,
} from '@/lib/cart';

interface Props {
  restaurant: Restaurant;
  categories: Category[];
  items: MenuItem[];
  table: Table | null;
  requestedTableToken: string | null;
}

export function MenuClient({
  restaurant,
  categories,
  items,
  table,
  requestedTableToken,
}: Props) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [activeCat, setActiveCat] = useState<string>('__all__');
  const sectionRefs = useRef<Record<string, HTMLElement | null>>({});

  useEffect(() => {
    setCart(loadCart(restaurant.id));
    if (table?.qr_token) saveTableToken(restaurant.id, table.qr_token);
    setHydrated(true);
  }, [restaurant.id, table?.qr_token]);

  useEffect(() => {
    if (hydrated) saveCart(restaurant.id, cart);
  }, [restaurant.id, cart, hydrated]);

  const sections = useMemo(() => {
    const byId = new Map<string, { category: Category | null; items: MenuItem[] }>();
    for (const c of categories) byId.set(c.id, { category: c, items: [] });
    byId.set('__u__', { category: null, items: [] });
    for (const item of items) {
      const key = item.category_id ?? '__u__';
      (byId.get(key) ?? byId.get('__u__'))!.items.push(item);
    }
    return Array.from(byId.values()).filter(s => s.items.length > 0);
  }, [categories, items]);

  const countById = (id: string) =>
    cart.find(c => c.menu_item_id === id)?.quantity ?? 0;

  const addOne = (item: MenuItem) => {
    setCart(prev => {
      const existing = prev.find(c => c.menu_item_id === item.id);
      if (existing) {
        return prev.map(c =>
          c.menu_item_id === item.id ? { ...c, quantity: c.quantity + 1 } : c,
        );
      }
      return [
        ...prev,
        {
          menu_item_id: item.id,
          name: item.name,
          price: Number(item.price),
          image: item.images?.[0] ?? null,
          quantity: 1,
        },
      ];
    });
  };

  const removeOne = (menuItemId: string) => {
    setCart(prev =>
      prev
        .map(c =>
          c.menu_item_id === menuItemId ? { ...c, quantity: c.quantity - 1 } : c,
        )
        .filter(c => c.quantity > 0),
    );
  };

  const scrollToCategory = (key: string) => {
    setActiveCat(key);
    const el = sectionRefs.current[key];
    if (el) {
      const y = el.getBoundingClientRect().top + window.scrollY - 120;
      window.scrollTo({ top: y, behavior: 'smooth' });
    }
  };

  const total = cartTotal(cart);
  const count = cartCount(cart);
  const tableInvalid = requestedTableToken && !table;

  return (
    <div className="min-h-screen bg-[var(--background)] pb-32">
      <header className="relative overflow-hidden bg-gradient-to-br from-[#1c1917] to-[#0c0a09] text-white">
        <div className="absolute inset-0 opacity-15">
          <div className="absolute -top-20 -right-20 h-80 w-80 rounded-full bg-[var(--brand)] blur-3xl" />
        </div>
        <div className="relative mx-auto flex max-w-3xl items-center gap-4 px-5 py-8">
          {restaurant.logo_url ? (
            <Image
              src={restaurant.logo_url}
              alt={restaurant.name}
              width={56}
              height={56}
              className="h-14 w-14 rounded-2xl bg-white object-cover ring-2 ring-white/20"
            />
          ) : (
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10 text-xl font-bold ring-2 ring-white/20">
              {restaurant.name.charAt(0)}
            </div>
          )}
          <div className="min-w-0 flex-1">
            <h1 className="truncate text-xl font-semibold tracking-tight">
              {restaurant.name}
            </h1>
            <div className="mt-0.5 flex items-center gap-2 text-xs text-white/70">
              {table ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2 py-0.5 font-medium">
                  <span className="text-white/50">Table</span>
                  <span className="text-white">{table.table_number}</span>
                </span>
              ) : null}
              {restaurant.address ? (
                <span className="truncate">· {restaurant.address}</span>
              ) : null}
            </div>
          </div>
        </div>
      </header>

      {sections.length > 1 ? (
        <nav className="sticky top-0 z-20 border-b border-[var(--border)] bg-white/85 backdrop-blur">
          <div className="mx-auto max-w-3xl">
            <div className="flex gap-1 overflow-x-auto px-4 py-3 [&::-webkit-scrollbar]:hidden">
              {sections.map(s => {
                const key = s.category?.id ?? '__u__';
                const label = s.category?.name ?? 'Other';
                const active = activeCat === key;
                return (
                  <button
                    key={key}
                    onClick={() => scrollToCategory(key)}
                    className={`whitespace-nowrap rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
                      active
                        ? 'bg-[var(--foreground)] text-white'
                        : 'bg-[var(--surface)] text-[var(--muted)] ring-1 ring-[var(--border)] hover:bg-[var(--border)]/30'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>
        </nav>
      ) : null}

      {!table ? (
        <div className="mx-auto max-w-3xl px-5 pt-4">
          <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
            <p className="font-medium">
              {tableInvalid ? 'Table not recognized' : 'No table selected'}
            </p>
            <p className="mt-0.5 text-xs">
              Browse freely, but to place an order please scan the QR code at your
              table.
            </p>
          </div>
        </div>
      ) : null}

      <main className="mx-auto max-w-3xl px-5 pt-6">
        {sections.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-[var(--border-2)] bg-white py-20 text-center">
            <p className="text-base font-semibold text-[var(--foreground)]">
              Menu is being prepared
            </p>
            <p className="mt-1 text-sm text-[var(--muted)]">
              Please check back in a moment.
            </p>
          </div>
        ) : (
          <div className="space-y-10">
            {sections.map(section => {
              const key = section.category?.id ?? '__u__';
              return (
                <section
                  key={key}
                  id={`cat-${key}`}
                  ref={el => {
                    sectionRefs.current[key] = el;
                  }}
                >
                  <div className="mb-4 flex items-baseline justify-between">
                    <h2 className="text-lg font-semibold tracking-tight text-[var(--foreground)]">
                      {section.category?.name ?? 'Other'}
                    </h2>
                    <span className="text-xs text-[var(--muted-2)]">
                      {section.items.length}{' '}
                      {section.items.length === 1 ? 'item' : 'items'}
                    </span>
                  </div>
                  <div className="space-y-3">
                    {section.items.map(item => {
                      const qty = countById(item.id);
                      return (
                        <article
                          key={item.id}
                          className="group flex overflow-hidden rounded-2xl bg-white ring-1 ring-[var(--border)] transition-shadow hover:shadow-md"
                        >
                          <div className="flex flex-1 flex-col justify-between p-4">
                            <div>
                              <h3 className="font-medium leading-snug text-[var(--foreground)]">
                                {item.name}
                              </h3>
                              {item.description ? (
                                <p className="mt-1 line-clamp-2 text-[13px] leading-snug text-[var(--muted)]">
                                  {item.description}
                                </p>
                              ) : null}
                            </div>
                            <div className="mt-3 flex items-center justify-between">
                              <span className="text-base font-semibold tabular-nums text-[var(--foreground)]">
                                {formatPrice(Number(item.price))}
                              </span>
                              {qty === 0 ? (
                                <button
                                  onClick={() => addOne(item)}
                                  className="rounded-full bg-[var(--brand)] px-5 py-1.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[var(--brand-hover)]"
                                >
                                  Add
                                </button>
                              ) : (
                                <div className="flex items-center gap-1 rounded-full bg-[var(--foreground)] p-1">
                                  <button
                                    onClick={() => removeOne(item.id)}
                                    className="flex h-7 w-7 items-center justify-center rounded-full text-white/90 transition-colors hover:bg-white/10"
                                    aria-label="Remove one"
                                  >
                                    <MinusIcon />
                                  </button>
                                  <span className="min-w-[1.5rem] text-center text-sm font-semibold text-white tabular-nums">
                                    {qty}
                                  </span>
                                  <button
                                    onClick={() => addOne(item)}
                                    className="flex h-7 w-7 items-center justify-center rounded-full text-white transition-colors hover:bg-white/10"
                                    aria-label="Add one"
                                  >
                                    <PlusIcon />
                                  </button>
                                </div>
                              )}
                            </div>
                          </div>
                          {item.images?.[0] ? (
                            <div className="relative my-3 mr-3 h-28 w-28 flex-shrink-0 overflow-hidden rounded-xl bg-[var(--border)]/50 sm:h-32 sm:w-32">
                              <Image
                                src={item.images[0]}
                                alt={item.name}
                                fill
                                sizes="(max-width: 640px) 112px, 128px"
                                className="object-cover transition-transform duration-300 group-hover:scale-105"
                              />
                            </div>
                          ) : null}
                        </article>
                      );
                    })}
                  </div>
                </section>
              );
            })}
          </div>
        )}
      </main>

      {count > 0 ? (
        <div className="fixed inset-x-0 bottom-0 z-30 px-5 pb-5 pt-3">
          <div className="mx-auto max-w-3xl">
            {table ? (
              <Link
                href={`/menu/${restaurant.id}/cart`}
                className="flex items-center justify-between rounded-2xl bg-[var(--foreground)] px-5 py-4 text-white shadow-xl shadow-black/20 ring-1 ring-white/10 transition-transform hover:scale-[1.01]"
              >
                <span className="flex items-center gap-3">
                  <span className="inline-flex h-8 min-w-[2rem] items-center justify-center rounded-full bg-[var(--brand)] px-2 text-sm font-semibold tabular-nums">
                    {count}
                  </span>
                  <span className="text-sm font-semibold">View cart</span>
                </span>
                <span className="flex items-center gap-2 text-sm font-semibold tabular-nums">
                  {formatPrice(total)}
                  <ArrowIcon />
                </span>
              </Link>
            ) : (
              <div className="rounded-2xl bg-amber-50 px-5 py-4 text-sm text-amber-900 shadow-xl ring-1 ring-amber-200">
                <p className="font-semibold">
                  {count} item{count === 1 ? '' : 's'} ·{' '}
                  <span className="tabular-nums">{formatPrice(total)}</span>
                </p>
                <p className="mt-0.5 text-xs">
                  Scan the QR code at your table to place this order.
                </p>
              </div>
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}

function PlusIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
      <path
        d="M12 5v14M5 12h14"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
    </svg>
  );
}
function MinusIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
      <path
        d="M5 12h14"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
    </svg>
  );
}
function ArrowIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
      <path
        d="M5 12h14m-6-6 6 6-6 6"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
