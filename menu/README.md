# Me-Nu

> Scan. Order. Serve.

Restaurant management app — staff manage menu, tables, and live orders; customers scan a QR on their table, view the menu, and order without installing anything.

This repo contains the **React Native CLI restaurant app**. The customer-facing web menu is a separate project (to be scaffolded as a Next.js app sharing the same Supabase backend).

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | React Native 0.85 + TypeScript (strict) |
| Navigation | React Navigation 7 (Stack + Bottom Tabs) |
| State | Zustand |
| Forms | React Hook Form + Zod |
| Backend | Supabase (Postgres, Auth, Storage, Realtime) |
| QR Codes | `react-native-qrcode-svg` |
| Images | `react-native-image-picker` → Supabase Storage |
| Env | `react-native-config` |

## Prerequisites

- Node ≥ 18 (tested on 22)
- JDK 17
- Android SDK (API 34+) with `ANDROID_HOME` set
- An Android emulator or physical device

## Setup

```bash
npm install --legacy-peer-deps
# Supabase credentials live in .env (not checked in)
# Copy .env.example and fill in SUPABASE_URL and SUPABASE_ANON_KEY
```

## Run

On Windows using Git Bash, the RN CLI's gradle invocation can fail to find `gradlew.bat`. Use one of these approaches:

**Option A (recommended, Git Bash / WSL):**
```bash
# Terminal 1
npm start

# Terminal 2
cd android && ./gradlew app:installDebug
adb shell am start -n com.menu.restaurant/.MainActivity
```

**Option B (Windows cmd.exe / PowerShell):**
```powershell
npx react-native run-android
```

**Option C (iOS, macOS only):**
```bash
cd ios && pod install && cd ..
npx react-native run-ios
```

## Project Structure

```
src/
├── app/              # Root App
├── components/
│   ├── common/       # Button, Input, Card, Text, SafeArea, LoadingOverlay, EmptyState, Spacer
│   ├── menu/         # MenuItemCard, CategoryPicker
│   ├── orders/       # OrderCard, StatusBadge
│   └── tables/       # TableCard
├── screens/
│   ├── auth/         # Login, Register, ForgotPassword
│   ├── dashboard/    # Dashboard
│   ├── menu/         # MenuList, MenuItemForm, Categories
│   ├── orders/       # OrdersList, OrderDetail
│   ├── tables/       # TablesList, QrDetail
│   └── settings/     # Settings, EditProfile
├── navigation/       # Root, Auth, Main navigators + types
├── services/         # supabase, auth, menu, categories, tables, orders, restaurant, storage
├── stores/           # useAuthStore (Zustand)
├── hooks/            # useAuth, useRealtimeOrders, useImagePicker
├── utils/            # validation (Zod), format, constants, authErrors, sound
├── types/            # Restaurant, Category, MenuItem, Table, Order, OrderItem
├── theme/            # colors, typography, spacing
└── assets/           # images, sounds, fonts
```

## Supabase

Project `me-nu` in region `ap-southeast-1`. 6 tables, RLS enabled, storage bucket `menu-media` (public, 5 MB, JPEG/PNG/WebP). SQL migrations in `../supabase/migrations/`.

## Feature Status

- [x] Auth (email + password, sign-up creates restaurant)
- [x] Menu CRUD (up to 3 images per item)
- [x] Categories CRUD
- [x] Tables with unique per-table QR codes
- [x] QR share/export as PNG
- [x] Live orders with realtime subscription + vibration alert
- [x] Order status flow: pending → preparing → served → paid
- [x] Dashboard (today's orders, revenue, active tables)
- [x] Restaurant profile edit
- [x] Row-Level Security (owner-scoped + validated public insert)

**Deferred to v2:** videos on menu items, Google/Apple sign-in, push notifications, offline support, in-app MP3 sound (vibration for now), custom app icon/splash, multi-staff roles.

## Scripts

```bash
npm run android     # Build & run on Android (see Run notes above)
npm run ios         # Build & run on iOS (macOS)
npm start           # Metro bundler
npm run lint        # ESLint
npm test            # Jest
npx tsc --noEmit    # Type-check
```
