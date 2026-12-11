// Shrinks the site's images so each visit downloads far less data.
// Run from the winfo-hackathon-website folder:  node shrink-images.mjs
// Safe to run again any time new images are added.
import sharp from "sharp";
import fs from "fs";
import path from "path";

const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) =>
  e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);
const files = walk("public/assets");
const codeFiles = [...walk("src").filter((f) => /\.(jsx?|css)$/.test(f)), "index.html"];
const KB = 1024;
let before = 0, after = 0;
const report = (f, a, b) => { before += a; after += b;
  console.log(`${f}  ${(a / KB).toFixed(0)} KB -> ${(b / KB).toFixed(0)} KB`); };

// 1. PNGs over 50 KB -> WebP, and point the code at the new file.
for (const png of files.filter((f) => f.endsWith(".png") && fs.statSync(f).size >= 50 * KB)) {
  const webp = png.replace(/\.png$/, ".webp");
  await sharp(png).webp({ quality: 80 }).toFile(webp);
  report(png, fs.statSync(png).size, fs.statSync(webp).size);
  const oldRef = png.replace(/^public\//, ""), newRef = oldRef.replace(/\.png$/, ".webp");
  for (const f of codeFiles) {
    const t = fs.readFileSync(f, "utf8");
    if (t.includes(oldRef)) fs.writeFileSync(f, t.split(oldRef).join(newRef));
  }
}

// 1b. File names built with a variable, like `/assets/characters/track-${name}.png`:
//     switch to .webp only if every matching PNG now has a WebP version.
for (const f of codeFiles) {
  const t = fs.readFileSync(f, "utf8");
  const n = t.replace(/`([^`]*?)\$\{[^`]*?\.png`/g, (lit, prefix) => {
    const full = path.join("public", prefix.replace(/^\//, ""));
    const dir = path.dirname(full), start = path.basename(full);
    const pngs = fs.existsSync(dir) ? fs.readdirSync(dir).filter((x) => x.startsWith(start) && x.endsWith(".png")) : [];
    const ok = pngs.length > 0 && pngs.every((x) => fs.existsSync(path.join(dir, x.replace(/\.png$/, ".webp"))));
    return ok ? lit.replace(/\.png`$/, ".webp`") : lit;
  });
  if (n !== t) fs.writeFileSync(f, n);
}

// 2. WebP/JPG files over 300 KB that were never PNGs -> recompress in place.
for (const f of files.filter((f) => /\.(webp|jpe?g)$/.test(f) && fs.statSync(f).size >= 300 * KB)) {
  if (fs.existsSync(f.replace(/\.(webp|jpe?g)$/, ".png"))) continue; // made in step 1
  const a = fs.statSync(f).size;
  const img = sharp(fs.readFileSync(f));
  const buf = f.endsWith(".webp") ? await img.webp({ quality: 80 }).toBuffer()
                                  : await img.jpeg({ quality: 80, mozjpeg: true }).toBuffer();
  if (buf.length < a * 0.8) { fs.writeFileSync(f, buf); report(f, a, buf.length); }
}

// 3. SVGs with big embedded PNG pictures (like the sponsor logos) -> embed WebP instead.
for (const f of files.filter((f) => f.endsWith(".svg") && fs.statSync(f).size >= 100 * KB)) {
  const a = fs.statSync(f).size;
  let svg = fs.readFileSync(f, "utf8");
  const parts = svg.split(/(data:image\/png;base64,[A-Za-z0-9+/=\s]+)/);
  for (let i = 1; i < parts.length; i += 2) {
    const png = Buffer.from(parts[i].slice(22).replace(/\s/g, ""), "base64");
    const webp = await sharp(png).webp({ quality: 90 }).toBuffer();
    if (webp.length < png.length) parts[i] = "data:image/webp;base64," + webp.toString("base64");
  }
  svg = parts.join("");
  if (svg.length < a * 0.8) { fs.writeFileSync(f, svg); report(f, a, svg.length); }
}

console.log(`\nTotal: ${(before / KB / KB).toFixed(1)} MB -> ${(after / KB / KB).toFixed(1)} MB`);
