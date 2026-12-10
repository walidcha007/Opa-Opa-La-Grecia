// Generates clean, top-down illustrated plates for the Opa Opa dish carousel.
// Usage: node make-plates.mjs brand_assets/illustrations
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const out = process.argv[2];
mkdirSync(out, { recursive: true });

const C = 200; // plate centre in a 400 x 400 viewBox
const AEGEAN = "#2B4A7A";
const f = (n) => +n.toFixed(2);

function rng(seed) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ---------- the plate: white porcelain, Greek-key band on the rim ----------
function meander() {
  const r0 = 160, r1 = 176, units = 44, s = (r1 - r0) / 4;
  const unit = [[0, 0], [6, 0], [6, 4], [2, 4], [2, 2], [4, 2]];
  const P = (u, v) => {
    const a = (2 * Math.PI * u) / (units * 6) - Math.PI / 2;
    const r = r0 + v * s;
    return [C + Math.cos(a) * r, C + Math.sin(a) * r];
  };
  let d = "";
  for (let k = 0; k < units; k++) {
    const pts = [];
    for (let i = 0; i < unit.length - 1; i++) {
      const [x0, y0] = unit[i], [x1, y1] = unit[i + 1];
      const n = y0 === y1 ? 8 : 1;
      for (let j = i === 0 ? 0 : 1; j <= n; j++) {
        const t = j / n;
        pts.push(P(k * 6 + x0 + (x1 - x0) * t, y0 + (y1 - y0) * t));
      }
    }
    d += "M" + pts.map(([x, y]) => f(x) + " " + f(y)).join("L");
  }
  return `<path d="${d}" fill="none" stroke="${AEGEAN}" stroke-width="1.7" stroke-linejoin="miter" stroke-linecap="square"/>
  <circle cx="${C}" cy="${C}" r="${r0 - 4}" fill="none" stroke="${AEGEAN}" stroke-width="1.4"/>
  <circle cx="${C}" cy="${C}" r="${r1 + 4}" fill="none" stroke="${AEGEAN}" stroke-width="1.4"/>`;
}

const plateDefs = `
  <radialGradient id="rim" cx="42%" cy="38%" r="65%">
    <stop offset="0" stop-color="#FFFFFF"/><stop offset=".78" stop-color="#F3F5F8"/><stop offset="1" stop-color="#DCE2EA"/>
  </radialGradient>
  <radialGradient id="well" cx="46%" cy="42%" r="60%">
    <stop offset="0" stop-color="#FFFFFF"/><stop offset=".8" stop-color="#F5F7F9"/><stop offset="1" stop-color="#E4E9EF"/>
  </radialGradient>
  <filter id="sh" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="5"/></filter>
  <filter id="shs" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="2.2"/></filter>`;

const plate = `
  <circle cx="${C}" cy="${C}" r="191" fill="url(#rim)"/>
  <circle cx="${C}" cy="${C}" r="190.5" fill="none" stroke="#C7CFDA" stroke-width="1"/>
  ${meander()}
  <circle cx="${C}" cy="${C}" r="147" fill="url(#well)"/>
  <circle cx="${C}" cy="${C}" r="147.5" fill="none" stroke="#FFFFFF" stroke-width="2.2" opacity=".9"/>
  <circle cx="${C}" cy="${C}" r="145.6" fill="none" stroke="#D3DAE3" stroke-width="1.4"/>
  <path d="M62 150 A146 146 0 0 1 150 62" fill="none" stroke="#FFFFFF" stroke-width="7" stroke-linecap="round" opacity=".7"/>`;

const svg = (defs, food) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="400" height="400">
<defs>${plateDefs}${defs}</defs>
${plate}
${food}
</svg>
`;

// a soft contact shadow under any food shape
const shadow = (shape, dx = 3, dy = 7, o = 0.26) =>
  `<g transform="translate(${dx} ${dy})" filter="url(#sh)" opacity="${o}" fill="#1B2840">${shape
    .replace(/ fill="[^"]*"/g, "").replace(/ stroke="#[^"]*"/g, ' stroke="#1B2840"').replace(/ opacity="[^"]*"/g, "")}</g>`;

// ---------- small ingredients ----------
const fry = (x, y, len, a, s = 1) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})">
  <rect x="-4.6" y="${-len / 2}" width="9.2" height="${len}" rx="2.4" fill="#F3C75B"/>
  <rect x="1.4" y="${-len / 2 + 1}" width="3" height="${len - 2}" rx="1.5" fill="#DFA840"/>
  <rect x="-3" y="${-len / 2 + 3}" width="1.6" height="${len - 6}" rx=".8" fill="#FCE7A4"/></g>`;

const olive = (x, y, a = 0, s = 1) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})">
  <ellipse rx="10" ry="7.4" fill="#3E2232"/><ellipse cx="-3" cy="-2.6" rx="3.6" ry="2" fill="#8E5F78" opacity=".75"/></g>`;

