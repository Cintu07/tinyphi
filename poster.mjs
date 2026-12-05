// Saves the painted temple as assets/temple.webp (shown when a browser has no WebGL2) and assets/temple.jpg
// (the picture link previews use). Run it after changing hero.mjs, with the site served on port 8000:
//   python -m http.server 8000   then   node poster.mjs
// It needs playwright-core and a Chromium; PLAYWRIGHT_CORE and CHROME point at them if they aren't found.
import { createRequire } from 'module';
import { writeFileSync } from 'fs';
const pw = createRequire(import.meta.url)(process.env.PLAYWRIGHT_CORE || 'playwright-core');
const browser = await pw.chromium.launch({ executablePath: process.env.CHROME });
const page = await browser.newPage({ viewport: { width: 1200, height: 720 } });
await page.goto('http://localhost:8000/poster.html');
await page.waitForFunction('window.painted', null, { timeout: 120000 });
for (const [file, type, q] of [['temple.webp', 'image/webp', 0.86], ['temple.jpg', 'image/jpeg', 0.88]]) {
  const url = await page.evaluate(([t, q]) => document.querySelector('canvas').toDataURL(t, q), [type, q]);
  writeFileSync(new URL(`assets/${file}`, import.meta.url), Buffer.from(url.split(',')[1], 'base64'));
  console.log(`assets/${file}`);
}
await browser.close();
