// Prepara le foto del sito a partire dalla cartella immagini/.
// Da eseguire solo quando cambiano le foto originali: `npm run images`.
// Produce AVIF + WebP in più larghezze, un placeholder sfocato e il colore
// dominante di ogni foto (src/static/img/manifest.json), il logo con
// trasparenza, le favicon e l'immagine Open Graph.
import sharp from 'sharp';
import { mkdir, writeFile } from 'node:fs/promises';

const SRC = 'immagini/AKML_Graphics/';
const OUT = 'src/static/img/';

// name: [file sorgente, ritaglio {left, top, width, height} o null, larghezze, regolazioni]
const PHOTOS = {
  hero:      ['posa_verticale_logo_banner2.jpeg', { left: 424, top: 520, width: 1200, height: 1500 }, [480, 800, 1200]],
  volto:     ['posa_logo.jpeg',     { left: 1360, top: 180, width: 620, height: 620 }, [400, 620]],
  mani:      ['posa_logo.jpeg',     { left: 1240, top: 1330, width: 720, height: 520 }, [480, 720]],
  chisono:   ['posa_biglogo.jpeg',  { left: 424, top: 300, width: 1200, height: 1500 }, [480, 800, 1200]],
  figura:    ['posa_logo2.jpeg',    { left: 248, top: 0, width: 1800, height: 2048 }, [480, 800, 1200]],
  copertina: ['akml_banner_copertina.png', null, [640, 1024, 1376]],
  contatti:  ['posa_verticale_logo_banner.jpeg', { left: 0, top: 640, width: 1530, height: 1912 }, [480, 800, 1200]],
  texture:   ['akml_bg_nodisc_seamless_background.png', null, [800, 1024], { brightness: 0.8 }],
};

await mkdir(OUT, { recursive: true });
const manifest = {};

for (const [name, [file, crop, widths, adj]] of Object.entries(PHOTOS)) {
  const base = () => {
    let s = sharp(SRC + file).rotate();
    if (crop) s = s.extract(crop);
    // Ritocco minimo e uguale per tutte: neri leggermente più profondi.
    s = s.linear(1.04, -4);
    if (adj?.brightness) s = s.modulate({ brightness: adj.brightness });
    return s.removeAlpha();
  };
  const meta = await base().toBuffer({ resolveWithObject: true });
  const { width, height } = meta.info;
  for (const w of widths) {
    await base().resize({ width: w }).avif({ quality: 52, effort: 6 }).toFile(`${OUT}${name}-${w}.avif`);
    await base().resize({ width: w }).webp({ quality: 76 }).toFile(`${OUT}${name}-${w}.webp`);
  }
  const { dominant } = await base().stats();
  const lqip = await base().resize({ width: 16 }).webp({ quality: 40 }).toBuffer();
  manifest[name] = {
    widths,
    ratio: +(width / height).toFixed(4),
    width, height,
    color: `rgb(${dominant.r} ${dominant.g} ${dominant.b})`,
    lqip: `data:image/webp;base64,${lqip.toString('base64')}`,
  };
  console.log('foto', name, width + 'x' + height, widths.join(','));
}

// Immagine Open Graph 1200x630 dalla copertina.
await sharp(SRC + 'akml_banner_copertina.png').removeAlpha()
  .resize({ width: 1200, height: 630, fit: 'cover' }).jpeg({ quality: 82, mozjpeg: true }).toFile(OUT + 'og.jpg');

// Logo: il PNG ha il fondo nero pieno. Lo trasformiamo in un'immagine con
// trasparenza (alfa = canale più luminoso) così il neon si posa su qualsiasi grigio.
{
  const { data, info } = await sharp(SRC + 'logo_akml_finale_HD.png')
    .extract({ left: 90, top: 90, width: 844, height: 844 }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const out = Buffer.alloc(info.width * info.height * 4);
  for (let i = 0, j = 0; i < data.length; i += 3, j += 4) {
    const r = data[i], g = data[i + 1], b = data[i + 2];
    const a = Math.max(r, g, b);
    const k = a ? 255 / a : 0;
    out[j] = Math.min(255, r * k); out[j + 1] = Math.min(255, g * k); out[j + 2] = Math.min(255, b * k);
    out[j + 3] = a < 14 ? 0 : a;
  }
  const logo = sharp(out, { raw: { width: info.width, height: info.height, channels: 4 } });
  for (const w of [96, 192, 400]) {
    await logo.clone().resize({ width: w }).webp({ quality: 85, alphaQuality: 90 }).toFile(`${OUT}logo-${w}.webp`);
  }
  await logo.clone().resize({ width: 192 }).png().toFile(`${OUT}logo-192.png`);
}

// Favicon e icone per telefono (logo su fondo ferro).
for (const [file, size] of [['favicon-32.png', 32], ['apple-touch-icon.png', 180], ['icon-512.png', 512]]) {
  await sharp(SRC + 'logo_akml_finale_HD.png').removeAlpha()
    .extract({ left: 120, top: 120, width: 784, height: 784 })
    .resize({ width: size }).png().toFile(OUT + file);
}

await writeFile(OUT + 'manifest.json', JSON.stringify(manifest, null, 1));
console.log('fatto');
