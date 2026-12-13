// Omini illustrati. Il coach somiglia ad Alessandro (ricci scuri, occhiali,
// canotta ocra, fasce rosse ai polsi); il cliente ha capelli corti e canotta
// grigio-blu, così si capisce subito chi è chi.
// Pose singole:
//   curl  — curl con manubrio, l'avambraccio destro sale e scende
//   raise — alzate laterali con due manubri
//   flex  — posa da doppio bicipite, i bicipiti si "pompano"
//   wave  — saluta con la mano destra
//   squat — squat con il bilanciere sulle spalle
// Scene a due (scena()):
//   presenza — il coach con la cartellina segue un cliente che fa i curl
//   distanza — il coach in videochiamata sul telefono, il cliente si allena a casa
// Sono decorativi (aria-hidden). L'animazione parte quando entrano nello
// schermo: una serie (3 ripetizioni) e poi si fermano.
const BASE = {
  pelle: '#D9A07A', ombra: '#B57F5C', occhiali: '#0D0F11', pantaloncini: '#2A2C30', bordo: '#4A4C51',
  scarpe: '#55575D', ferro: '#6B6E74', disco: '#34363A',
};
const COACH = { ...BASE, capelli: '#3A2A20', canotta: '#C9922C', canottaOmbra: '#A9771D', fasce: '#D0402F', ricci: true, occhialiOn: true, stemma: true };
const CLIENTE = { ...BASE, pelle: '#E4B48F', ombra: '#C3906B', capelli: '#7A5A36', canotta: '#5B7486', canottaOmbra: '#48606F', fasce: null, ricci: false, occhialiOn: false, stemma: false };

// Manubrio centrato in (x, y).
const db = (P, x, y) => `<g transform="translate(${x} ${y})">
<rect x="-9" y="-1.6" width="18" height="3.2" rx="1" fill="${P.ferro}"/>
<rect x="-12" y="-5.5" width="4.5" height="11" rx="1.2" fill="${P.disco}" stroke="${P.bordo}" stroke-width=".8"/>
<rect x="7.5" y="-5.5" width="4.5" height="11" rx="1.2" fill="${P.disco}" stroke="${P.bordo}" stroke-width=".8"/>
</g>`;

const line = (x1, y1, x2, y2, w, c) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;

function parts(P) {
  const limb = (x1, y1, x2, y2, w) => line(x1, y1, x2, y2, w, P.pelle);
  // Fascia rossa al polso (solo il coach).
  const wrap = (x1, y1, x2, y2) => (P.fasce ? line(x1, y1, x2, y2, 11.5, P.fasce) : '');
  const hand = (x, y) => `<circle cx="${x}" cy="${y}" r="5" fill="${P.pelle}"/>`;
  const body = `
<ellipse cx="60" cy="165" rx="28" ry="4" fill="#000" opacity=".35"/>
<rect x="49" y="116" width="9.5" height="42" rx="3.5" fill="${P.pelle}"/>
<rect x="61.5" y="116" width="9.5" height="42" rx="3.5" fill="${P.pelle}"/>
<rect x="46" y="155" width="14" height="7" rx="2.5" fill="${P.scarpe}"/>
<rect x="60" y="155" width="14" height="7" rx="2.5" fill="${P.scarpe}"/>
<path d="M46,97 H74 L77,124 H62.5 L60,111 L57.5,124 H43 Z" fill="${P.pantaloncini}" stroke="${P.bordo}" stroke-width=".8"/>
<rect x="55" y="38" width="10" height="11" rx="2" fill="${P.ombra}"/>
<path d="M37,57 Q38,46.5 52,45 H68 Q82,46.5 83,57 L77,77 L72,99 H48 L43,77 Z" fill="${P.pelle}"/>
<circle cx="41" cy="56" r="8" fill="${P.pelle}"/><circle cx="79" cy="56" r="8" fill="${P.pelle}"/>
<path d="M50.5,46 Q60,61 69.5,46 L71.5,46.5 Q70.5,66 75.5,77 L72.5,100 H47.5 L44.5,77 Q49.5,66 48.5,46.5 Z" fill="${P.canotta}"/>
${P.stemma ? `<path d="M60,80 m-6,0 l6,-3.5 l6,3.5 v7 l-6,3.5 l-6,-3.5 Z" fill="none" stroke="${P.canottaOmbra}" stroke-width="1.4"/>` : ''}`;
  const hair = P.ricci
    ? `<g fill="${P.capelli}">
<circle cx="49.5" cy="20" r="6"/><circle cx="56" cy="15.5" r="6.5"/><circle cx="63.5" cy="15" r="6.5"/><circle cx="70.5" cy="19.5" r="6"/>
<circle cx="52.5" cy="12.5" r="4.5"/><circle cx="60" cy="10.5" r="5"/><circle cx="67" cy="12" r="4.5"/><circle cx="47" cy="24.5" r="3.6"/><circle cx="73" cy="24.5" r="3.6"/>
</g>`
    : `<path d="M47.2,27 Q46,12 60,12 Q74,12 72.8,27 Q71,19 60,18.5 Q49,19 47.2,27 Z" fill="${P.capelli}"/>`;
  const head = `
<circle cx="47.5" cy="30" r="3.2" fill="${P.ombra}"/>
<circle cx="72.5" cy="30" r="3.2" fill="${P.ombra}"/>
<ellipse cx="60" cy="29" rx="12.5" ry="13.5" fill="${P.pelle}"/>
${hair}
${P.occhialiOn ? `<g fill="none" stroke="${P.occhiali}" stroke-width="1.6">
<rect x="49.5" y="26" width="8.5" height="6.5" rx="2"/><rect x="62" y="26" width="8.5" height="6.5" rx="2"/><path d="M58,28.6 H62"/>
</g>` : `<circle cx="55" cy="29" r="1.4" fill="${P.occhiali}"/><circle cx="65" cy="29" r="1.4" fill="${P.occhiali}"/>`}
<path d="M56.2,36.4 Q60,38.8 63.8,36.4" fill="none" stroke="${P.ombra}" stroke-width="1.3" stroke-linecap="round"/>`;
  return { limb, wrap, hand, body, head };
}

