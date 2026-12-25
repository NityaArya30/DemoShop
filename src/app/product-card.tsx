import Link from "next/link";

import { addToCartAction, setCartQty } from "./actions";
import { MAX_QTY } from "@/lib/cart";
import { money, off, type Product } from "@/lib/products";

/** "Sat, 26 Dec": the demo's delivery date, a few days out. */
export function deliveryDate(days = 3) {
  const date = new Date(Date.now() + days * 86400000);
  return date.toLocaleDateString("en-US", { weekday: "short", day: "numeric", month: "short" });
}

export function Stars({ rating = 4.5, reviews }: { rating?: number; reviews?: number }) {
  const full = Math.round(rating * 2) / 2;
  return (
    <span className="stars" aria-label={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((n) => <span key={n} className={n <= full ? "on" : n - 0.5 === full ? "half" : ""}>★</span>)}
      {reviews !== undefined && <span className="reviews">{reviews.toLocaleString("en-US")}</span>}
    </span>
  );
}

export function Price({ product, big }: { product: Product; big?: boolean }) {
  const [dollars, cents] = product.price.toFixed(2).split(".");
  return (
    <div className={big ? "price big" : "price"}>
      {off(product) > 0 && <span className="off">-{off(product)}%</span>}
      <span className="amount"><sup>$</sup>{dollars}<sup>{cents}</sup></span>
      {product.mrp && <div className="mrp">List: <s>{money(product.mrp)}</s></div>}
    </div>
  );
}

function QtyButton({ id, qty, children, label }: { id: string; qty: number; children: React.ReactNode; label: string }) {
  return (
    <form action={setCartQty}>
      <input type="hidden" name="product" value={id} />
      <input type="hidden" name="qty" value={qty} />
      <button type="submit" aria-label={label}>{children}</button>
    </form>
  );
}

/** 🗑/− · qty · +: the item's count in the cart (1 → 🗑 removes it). */
export function QtyStepper({ id, qty, wide }: { id: string; qty: number; wide?: boolean }) {
  return (
    <div className={wide ? "stepper wide" : "stepper"}>
      <QtyButton id={id} qty={qty - 1} label={qty === 1 ? "Delete" : "One less"}>{qty === 1 ? "🗑" : "−"}</QtyButton>
      <span>{qty}</span>
      <QtyButton id={id} qty={Math.min(MAX_QTY, qty + 1)} label="One more">{qty >= MAX_QTY ? "" : "+"}</QtyButton>
    </div>
  );
}

/** A product tile. qty: how many are in the cart already (then the stepper shows instead of Add to cart). */
export function ProductCard({ product, qty = 0 }: { product: Product; qty?: number }) {
  return (
    <div className="pcard">
      <div className="pimg" style={{ background: product.tint }}>{product.emoji}</div>
      <div className="pname">{product.name}</div>
      <div className="hint">{product.blurb}</div>
      <Stars rating={product.rating} reviews={product.reviews} />
      <Price product={product} />
      <div className="hint">FREE delivery <b>{deliveryDate()}</b></div>
      <div className="dv-badge">🚪 Dvaari door delivery, no OTP</div>
      <div className="pbtns">
        {qty > 0 ? <QtyStepper id={product.id} qty={qty} wide /> : (
          <form action={addToCartAction}>
            <input type="hidden" name="product" value={product.id} />
            <button className="btn add full" type="submit">Add to cart</button>
          </form>
        )}
        <Link className="btn buy" href={`/checkout?product=${product.id}`}>Buy now</Link>
      </div>
    </div>
  );
}
