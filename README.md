# DemoMart: Dvaari demo shop

A made-up online shop (not a real store or brand) for demoing **Dvaari OTP-less delivery with the shop QR**: the
shop registers each parcel with Dvaari when it ships and prints a Dvaari QR on the label; the courier scans the QR and
the barcode at the Dvaari door tablet.

Flow and API: `Dvaari-App-Backend/src/features/otp-less-delivery/docs/shop-qr-delivery-flow.md`.

## Run (local demo)

1. The Dvaari backend runs on port 5001 with OTP-less delivery on (`npm run parcels:check` in the backend).
2. Here: `npm install` (first time), then `npm run dev`. It asks the backend for a fresh DemoMart shop key
   (`.env.local`, git-ignored, read only on the server) and opens on http://localhost:3005.

| Page | |
|---|---|
| `/` | Marketplace home: deals, category boxes, products (search and categories in the header) → **Add to cart** or **Buy now** |
| `/cart` | Shopping cart: quantity, delete, subtotal, **Proceed to Buy** (the cart lives in a cookie) |
| `/orders` | Your Orders: every order, with **Track package** |
| `/account` | The demo customer's address and **Connect Dvaari** (once: the owner allows it in the Dvaari app; backend `src/features/otp-less-delivery/docs/shop-connect-flow.md`) |
| `/checkout` | Address + **Deliver with Dvaari**: no ID to type when connected, else the customer's Dvaari ID |
| `/orders/:id` | Status, live; once shipped, the **Dvaari Delivery Pass** QR |
| `/admin` | **Ship** (registers with Dvaari, makes the AWB), **Label**, **Cancel**, clear demo orders |
| `/orders/:id/label` | Printable 4×6 label: only the Dvaari QR (the AWB is inside it; the door scans only this). Standard orders keep a Code 128 AWB barcode |

Orders and the demo customer are kept in `data/orders.json` and `data/customer.json` (git-ignored; delete them to start over). AWBs are made-up `DMT…` numbers ("DemoMart Express").

`npm run typecheck` checks the code.

## Run online (for a client demo)

DemoMart keeps its orders in two small JSON files, so the host needs a **permanent disk** (Render with a Disk, Railway
with a Volume, or any small server). Not Vercel or Netlify: their files are wiped on every restart.

| Setting | Value |
|---|---|
| Build command | `npm ci && npm run build` |
| Start command | `npm start` (uses the host's `PORT`) |
| `DVAARI_API_URL` | `https://api.dvaari.com` |
| `DVAARI_MERCHANT_KEY` | DemoMart's shop key from production: `npm run merchant:create -- "DemoMart" --production` in the production backend (printed once) |
| `DATA_DIR` | The disk's mount path, e.g. `/var/data` |
| `DEMO_SITE_PASSWORD` | A password for the whole site (the browser asks for it; any user name). Give it to the client |

`npm run dev` (this Mac) still makes a local shop key and talks to the local backend; the online settings above don't
change that.
