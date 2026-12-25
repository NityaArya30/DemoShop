import Link from "next/link";

import { AutoRefresh } from "../../auto-refresh";
import { syncOrder } from "@/lib/dvaari";
import { qrSvg } from "@/lib/codes";
import { money } from "@/lib/products";
import { findOrder, orderItems, orderTitle, orderTotal, qrText, updateOrder } from "@/lib/store";

const STEPS = ["placed", "shipped", "delivered"] as const;
const when = (iso?: string) => (iso ? new Date(iso).toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" }) : "");

export default async function OrderPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ placed?: string }> }) {
  const { id } = await params;
  const { placed } = await searchParams;
  let order = findOrder(id);
  if (!order) return <p>No order {id}. <Link href="/">Back to the shop</Link></p>;
  const change = await syncOrder(order); // delivered at the door? Dvaari knows
  if (change) order = updateOrder(order.id, change) || order;

  return (
    <>
      <AutoRefresh />
      {placed && <div className="placed-ok">✅ <b>Order placed, thank you!</b> {order.dvaari.enabled ? "It will be left at your Dvaari door: no OTP needed." : "Confirmation will be sent to you."}</div>}
      <h1>Order {order.id} <span className={`chip ${order.status}`}>{order.status}</span></h1>
      <p className="sub">{orderItems(order).map((line) => line.product.emoji).join(" ")} {orderTitle(order)} · {money(orderTotal(order))} · to {order.customer.name}, {order.customer.city} {order.customer.zip}</p>
      {order.status !== "cancelled" && (
        <div className="steps">
          {STEPS.map((step) => <div key={step} className={STEPS.indexOf(step) <= STEPS.indexOf(order.status as typeof STEPS[number]) ? "on" : ""}>{step}</div>)}
        </div>
      )}
      <div className="two">
        <div className="card">
          <b>Delivery</b>
          {order.status === "placed" && <p className="hint">Waiting for DemoMart to ship it.</p>}
          {order.shippedAt && <p className="hint">Shipped {when(order.shippedAt)} · tracking <span className="mono">{order.awb}</span></p>}
          {order.deliveredAt && <p className="hint">Delivered {when(order.deliveredAt)}{order.dvaari.enabled ? ", verified at your Dvaari door" : ""}</p>}
          {order.dvaari.enabled
            ? <p className="hint">Deliver with Dvaari · {order.dvaari.dvaariId}</p>
            : <p className="hint">Standard delivery (signature or OTP).</p>}
          {order.error && <p className="error">{order.error}</p>}
        </div>
        {order.dvaari.enabled && order.orderKey && (
          <div className="card pass">
            <b>Your Dvaari Delivery Pass</b>
            <div dangerouslySetInnerHTML={{ __html: qrSvg(qrText(order)) }} />
            <p className="mono" style={{ wordBreak: "break-all" }}>{qrText(order)}</p>
            <p className="hint">The same QR is on the parcel&apos;s label. The courier scans it once at your Dvaari door: if it&apos;s your parcel, it can be left without an OTP.</p>
          </div>
        )}
      </div>
    </>
  );
}
