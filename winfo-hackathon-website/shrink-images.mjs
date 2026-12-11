// Converts large PNGs in public/assets to WebP and points the code at the new files.
// Run from the winfo-hackathon-website folder: node shrink-images.mjs
import sharp from "sharp";
import fs from "fs";
import path from "path";

const MIN_BYTES = 300 * 1024;
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) =>
  e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);

const pngs = walk("public/assets").filter((f) => f.endsWith(".png") && fs.statSync(f).size >= MIN_BYTES);
const codeFiles = [...walk("src").filter((f) => /\.(jsx?|css)$/.test(f)), "index.html"];
let before = 0, after = 0;

for (const png of pngs) {
  const webp = png.replace(/\.png$/, ".webp");
  await sharp(png).webp({ quality: 80 }).toFile(webp);
  const a = fs.statSync(png).size, b = fs.statSync(webp).size;
  before += a; after += b;
  console.log(`${png}  ${(a / 1e6).toFixed(1)} MB -> ${(b / 1e6).toFixed(2)} MB`);

  const oldRef = png.replace(/^public\//, "");          // e.g. assets/home/x.png
  const newRef = oldRef.replace(/\.png$/, ".webp");
  for (const f of codeFiles) {
    const text = fs.readFileSync(f, "utf8");
    if (text.includes(oldRef)) fs.writeFileSync(f, text.split(oldRef).join(newRef));
  }
}
console.log(`\nTotal: ${(before / 1e6).toFixed(1)} MB -> ${(after / 1e6).toFixed(1)} MB`);