function pose(name, P, main = false) {
  const { limb, wrap, hand, body, head } = parts(P);
  const m = main ? ' o-main' : '';
  switch (name) {
    case 'curl': return `${body}
${limb(42, 55, 37, 80, 13)}${limb(37, 80, 36, 101, 10.5)}${wrap(36, 96, 36, 100)}${hand(36, 104)}${db(P, 36, 105.5)}
${limb(78, 55, 83, 80, 13)}<ellipse cx="82" cy="66" rx="7" ry="8.5" fill="${P.pelle}"/>
<g class="o-curl${m}">${limb(83, 80, 84, 101, 10.5)}${wrap(84, 96, 84, 100)}${hand(84, 104)}${db(P, 84, 105.5)}</g>
${head}`;
    case 'raise': return `${body}
<g class="o-raise-l${m}">${limb(42, 55, 39, 99, 12)}${wrap(39, 93, 39, 97)}${hand(39, 101.5)}${db(P, 39, 103)}</g>
<g class="o-raise-r">${limb(78, 55, 81, 99, 12)}${wrap(81, 93, 81, 97)}${hand(81, 101.5)}${db(P, 81, 103)}</g>
${head}`;
    case 'wave': case 'wave2': return `${body}
${limb(42, 55, 38, 80, 13)}${limb(38, 80, 38, 100, 10.5)}${wrap(38, 95, 38, 99)}${hand(38, 103)}
${limb(79, 55, 97, 42, 13)}
<g class="${name === 'wave2' ? 'o-wave2' : 'o-wave'}${m}">${limb(97, 42, 101, 18, 10.5)}${wrap(100.3, 23, 100.8, 27)}
<path d="M95.5,16 Q95,8 98.5,6.5 Q100,4 102.5,6 Q105.5,6 106,10 Q107.5,15 104,18.5 Q100,20.5 96.5,18.5 Z" fill="${P.pelle}"/>
<path d="M98.6,6.8 V12 M101.4,5.6 V11.6 M104.1,6.8 V12" stroke="${P.ombra}" stroke-width="1" stroke-linecap="round"/></g>
${head}`;
    case 'flex': return `${body}
${limb(42, 56, 22, 55, 13)}${limb(22, 55, 20, 33, 10.5)}${wrap(20, 37, 20, 41)}${hand(20, 30)}
${limb(78, 56, 98, 55, 13)}${limb(98, 55, 100, 33, 10.5)}${wrap(100, 37, 100, 41)}${hand(100, 30)}
<ellipse class="o-pump${m}" cx="31" cy="50.5" rx="8.5" ry="6.5" fill="${P.pelle}"/>
<ellipse class="o-pump" cx="89" cy="50.5" rx="8.5" ry="6.5" fill="${P.pelle}"/>
${head}`;
    // Squat (back squat: il bilanciere sta dietro collo e spalle, sui trapezi). Le gambe a compasso si "accorciano" (scala verticale dai piedi) e il busto scende.
    case 'squat': {
      const top = body.split('\n').filter((l) => !/<rect x="(49|61\.5|46|60)" y="(116|155)"|<ellipse cx="60" cy="165"/.test(l)).join('\n');
      return `<ellipse cx="60" cy="165" rx="32" ry="4" fill="#000" opacity=".35"/>
<g class="o-sq-legs">${line(53, 112, 45, 136, 11, P.pelle)}${line(45, 136, 48, 156, 10, P.pelle)}${line(67, 112, 75, 136, 11, P.pelle)}${line(75, 136, 72, 156, 10, P.pelle)}</g>
<rect x="40" y="154" width="15" height="7" rx="2.5" fill="${P.scarpe}"/><rect x="65" y="154" width="15" height="7" rx="2.5" fill="${P.scarpe}"/>
<g class="o-sq-up${m}">
<rect x="0" y="45.5" width="120" height="4.5" rx="2" fill="${P.ferro}"/>
<rect x="2" y="34" width="9" height="33" rx="2" fill="${P.disco}" stroke="${P.bordo}" stroke-width="1"/><rect x="109" y="34" width="9" height="33" rx="2" fill="${P.disco}" stroke="${P.bordo}" stroke-width="1"/>
<rect x="12" y="39" width="5" height="23" rx="1.5" fill="${P.disco}" stroke="${P.bordo}" stroke-width="1"/><rect x="103" y="39" width="5" height="23" rx="1.5" fill="${P.disco}" stroke="${P.bordo}" stroke-width="1"/>
${top}
${limb(42, 56, 28, 70, 13)}${limb(28, 70, 27, 52, 10.5)}${wrap(27.3, 57, 27.5, 61)}${hand(27, 50.5)}
${limb(78, 56, 92, 70, 13)}${limb(92, 70, 93, 52, 10.5)}${wrap(92.7, 57, 92.5, 61)}${hand(93, 50.5)}
${head}</g>`;
    }
    // Coach con la cartellina della scheda: con il braccio sinistro segna il ritmo al cliente.
    case 'coach': return `${body}
${limb(42, 55, 26, 66, 13)}
<g class="o-count">${limb(26, 66, 8, 60, 10.5)}${wrap(12, 61.3, 16, 62.6)}${hand(5, 59)}${line(1, 57.5, -5, 55.5, 3.2, P.pelle)}</g>
${limb(78, 55, 86, 80, 13)}
<rect x="54" y="64" width="24" height="31" rx="2.5" fill="#E7DECF" stroke="${P.bordo}" stroke-width="1"/>
<rect x="60" y="61.5" width="12" height="5" rx="1.5" fill="#FF5B1F"/>
<path d="M58.5,73 H73.5 M58.5,78.5 H73.5 M58.5,84 H68" stroke="#A59C91" stroke-width="1.4" stroke-linecap="round"/>
${limb(86, 80, 76, 88, 10.5)}${wrap(80, 85.6, 83, 83.8)}${hand(74, 89)}
${head}`;
  }
  return '';
}