const tomatoWedge = (x, y, a, s = 1) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})">
  <path d="M-17 0A17 17 0 0 1 17 0Z" fill="#D4402B"/><path d="M-12.5 -.5A12.5 12.5 0 0 1 12.5 -.5Z" fill="#E8634A"/>
  <ellipse cx="-5" cy="-5" rx="2.4" ry="1.4" fill="#F7C291"/><ellipse cx="4.5" cy="-6" rx="2.4" ry="1.4" fill="#F7C291"/>
  <path d="M-15 -4A15.5 15.5 0 0 1 -4 -15" fill="none" stroke="#F26E56" stroke-width="1.6" stroke-linecap="round"/></g>`;

const tomatoSlice = (x, y, r, a = 0) => {
  let seeds = "";
  for (let i = 0; i < 6; i++) {
    const t = (i / 6) * Math.PI * 2 + a;
    seeds += `<ellipse cx="${f(x + Math.cos(t) * r * 0.48)}" cy="${f(y + Math.sin(t) * r * 0.48)}" rx="${f(r * 0.2)}" ry="${f(r * 0.12)}" transform="rotate(${f((t * 180) / Math.PI)} ${f(x + Math.cos(t) * r * 0.48)} ${f(y + Math.sin(t) * r * 0.48)})" fill="#F6B488"/>`;
  }
  return `<circle cx="${x}" cy="${y}" r="${r}" fill="#CF3C28"/><circle cx="${x}" cy="${y}" r="${f(r * 0.84)}" fill="#E5604A"/>
  ${seeds}<circle cx="${x}" cy="${y}" r="${f(r * 0.16)}" fill="#F08A6C"/>
  <path d="M${f(x - r * 0.62)} ${f(y - r * 0.4)}A${f(r * 0.74)} ${f(r * 0.74)} 0 0 1 ${f(x - r * 0.1)} ${f(y - r * 0.73)}" fill="none" stroke="#F5886F" stroke-width="2" stroke-linecap="round"/>`;
};

const cucumberMoon = (x, y, a, s = 1) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})">
  <path d="M-14 0A14 14 0 0 1 14 0Z" fill="#E1EDBE"/><path d="M-14 0A14 14 0 0 1 14 0" fill="none" stroke="#4E7A30" stroke-width="3.2"/>
  <ellipse cx="-4" cy="-4" rx="2" ry="1.2" fill="#C4DA92"/><ellipse cx="4" cy="-4" rx="2" ry="1.2" fill="#C4DA92"/></g>`;

const cucumberCube = (x, y, a) => `<g transform="translate(${x} ${y}) rotate(${a})">
  <rect x="-9" y="-9" width="18" height="18" rx="3.5" fill="#DAE9B3"/><rect x="-9" y="5" width="18" height="4.5" rx="2" fill="#4F7D32"/>
  <rect x="-6" y="-6" width="5" height="3" rx="1.5" fill="#F1F7DC"/></g>`;

const onionRing = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#A3539C" stroke-width="3"/>
  <circle cx="${x}" cy="${y}" r="${r - 3}" fill="none" stroke="#E2B5DD" stroke-width="1.4"/>`;

const pitaTriangle = (x, y, a, s = 1) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})">
  <path d="M-30 18Q-34 22 -28 24L28 24Q34 22 30 18L4 -26Q0 -32 -4 -26Z" fill="#E7BE80"/>
  <path d="M-30 18Q-34 22 -28 24L28 24Q34 22 30 18" fill="none" stroke="#C99252" stroke-width="3" stroke-linecap="round"/>
  <ellipse cx="-6" cy="6" rx="5" ry="3.4" fill="#CE9150" opacity=".55"/><ellipse cx="9" cy="12" rx="4" ry="2.6" fill="#CE9150" opacity=".5"/>
  <ellipse cx="1" cy="-8" rx="3" ry="2" fill="#CE9150" opacity=".45"/></g>`;

