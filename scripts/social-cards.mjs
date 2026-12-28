/* global document */
import { mkdir, readFile } from "node:fs/promises";
import { chromium } from "@playwright/test";

const data = async (path, type) =>
  "data:" + type + ";base64," + (await readFile(path)).toString("base64");
const font = async (name) =>
  data(
    "node_modules/@fontsource-variable/" +
      name +
      "/files/" +
      name +
      "-latin-wght-normal.woff2",
    "font/woff2",
  );
await mkdir("public/share", { recursive: true });
const browser = await chromium.launch({ channel: "msedge" });
try {
  const page = await browser.newPage({
    viewport: { width: 1200, height: 630 },
  });
  await page.setContent(`<style>
@font-face{font-family:DM;src:url(${await font("dm-sans")});font-weight:100 900}
@font-face{font-family:News;src:url(${await font("newsreader")});font-weight:200 800}
*{box-sizing:border-box}
body{margin:0;background:#123f36;color:#faf6ed;width:1200px;height:630px;display:flex;align-items:center;overflow:hidden;font-family:DM}
main{margin-left:70px;width:595px}header{display:flex;align-items:center;gap:16px;font:620 54px News;letter-spacing:-2.8px}svg{width:64px;color:#ffb89b;margin-top:-12px}h1{font:730 78px/1.01 DM;letter-spacing:-.065em;margin:62px 0 36px}p{margin:0;font:520 30px/1.45 DM;color:#ffceb9;letter-spacing:-.75px}aside{position:absolute;right:40px;display:grid;grid-template-columns:repeat(3,159px);gap:18px;transform:rotate(6deg)}img{width:159px;height:239px;box-shadow:0 12px 20px #04191466}img:nth-child(3n+2){transform:translateY(-24px)}</style><main><header><svg viewBox="0 0 48 44" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M4 19 24 3l20 16M9 16v14q8 1 15 8 7-7 15-8V16M3 20v15q12 0 21 6 9-6 21-6V20M14 18v8l10 10 10-10v-8M24 37V24"/><path d="M24 11q1 6 6 6-5 1-6 6-1-5-6-6 5 0 6-6" stroke="none" fill="currentColor"/></svg>The Story House</header><h1>Publishing<br>for authors</h1><p>Writing, editing, book design,<br>publishing and marketing.</p></main><aside></aside>`);
  const art = [
    "river-of-salt",
    "wonder",
    "june",
    "cinders",
    "clockwork",
    "silence",
  ];
  const images = await Promise.all(
    art.map((k) => data("public/studio/" + k + ".webp", "image/webp")),
  );
  await page.evaluate(async (images) => {
    const aside = document.querySelector("aside");
    for (const src of images) {
      const img = document.createElement("img");
      img.src = src;
      aside.append(img);
      await img.decode();
    }
    await document.fonts.ready;
  }, images);
  await page.screenshot({
    type: "jpeg",
    quality: 92,
    path: "public/share/author-services.jpg",
  });
} finally {
  await browser.close();
}
