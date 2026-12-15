import { chromium } from "playwright";
const browser = await chromium.launch({ channel: "msedge" });
const page = await browser.newPage();
function logo(mask) {
  return `<svg width="100%" height="100%" viewBox="0 0 512 512" xmlns="http://www.w3.org/2000/svg">
<defs><linearGradient id="bg" x2=".9" y2="1"><stop stop-color="#133b78"/><stop offset=".52" stop-color="#171440"/><stop offset="1" stop-color="#47268b"/></linearGradient>
<linearGradient id="neon" x2=".95" y2=".7"><stop stop-color="#6affff"/><stop offset=".5" stop-color="#4384ff"/><stop offset="1" stop-color="#ba78ff"/></linearGradient>
<linearGradient id="ice" x2="0" y2="1"><stop stop-color="white"/><stop offset=".5" stop-color="#c5ffff"/><stop offset="1" stop-color="#42d5ff"/></linearGradient></defs>
<rect width="512" height="512" rx="${mask ? 0 : 112}" fill="url(#bg)"/>
<g transform="translate(256 256) scale(${mask ? 0.82 : 1}) translate(-256 -256)">
<path d="M156 110H70L222 418Q256 472 290 418L442 110H370" stroke="url(#neon)" stroke-width="32" stroke-linejoin="round" fill="none" stroke-linecap="round"/>
<path d="M251 69H343L262 208H347L177 376L227 249H154Z" fill="#5050ff" transform="translate(7 9)"/><path d="M251 69H343L262 208H347L177 376L227 249H154Z" fill="url(#ice)"/></g></svg>`;
}
for (const n of [32, 180, 192, 512])
  for (const mask of n >= 192 ? [false, true] : [false]) {
    await page.setViewportSize({ width: n, height: n });
    await page.setContent('<body style="margin:0">' + logo(mask || n === 180));
    await page.screenshot({
      omitBackground: true,
      path: "public/" + (mask ? "maskable-" : "") + n + ".png",
    });
  }
await page.setViewportSize({ width: 1200, height: 630 });
await page.setContent(
  `<body style="margin:0;display:flex;align-items:center;justify-content:center;gap:48px;background:linear-gradient(120deg,#091224,#27185c);font:26px Arial;color:#91ebff;letter-spacing:3px"><div style="width:322px">${logo(false)}</div><div><b style="font-size:90px;letter-spacing:-3px;color:white">VOLTVERSE</b><p>THE VIRTUAL ENGINEERING LAB</p><br><small style="color:#c4bcff">CREATED BY ANUJ KUMAR SHARMA</small></div>`,
);
await page.screenshot({ path: "public/social.png" });
await browser.close();