const lemonWedge = (x, y, a, s = 1) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})">
  <path d="M-26 0A26 26 0 0 1 26 0Z" fill="#E6B925"/><path d="M-21.5 -.5A21.5 21.5 0 0 1 21.5 -.5Z" fill="#F7E07A"/>
  <path d="M0 -1L0 -19M0 -1L-14 -13M0 -1L14 -13M0 -1L-19.5 -5M0 -1L19.5 -5" stroke="#FFF6CC" stroke-width="1.6" stroke-linecap="round"/></g>`;

const leaf = (x, y, a, s = 1, c = "#5C8A36") => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})">
  <path d="M0 0C4 -6 12 -7 16 0C12 7 4 6 0 0Z" fill="${c}"/><path d="M1 0L14 0" stroke="#8DB55E" stroke-width=".9"/></g>`;

const specks = (r, cx, cy, rad, n, colors, size = [0.9, 1.8]) => {
  let s = "";
  for (let i = 0; i < n; i++) {
    const t = r() * Math.PI * 2, d = Math.sqrt(r()) * rad;
    s += `<circle cx="${f(cx + Math.cos(t) * d)}" cy="${f(cy + Math.sin(t) * d)}" r="${f(size[0] + r() * (size[1] - size[0]))}" fill="${colors[Math.floor(r() * colors.length)]}"/>`;
  }
  return s;
};

const tzatziki = (r, x, y, rad) => `
  <path d="${blob(r, x, y, rad, 9, 0.12)}" fill="#F4F5EC"/>
  <path d="M${x - rad * 0.5} ${y - rad * 0.1}C${x - rad * 0.2} ${y - rad * 0.5} ${x + rad * 0.4} ${y - rad * 0.4} ${x + rad * 0.45} ${y + rad * 0.05}" fill="none" stroke="#E2E5D6" stroke-width="3" stroke-linecap="round"/>
  ${specks(r, x, y, rad * 0.7, 14, ["#6E8F3D", "#88A85A", "#5B7A31"], [0.7, 1.4])}`;

// a smooth wobbly blob path
function blob(r, cx, cy, rad, n, wob) {
  const pts = [];
  for (let i = 0; i < n; i++) {
    const t = (i / n) * Math.PI * 2, k = 1 + (r() - 0.5) * 2 * wob;
    pts.push([cx + Math.cos(t) * rad * k, cy + Math.sin(t) * rad * k]);
  }
  let d = "";
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
    if (i === 0) d += `M${f(p1[0])} ${f(p1[1])}`;
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += `C${f(c1[0])} ${f(c1[1])} ${f(c2[0])} ${f(c2[1])} ${f(p2[0])} ${f(p2[1])}`;
  }
  return d + "Z";
}

// ================= dishes =================
const plates = {};

