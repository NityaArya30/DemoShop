// The shopping cart, kept in a cookie (demo only: one browser, no sign-in). Server only.
import { cookies } from "next/headers";

import { productById, type Product } from "./products";

export type CartLine = { product: Product; qty: number };
const COOKIE = "dm_cart";
export const MAX_QTY = 10;

type Raw = Record<string, number>;

async function readRaw(): Promise<Raw> {
  try {
    const value = JSON.parse((await cookies()).get(COOKIE)?.value || "{}");
    return value && typeof value === "object" ? value : {};
  } catch {
    return {};
  }
}

export async function getCart(): Promise<CartLine[]> {
  const raw = await readRaw();
  return Object.entries(raw).flatMap(([id, qty]) => {
    const product = productById(id);
    const count = Math.min(MAX_QTY, Math.floor(Number(qty)));
    return product && count > 0 ? [{ product, qty: count }] : [];
  });
}

export const cartCount = (lines: CartLine[]) => lines.reduce((sum, line) => sum + line.qty, 0);
export const cartTotal = (lines: CartLine[]) => lines.reduce((sum, line) => sum + line.qty * line.product.price, 0);

/** Sets a product's quantity (0 removes it). Only from a server action. */
export async function setQty(id: string, qty: number) {
  if (!productById(id)) return;
  const raw = await readRaw();
  const count = Math.max(0, Math.min(MAX_QTY, Math.floor(qty)));
  if (count) raw[id] = count;
  else delete raw[id];
  (await cookies()).set(COOKIE, JSON.stringify(raw), { path: "/", httpOnly: true, sameSite: "lax", maxAge: 60 * 60 * 24 * 30 });
}

export async function addToCart(id: string, qty = 1) {
  const raw = await readRaw();
  await setQty(id, (raw[id] || 0) + qty);
}

export async function clearCart() {
  (await cookies()).delete(COOKIE);
}
