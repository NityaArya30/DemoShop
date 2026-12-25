"use server";

// DemoMart's form and button actions (server only). Shipping a Dvaari order registers it with Dvaari, which answers
// with the Order Key printed as the label's QR.
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { addToCart, clearCart, getCart, setQty } from "@/lib/cart";
import { cancelShipment, disconnectLink, registerShipment, requestLink } from "@/lib/dvaari";
import { productById } from "@/lib/products";
import { addOrder, clearOrders, findOrder, getCustomer, newAwb, saveCustomer, updateOrder } from "@/lib/store";

const text = (form: FormData, name: string) => String(form.get(name) || "").trim();

/** Checkout: the cart (from=cart) or one product bought now (product=id). */
export async function placeOrder(form: FormData) {
  const fromCart = text(form, "from") === "cart";
  const single = productById(text(form, "product"));
  const items = fromCart ? await getCart() : single ? [{ product: single, qty: 1 }] : [];
  const customer = { name: text(form, "name"), line1: text(form, "line1"), city: text(form, "city"), state: text(form, "state"), zip: text(form, "zip") };
  const withDvaari = form.get("dvaari") === "on";
  const dvaariId = text(form, "dvaariId").toUpperCase();
  const link = getCustomer().dvaari;
  const viaLink = withDvaari && link?.status === "connected"; // connected once: no Dvaari ID needed
  const again = fromCart ? "from=cart" : `product=${single?.id || ""}`;
  const back = (error: string) => redirect(`/checkout?${again}&error=${encodeURIComponent(error)}`);

  if (!items.length) return back(fromCart ? "Your cart is empty." : "Choose a product first.");
  if (Object.values(customer).some((value) => !value)) return back("Fill in the whole address.");
  if (!/^\d{5}(-\d{4})?$/.test(customer.zip)) return back("Enter a 5-digit US ZIP code.");
  if (withDvaari && !viaLink && !dvaariId) return back("Enter your Dvaari ID, or untick Deliver with Dvaari.");

  const order = addOrder({
    product: items[0].product, items, total: items.reduce((sum, line) => sum + line.qty * line.product.price, 0), customer,
    dvaari: viaLink ? { enabled: true, dvaariId: link?.dvaariId || "", viaLink: true } : { enabled: withDvaari, dvaariId: withDvaari ? dvaariId : "" },
  });
  if (fromCart) await clearCart();
  redirect(`/orders/${order.id}?placed=1`);
}

// ---- the cart ----

export async function addToCartAction(form: FormData) {
  await addToCart(text(form, "product"));
  if (text(form, "go") === "cart") redirect("/cart");
  revalidatePath("/", "layout");
}

export async function setCartQty(form: FormData) {
  await setQty(text(form, "product"), Number(text(form, "qty")));
  revalidatePath("/", "layout"); // the header's cart count, the product tiles and the cart page
}

/** Shop admin → Ship: makes the AWB and, for a Dvaari order, registers it with Dvaari to get the QR. */
export async function shipOrder(form: FormData) {
  const order = findOrder(text(form, "id"));
  if (!order || order.status !== "placed") return;
  const awb = newAwb();
  if (order.dvaari.enabled) {
    const link = getCustomer().dvaari;
    if (order.dvaari.viaLink && !link?.token) {
      updateOrder(order.id, { error: "The customer's Dvaari connection is gone. They can connect again in My account." });
      revalidatePath("/admin");
      return;
    }
    const answer = await registerShipment(order, awb, order.dvaari.viaLink ? link?.token : undefined);
    if (!answer.ok) {
      // Disconnected in the Dvaari app: forget the connection, so checkout asks again.
      if (["LINK_REVOKED", "LINK_NOT_FOUND"].includes(answer.code)) saveCustomer({ dvaari: undefined, notice: answer.message });
      updateOrder(order.id, { error: answer.message });
      revalidatePath("/admin");
      return;
    }
    updateOrder(order.id, { status: "shipped", awb, orderKey: answer.data.boxes[0]?.orderKey, qr: answer.data.boxes[0]?.qr, shippedAt: new Date().toISOString(), error: undefined });
  } else {
    updateOrder(order.id, { status: "shipped", awb, shippedAt: new Date().toISOString(), error: undefined });
  }
  revalidatePath("/admin");
  revalidatePath(`/orders/${order.id}`);
}

export async function cancelOrder(form: FormData) {
  const order = findOrder(text(form, "id"));
  if (!order || order.status === "cancelled" || order.status === "delivered") return;
  if (order.dvaari.enabled && order.status === "shipped") {
    const answer = await cancelShipment(order.id);
    if (!answer.ok) {
      updateOrder(order.id, { error: answer.message });
      revalidatePath("/admin");
      return;
    }
  }
  updateOrder(order.id, { status: "cancelled", error: undefined });
  revalidatePath("/admin");
  revalidatePath(`/orders/${order.id}`);
}

export async function resetDemo() {
  clearOrders();
  revalidatePath("/admin");
}

// ---- My account ----

export async function saveProfile(form: FormData) {
  const change = { name: text(form, "name"), line1: text(form, "line1"), city: text(form, "city"), state: text(form, "state"), zip: text(form, "zip") };
  if (Object.values(change).some((value) => !value) || !/^\d{5}(-\d{4})?$/.test(change.zip)) {
    redirect(`/account?error=${encodeURIComponent("Fill in the whole address with a 5-digit US ZIP.")}`);
  }
  saveCustomer(change);
  revalidatePath("/account");
}

/** Asks Dvaari to connect this customer: the home's owner allows it in the Dvaari app. */
export async function connectDvaari(form: FormData) {
  const customer = getCustomer();
  const answer = await requestLink(text(form, "dvaariId").toUpperCase(), customer.id, customer.name);
  if (!answer.ok) redirect(`/account?error=${encodeURIComponent(answer.message)}`);
  saveCustomer({ dvaari: { linkId: answer.data.linkId, status: "pending" }, notice: undefined });
  revalidatePath("/account");
}

export async function cancelConnect() {
  const link = getCustomer().dvaari;
  if (link) await disconnectLink(link.linkId);
  saveCustomer({ dvaari: undefined, notice: undefined });
  revalidatePath("/account");
}

export async function disconnectDvaari() {
  const link = getCustomer().dvaari;
  if (link) await disconnectLink(link.linkId);
  saveCustomer({ dvaari: undefined, notice: "Dvaari disconnected. Connect again any time." });
  revalidatePath("/account");
}