// ---- Pita gyros ----
{
  const r = rng(11);
  let strips = "";
  const cols = ["#8C4A26", "#A55B30", "#7A3D1F", "#B86C3B"];
  for (let i = 0; i < 11; i++) {
    const x = 238 + r() * 56, y = 182 + r() * 36, w = 22 + r() * 14;
    strips += `<rect x="${f(x - w / 2)}" y="${f(y - 4.5)}" width="${f(w)}" height="9" rx="4.5" fill="${cols[i % 4]}" transform="rotate(${f(-50 + r() * 100)} ${f(x)} ${f(y)})"/>`;
  }
  let spots = "";
  for (let i = 0; i < 7; i++) spots += `<ellipse cx="${f(215 + r() * 90)}" cy="${f(162 + (i % 2 ? 72 : 4) + r() * 6)}" rx="${f(4 + r() * 5)}" ry="${f(2.5 + r() * 2)}" fill="#C98A47" opacity=".55"/>`;
  const wrap = `<g transform="rotate(-32 200 200)">
    ${shadow(`<rect x="92" y="155" width="222" height="90" rx="45"/>`)}
    <rect x="92" y="155" width="222" height="90" rx="45" fill="url(#pita)"/>
    ${spots}
    <ellipse cx="266" cy="200" rx="46" ry="33" fill="#6A3218"/>
    ${strips}
    ${tomatoWedge(250, 214, 168, 0.85)}${tomatoWedge(284, 190, -12, 0.8)}
    <path d="M232 192a12 9 0 0 1 22 -6" fill="none" stroke="#A3539C" stroke-width="3" stroke-linecap="round"/>
    <path d="M276 216a12 9 0 0 0 20 -8" fill="none" stroke="#A3539C" stroke-width="3" stroke-linecap="round"/>
    <path d="M${blob(r, 258, 196, 13, 7, 0.18).slice(1)}" fill="#F4F5EC"/>
    ${specks(r, 258, 196, 8, 6, ["#6E8F3D", "#88A85A"], [0.6, 1.2])}
    ${fry(326, 186, 44, 74)}${fry(330, 205, 40, 96)}${fry(320, 222, 38, 112)}
    <path d="M206 151L137 151A49 49 0 0 0 137 249L206 249Z" fill="url(#paper)"/>
    <path d="M206 151L137 151A49 49 0 0 0 137 249L206 249Z" fill="none" stroke="#CFC6B2" stroke-width="1.6"/>
    <path d="M206 151L222 151L206 170Z" fill="#DCD2BC"/>
    <path d="M178 151V249M188 151V249" stroke="${AEGEAN}" stroke-width="3" opacity=".9"/>
    <path d="M120 164L158 238M146 153L170 204" stroke="#D9CFB8" stroke-width="1.6" stroke-linecap="round"/>
  </g>`;
  const side = `${shadow(fry(268, 300, 42, 28) + fry(284, 290, 38, -18), 2, 4, 0.2)}
    ${fry(268, 300, 42, 28)}${fry(284, 290, 38, -18)}${fry(296, 274, 36, 60)}
    ${shadow(`<path d="M104 132A26 26 0 0 1 156 132Z" transform="rotate(-140 130 132)"/>`, 2, 5, 0.22)}
    ${lemonWedge(130, 132, -140)}`;
  plates["pita-gyros-maiale"] = svg(
    `<linearGradient id="pita" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F1CC8F"/><stop offset="1" stop-color="#DCA960"/></linearGradient>
     <linearGradient id="paper" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F3EDE0"/><stop offset="1" stop-color="#E4DAC5"/></linearGradient>`,
    side + wrap);
}

