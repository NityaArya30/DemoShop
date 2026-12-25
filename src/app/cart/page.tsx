import Link from "next/link";

import { addToCartAction, setCartQty } from "../actions";
import { deliveryDate, Price, QtyStepper, Stars } from "../product-card";
import { cartCount, cartTotal, getCart } from "@/lib/cart";
import { FREE_DELIVERY_AT, money, PRODUCTS } from "@/lib/products";

export const dynamic = "force-dynamic";

export default async function Cart() {
  const lines = await getCart();
  const count = cartCount(lines);
  const total = cartTotal(lines);
  const inCart = new Set(lines.map((line) => line.product.id));
  const alsoBought = PRODUCTS.filter((product) => !inCart.has(product.id)).slice(0, 4);
  const progress = Math.min(100, (total / FREE_DELIVERY_AT) * 100);

  return (
    <div className="page cart-page">
      <div className="cart-main box">
        <h1>Shopping Cart</h1>
        {lines.length === 0 ? (
          <p className="hint" style={{ fontSize: 15 }}>Your DemoMart cart is empty. <Link href="/">Continue shopping</Link></p>
        ) : (
          <>
            <div className="price-head">Price</div>
            {lines.map(({ product, qty }) => (
              <div key={product.id} className="cline">
                <div className="cimg" style={{ background: product.tint }}>{product.emoji}</div>
                <div className="cinfo">
                  <div className="cname">{product.name} | {product.blurb}</div>
                  <div className="instock">In stock</div>
                  <div>FREE delivery <b>{deliveryDate()}</b> available at checkout</div>
                  <div className="dv-badge">🚪 Dvaari door delivery, no OTP</div>
                  <div className="cactions">
                    <QtyStepper id={product.id} qty={qty} />
                    <span className="sep" />
                    <form action={setCartQty}>
                      <input type="hidden" name="product" value={product.id} /><input type="hidden" name="qty" value={0} />
                      <button type="submit" className="linkish">Delete</button>
                    </form>
                    <span className="sep" />
                    <Link href={`/checkout?product=${product.id}`} className="linkish">Buy only this</Link>
                  </div>
                </div>
                <div className="cprice"><Price product={product} big /></div>
              </div>
            ))}
            <div className="csub">Subtotal ({count} item{count === 1 ? "" : "s"}): <b>{money(total)}</b></div>
          </>
        )}
      </div>

      <aside className="cart-side">
        {lines.length > 0 && (
          <div className="box">
            <div className="free-bar"><div style={{ width: `${progress}%` }} /></div>
            {total >= FREE_DELIVERY_AT
              ? <p className="free-ok">✅ <b>Your order is eligible for FREE Delivery.</b><br /><span className="hint">Choose Deliver with Dvaari at checkout: no OTP at the door.</span></p>
              : <p className="hint">Add {money(FREE_DELIVERY_AT - total)} more for FREE Delivery.</p>}
            <div className="sub-big">Subtotal ({count} item{count === 1 ? "" : "s"}): <b>{money(total)}</b></div>
            <Link href="/checkout?from=cart" className="btn proceed">Proceed to Buy</Link>
          </div>
        )}
        <div className="box">
          <h3>Customers who bought items in your cart also bought</h3>
          {alsoBought.map((product) => (
            <div key={product.id} className="also">
              <div className="aimg" style={{ background: product.tint }}>{product.emoji}</div>
              <div>
                <div className="aname">{product.name}</div>
                <Stars rating={product.rating} reviews={product.reviews} />
                <Price product={product} />
                <div className="hint">FREE delivery <b>{deliveryDate(2)}</b></div>
                <form action={addToCartAction}>
                  <input type="hidden" name="product" value={product.id} /><input type="hidden" name="go" value="cart" />
                  <button className="btn add small" type="submit">Add to cart</button>
                </form>
              </div>
            </div>
          ))}
        </div>
      </aside>
    </div>
  );
}
