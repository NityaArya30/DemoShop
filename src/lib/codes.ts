// The label's codes, drawn on the server as SVG: the carrier barcode (Code 128, the AWB) and the Dvaari QR (the Order
// Key). The door tablet reads both with its camera.
import bwipjs from "bwip-js/node";

export const barcodeSvg = (text: string) => bwipjs.toSVG({ bcid: "code128", text, scale: 3, height: 16, includetext: true, textxalign: "center" });
export const qrSvg = (text: string) => bwipjs.toSVG({ bcid: "qrcode", text, scale: 4 });