// ---- Chicken souvlaki plate ----
{
  const r = rng(23);
  const chunk = (x, y, a) => `<g transform="translate(${x} ${y}) rotate(${a})">
    <rect x="-16" y="-14" width="32" height="28" rx="8" fill="#D6964C"/>
    <rect x="-16" y="-14" width="32" height="28" rx="8" fill="url(#char)"/>
    <path d="M-9 -9L-1 9M2 -10L9 6" stroke="#80451F" stroke-width="3.2" stroke-linecap="round" opacity=".85"/>
    <ellipse cx="-8" cy="-6" rx="5" ry="2.6" fill="#EFC387" opacity=".8"/></g>`;
  const skewer = (x0, y0, x1, y1) => {
    const a = (Math.atan2(y1 - y0, x1 - x0) * 180) / Math.PI;
    let s = `<line x1="${x0}" y1="${y0}" x2="${x1}" y2="${y1}" stroke="#A97F4A" stroke-width="5" stroke-linecap="round"/>
      <line x1="${x0}" y1="${y0}" x2="${x1}" y2="${y1}" stroke="#D2AC74" stroke-width="2.4" stroke-linecap="round"/>`;
    for (let i = 0; i < 5; i++) {
      const t = 0.14 + i * 0.17;
      s += chunk(f(x0 + (x1 - x0) * t), f(y0 + (y1 - y0) * t), f(a + (r() - 0.5) * 16));
    }
    return s;
  };
  let fries = "";
  for (let i = 0; i < 13; i++) fries += fry(f(112 + r() * 56), f(240 + r() * 52), f(34 + r() * 14), f(r() * 180));
  const salad = `
    ${shadow(`<circle cx="132" cy="150" r="46"/>`, 2, 5, 0.18)}
    ${tomatoWedge(110, 170, 200)}${tomatoWedge(150, 120, 30)}${tomatoWedge(165, 165, 120, 0.9)}
    ${cucumberMoon(122, 128, -30)}${cucumberMoon(98, 145, 60, 0.9)}${cucumberMoon(150, 185, 160, 0.9)}
    ${onionRing(138, 150, 12)}${onionRing(112, 118, 9)}
    <g transform="rotate(-14 134 150)"><rect x="114" y="134" width="42" height="32" rx="4" fill="#F8F7F0"/>
      <path d="M156 140V162Q156 166 152 166H120" fill="none" stroke="#E5E3D6" stroke-width="3"/>
      ${specks(r, 134, 150, 14, 12, ["#6B7B3A", "#7E8F44"], [0.6, 1.1])}</g>
    ${olive(100, 186, 30)}${olive(170, 140, -20)}${olive(126, 100, 70, 0.9)}`;
  const bowl = `${shadow(`<circle cx="270" cy="124" r="36"/>`, 2, 5, 0.22)}
    <circle cx="270" cy="124" r="36" fill="#FFFFFF"/><circle cx="270" cy="124" r="35.5" fill="none" stroke="#CBD3DD"/>
    <circle cx="270" cy="124" r="32.5" fill="none" stroke="${AEGEAN}" stroke-width="1.5"/>
    <circle cx="270" cy="124" r="28" fill="#EEF0E6"/>
    ${tzatziki(r, 270, 124, 22)}
    <ellipse cx="276" cy="120" rx="4" ry="2.6" fill="#D2AE35" opacity=".8"/>`;
  const sk = skewer(172, 300, 312, 186) + skewer(152, 274, 296, 160);
  plates["piatto-souvlaki-di-pollo"] = svg(
    `<radialGradient id="char" cx="50%" cy="50%" r="60%"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#7A3F18" stop-opacity=".45"/></radialGradient>`,
    `${shadow(fries.replace(/fill="#[0-9A-F]+"/g, ""), 2, 5, 0.18)}${fries}
     ${salad}${bowl}
     ${shadow(pitaTriangle(292, 262, 20) + pitaTriangle(260, 292, -40), 2, 5, 0.2)}
     ${pitaTriangle(292, 262, 20)}${pitaTriangle(260, 292, -40)}
     ${shadow(`<path d="M172 300L312 186M152 274L296 160" stroke="#000" stroke-width="28" stroke-linecap="round"/>`, 3, 8, 0.24)}
     ${sk}`);
}

// ---- Moussaka ----
{
  const r = rng(37);
  let browned = "";
  for (let i = 0; i < 16; i++) {
    const x = 122 + r() * 136, y = 122 + r() * 116, w = 5 + r() * 14;
    browned += `<path d="${blob(r, x, y, w, 7, 0.3)}" fill="${r() > 0.5 ? "#D19A48" : "#BB7B34"}" opacity="${f(0.28 + r() * 0.22)}" filter="url(#shs)"/>`;
  }
  let bubbles = "";
  for (let i = 0; i < 12; i++) bubbles += `<circle cx="${f(124 + r() * 132)}" cy="${f(124 + r() * 110)}" r="${f(1.6 + r() * 2.8)}" fill="#F8E4AE" opacity=".85"/>`;
  plates["piatto-moussaka"] = svg(
    `<linearGradient id="gratin" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F2D08A"/><stop offset="1" stop-color="#DDAE5C"/></linearGradient>
     <clipPath id="top"><rect x="110" y="110" width="160" height="140" rx="12"/></clipPath>`,
    `<g transform="rotate(-8 190 192)">
      ${shadow(`<rect x="110" y="110" width="160" height="166" rx="12"/>`, 4, 9, 0.3)}
      <rect x="110" y="236" width="160" height="40" rx="10" fill="#E6C47E"/>
      <rect x="110" y="236" width="160" height="27" fill="#8C4828"/>
      <rect x="110" y="236" width="160" height="17" fill="#4C2A3B"/>
      <rect x="110" y="236" width="160" height="9" fill="#F1DDAE"/>
      <path d="M116 258H264M116 268H264" stroke="#D9B26A" stroke-width="1.2" opacity=".6"/>
      <rect x="110" y="110" width="160" height="140" rx="12" fill="url(#gratin)"/>
      <g clip-path="url(#top)">${browned}${bubbles}</g>
      <rect x="110" y="110" width="160" height="140" rx="12" fill="none" stroke="#C98D42" stroke-width="2" opacity=".6"/>
      ${leaf(168, 160, -30, 1.1)}${leaf(176, 160, 40, 1)}${leaf(172, 158, 190, 0.9, "#6B9A3F")}
    </g>
    ${shadow(`<circle cx="290" cy="268" r="30"/>`, 2, 5, 0.22)}
    ${tzatziki(r, 290, 268, 30)}
    ${olive(262, 312, 20)}${leaf(306, 244, -60, 1, "#6B9A3F")}`);
}

