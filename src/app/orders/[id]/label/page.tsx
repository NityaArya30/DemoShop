import Link from "next/link";

import { PrintButton } from "../../../auto-refresh";
import { barcodeSvg, qrSvg } from "@/lib/codes";
import { findOrder, qrText } from "@/lib/store";

// The 4x6 inch shipping label. A Dvaari order carries only the Dvaari QR ("DVQ1|AWB|key"): the AWB is inside it, and
// the door tablet scans only that. A standard order (no QR) keeps the AWB barcode.
export default async function Label({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const order = findOrder(id);
  if (!order?.awb) return <p>Order {id} has no label yet: ship it first. <Link href="/admin">Shop admin</Link></p>;

  return (
    <>
      <p className="noprint" style={{ textAlign: "center" }}><PrintButton /></p>
      <div className="label">
        <div className="from"><b>FROM</b> DemoMart Fulfilment · 500 Warehouse Rd, San Jose, CA 95112 · DemoMart Express</div>
        <div className="to">
          SHIP TO<br />{order.customer.name.toUpperCase()}<br />{order.customer.line1.toUpperCase()}<br />
          {order.customer.city.toUpperCase()}, {order.customer.state.toUpperCase()} {order.customer.zip}
        </div>
        {order.qr ? (
          // The Dvaari QR holds the AWB and its key: the only code on the label, and the only one the door scans.
          <div className="dvaari-block">
            <div className="stamp">DVAARI OTP-LESS · SCAN AT THE DOOR</div>
            <div className="qr-big" dangerouslySetInnerHTML={{ __html: qrSvg(order.qr) }} />
            <div style={{ fontSize: 10 }}>Courier: scan this QR at the Dvaari door. If it says Verified, leave the parcel.</div>
            <div style={{ fontSize: 10, marginTop: 4 }}>Order {order.id}</div>
          </div>
        ) : (
          <>
            {/* No one-scan QR (a standard order, or a Dvaari order shipped before the QR held the AWB): the barcode stays. */}
            <div className="codes">
              {order.orderKey ? (
                <>
                  <div className="qr" dangerouslySetInnerHTML={{ __html: qrSvg(qrText(order)) }} />
                  <div>
                    <div className="stamp">DVAARI OTP-LESS</div>
                    <div style={{ fontSize: 10, marginTop: 4 }}>Courier: scan this QR and the barcode at the Dvaari door.</div>
                    <div style={{ fontSize: 10, marginTop: 6 }}>Order {order.id}</div>
                  </div>
                </>
              ) : <div className="stamp">STANDARD DELIVERY · Order {order.id}</div>}
            </div>
            <div className="bar" dangerouslySetInnerHTML={{ __html: barcodeSvg(order.awb) }} />
          </>
        )}
      </div>
    </>
  );
}
