// Turns kit SVG into transparent, die-cut, watercolour-textured WebP files with headless Chrome.
import { chromium } from 'playwright-core'; import sharp from 'sharp'; import fs from 'node:fs'; import path from 'node:path';
const CHROME = process.env.CHROME_PATH || '/usr/bin/google-chrome';
const b64 = p => fs.readFileSync(p).toString('base64');
const F = path.resolve('node_modules');
const font = (fam, file, style = 'normal') => `@font-face{font-family:'${fam}';font-style:${style};src:url(data:font/woff2;base64,${b64(`${F}/${file}`)})}`;
const own = (fam, p) => `@font-face{font-family:'${fam}';src:url(data:font/woff2;base64,${b64(p)})}`;
export const FONTS = own('Tale', 'public/fonts/taleberry-bold.woff2') + ['latin', 'latin-ext'].map((s, i) => font('Title' + i, `@fontsource/milonga/files/milonga-${s}-400-normal.woff2`) + font('Text' + i, `@fontsource-variable/afacad/files/afacad-${s}-wght-normal.woff2`) + font('Hand' + i, `@fontsource-variable/caveat/files/caveat-${s}-wght-normal.woff2`)).join('');
export const filters = (cut = 7) => `<defs>
<filter id="paint" x="-5%" y="-5%" width="110%" height="110%" color-interpolation-filters="sRGB">
 <feTurbulence type="fractalNoise" baseFrequency=".018" numOctaves="3" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="7" xChannelSelector="R" yChannelSelector="G" result="d"/>
 <feTurbulence type="fractalNoise" baseFrequency=".011 .016" numOctaves="4" seed="9" result="b"/><feColorMatrix in="b" values="0 0 0 0 .98  0 0 0 0 .95  0 0 0 0 .88  .9 0 0 0 -.37" result="bl"/>
 <feTurbulence type="fractalNoise" baseFrequency=".55" numOctaves="2" seed="2" result="g"/><feColorMatrix in="g" values="0 0 0 0 .36  0 0 0 0 .3  0 0 0 0 .26  0 .55 0 0 -.21" result="gr"/>
 <feColorMatrix in="g" values="0 0 0 0 1  0 0 0 0 .98  0 0 0 0 .93  0 0 .5 0 -.2" result="gl"/>
 <feMerge result="m"><feMergeNode in="d"/><feMergeNode in="bl"/><feMergeNode in="gr"/><feMergeNode in="gl"/></feMerge><feComposite in="m" in2="d" operator="in"/>
</filter>
<filter id="cut" x="-10%" y="-10%" width="120%" height="120%" color-interpolation-filters="sRGB">
 <feMorphology in="SourceAlpha" operator="dilate" radius="${cut}" result="o"/><feGaussianBlur in="o" stdDeviation="3"/><feComponentTransfer result="s"><feFuncA type="linear" slope="14" intercept="-6"/></feComponentTransfer>
 <feFlood flood-color="#FAF5EA"/><feComposite in2="s" operator="in" result="w"/><feMerge><feMergeNode in="w"/><feMergeNode in="SourceGraphic"/></feMerge>
</filter></defs>`;
let browser, page;
export async function open() { browser = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox'] }); page = await browser.newPage({ viewport: { width: 1400, height: 1400 } }); }
export const close = () => browser.close();
// box: [x,y,w,h] in sprite px. cut:0 → painting without die-cut outline
export async function render(inner, [x, y, w, h], out, { scale = 1, cut = 7, paint = true, q = 80, bg, css = '', trim = false } = {}) {
  const W = Math.round(w * scale), H = Math.round(h * scale);
  await page.setViewportSize({ width: W, height: H });
  await page.setContent(`<style>${FONTS}*{margin:0}body{background:${bg || 'transparent'};overflow:hidden}svg{display:block}${css}</style><svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="${x} ${y} ${w} ${h}">${filters(cut)}<g ${cut ? 'filter="url(#cut)"' : ''}><g ${paint ? 'filter="url(#paint)"' : ''}>${inner}</g></g></svg>`);
  await page.evaluate(() => document.fonts.ready);
  const png = await page.screenshot({ omitBackground: !bg });
  fs.mkdirSync(path.dirname(out), { recursive: true });
  if (trim) { const { data, info } = await sharp(png).trim({ threshold: 2 }).webp({ quality: q, alphaQuality: 85, effort: 5 }).toBuffer({ resolveWithObject: true }); fs.writeFileSync(out, data); return { w: info.width / scale, h: info.height / scale, x: x - info.trimOffsetLeft / scale, y: y - info.trimOffsetTop / scale }; }
  if (out.endsWith('.png')) fs.writeFileSync(out, png); else await sharp(png).webp({ quality: q, alphaQuality: 85, effort: 5 }).toFile(out);
}
