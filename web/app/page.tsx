export default function Home() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[var(--background)] p-6">
      <div className="w-full max-w-md rounded-3xl bg-white p-10 text-center shadow-sm ring-1 ring-[var(--border)]">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[var(--brand-soft)]">
          <span className="text-2xl font-bold text-[var(--brand)]">M</span>
        </div>
        <h1 className="mt-6 text-3xl font-semibold tracking-tight text-[var(--foreground)]">
          Me-Nu
        </h1>
        <p className="mt-1 text-sm text-[var(--muted)]">Scan. Order. Serve.</p>
        <div className="mt-8 rounded-2xl border border-dashed border-[var(--border-2)] p-5">
          <p className="text-sm text-[var(--muted)]">
            Scan the QR code at your table to view the menu and place an order.
          </p>
        </div>
      </div>
    </main>
  );
}
