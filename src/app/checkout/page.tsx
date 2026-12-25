import Link from "next/link";

import { placeOrder } from "../actions";
import { deliveryDate } from "../product-card";
import { cartTotal, getCart } from "@/lib/cart";
import { syncLink } from "@/lib/dvaari";
import { money, productById } from "@/lib/products";

export const dynamic = "force-dynamic";

// Checkout: the whole cart (from=cart) or one product bought now (product=id).
export default async function Checkout({ searchParams }: { searchParams: Promise<{ product?: string; from?: string; error?: string }> }) {
  const { product: productId = "", from, error } = await searchParams;
  const fromCart = from === "cart";
  const single = productById(productId);
  const lines = fromCart ? await getCart() : single ? [{ product: single, qty: 1 }] : [];
  if (!lines.length) {
    return <div className="page"><div className="box">{fromCart ? "Your cart is empty." : "That product isn't in the shop."} <Link href="/">Back to the shop</Link></div></div>;
  }
  const total = cartTotal(lines);
  const count = lines.reduce((sum, line) => sum + line.qty, 0);
  const customer = await syncLink();
  const connected = customer.dvaari?.status === "connected" ? customer.dvaari : null;

  return (
    <div className="page">
      <h1 className="co-title">Checkout <span className="hint">({count} item{count === 1 ? "" : "s"})</span></h1>
      <form action={placeOrder} className="co">
        <div>
          {fromCart ? <input type="hidden" name="from" value="cart" /> : <input type="hidden" name="product" value={lines[0].product.id} />}
          <div className="box">
            <h3>1 · Delivery address</h3>
            <label htmlFor="name">Full name</label>
            <input type="text" id="name" name="name" defaultValue={customer.name} required />
            <label htmlFor="line1">Street address</label>
            <input type="text" id="line1" name="line1" defaultValue={customer.line1} required />
            <div className="row">
              <div><label htmlFor="city">City</label><input type="text" id="city" name="city" defaultValue={customer.city} required /></div>
              <div><label htmlFor="state">State</label><input type="text" id="state" name="state" defaultValue={customer.state} required /></div>
              <div><label htmlFor="zip">ZIP</label><input type="text" id="zip" name="zip" defaultValue={customer.zip} required /></div>
            </div>
          </div>

          <div className="box">
            <h3>2 · Delivery option</h3>
            <div className="dvaari">
              <label className="check"><input type="checkbox" name="dvaari" defaultChecked /> 🚪 Deliver with Dvaari (no OTP needed)</label>
              <p className="hint">The courier scans your parcel at your Dvaari door and leaves it, even when nobody is home.</p>
              {connected ? (
                <p className="hint">✅ Your Dvaari home {connected.dvaariId} is connected: nothing to type. <Link href="/account">Manage</Link></p>
              ) : (
                <>
                  <label htmlFor="dvaariId">Your Dvaari ID</label>
                  <input type="text" id="dvaariId" name="dvaariId" placeholder="DV-XXXX-XXXX" autoComplete="off" />
                  <p className="hint">On your Dvaari ID card, in the Dvaari app. Tired of typing it? <Link href="/account">Connect Dvaari once</Link>.</p>
                </>
              )}
            </div>
          </div>

          <div className="box">
            <h3>3 · Review items</h3>
            {lines.map(({ product, qty }) => (
              <div key={product.id} className="co-line">
                <div className="aimg" style={{ background: product.tint }}>{product.emoji}</div>
                <div><b>{product.name}</b><div className="hint">Qty {qty} · {money(product.price * qty)} · arrives {deliveryDate()}</div></div>
              </div>
            ))}
          </div>
        </div>

        <aside className="box co-side">
          <button className="btn proceed" type="submit">Place your order</button>
          <p className="hint" style={{ textAlign: "center" }}>Demo only: no payment is taken.</p>
          <h3>Order summary</h3>
          <div className="sum-row"><span>Items:</span><span>{money(total)}</span></div>
          <div className="sum-row"><span>Delivery:</span><span>FREE</span></div>
          <div className="sum-row total"><span>Order total:</span><span>{money(total)}</span></div>
          {error && <p className="error">{error}</p>}
        </aside>
      </form>
    </div>
  );
}
