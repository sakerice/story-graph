// ゼロ依存のモダン・エディトリアル調 SVG 設定画・コンセプトアート生成器
// 太い黒線を排し、洗練された余白・ソフトグラデーション・繊細なガイド線で表現

function esc(str = '') {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function hashHue(text = 'story') {
  let h = 2166136261;
  for (const ch of String(text)) {
    h ^= ch.charCodeAt(0);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h) % 360;
}

export function svgToDataUri(svg) {
  const bytes = new TextEncoder().encode(svg);
  let binary = '';
  for (const b of bytes) binary += String.fromCharCode(b);
  return 'data:image/svg+xml;base64,' + btoa(binary);
}

export function buildConceptSvg(slot, info = {}) {
  const name = esc(info.name || info.title || 'キャラクター');
  const subtitle = esc(info.subtitle || info.role || '');
  const mood = esc(info.mood || info.weatherTime || info.season || '');
  const hue = info.hue ?? hashHue(name + slot);
  const primary = info.primary || `hsl(${hue}, 72%, 48%)`;
  const secondary = info.secondary || `hsl(${(hue + 36) % 360}, 84%, 56%)`;
  const dark = info.dark || `hsl(${(hue + 195) % 360}, 32%, 18%)`;
  const accent = info.accent || `hsl(${(hue + 150) % 360}, 78%, 48%)`;
  const skyTop = info.skyTop || `hsl(${(hue + 198) % 360}, 75%, 86%)`;
  const skyBot = info.skyBot || `hsl(${(hue + 28) % 360}, 85%, 96%)`;
  const badge = info.badge ? esc(info.badge) : '';
  const font = "Inter, 'Hiragino Sans', 'BIZ UDPGothic', sans-serif";

  if (slot === 'turnaround') {
    const views = [
      { label: 'FRONT', x: 165, side: false, face: true, back: false },
      { label: 'LEFT', x: 375, side: true, face: false, back: false },
      { label: 'BACK', x: 585, side: false, face: false, back: true },
      { label: 'RIGHT', x: 795, side: true, face: false, back: false },
    ];
    const figures = views.map((v, i) => `
      <g transform="translate(${v.x}, 0)">
        <ellipse cx="0" cy="456" rx="${v.side ? 36 : 48}" ry="9" fill="${dark}" opacity="0.08"/>
        <rect x="-24" y="346" width="18" height="106" rx="9" fill="${dark}" opacity="0.9"/>
        <rect x="6" y="346" width="18" height="106" rx="9" fill="${dark}" opacity="0.9"/>
        <rect x="-28" y="438" width="24" height="14" rx="7" fill="${dark}"/>
        <rect x="4" y="438" width="24" height="14" rx="7" fill="${dark}"/>
        <path d="M ${v.side ? -24 : -42} 214 Q 0 202 ${v.side ? 24 : 42} 214 L ${v.side ? 34 : 52} 352 Q 0 362 ${v.side ? -34 : -52} 352 Z" fill="${primary}"/>
        <path d="M ${v.side ? -8 : -12} 216 L ${v.side ? 10 : 12} 216 L ${v.side ? 8 : 10} 348 L ${v.side ? -8 : -10} 348 Z" fill="#FFFFFF" opacity="0.72"/>
        ${v.side
          ? `<rect x="-11" y="228" width="22" height="102" rx="11" fill="${primary}" opacity="0.92"/>`
          : `<rect x="-62" y="222" width="21" height="104" rx="10.5" fill="${primary}" opacity="0.92" transform="rotate(7 -52 222)"/>
             <rect x="41" y="222" width="21" height="104" rx="10.5" fill="${primary}" opacity="0.92" transform="rotate(-7 52 222)"/>
             <circle cx="-59" cy="330" r="10" fill="#FDE1CC"/>
             <circle cx="59" cy="330" r="10" fill="#FDE1CC"/>`}
        <rect x="${v.side ? -28 : -44}" y="294" width="${v.side ? 56 : 88}" height="12" rx="6" fill="${secondary}"/>
        ${i === 0 ? `<rect x="26" y="302" width="30" height="34" rx="8" fill="#8C583A"/>` : ''}
        ${i === 2 ? `<rect x="-56" y="302" width="30" height="34" rx="8" fill="#8C583A"/>` : ''}
        ${i === 3 ? `<rect x="-14" y="302" width="32" height="36" rx="8" fill="#8C583A"/>` : ''}
        <circle cx="0" cy="162" r="38" fill="#FDE1CC"/>
        <path d="M -40 162 Q -38 114 0 114 Q 38 114 40 162 Q 26 140 0 142 Q -26 140 -40 162 Z" fill="${dark}"/>
        ${v.back ? `<circle cx="0" cy="176" r="14" fill="${dark}"/>` : ''}
        ${v.face ? `
          <circle cx="-12" cy="164" r="4" fill="${dark}"/>
          <circle cx="12" cy="164" r="4" fill="${dark}"/>
          <path d="M -8 179 Q 0 185 8 179" fill="none" stroke="${dark}" stroke-width="2.2" stroke-linecap="round" opacity="0.75"/>
          <rect x="13" y="149" width="11" height="2.6" rx="1.3" fill="${accent}"/>
        ` : ''}
        ${v.side ? `<circle cx="${i === 1 ? -13 : 13}" cy="164" r="3.8" fill="${dark}"/>` : ''}
        <path d="M -26 203 Q 0 218 26 203 L 22 216 Q 0 227 -22 216 Z" fill="${accent}"/>
        <text x="0" y="492" text-anchor="middle" font-family="${font}" font-weight="700" font-size="11" letter-spacing="2" fill="#64748B">${v.label}</text>
      </g>
    `).join('');

    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 540" width="960" height="540">
      <rect width="960" height="540" fill="#F8F9FB"/>
      <g stroke="#E2E8F0" stroke-width="1">
        <line x1="48" y1="120" x2="912" y2="120" stroke-dasharray="4 6"/>
        <line x1="48" y1="205" x2="912" y2="205" stroke-dasharray="4 6"/>
        <line x1="48" y1="302" x2="912" y2="302" stroke-dasharray="4 6"/>
        <line x1="48" y1="454" x2="912" y2="454"/>
      </g>
      <text x="48" y="54" font-family="${font}" font-weight="800" font-size="22" fill="${dark}">${name}</text>
      <text x="48" y="75" font-family="${font}" font-weight="500" font-size="12.5" fill="#64748B">${subtitle || 'CHARACTER TURNAROUND SHEET'}</text>
      ${badge ? `<rect x="784" y="38" width="128" height="28" rx="14" fill="#FFFFFF" stroke="#E2E8F0"/><text x="848" y="56" text-anchor="middle" font-family="${font}" font-weight="700" font-size="11" fill="${dark}">${badge}</text>` : ''}
      ${figures}
    </svg>`;
  }

  if (slot === 'expressions') {
    const raw = (info.emotions || '平常・観察 / 気づき・驚き / 迷いと決断 / 安堵の微笑み').split(/[\/／、,]+/).map((s) => s.trim()).filter(Boolean);
    const labels = [0, 1, 2, 3].map((i) => raw[i] || ['平常', '驚き', '決断', '微笑み'][i]);
    const panels = labels.map((lbl, idx) => {
      const px = 48 + idx * 222;
      const bg = ['#F8FAFC', '#F0F9FF', '#FFF7ED', '#ECFDF5'][idx];
      const brow = [
        `<path d="M -26 -18 L -8 -16 M 8 -16 L 26 -18" stroke="${dark}" stroke-width="3" stroke-linecap="round"/>`,
        `<path d="M -26 -24 Q -17 -31 -8 -23 M 8 -23 Q 17 -31 26 -24" fill="none" stroke="${dark}" stroke-width="3" stroke-linecap="round"/>`,
        `<path d="M -27 -19 L -8 -11 M 8 -11 L 27 -19" stroke="${dark}" stroke-width="3.2" stroke-linecap="round"/>`,
        `<path d="M -26 -19 Q -17 -24 -8 -19 M 8 -19 Q 17 -24 26 -19" fill="none" stroke="${dark}" stroke-width="3" stroke-linecap="round"/>`,
      ][idx];
      const mouth = [
        `<path d="M -12 24 L 12 24" stroke="${dark}" stroke-width="2.8" stroke-linecap="round"/>`,
        `<ellipse cx="0" cy="27" rx="8.5" ry="11" fill="#E11D48" opacity="0.8"/>`,
        `<path d="M -14 27 Q 0 21 14 27" fill="none" stroke="${dark}" stroke-width="3" stroke-linecap="round"/>`,
        `<path d="M -16 20 Q 0 36 16 20" fill="none" stroke="${dark}" stroke-width="3" stroke-linecap="round"/>`,
      ][idx];
      return `<g transform="translate(${px}, 108)">
        <rect width="198" height="382" rx="18" fill="${bg}" stroke="#E2E8F0"/>
        <circle cx="99" cy="182" r="72" fill="#FFFFFF" opacity="0.85"/>
        <path d="M 24 316 Q 99 252 174 316 L 174 328 L 24 328 Z" fill="${primary}"/>
        <path d="M 64 286 Q 99 310 134 286" fill="none" stroke="${accent}" stroke-width="8" stroke-linecap="round"/>
        <g transform="translate(99, 184)">
          <circle r="60" fill="#FDE1CC"/>
          <path d="M -62 -6 Q -58 -68 0 -68 Q 58 -68 62 -6 Q 38 -36 0 -32 Q -38 -36 -62 -6 Z" fill="${dark}"/>
          <circle cx="-20" cy="-2" r="6.5" fill="${dark}"/>
          <circle cx="20" cy="-2" r="6.5" fill="${dark}"/>
          <circle cx="-18" cy="-4.5" r="2.2" fill="#FFFFFF"/>
          <circle cx="22" cy="-4.5" r="2.2" fill="#FFFFFF"/>
          <ellipse cx="-30" cy="14" rx="9" ry="4" fill="#FB7185" opacity="0.32"/>
          <ellipse cx="30" cy="14" rx="9" ry="4" fill="#FB7185" opacity="0.32"/>
          ${brow}
          ${mouth}
        </g>
        <text x="99" y="356" text-anchor="middle" font-family="${font}" font-weight="700" font-size="12.5" fill="${dark}">${esc(lbl.slice(0, 14))}</text>
      </g>`;
    }).join('');
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 540" width="960" height="540">
      <rect width="960" height="540" fill="#FFFFFF"/>
      <text x="48" y="54" font-family="${font}" font-weight="800" font-size="22" fill="${dark}">${name}</text>
      <text x="48" y="75" font-family="${font}" font-weight="500" font-size="12.5" fill="#64748B">${subtitle || 'EXPRESSION SHEET'}</text>
      ${panels}
    </svg>`;
  }

  if (slot === 'costume') {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 540" width="960" height="540">
      <rect width="960" height="540" fill="#F8F9FB"/>
      <text x="48" y="54" font-family="${font}" font-weight="800" font-size="22" fill="${dark}">${name}</text>
      <text x="48" y="75" font-family="${font}" font-weight="500" font-size="12.5" fill="#64748B">${mood || 'COSTUME &amp; PROPS'}</text>
      <g transform="translate(200, 114)">
        <rect x="-126" y="0" width="252" height="374" rx="20" fill="#FFFFFF" stroke="#E2E8F0"/>
        <path d="M -52 72 L -94 112 L -74 166 L -48 144 L -48 264 L 48 264 L 48 144 L 74 166 L 94 112 L 52 72 L 22 60 L 0 88 L -22 60 Z" fill="${primary}"/>
        <path d="M -24 68 Q 0 94 24 68" fill="none" stroke="${accent}" stroke-width="9"/>
        <rect x="-50" y="182" width="100" height="16" rx="8" fill="${secondary}"/>
        <text x="0" y="336" text-anchor="middle" font-family="${font}" font-weight="700" font-size="12" letter-spacing="1.5" fill="#64748B">FRONT</text>
      </g>
      <g transform="translate(480, 114)">
        <rect x="-126" y="0" width="252" height="374" rx="20" fill="#FFFFFF" stroke="#E2E8F0"/>
        <path d="M -52 72 L -94 112 L -74 166 L -48 144 L -48 264 L 48 264 L 48 144 L 74 166 L 94 112 L 52 72 Z" fill="${primary}"/>
        <line x1="0" y1="74" x2="0" y2="262" stroke="#FFFFFF" stroke-width="2" stroke-dasharray="6 5" opacity="0.7"/>
        <rect x="-34" y="128" width="68" height="54" rx="11" fill="${secondary}"/>
        <text x="0" y="336" text-anchor="middle" font-family="${font}" font-weight="700" font-size="12" letter-spacing="1.5" fill="#64748B">BACK</text>
      </g>
      <g transform="translate(760, 114)">
        <rect x="-126" y="0" width="252" height="178" rx="20" fill="#FFFFFF" stroke="#E2E8F0"/>
        <rect x="-46" y="34" width="92" height="78" rx="16" fill="#8C583A"/>
        <path d="M -46 62 Q 0 88 46 62" fill="#A66A48"/>
        <circle cx="0" cy="72" r="8.5" fill="${secondary}"/>
        <text x="0" y="148" text-anchor="middle" font-family="${font}" font-weight="700" font-size="12" fill="#64748B">PROP DETAIL</text>
      </g>
      <g transform="translate(760, 310)">
        <rect x="-126" y="0" width="252" height="178" rx="20" fill="#FFFFFF" stroke="#E2E8F0"/>
        <text x="0" y="38" text-anchor="middle" font-family="${font}" font-weight="700" font-size="11" letter-spacing="1.5" fill="#64748B">PALETTE</text>
        <circle cx="-58" cy="96" r="26" fill="${primary}"/>
        <circle cx="0" cy="96" r="26" fill="${secondary}"/>
        <circle cx="58" cy="96" r="26" fill="${accent}"/>
        <text x="0" y="150" text-anchor="middle" font-family="${font}" font-weight="600" font-size="11.5" fill="#64748B">MAIN / SUB / ACCENT</text>
      </g>
    </svg>`;
  }

  const isScene = slot === 'scene-art';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 540" width="960" height="540">
    <defs>
      <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${skyTop}"/>
        <stop offset="100%" stop-color="${skyBot}"/>
      </linearGradient>
    </defs>
    <rect width="960" height="540" fill="url(#sky)"/>
    <circle cx="${isScene ? 690 : 210}" cy="138" r="52" fill="#FFF7D6" opacity="0.9"/>
    <g fill="#FFFFFF" opacity="0.72">
      <rect x="86" y="80" width="136" height="32" rx="16"/>
      <rect x="646" y="92" width="174" height="34" rx="17"/>
    </g>
    <path d="M 0 365 Q 180 225 360 315 Q 540 190 730 296 Q 860 232 960 305 L 960 540 L 0 540 Z" fill="${primary}" opacity="0.22"/>
    <path d="M 0 392 Q 220 278 440 356 Q 660 258 960 368 L 960 540 L 0 540 Z" fill="${primary}" opacity="0.45"/>
    <g transform="translate(${isScene ? 245 : 130}, 212)">
      <rect x="80" y="92" width="90" height="138" rx="6" fill="#FFFFFF"/>
      <polygon points="68,94 125,44 182,94" fill="${secondary}"/>
      <circle cx="125" cy="128" r="18" fill="${accent}" opacity="0.82"/>
      <rect x="200" y="132" width="76" height="98" rx="6" fill="#F8FAFC"/>
      <polygon points="192,134 238,96 284,134" fill="${primary}"/>
      <rect x="310" y="42" width="108" height="188" rx="8" fill="#FFFFFF"/>
      <polygon points="298,46 364,-22 430,46" fill="${secondary}"/>
      <circle cx="364" cy="96" r="30" fill="#FEF3C7"/>
      <line x1="364" y1="96" x2="364" y2="74" stroke="${dark}" stroke-width="3" stroke-linecap="round"/>
      <line x1="364" y1="96" x2="380" y2="104" stroke="${accent}" stroke-width="3" stroke-linecap="round"/>
      <rect x="448" y="122" width="96" height="108" rx="6" fill="#F8FAFC"/>
      <polygon points="438,124 496,84 554,124" fill="${accent}"/>
    </g>
    <path d="M 0 416 Q 280 392 520 430 Q 760 462 960 412 L 960 540 L 0 540 Z" fill="${dark}"/>
    <path d="M 290 540 Q 430 450 520 426 Q 550 452 440 540 Z" fill="#FFFFFF" opacity="0.72"/>
    <g transform="translate(${isScene ? 450 : 390}, 418)">
      <circle cx="0" cy="-26" r="9" fill="${secondary}"/>
      <path d="M -9 -14 L 9 -14 L 12 18 L -12 18 Z" fill="${primary}"/>
      ${isScene ? `<circle cx="36" cy="-22" r="8" fill="#FFFFFF"/><path d="M 28 -11 L 44 -11 L 47 18 L 25 18 Z" fill="${accent}"/>` : ''}
    </g>
    <rect x="28" y="456" width="904" height="56" rx="16" fill="#FFFFFF" fill-opacity="0.92"/>
    <text x="52" y="481" font-family="${font}" font-weight="800" font-size="18" fill="${dark}">${name}</text>
    <text x="52" y="499" font-family="${font}" font-weight="500" font-size="12" fill="#64748B">${subtitle || mood || 'CONCEPT ART'}</text>
    <text x="908" y="490" text-anchor="end" font-family="${font}" font-weight="700" font-size="11" letter-spacing="1.5" fill="${isScene ? '#E60012' : '#0284C7'}">${isScene ? 'SCENE ART' : 'REGION ART'}</text>
  </svg>`;
}
