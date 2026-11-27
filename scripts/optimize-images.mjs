// Gera versões otimizadas (AVIF/WebP/PNG) dos assets raster exportados do Figma.
// Fonte: design-src/*.png (exportados do Figma, sem edição). Saída: src/assets/img/.
// Rodar: node scripts/optimize-images.mjs
import sharp from 'sharp';
import { mkdirSync } from 'node:fs';

const OUT = 'src/assets/img';
mkdirSync(OUT, { recursive: true });

const jobs = [
  // mockup do celular: 337px (desktop) e 309px (mobile) de largura exibida
  { src: 'hero-mockup.png', name: 'hero-mockup', widths: [340, 680, 1020], formats: ['avif', 'webp'] },
  // fotos dos cards: até ~450px de largura exibida
  { src: 'foto-perfil.png', name: 'foto-perfil', widths: [480, 960], formats: ['avif', 'webp'] },
  { src: 'foto-evento.png', name: 'foto-evento', widths: [500, 1000], formats: ['avif', 'webp'] },
  // logo: 94px (header) / 114px (rodapé) — PNG transparente + WebP
  { src: 'logo-tuts.png', name: 'logo-tuts', widths: [240], formats: ['webp', 'png'] },
  { src: 'store-appstore.png', name: 'store-appstore', widths: [48], formats: ['webp', 'png'] },
  { src: 'store-googleplay.png', name: 'store-googleplay', widths: [72], formats: ['webp', 'png'] },
];

for (const job of jobs) {
  for (const w of job.widths) {
    for (const f of job.formats) {
      const out = `${OUT}/${job.name}-${w}.${f}`;
      let p = sharp(`design-src/${job.src}`).resize({ width: w, withoutEnlargement: true });
      if (f === 'avif') p = p.avif({ quality: 55, effort: 6 });
      if (f === 'webp') p = p.webp({ quality: 78, effort: 6 });
      if (f === 'png') p = p.png({ compressionLevel: 9, palette: true });
      const info = await p.toFile(out);
      console.log(out, info.width + 'x' + info.height, Math.round(info.size / 1024) + 'KB');
    }
  }
}