// ---- Halloumi alla piastra ----
{
  const r = rng(53);
  const slice = (id, x, y, a) => `<g transform="translate(${x} ${y}) rotate(${a})">
    ${shadow(`<rect x="-33" y="-54" width="66" height="108" rx="10"/>`, 3, 7, 0.26)}
    <clipPath id="${id}"><rect x="-33" y="-54" width="66" height="108" rx="10"/></clipPath>
    <rect x="-33" y="-54" width="66" height="108" rx="10" fill="url(#hal)"/>
    <g clip-path="url(#${id})" stroke-linecap="round">
      <path d="M-50 -30L40 -70M-50 0L50 -44M-50 30L50 -14M-50 60L50 16M-40 80L50 46" stroke="#7C4720" stroke-width="7" opacity=".82"/>
      <path d="M-50 -24L40 -64M-50 6L50 -38M-50 36L50 -8M-50 66L50 22" stroke="#C48A4A" stroke-width="2" opacity=".5"/>
    </g>
    <rect x="-33" y="-54" width="66" height="108" rx="10" fill="none" stroke="#DDB66C" stroke-width="2.2"/></g>`;
  plates["halloumi-alla-piastra"] = svg(
    `<linearGradient id="hal" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F8E9BF"/><stop offset="1" stop-color="#EDCF8C"/></linearGradient>`,
    `${shadow(`<circle cx="134" cy="268" r="28"/><circle cx="184" cy="300" r="25"/>`, 2, 5, 0.2)}
     ${tomatoSlice(134, 268, 28, 0.3)}${tomatoSlice(184, 300, 25, 1.1)}
     ${shadow(`<circle cx="122" cy="132" r="30"/>`, 2, 5, 0.16)}
     ${cucumberCube(108, 128, 12)}${cucumberCube(130, 114, -20)}${cucumberCube(136, 140, 30)}${cucumberCube(112, 152, -8)}${cucumberCube(150, 120, 50)}
     ${slice("h1", 168, 196, -22)}${slice("h2", 218, 186, -4)}${slice("h3", 266, 204, 14)}
     ${shadow(olive(292, 128, 20) + olive(310, 158, -30) + olive(268, 300, 60), 2, 4, 0.2)}
     ${olive(292, 128, 20)}${olive(310, 158, -30)}${olive(268, 300, 60)}${olive(244, 316, -10, 0.9)}
     ${specks(r, 220, 196, 70, 22, ["#5F7A2E", "#7A9140", "#4E6A26"], [0.7, 1.3])}`);
}

