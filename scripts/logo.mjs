// Logo AKML ricostruito in vettoriale (stesso disegno del logo originale:
// esagono, disco, lettere AKML in contorno arancione), più una
// versione semplificata per favicon e icone piccole.
// Uso: node scripts/logo.mjs  → src/static/img/logo.svg, logo-mark.svg
import { writeFile } from 'node:fs/promises';

const OUT = new URL('../src/static/img/', import.meta.url);
const C = { ferro: '#0D0F11', grafite: '#1C1E21', acciaio: '#34363A', bordo: '#4A4C51', cenere: '#A59C91', brace: '#FF5B1F', fondo: '#121417' };

// Esagono a punta in alto, centro 50,50.
const hex = (r) => {
  const p = [];
  for (let i = 0; i < 6; i++) { const a = (Math.PI / 180) * (60 * i - 90); p.push(`${(50 + r * Math.cos(a)).toFixed(2)},${(50 + r * Math.sin(a)).toFixed(2)}`); }
  return `M${p.join(' L')} Z`;
};

// Lettere AKML: forme piene, angolari come nel logo (contorno con evenodd per i vuoti).
const AKML = [
  // A
  'M13.5,63.5 L13.5,46 L19.5,40 L31,40 L31,63.5 L26.5,63.5 L26.5,56.5 L18,56.5 L18,63.5 Z M18,52 L26.5,52 L26.5,44.5 L21,44.5 L18,47.5 Z',
  // K
  'M33,31 L37.5,31 L37.5,48.5 L43.5,40 L48.5,40 L41.5,51 L48.5,71.5 L43.5,71.5 L38.5,56.5 L37.5,58 L37.5,71.5 L33,71.5 Z',
  // M
  'M50,73.5 L50,37.5 L54.5,33.5 L61,47 L67.5,33.5 L72,37.5 L72,73.5 L67.5,73.5 L67.5,47 L63,58 L59,58 L54.5,47 L54.5,73.5 Z',
  // L
  'M74,38 L78.5,38 L78.5,55.5 L87,55.5 L87,60 L74,60 Z',
].join(' ');

const full = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" role="img" aria-label="AKML">
<defs><filter id="g" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="1.1"/></filter></defs>
<path d="${hex(48)}" fill="${C.grafite}" stroke="${C.bordo}" stroke-width="1.6" stroke-linejoin="round"/>
<path d="${hex(43)}" fill="none" stroke="${C.acciaio}" stroke-width="1"/>
<circle cx="50" cy="52" r="33" fill="${C.fondo}" stroke="${C.acciaio}" stroke-width="1.2"/>
<circle cx="50" cy="52" r="30" fill="none" stroke="${C.acciaio}" stroke-width="0.5" opacity=".7"/>
<path d="${AKML}" fill="none" stroke="${C.brace}" stroke-width="1.6" stroke-linejoin="round" filter="url(#g)" opacity=".55"/>
<path d="${AKML}" fill="${C.fondo}" fill-rule="evenodd" stroke="${C.brace}" stroke-width="1.25" stroke-linejoin="round"/>
</svg>
`;

// Versione icona: niente scritte piccole né cerchi, lettere a contorno più spesso per restare leggibili a 16-32 px.
const mark = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" role="img" aria-label="AKML">
<path d="${hex(48)}" fill="${C.grafite}" stroke="${C.brace}" stroke-width="3" stroke-linejoin="round"/>
<path d="${AKML}" fill="${C.fondo}" fill-rule="evenodd" stroke="${C.brace}" stroke-width="2.6" stroke-linejoin="round" transform="translate(50 51) scale(0.96) translate(-50 -51)"/>
</svg>
`;

await writeFile(new URL('logo.svg', OUT), full);
await writeFile(new URL('logo-mark.svg', OUT), mark);
console.log('logo.svg e logo-mark.svg scritti');
