// Regenerates public/cv/*.pdf from cv/cv.html. Needs Playwright: npx playwright install chromium
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
const { chromium } = createRequire(import.meta.url)('playwright');
const b = await chromium.launch();
const p = await b.newPage();
await p.goto('file://' + resolve('cv/cv.html'));
await p.evaluate(() => document.fonts.ready);
await p.pdf({ path: 'public/cv/Gabriel_Engstrom_CV.pdf', preferCSSPageSize: true, printBackground: true });
await b.close();
