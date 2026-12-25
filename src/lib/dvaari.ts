// Dvaari's shop API (backend src/features/otp-less-delivery/docs/shop-qr-delivery-flow.md). Server only: the shop's key
// (DVAARI_MERCHANT_KEY, written to .env.local by scripts/setup-local.js) never reaches a browser.
import { getCustomer, orderTitle, saveCustomer, type Customer, type Order } from "./store";

type Answer<T> = { ok: true; data: T } | { ok: false; code: string; message: string };
export type Shipment = {
  orderRef: string; status: "active" | "delivered" | "revoked" | "expired"; trackingCount: number; deliveredCount: number;
  boxes: { carrier: string; last4: string; deliveredAt: string | null; orderKey?: string; qr?: string }[];
};

// What the shop and its customer are told for each refusal.
const MESSAGES: Record<string, string> = {
  INVALID_DVAARI_ID: "That Dvaari ID has a typo. It looks like DV-7KQ2-M9XP (see the Dvaari app).",
  DVAARI_ID_NOT_FOUND: "No Dvaari home has this ID.",
  OTP_LESS_OFF: "This Dvaari home isn't set up for OTP-less delivery yet.",
  ZIP_MISMATCH: "The ZIP code doesn't match the address saved in this Dvaari home.",
  ORDER_REF_IN_USE: "This order number is already registered for another Dvaari home.",
  TRACKING_IN_USE: "This tracking number is already on another order of the home.",
  ORDER_REVOKED: "This order was cancelled in Dvaari.",
  LINK_REVOKED: "Your Dvaari connection was disconnected. Connect Dvaari again in My account.",
  LINK_NOT_FOUND: "This Dvaari connection isn't known any more. Connect Dvaari again in My account.",
  TOO_MANY_LINK_REQUESTS: "Too many connection requests for this Dvaari home. Try again in an hour.",
  ALREADY_DELIVERED: "Already delivered: it can't be cancelled.",
  MERCHANT_KEY_INVALID: "DemoMart's Dvaari shop key is missing or wrong (DVAARI_MERCHANT_KEY).",
  PARCELS_DISABLED: "OTP-less delivery is switched off on this Dvaari server.",
};

async function call<T>(method: string, path: string, body?: unknown): Promise<Answer<T>> {
  const base = process.env.DVAARI_API_URL || "http://127.0.0.1:5001";
  const key = process.env.DVAARI_MERCHANT_KEY || "";
  try {
    const response = await fetch(`${base}/api/v1/merchant${path}`, {
      method,
      headers: { "x-dvaari-merchant-key": key, ...(body ? { "content-type": "application/json" } : {}) },
      body: body ? JSON.stringify(body) : undefined,
      cache: "no-store",
    });
    const json = await response.json().catch(() => null);
    if (response.ok && json?.ok) return { ok: true, data: json.data as T };
    const code = json?.code || `HTTP_${response.status}`;
    return { ok: false, code, message: MESSAGES[code] || json?.message || "Dvaari refused the request." };
  } catch {
    return { ok: false, code: "NETWORK", message: "Can't reach the Dvaari server. Try again in a moment." };
  }
}

/**
 * Registers the parcel; Dvaari answers with its Order Key (the label's QR). With the customer's link token (connected
 * once) the Dvaari ID isn't needed.
 */
export const registerShipment = (order: Order, awb: string, linkToken?: string) => call<Shipment>("POST", "/shipments", {
  ...(linkToken ? { linkToken } : { dvaariId: order.dvaari.dvaariId }),
  zip: order.customer.zip, orderRef: order.id, awbs: [awb], title: orderTitle(order),
});

// ---- connecting the customer once (shop-connect-flow.md) ----
export type LinkAnswer = { linkId: string; status: "pending" | "active" | "rejected" | "expired" | "revoked"; dvaariId?: string; linkToken?: string; expiresAt?: string };
export const requestLink = (dvaariId: string, customerRef: string, customerLabel: string) =>
  call<LinkAnswer>("POST", "/links", { dvaariId, customerRef, customerLabel });
export const getLink = (linkId: string) => call<LinkAnswer>("GET", `/links/${encodeURIComponent(linkId)}`);
export const disconnectLink = (linkId: string) => call<LinkAnswer>("DELETE", `/links/${encodeURIComponent(linkId)}`);
export const getShipment = (orderRef: string) => call<Shipment>("GET", `/shipments/${encodeURIComponent(orderRef)}`);
export const cancelShipment = (orderRef: string) => call<Shipment>("DELETE", `/shipments/${encodeURIComponent(orderRef)}`);

/** Brings a shipped Dvaari order up to date (delivered / cancelled in Dvaari). */
export async function syncOrder(order: Order): Promise<Partial<Order> | null> {
  if (!order.dvaari.enabled || order.status !== "shipped") return null;
  const status = await getShipment(order.id);
  if (!status.ok) return null;
  if (status.data.status === "delivered") {
    return { status: "delivered", deliveredAt: status.data.boxes.find((box) => box.deliveredAt)?.deliveredAt || new Date().toISOString() };
  }
  if (status.data.status === "revoked") return { status: "cancelled", error: "Cancelled in Dvaari." };
  return null;
}

/**
 * Follows a waiting connection: allowed → keeps the token (given once) and the masked Dvaari ID; denied, expired or
 * disconnected → forgets it and tells the customer why.
 */
export async function syncLink(): Promise<Customer> {
  const customer = getCustomer();
  const link = customer.dvaari;
  if (!link || link.status !== "pending") return customer;
  const answer = await getLink(link.linkId);
  if (!answer.ok) return customer;
  const { status, linkToken, dvaariId } = answer.data;
  if (status === "pending") return customer;
  if (status === "active" && linkToken) {
    return saveCustomer({ dvaari: { linkId: link.linkId, status: "connected", token: linkToken, dvaariId, connectedAt: new Date().toISOString() }, notice: undefined });
  }
  const why = status === "rejected" ? "The Dvaari home didn't allow DemoMart."
    : status === "expired" ? "Nobody answered in the Dvaari app within 10 minutes. Try again."
      : "The connection ended. Connect again.";
  return saveCustomer({ dvaari: undefined, notice: why });
}
