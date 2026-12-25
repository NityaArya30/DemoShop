// DemoMart's orders, in a local JSON file (data/orders.json, git-ignored). Demo only: one process, small data.
import fs from "node:fs";
import path from "node:path";

import type { Product } from "./products";

export type OrderStatus = "placed" | "shipped" | "delivered" | "cancelled";
export type Order = {
  id: string; // also the orderRef sent to Dvaari
  createdAt: string;
  product: Product; // the first item (older orders have only this)
  items?: { product: Product; qty: number }[]; // everything in the order (cart checkout)
  total?: number;
  customer: { name: string; line1: string; city: string; state: string; zip: string };
  // viaLink: sent with the customer's Dvaari connection (no ID typed); dvaariId is then the masked one.
  dvaari: { enabled: boolean; dvaariId: string; viaLink?: boolean };
  status: OrderStatus;
  awb?: string;
  orderKey?: string; // the Order Key, returned by Dvaari when shipped
  qr?: string; // the Dvaari QR's text, "DVQ1|AWB|key": the courier scans only this (older orders: the key alone)
  shippedAt?: string;
  deliveredAt?: string;
  error?: string; // why Dvaari refused, shown to the shop and the customer
};

// DATA_DIR: where the files live (online: the host's permanent disk). Default: data/ in this folder.
const DATA_DIR = process.env.DATA_DIR || path.join(process.cwd(), "data");
const FILE = path.join(DATA_DIR, "orders.json");

export function allOrders(): Order[] {
  try {
    return JSON.parse(fs.readFileSync(FILE, "utf8")) as Order[];
  } catch {
    return [];
  }
}

function save(orders: Order[]) {
  fs.mkdirSync(path.dirname(FILE), { recursive: true });
  fs.writeFileSync(FILE, JSON.stringify(orders, null, 2));
}

export const findOrder = (id: string) => allOrders().find((order) => order.id === id);

export function addOrder(order: Omit<Order, "id" | "createdAt" | "status">): Order {
  const orders = allOrders();
  const next = 1001 + orders.length;
  const created: Order = { ...order, id: `DM-${Date.now().toString().slice(-4)}${next}`, createdAt: new Date().toISOString(), status: "placed" };
  save([created, ...orders]);
  return created;
}

export function updateOrder(id: string, change: Partial<Order>): Order | undefined {
  const orders = allOrders();
  const index = orders.findIndex((order) => order.id === id);
  if (index < 0) return undefined;
  orders[index] = { ...orders[index], ...change };
  save(orders);
  return orders[index];
}

export const clearOrders = () => save([]);

export const orderItems = (order: Pick<Order, "product" | "items">) => order.items?.length ? order.items : [{ product: order.product, qty: 1 }];
export const orderTotal = (order: Pick<Order, "product" | "items" | "total">) =>
  order.total ?? orderItems(order).reduce((sum, line) => sum + line.qty * line.product.price, 0);
/** "Wireless Headphones" or "Wireless Headphones + 2 more" (also the title shown in the Dvaari app, ≤ 80 chars). */
export function orderTitle(order: Pick<Order, "product" | "items">) {
  const items = orderItems(order);
  const first = items[0].qty > 1 ? `${items[0].product.name} ×${items[0].qty}` : items[0].product.name;
  return (items.length > 1 ? `${first} + ${items.length - 1} more` : first).slice(0, 80);
}

/** A demo AWB: "DMT" + 12 digits (DemoMart Express, made up). Any 6-40 character number works at the Dvaari door. */
/** What the Dvaari QR holds: the AWB and key together, or (orders shipped before) the key alone. */
export const qrText = (order: Pick<Order, "qr" | "orderKey">) => order.qr || order.orderKey || "";

export const newAwb = () => `DMT${Date.now().toString().slice(-8)}${Math.floor(1000 + Math.random() * 9000)}`;

// ---- the demo customer (one account: DemoMart has no sign-in) ----

/** The customer's Dvaari connection (backend src/features/otp-less-delivery/docs/shop-connect-flow.md). */
export type DvaariLink = {
  linkId: string;
  status: "pending" | "connected";
  token?: string; // the link token, given once by Dvaari when allowed; kept on DemoMart's server only
  dvaariId?: string; // masked, e.g. DV-••••-85MG
  connectedAt?: string;
};
export type Customer = {
  id: string; name: string; line1: string; city: string; state: string; zip: string;
  dvaari?: DvaariLink;
  notice?: string; // the last thing to tell the customer about Dvaari (denied, expired, disconnected)
};

const CUSTOMER_FILE = path.join(DATA_DIR, "customer.json");
const DEFAULT_CUSTOMER: Customer = { id: "cust-demo-1", name: "Alex Carter", line1: "1600 Demo Way", city: "Mountain View", state: "CA", zip: "94043" };

export function getCustomer(): Customer {
  try {
    return { ...DEFAULT_CUSTOMER, ...JSON.parse(fs.readFileSync(CUSTOMER_FILE, "utf8")) };
  } catch {
    return DEFAULT_CUSTOMER;
  }
}

export function saveCustomer(change: Partial<Customer>): Customer {
  const customer = { ...getCustomer(), ...change };
  fs.mkdirSync(path.dirname(CUSTOMER_FILE), { recursive: true });
  fs.writeFileSync(CUSTOMER_FILE, JSON.stringify(customer, null, 2));
  return customer;
}
