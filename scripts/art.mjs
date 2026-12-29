/**
 * `node scripts/art.mjs`     paints src/assets/canvas.webp, the blue canvas
 *                            every tile and banner is cut from.
 * `node scripts/art.mjs og`  photographs the hero into public/og.png.
 *                            Also draws the tab and home screen icons.
 *                            Needs the site on localhost:4321 and CHROME set to
 *                            a Chrome binary, e.g. CHROME=$(which google-chrome).
 * `node scripts/art.mjs covers`  draws a share card per project into public/og/.
 *                            Same needs as og. Run it after adding a project.
 */
import { mkdir, writeFile } from 'node:fs/promises';
import sharp from 'sharp';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));

/* Control mesh sampled from the Instagram banner: near-black navy on the left,
   azure through the middle, washed sky blue at the upper right. */
const MESH = [
  ['020d2a', '02153c', '042e68', '05529c', '1a78c0', '3f8ccc', '4477b0'],
  ['01091f', '021a45', '04418a', '0670c0', '1580cf', '3f92d4', '4f7fbb'],
  ['010720', '01143a', '053f8c', '0778cf', '1280d6', '3389d2', '4a86c8'],
  ['01061c', '010f30', '03307a', '0560be', '0a68cd', '2878d0', '4080d0'],
  ['01061c', '010c28', '021f5c', '0340a0', '0653bd', '1a62c6', '3070d0'],
].map((row) => row.map((hex) => [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16))));

const WIDTH = 2000;
const HEIGHT = 900;

const clamp = (value, max) => Math.min(max, Math.max(0, value));
const at = (list, i) => list[clamp(i, list.length - 1)];
const hash = (x, y) => {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return n - Math.floor(n);
};
const smooth = (t) => t * t * (3 - 2 * t);

function noise(x, y) {
  const [ix, iy] = [Math.floor(x), Math.floor(y)];
  const [u, v] = [smooth(x - ix), smooth(y - iy)];
  const top = hash(ix, iy) * (1 - u) + hash(ix + 1, iy) * u;
  const bottom = hash(ix, iy + 1) * (1 - u) + hash(ix + 1, iy + 1) * u;
  return top * (1 - v) + bottom * v - 0.5;
}

/* Catmull-Rom through four neighbours */
const spline = (a, b, c, d, t) =>
  b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)));

function meshColor(u, v, channel) {
  const x = u * (MESH[0].length - 1);
  const y = v * (MESH.length - 1);
  const [ix, iy] = [Math.floor(x), Math.floor(y)];
  const column = [-1, 0, 1, 2].map((dy) => {
    const row = at(MESH, iy + dy);
    return spline(...[-1, 0, 1, 2].map((dx) => at(row, ix + dx)[channel]), x - ix);
  });
  return spline(...column, y - iy);
}

function pixel(x, y) {
  /* Slow warp makes the blend look brushed rather than computed */
  const u = clamp(x / WIDTH + 0.09 * noise(x / 420, y / 300) + 0.02 * noise(x / 90 + 9, y / 60), 1);
  const v = clamp(y / HEIGHT + 0.14 * noise(x / 380 + 40, y / 340 + 7), 1);
  /* Paper: short diagonal fibres plus fine tooth */
  const grain =
    1 + 0.11 * noise((x + y) / 7, (x - y) / 2.2 + 80) + 0.14 * noise(x / 1.7, y / 1.7 + 300);
  return [0, 1, 2].map((channel) => clamp((meshColor(u, v, channel) + 2) * grain, 255));
}

async function paint() {
  const pixels = Buffer.alloc(WIDTH * HEIGHT * 3);
  for (let y = 0; y < HEIGHT; y++) {
    for (let x = 0; x < WIDTH; x++) pixels.set(pixel(x, y), (y * WIDTH + x) * 3);
  }
  const info = await sharp(pixels, { raw: { width: WIDTH, height: HEIGHT, channels: 3 } })
    .webp({ quality: 82, effort: 6 })
    .toFile(`${root}src/assets/canvas.webp`);
  console.log(`canvas.webp ${(info.size / 1024).toFixed(0)} kB`);
}

/* An .ico is a 22 byte header in front of a PNG */
function ico(png) {
  const header = Buffer.alloc(22);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(1, 4);
  header[6] = 32;
  header[7] = 32;
  header.writeUInt16LE(1, 10);
  header.writeUInt16LE(32, 12);
  header.writeUInt32LE(png.length, 14);
  header.writeUInt32LE(22, 18);
  return Buffer.concat([header, png]);
}

async function photograph() {
  const { chromium } = await import('playwright');
  const browser = await chromium.launch({ executablePath: process.env.CHROME });
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, reducedMotion: 'reduce' });
  await page.goto('http://localhost:4321/', { waitUntil: 'networkidle' });
  await page.addStyleTag({ content: '.bar{display:none!important}.hero{height:630px!important;aspect-ratio:auto!important}' });
  /* Palette PNG: some chat apps drop previews above roughly 600 kB */
  await sharp(await page.screenshot())
    .png({ palette: true, quality: 90 })
    .toFile(`${root}public/og.png`);

  /* Icons: an R in the site's typeface on the painting */
  await page.setViewportSize({ width: 180, height: 180 });
  await page.setContent(
    await page.evaluate(() => {
      const css = [...document.styleSheets].map((sheet) => `<link rel="stylesheet" href="${sheet.href}">`);
      return `<base href="${location.origin}">${css.join('')}<div class="art" style="position:fixed;inset:0;font:600 138px 'HK Grotesk'">R</div>`;
    })
  );
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(400);
  const icon = sharp(await page.screenshot());
  await icon.clone().toFile(`${root}public/apple-touch-icon.png`);
  await icon.clone().resize(96).toFile(`${root}public/icon.png`);
  await writeFile(`${root}public/favicon.ico`, ico(await icon.clone().resize(32).png().toBuffer()));
  await browser.close();
  console.log('og.png and icons written');
}

async function covers() {
  const { chromium } = await import('playwright');
  const browser = await chromium.launch({ executablePath: process.env.CHROME });
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, reducedMotion: 'reduce' });
  await page.goto('http://localhost:4321/');
  const links = await page.$$eval('.tile', (tiles) => tiles.map((tile) => tile.href));
  await mkdir(`${root}public/og`, { recursive: true });
  for (const link of links) {
    await page.goto(link);
    await page.evaluate(() => {
      const text = (selector) => document.querySelector(selector).outerHTML;
      document.body.innerHTML = `<div class="canvas card">
        <div>${text('.bar .name')}${text('.post h1')}${text('.post .lead')}</div>${text('.glyph')}</div>`;
    });
    await page.addStyleTag({
      content: `.card { position: fixed; inset: 0; display: grid; grid-template-columns: 1fr 330px; align-items: center; gap: 60px; padding: 0 100px }
        .card .name { font: 600 30px 'HK Grotesk'; color: #fff; text-decoration: none }
        .card h1 { margin: 14px 0 18px; font-size: 92px; line-height: 1.02 }
        .card .lead { font-size: 32px; line-height: 1.3; color: #fff }
        .card .glyph { width: 330px }`,
    });
    await page.evaluate(() => document.fonts.ready);
    const slug = new URL(link).pathname.split('/')[2];
    await sharp(await page.screenshot()).jpeg({ quality: 86, mozjpeg: true }).toFile(`${root}public/og/${slug}.jpg`);
  }
  await browser.close();
  console.log(`${links.length} share cards written`);
}

await ({ og: photograph, covers }[process.argv[2]] ?? paint)();
