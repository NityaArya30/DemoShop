import Link from "next/link";

import { AutoRefresh } from "../auto-refresh";
import { cancelConnect, connectDvaari, disconnectDvaari, saveProfile } from "../actions";
import { syncLink } from "@/lib/dvaari";

export const dynamic = "force-dynamic";

// The demo customer's account: their address and their Dvaari connection (backend
// src/features/otp-less-delivery/docs/shop-connect-flow.md). Connected once, checkout never asks for the Dvaari ID again.
export default async function Account({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  const customer = await syncLink(); // allowed or denied in the Dvaari app since the last look?
  const link = customer.dvaari;

  return (
    <>
      {link?.status === "pending" && <AutoRefresh seconds={2} />}
      <h1>My account</h1>
      <p className="sub">Signed in as {customer.name} (demo customer).</p>
      <div className="two">
        <div className="card">
          <b>Dvaari delivery</b>
          {!link && (
            <form action={connectDvaari}>
              <p className="hint">Connect your Dvaari home once. After that, every DemoMart order can be left at your Dvaari door with no OTP, and you never type your Dvaari ID again.</p>
              <label htmlFor="dvaariId">Your Dvaari ID</label>
              <input type="text" id="dvaariId" name="dvaariId" placeholder="DV-XXXX-XXXX" autoComplete="off" required />
              <p className="hint">On your Dvaari ID card, in the Dvaari app.</p>
              <button className="btn" type="submit" style={{ marginTop: 12 }}>Connect Dvaari</button>
            </form>
          )}
          {link?.status === "pending" && (
            <>
              <p style={{ fontSize: 18, fontWeight: 700, margin: "14px 0 6px" }}>📱 Approve it in your Dvaari app</p>
              <p className="hint">The Dvaari home&apos;s owner got &quot;DemoMart wants to deliver to your Dvaari door&quot;. Tap Allow there. This page updates by itself.</p>
              <form action={cancelConnect}><button className="btn ghost" type="submit" style={{ marginTop: 12 }}>Cancel</button></form>
            </>
          )}
          {link?.status === "connected" && (
            <>
              <p style={{ fontSize: 18, fontWeight: 700, margin: "14px 0 6px" }}>✅ Dvaari connected</p>
              <p className="hint">Home {link.dvaariId} · since {link.connectedAt ? new Date(link.connectedAt).toLocaleDateString("en-US", { dateStyle: "medium" }) : "today"}</p>
              <p className="hint">Orders to {customer.city} {customer.zip} go to your Dvaari door. <Link href="/">Shop now</Link></p>
              <form action={disconnectDvaari}><button className="btn danger" type="submit" style={{ marginTop: 12 }}>Disconnect Dvaari</button></form>
            </>
          )}
          {customer.notice && <p className="error">{customer.notice}</p>}
          {error && <p className="error">{error}</p>}
        </div>

        <form action={saveProfile} className="card">
          <b>Address</b>
          <label htmlFor="name">Full name</label>
          <input type="text" id="name" name="name" defaultValue={customer.name} required />
          <label htmlFor="line1">Street address</label>
          <input type="text" id="line1" name="line1" defaultValue={customer.line1} required />
          <div className="row">
            <div><label htmlFor="city">City</label><input type="text" id="city" name="city" defaultValue={customer.city} required /></div>
            <div><label htmlFor="state">State</label><input type="text" id="state" name="state" defaultValue={customer.state} required /></div>
            <div><label htmlFor="zip">ZIP</label><input type="text" id="zip" name="zip" defaultValue={customer.zip} required /></div>
          </div>
          <button className="btn ghost" type="submit" style={{ marginTop: 14 }}>Save address</button>
        </form>
      </div>
    </>
  );
}