const FIG = 'viewBox="-18 0 156 170" width="156" height="170"';

export const omino = (name = 'curl', cls = '') =>
  `<div class="omino omino-${name} ${cls}" aria-hidden="true" data-reveal data-omino><svg ${FIG} focusable="false">${pose(name, COACH, true)}</svg></div>`;

// Scene a due personaggi. Ogni personaggio è un <svg> annidato, così i punti
// di rotazione delle braccia (in CSS) restano nelle sue coordinate.
export function scena(tipo, cls = '') {
  let inner = '';
  if (tipo === 'presenza') {
    inner = `<svg x="0" y="6" width="156" height="170" viewBox="-18 0 156 170">${pose('curl', CLIENTE, true)}</svg>
<svg x="150" y="6" width="156" height="170" viewBox="-18 0 156 170">${pose('coach', COACH)}</svg>`;
  } else {
    inner = `<g>
<rect x="18" y="20" width="104" height="160" rx="16" fill="#17181B" stroke="#4A4C51" stroke-width="3"/>
<rect x="25" y="34" width="90" height="134" rx="7" fill="#23262B"/>
<rect x="58" y="25.5" width="24" height="4" rx="2" fill="#34363A"/>
<svg x="25" y="40" width="90" height="104" viewBox="-6 0 132 172">${pose('wave2', COACH)}</svg>
<circle cx="33" cy="42" r="3" fill="#FF5B1F" class="o-live"/>
<rect x="56" y="152" width="28" height="9" rx="4.5" fill="#D0402F"/>
<g fill="none" stroke="#A59C91" stroke-width="2.4" stroke-linecap="round">
<path class="o-sig o-sig1" d="M128,30 q8,8 0,16"/><path class="o-sig o-sig2" d="M134,24 q14,14 0,28"/>
</g>
</g>
<svg x="150" y="6" width="156" height="170" viewBox="-18 0 156 170">${pose('raise', CLIENTE, true)}</svg>`;
  }
  return `<div class="omino scena scena-${tipo} ${cls}" aria-hidden="true" data-reveal data-omino><svg viewBox="0 0 306 182" width="306" height="182" focusable="false">${inner}</svg></div>`;
}
