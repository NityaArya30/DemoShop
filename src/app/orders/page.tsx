import Link from "next/link";

import { syncOrder } from "@/lib/dvaari";
import { money } from "@/lib/products";
import { allOrders, orderItems, orderTitle, orderTotal, updateOrder } from "@/lib/store";

export const dynamic = "force-dynamic";

// The demo customer's orders (DemoMart has one customer and no sign-in).
export default async function Orders() {
  const orders = await Promise.all(allOrders().map(async (order) => {
    const change = await syncOrder(order);
    return change ? updateOrder(order.id, change) || order : order;
  }));

  return (
    <>
      <h1>Your Orders</h1>
      {orders.length === 0 && <div className="box">No orders yet. <Link href="/">Start shopping</Link></div>}
      {orders.map((order) => (
        <div key={order.id} className="ocard">
          <div className="ohead">
            <div><small>ORDER PLACED</small>{new Date(order.createdAt).toLocaleDateString("en-US", { dateStyle: "medium" })}</div>
            <div><small>TOTAL</small>{money(orderTotal(order))}</div>
            <div><small>SHIP TO</small>{order.customer.name}</div>
            <div className="oid"><small>ORDER # {order.id}</small><Link href={`/orders/${order.id}`}>View order details</Link></div>
          </div>
          <div className="obody">
            <div className="emojis">{orderItems(order).map((line) => line.product.emoji).join(" ")}</div>
            <div style={{ flex: 1 }}>
              <b>{orderTitle(order)}</b>
              <div><span className={`chip ${order.status}`}>{order.status}</span>{order.dvaari.enabled && <span className="hint"> · Deliver with Dvaari</span>}</div>
            </div>
            <Link className="btn add" href={`/orders/${order.id}`}>Track package</Link>
          </div>
        </div>
      ))}
    </>
  );
}
