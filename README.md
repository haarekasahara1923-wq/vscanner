# VehicleQR

A production-ready QR code-based vehicle owner contact system built with Next.js 14.

## Tech Stack

- **Next.js 16** (App Router, TypeScript)
- **Neon PostgreSQL** + **Drizzle ORM**
- **NextAuth.js v5** (credentials-only)
- **Cloudinary** (vehicle photo upload)
- **Razorpay** (INR payments)
- **Resend** (email notifications)
- **Tailwind CSS** (styling)

## Getting Started

### 1. Clone and install

```bash
git clone <your-repo>
cd vehicleqr
npm install
```

### 2. Set up environment variables

Copy `.env.example` to `.env.local` and fill in all values:

```bash
cp .env.example .env.local
```

Required variables:
- `DATABASE_URL` — Neon PostgreSQL connection string
- `AUTH_SECRET` — Random secret (run `openssl rand -base64 32`)
- `NEXTAUTH_URL` — Your production URL
- `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`
- `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `NEXT_PUBLIC_RAZORPAY_KEY_ID`
- `RESEND_API_KEY`, `RESEND_FROM_EMAIL`
- `SETUP_KEY` — A secret key for first-time setup
- `NEXT_PUBLIC_APP_URL` — Your app URL

### 3. Push database schema

```bash
npm run db:push
```

### 4. Run development server

```bash
npm run dev
```

### 5. First-time setup

Visit `/setup` to create the first admin account. You'll need your `SETUP_KEY`. This page permanently disables itself after first use.

### 6. Admin dashboard

Visit `/login` → `/dashboard` to:
- Generate QR code batches
- Download QR codes as PDF
- Monitor orders and payments
- View scan analytics

## How it works

1. **Admin generates** QR codes (VQR-XXXXXX format) in bulk
2. **Stickers are printed** with QR codes and sold to customers
3. **Vehicle owner scans** their sticker → visits `/activate/[code]` → registers their details
4. **Anyone else scans** the sticker → visits `/v/[code]` → sees contact card with WhatsApp & call buttons

## Database Schema

- `admins` — Admin accounts
- `qr_codes` — Generated QR codes (unactivated/activated)
- `vehicle_profiles` — Vehicle owner details linked to QR codes
- `orders` — Razorpay payment orders
- `scan_logs` — Every scan of a QR code

## Deployment

Deploy to Vercel:

```bash
vercel deploy
```

Set all environment variables in Vercel dashboard. After deployment, visit `/setup` once to create the admin account.
