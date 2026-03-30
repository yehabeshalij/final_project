# Testing EFI Shop E-Commerce Platform

## Overview
EFI Shop is an NX monorepo with three Next.js frontend apps and multiple Express.js backend microservices.

## Running the UI Apps

Each UI app runs independently via NX:

```bash
# Install dependencies first
pnpm install

# Start each app in a separate shell
npx nx run user-ui:dev    # http://localhost:3000
npx nx run seller-ui:dev  # http://localhost:3001
npx nx run admin-ui:dev   # http://localhost:3002
```

**Note:** First compilation of each page takes 30-45 seconds. Subsequent page loads are faster.

## Key Test Flows

### User UI (port 3000)
- **Homepage**: Verify tab title, header branding, hero banner
- **Footer**: Ethiopian contact info (+251 phone, Addis Ababa address, support@efishop.com)
- **Cart page**: ETB currency display on product prices
- **Checkout page** (`/checkout`): Shows "Invalid session" error without a valid sessionId — this is expected behavior. Confirms Stripe SDK removal didn't break the page.

### Seller UI (port 3001)
- **Signup page** (`/signup`): Three-step stepper (Create Account → Setup Shop → Payment Setup). Step 3 should show TeleBirr/CBE/Bank Transfer options, not Stripe Connect.
- **Settings > Withdraw Method**: Fetches from `/product/api/get-seller-payment-info` — requires backend running and seller auth.

### Admin UI (port 3002)
- **Dashboard** (`/dashboard`): Shows mock data with ETB currency amounts. Redirects to login page after auth check (backend needed for full test).
- **Admin login required**: Backend auth-service must be running for authenticated admin testing.

## Known Quirks
- The header logo SVG may still show "E-Shop" — this is an image asset, not text.
- Hero banner text may contain "$" — this comes from banner/layout content that may need separate updates.
- Admin dashboard briefly flashes mock data before auth redirect when backend is not running.
- First-time page compilation in dev mode takes 30-45 seconds per route.
- `wmctrl` may need to be installed for window management during screen recording: `sudo apt-get install -y wmctrl`

## Backend Services
Backend microservices (auth-service, order-service, product-service, etc.) require:
- MongoDB connection
- Redis running
- Kafka broker
- Proper `.env` configuration

For UI-only testing, backend services are not required — most UI components render with mock/static data or show expected error states.

## Devin Secrets Needed
- `MONGODB_URL` — MongoDB connection string for database
- `SMTP_USER` / `SMTP_PASS` — Gmail SMTP credentials for OTP email
