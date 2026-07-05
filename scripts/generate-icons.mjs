/**
 * Generates Staked app icons from SVG — run: node scripts/generate-icons.mjs
 */
import { mkdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const __dirname = dirname(fileURLToPath(import.meta.url));
const outDir = join(__dirname, "..", "assets", "images");

const BG = "#09090B";
const BG_ANDROID = "#0A0B0E";

/** Ascending step bars — progress, daily targets, leaderboard */
function markSvg({ bg = "none", monochrome = false } = {}) {
  const bars = monochrome
    ? `
      <rect x="312" y="560" width="112" height="200" rx="56" fill="#FFFFFF"/>
      <rect x="456" y="440" width="112" height="320" rx="56" fill="#FFFFFF"/>
      <rect x="600" y="300" width="112" height="460" rx="56" fill="#FFFFFF"/>
      <circle cx="656" cy="276" r="28" fill="#FFFFFF"/>
    `
    : `
      <rect x="312" y="560" width="112" height="200" rx="56" fill="#52525B"/>
      <rect x="456" y="440" width="112" height="320" rx="56" fill="#A1A1AA"/>
      <rect x="600" y="300" width="112" height="460" rx="56" fill="#FAFAFA"/>
      <circle cx="656" cy="276" r="28" fill="#4ADE80"/>
    `;

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg width="1024" height="1024" viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg">
  ${bg !== "none" ? `<rect width="1024" height="1024" fill="${bg}"/>` : ""}
  ${bars}
</svg>`;
}

async function render(svg, size, path) {
  await sharp(Buffer.from(svg)).resize(size, size).png().toFile(path);
  console.log(`wrote ${path}`);
}

async function main() {
  await mkdir(outDir, { recursive: true });

  await render(markSvg({ bg: BG }), 1024, join(outDir, "icon.png"));
  await render(markSvg({ bg: BG_ANDROID }), 1024, join(outDir, "android-icon-background.png"));
  await render(markSvg({ bg: "none" }), 1024, join(outDir, "android-icon-foreground.png"));
  await render(markSvg({ bg: "none", monochrome: true }), 1024, join(outDir, "android-icon-monochrome.png"));
  await render(markSvg({ bg: BG_ANDROID }), 1024, join(outDir, "splash-icon.png"));
  await render(markSvg({ bg: BG }), 48, join(outDir, "favicon.png"));

  await writeFile(join(outDir, "icon-source.svg"), markSvg({ bg: BG }));
  console.log("done");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});