import type { NextConfig } from "next";

// bwip-js draws the label's barcode and QR on the server; keep it as a plain Node package.
const nextConfig: NextConfig = { serverExternalPackages: ["bwip-js"] };

export default nextConfig;
