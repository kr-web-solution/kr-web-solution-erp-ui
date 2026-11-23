/**
 * KR ERP UI visual audit harness (Playwright).
 * Usage: node scripts/ui-audit.mjs
 * Captures public routes at multiple viewports + light/dark themes.
 */
import { chromium } from 'playwright';
import { mkdirSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT = join(__dirname, '..', 'docs', 'audit', 'screenshots');
mkdirSync(OUT, { recursive: true });

const BASE = process.env.AUDIT_BASE_URL || 'http://127.0.0.1:3000';
const VIEWPORTS = [
  { name: '320', width: 320, height: 640 },
  { name: '375', width: 375, height: 812 },
  { name: '768', width: 768, height: 1024 },
  { name: '1280', width: 1280, height: 800 },
  { name: '1920', width: 1920, height: 1080 },
];

const PUBLIC_ROUTES = [
  '/login',
  '/forgot-password',
  '/reset-password?token=audit-placeholder',
  '/set-password?token=audit-placeholder',
];

async function shot(page, name) {
  const path = join(OUT, `${name}.png`);
  await page.screenshot({ path, fullPage: true });
  console.log('saved', path);
}

async function setTheme(page, theme) {
  await page.evaluate((t) => {
    localStorage.setItem('kr_theme', t);
    const resolved =
      t === 'system'
        ? window.matchMedia('(prefers-color-scheme: dark)').matches
          ? 'dark'
          : 'light'
        : t;
    document.documentElement.dataset.theme = resolved;
    document.documentElement.classList.toggle('dark', resolved === 'dark');
    document.documentElement.style.colorScheme = resolved;
  }, theme);
}

async function main() {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext();
  const page = await context.newPage();
  const results = [];

  for (const vp of VIEWPORTS) {
    await page.setViewportSize({ width: vp.width, height: vp.height });
    for (const route of PUBLIC_ROUTES) {
      const slug = route.split('?')[0].replace(/\//g, '_').replace(/^_/, '') || 'root';
      try {
        const res = await page.goto(`${BASE}${route}`, {
          waitUntil: 'networkidle',
          timeout: 30000,
        });
        const status = res?.status() ?? 0;
        const overflow = await page.evaluate(() => {
          const doc = document.documentElement;
          return {
            scrollWidth: doc.scrollWidth,
            clientWidth: doc.clientWidth,
            hasHOverflow: doc.scrollWidth > doc.clientWidth + 1,
          };
        });
        await setTheme(page, 'light');
        await shot(page, `${slug}_${vp.name}_light`);
        await setTheme(page, 'dark');
        await shot(page, `${slug}_${vp.name}_dark`);
        results.push({
          route,
          viewport: vp.name,
          status,
          hasHOverflow: overflow.hasHOverflow,
          ok: status >= 200 && status < 400,
        });
        console.log(
          `${route} @${vp.name}: ${status} overflow=${overflow.hasHOverflow}`
        );
      } catch (err) {
        results.push({
          route,
          viewport: vp.name,
          ok: false,
          error: String(err),
        });
        console.error('FAIL', route, vp.name, err);
      }
    }
  }

  await browser.close();
  const passed = results.filter((r) => r.ok).length;
  const failed = results.length - passed;
  console.log(JSON.stringify({ passed, failed, total: results.length, results }, null, 2));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
