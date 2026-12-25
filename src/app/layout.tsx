import type { Metadata } from "next";
import Link from "next/link";

import "./globals.css";
import { cartCount, getCart } from "@/lib/cart";
import { CATEGORIES } from "@/lib/products";
import { getCustomer } from "@/lib/store";

export const metadata: Metadata = { title: "DemoMart (Dvaari demo shop)", description: "A made-up shop for demoing Dvaari OTP-less delivery." };

// A big-marketplace style shop, with DemoMart's own name, logo and colours (it must not pass for a real store).
export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const count = cartCount(await getCart());
  const customer = getCustomer();
  const first = customer.name.split(" ")[0] || "there";

  return (
    <html lang="en">
      <body>
        <header className="noprint">
          <div className="bar1">
            <Link href="/" className="logo" aria-label="DemoMart home">
              <span className="logo-mark">D</span><span>Demo<b>Mart</b></span>
            </Link>
            <Link href="/account" className="hdr-link deliver">
              <span className="pin">📍</span>
              <span><small>Delivering to {customer.city} {customer.zip}</small><b>Update location</b></span>
            </Link>
            <form action="/" className="search">
              <select name="cat" aria-label="Category" defaultValue="">
                <option value="">All</option>
                {CATEGORIES.map((category) => <option key={category} value={category}>{category}</option>)}
              </select>
              <input type="text" name="q" placeholder="Search DemoMart" aria-label="Search DemoMart" />
              <button type="submit" aria-label="Search">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
              </button>
            </form>
            <span className="hdr-link lang">🇺🇸 EN</span>
            <Link href="/account" className="hdr-link"><small>Hello, {first}</small><b>Account &amp; Dvaari</b></Link>
            <Link href="/orders" className="hdr-link"><small>Returns</small><b>&amp; Orders</b></Link>
            <Link href="/cart" className="hdr-link cart-link">
              <span className="cart-icon">
                <svg width="38" height="30" viewBox="0 0 38 30" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinejoin="round" strokeLinecap="round"><path d="M2 3h6l4 17h18l4-12H11" /><circle cx="14" cy="26" r="2" /><circle cx="28" cy="26" r="2" /></svg>
                <span className="cart-count">{count}</span>
              </span>
              <b>Cart</b>
            </Link>
          </div>
          <nav className="bar2">
            <Link href="/" className="all">☰ All</Link>
            <Link href="/?deals=1">Today&apos;s Deals</Link>
            {CATEGORIES.map((category) => <Link key={category} href={`/?cat=${category}`}>{category}</Link>)}
            <Link href="/account">Dvaari Delivery</Link>
            <Link href="/orders">Your Orders</Link>
            <Link href="/admin" className="admin">Shop admin</Link>
          </nav>
        </header>
        <main>{children}</main>
        <footer className="foot noprint">
          <Link href="/">Back to top</Link>
          <p>DemoMart is a made-up shop for demoing Dvaari OTP-less delivery. Nothing here is a real store, product or order.</p>
        </footer>
      </body>
    </html>
  );
}
