// Before `next dev`: gives DemoMart a fresh Dvaari shop API key from the local backend (../Dvaari-App-Backend,
// `npm run merchant:create`) and writes it to .env.local (git-ignored), with the backend's address. The key never
// leaves this machine and is only read on DemoMart's server, never sent to a browser.
// Another backend: DVAARI_API_URL=http://… npm run dev
const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');

const backend = path.resolve(__dirname, '../../Dvaari-App-Backend');
if (!fs.existsSync(path.join(backend, 'src/features/otp-less-delivery/scripts/create-merchant.js'))) {
  console.error(`DemoMart needs the Dvaari backend next to it (${backend}) to make its shop key.`);
  process.exit(1);
}
let apiKey;
try {
  const out = execFileSync(process.execPath, ['src/features/otp-less-delivery/scripts/create-merchant.js', 'DemoMart', '--json'], { cwd: backend, encoding: 'utf8' });
  apiKey = JSON.parse(out.trim().split('\n').filter((line) => line.startsWith('{')).pop()).apiKey;
} catch (err) {
  console.error('Could not make DemoMart\'s shop key. Is MongoDB running and the backend\'s .env set?\n', err.message);
  process.exit(1);
}
const apiUrl = process.env.DVAARI_API_URL || 'http://127.0.0.1:5001';
fs.writeFileSync(path.join(__dirname, '../.env.local'), `DVAARI_API_URL=${apiUrl}\nDVAARI_MERCHANT_KEY=${apiKey}\n`, { mode: 0o600 });
console.log(`DemoMart: shop key ready (${apiKey.slice(0, 10)}…), Dvaari backend ${apiUrl}. Open http://localhost:3005`);
