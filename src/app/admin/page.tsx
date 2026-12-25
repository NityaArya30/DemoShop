import Link from "next/link";

import { AutoRefresh, CopyButton } from "../auto-refresh";
import { cancelOrder, resetDemo, shipOrder } from "../actions";
import { qrSvg } from "@/lib/codes";
import { syncOrder } from "@/lib/dvaari";
import { money } from "@/lib/products";
import { allOrders, orderItems, orderTitle, orderTotal, qrText, updateOrder } from "@/lib/store";

export const dynamic = "force-dynamic"; // orders change all the time: never a prebuilt page

// The shop's side: ship an order (for Dvaari orders this registers it with Dvaari and gets the QR), print its label,
// cancel it. Statuses follow Dvaari: delivered at the door shows here within seconds.
export default async function Admin() {
  const orders = await Promise.all(allOrders().map(async (order) => {
    const change = await syncOrder(order);
    return change ? updateOrder(order.id, change) || order : order;
  }));

  return (
    <>
      <AutoRefresh seconds={5} />
      <h1>Shop admin</h1>
      <p className="sub">Orders to ship. <b>Ship</b> registers a Dvaari order with Dvaari and makes its label with the Dvaari QR.</p>
      <div className="card">
        {orders.length === 0 ? <p className="hint">No orders yet. <Link href="/">Place one in the shop.</Link></p> : (
          <table>
            <thead><tr><th>Order</th><th>Item</th><th>Ship to</th><th>Delivery</th><th>Dvaari QR (for courier)</th><th>Status</th><th /></tr></thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order.id}>
                  <td><Link href={`/orders/${order.id}`} className="mono">{order.id}</Link></td>
                  <td>{orderItems(order).map((line) => line.product.emoji).join(" ")} {orderTitle(order)}<div className="hint">{money(orderTotal(order))}</div></td>
                  <td>{order.customer.name}<div className="hint">{order.customer.city}, {order.customer.state} {order.customer.zip}</div></td>
                  <td>{order.dvaari.enabled ? <>Dvaari<div className="hint mono">{order.dvaari.viaLink ? `Connected · ${order.dvaari.dvaariId}` : order.dvaari.dvaariId}</div></> : "Standard"}
                    {order.awb && <div className="hint mono">AWB {order.awb}</div>}
                    {order.awb && <div style={{ marginTop: 6 }}><CopyButton text={order.awb} label="Copy AWB" /></div>}</td>
                  <td>
                    {order.orderKey ? (
                      <div className="qr-cell">
                        <div className="qr-mini" dangerouslySetInnerHTML={{ __html: qrSvg(qrText(order)) }} />
                        <div className="mono" style={{ maxWidth: 220, wordBreak: "break-all", fontSize: 11 }}>{qrText(order)}</div>
                        <CopyButton text={qrText(order)} label="Copy QR text" />
                      </div>
                    ) : <span className="hint">{order.dvaari.enabled ? (order.status === "placed" ? "Made when shipped" : "—") : "Standard delivery"}</span>}
                  </td>
                  <td><span className={`chip ${order.status}`}>{order.status}</span>{order.error && <p className="error">{order.error}</p>}</td>
                  <td>
                    <div className="actions">
                      {order.status === "placed" && (
                        <form action={shipOrder}><input type="hidden" name="id" value={order.id} /><button className="btn" type="submit">Ship</button></form>
                      )}
                      {order.awb && <Link className="btn ghost" href={`/orders/${order.id}/label`} target="_blank">Label</Link>}
                      {(order.status === "placed" || order.status === "shipped") && (
                        <form action={cancelOrder}><input type="hidden" name="id" value={order.id} /><button className="btn danger" type="submit">Cancel</button></form>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      {orders.length > 0 && (
        <form action={resetDemo} style={{ marginTop: 16 }}><button className="btn ghost" type="submit">Clear all demo orders</button></form>
      )}
    </>
  );
}