// ---- Hummus ----
{
  const r = rng(71);
  const spiral = (rad0, rad1, turns, off) => {
    const pts = [];
    for (let i = 0; i <= 160; i++) {
      const t = i / 160, a = t * turns * Math.PI * 2 + off, rr = rad0 + (rad1 - rad0) * t;
      pts.push(`${f(196 + Math.cos(a) * rr)} ${f(194 + Math.sin(a) * rr)}`);
    }
    return "M" + pts.join("L");
  };
  let peas = "";
  for (let i = 0; i < 9; i++) {
    const t = r() * Math.PI * 2, d = 10 + r() * 22, x = 196 + Math.cos(t) * d, y = 194 + Math.sin(t) * d;
    peas += `<circle cx="${f(x + 1)}" cy="${f(y + 2)}" r="6.6" fill="#A97A35" opacity=".4"/><circle cx="${f(x)}" cy="${f(y)}" r="6.6" fill="#E4C07C"/><circle cx="${f(x - 2)}" cy="${f(y - 2)}" r="2.2" fill="#F5DDA8"/>`;
  }
  plates["hummus"] = svg(
    `<radialGradient id="hum" cx="45%" cy="42%" r="60%"><stop offset="0" stop-color="#EFD7A3"/><stop offset="1" stop-color="#DDBC7D"/></radialGradient>
     <radialGradient id="oil" cx="40%" cy="38%" r="65%"><stop offset="0" stop-color="#E6C548"/><stop offset="1" stop-color="#B58E1C"/></radialGradient>`,
    `${shadow(`<path d="${blob(rng(5), 196, 194, 112, 12, 0.04)}"/>`, 3, 7, 0.22)}
     <path d="${blob(rng(5), 196, 194, 112, 12, 0.04)}" fill="url(#hum)"/>
     <path d="${spiral(104, 40, 2.4, 0.4)}" fill="none" stroke="#CDA864" stroke-width="7" stroke-linecap="round" opacity=".55"/>
     <path d="${spiral(100, 37, 2.4, 0.4)}" fill="none" stroke="#F6E3B8" stroke-width="2.6" stroke-linecap="round" opacity=".8"/>
     <path d="${blob(r, 196, 194, 38, 9, 0.14)}" fill="url(#oil)" opacity=".92"/>
     <path d="M178 182C186 174 200 172 208 178" fill="none" stroke="#FFF0A6" stroke-width="2.6" stroke-linecap="round" opacity=".8"/>
     ${peas}
     ${specks(r, 196, 194, 82, 46, ["#B5402A", "#C9552F", "#9E3522"], [0.8, 1.7])}
     ${specks(r, 196, 194, 60, 18, ["#5C8A36", "#6E9C44"], [0.9, 1.7])}
     ${olive(150, 132, 30)}${olive(250, 140, -40)}${olive(158, 250, 70)}
     ${shadow(pitaTriangle(282, 282, -30) + pitaTriangle(306, 246, 10), 2, 5, 0.22)}
     ${pitaTriangle(282, 282, -30)}${pitaTriangle(306, 246, 10)}`);
}

// ---- Saganaki ----
{
  const r = rng(89);
  let seeds = "";
  for (let i = 0; i < 170; i++) {
    const x = 116 + r() * 168, y = 146 + r() * 108;
    seeds += `<ellipse cx="${f(x)}" cy="${f(y)}" rx="2.7" ry="1.4" transform="rotate(${f(r() * 180)} ${f(x)} ${f(y)})" fill="${r() > 0.3 ? "#F8E8C0" : "#E9CC8E"}"/>`;
  }
  const honey = "M118 178C146 150 156 236 190 206S238 150 258 214S292 176 300 188";
  plates["saganaki"] = svg(
    `<linearGradient id="fillo" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#E9AE52"/><stop offset="1" stop-color="#C47A2C"/></linearGradient>
     <clipPath id="parcel"><rect x="110" y="140" width="180" height="120" rx="16"/></clipPath>`,
    `${shadow(`<ellipse cx="284" cy="276" rx="30" ry="16"/>`, 1, 3, 0.15)}
     <ellipse cx="282" cy="274" rx="30" ry="15" fill="#E39A1C" opacity=".8"/><ellipse cx="274" cy="270" rx="10" ry="4" fill="#FFD36B" opacity=".75"/>
     <g transform="rotate(-12 200 200)">
      ${shadow(`<rect x="110" y="140" width="180" height="120" rx="16"/>`, 4, 9, 0.3)}
      <rect x="110" y="140" width="180" height="120" rx="16" fill="url(#fillo)"/>
      <g clip-path="url(#parcel)">
        <path d="M110 170Q200 160 290 176M110 214Q200 204 290 222" fill="none" stroke="#B06A24" stroke-width="2.4" opacity=".5"/>
        ${seeds}
      </g>
      <rect x="110" y="140" width="180" height="120" rx="16" fill="none" stroke="#A9621F" stroke-width="3" opacity=".7"/>
      <path d="${honey}" fill="none" stroke="#D98A12" stroke-width="7" stroke-linecap="round" opacity=".92"/>
      <path d="${honey}" fill="none" stroke="#FFD677" stroke-width="2" stroke-linecap="round" transform="translate(-1.5 -1.5)" opacity=".9"/>
     </g>
     ${leaf(128, 290, -20, 1.1, "#6B8F3A")}${leaf(138, 296, 30, 0.9, "#5C8A36")}${leaf(122, 300, 120, 0.8, "#6B8F3A")}`);
}

for (const [name, s] of Object.entries(plates)) writeFileSync(join(out, name + ".svg"), s);
console.log(Object.keys(plates).join("\n"));
