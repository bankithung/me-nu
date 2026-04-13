# Me-Nu

> Scan. Order. Serve.

QR-based restaurant ordering platform. Restaurants manage menus and tables through a React Native app; customers scan a QR at their table, browse the menu, and order directly from their phone — no install required.

## Monorepo layout

```
me-nu/
├── menu/        # React Native CLI app — for restaurant staff
├── web/         # Next.js web app — customer-facing menu + ordering
└── supabase/    # Database migrations (schema, RLS, triggers)
```

## Stack

| Layer | Tech |
|-------|------|
| Restaurant app | React Native 0.85 + TypeScript (strict) |
| Customer web | Next.js 16 + React 19 + Tailwind CSS 4 |
| Backend | Supabase (Postgres, Auth, Storage, Realtime) |
| State (RN) | Zustand |
| Forms (RN) | React Hook Form + Zod |
| QR codes | `react-native-qrcode-svg` |

## Architecture

- **Restaurant app** (`menu/`) is the authenticated admin tool. Owners sign up, add categories + menu items (with images), generate table QR codes, view live orders via Supabase Realtime, and progress orders through pending → preparing → served → paid.
- **Customer web** (`web/`) is anonymous. Scanning a QR (`/menu/{restaurantId}?table={qr_token}`) validates the table, serves a public menu, supports a cart with localStorage persistence, submits orders via anon-insert RLS policies, and shows live order status + a printable bill.
- **Supabase** enforces multi-tenant isolation at the database layer via Row-Level Security. Owners only see their own restaurant's data; anonymous customers can read menus but can only insert orders that reference tables/items belonging to the same restaurant (checked in policy `WITH CHECK` clauses).

## Quick start

### 1. Configure Supabase

Create a Supabase project, then run the migrations in `supabase/migrations/` in order. Set up a public storage bucket named `menu-media`.

### 2. Restaurant app (React Native)

```bash
cd menu
cp .env.example .env       # fill in SUPABASE_URL, SUPABASE_ANON_KEY, CUSTOMER_MENU_URL_BASE
npm install --legacy-peer-deps

# Android (requires emulator running + JDK 17 + Android SDK)
npx react-native start     # terminal 1
cd android && ./gradlew app:installDebug  # terminal 2
```

### 3. Customer web (Next.js)

```bash
cd web
cp .env.example .env.local  # fill in NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY
npm install
npm run dev                 # http://localhost:3000
```

## Feature status

- [x] Email + password auth with auto-created restaurant (DB trigger)
- [x] Menu CRUD with up to 3 images per item → Supabase Storage
- [x] Categories CRUD
- [x] Tables with unique per-table QR codes + share/print
- [x] Live orders with realtime subscription + vibration alert
- [x] Order status flow: pending → preparing → served → paid → cancelled
- [x] Dashboard (today's orders, revenue, active tables)
- [x] Restaurant profile edit (name, address, phone, logo)
- [x] RLS (owner full access + validated anon insert for orders)
- [x] Customer web menu with sticky category tabs + cart
- [x] Anonymous order submission with cross-tenant integrity checks
- [x] Live order status with real-time timeline
- [x] Printable bill / receipt with Web Share API

Deferred to v2: videos, Google/Apple sign-in, push notifications, offline support, multi-staff roles, in-app MP3 sound (vibration now), custom app icon / splash.

## Deploy

- **Web:** deploy `web/` to Vercel (auto-detects Next.js). Set the two `NEXT_PUBLIC_SUPABASE_*` env vars in the project settings.
- **Android:** `./gradlew app:assembleRelease` with a signed keystore, then upload to Google Play Console. Package ID is `com.menu.restaurant` — this is fixed once published.
- **iOS:** `cd ios && pod install`, open `menu.xcworkspace`, archive + upload to App Store Connect.

After deploying the web app, update `menu/.env`:

```
CUSTOMER_MENU_URL_BASE=https://your-deployed-domain.com/menu
```

Rebuild the RN app so new table QR codes encode the real URL.

## License

MIT
