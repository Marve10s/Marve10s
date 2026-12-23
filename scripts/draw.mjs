import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import opentype from 'opentype.js';

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const ROOT = path.join(HERE, '..');
const OUT = path.join(ROOT, 'assets', 'profile');
const CACHE = path.join(HERE, '.cache');
fs.mkdirSync(OUT, { recursive: true });
fs.mkdirSync(CACHE, { recursive: true });

export const COLOR = {
  bg: '#000000', text: '#EBEAE5', soft: '#A9A69D', border: '#242428', card: '#070708', chip: '#0E0E11',
  blue: '#69B0FF', green: '#65DEB1', star: '#E8B857', graph: '#3D7BFF',
};

export async function download(url) {
  const file = path.join(CACHE, url.replace(/[^a-z0-9.]+/gi, '_').slice(-80));
  if (!fs.existsSync(file)) {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`${res.status} ${url}`);
    fs.writeFileSync(file, Buffer.from(await res.arrayBuffer()));
  }
  return fs.readFileSync(file);
}

const parseFont = (bytes) => opentype.parse(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength));
const satoshiCss = (await download('https://api.fontshare.com/v2/css?f[]=satoshi@400,500,700')).toString();
const satoshi = async (weight) => {
  const face = satoshiCss.split('@font-face').find((rule) => rule.includes(`font-weight: ${weight};`));
  const file = face?.match(/url\('(\/\/[^']+\.ttf)'\)/)?.[1];
  if (!file) throw new Error(`Satoshi ${weight} not found on Fontshare`);
  return parseFont(await download(`https:${file}`));
};
export const [REGULAR, MEDIUM, BOLD] = await Promise.all([400, 500, 700].map(satoshi));
const PIXEL = parseFont(fs.readFileSync(path.join(HERE, 'fonts', 'GeistPixel-Square.ttf')));
const ICONS = JSON.parse(fs.readFileSync(path.join(HERE, 'icons.json'), 'utf8'));

export const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const round = (n) => +n.toFixed(2);

export const measure = (font, s, size, track = 0) => font.getAdvanceWidth(s, size) + track * size * s.length;

export function text(s, x, y, size, { font = REGULAR, fill = COLOR.text, anchor = 'start', track = 0 } = {}) {
  const w = measure(font, s, size, track);
  const left = anchor === 'end' ? x - w : anchor === 'middle' ? x - w / 2 : x;
  return `<path fill="${fill}" d="${font.getPath(s, left, y, size, { letterSpacing: track }).toPathData(2)}"/>`;
}

export const pixelText = (s, x, y, size, fill) => {
  const scale = size / PIXEL.unitsPerEm;
  return `<path fill="${fill}" transform="translate(${round(x)} ${round(y)}) scale(${scale})" d="${PIXEL.getPath(s, 0, 0, PIXEL.unitsPerEm, { letterSpacing: 0.08 }).toPathData(0)}"/>`;
};

export function paragraph(runs, x, y, width, size, lead, { track = 0, fill = COLOR.text, font = REGULAR } = {}) {
  const words = runs.flatMap(([content, style = {}]) =>
    content.split(/(?<=\s)/).filter(Boolean).map((word) => ({ word, font, fill, ...style })));
  const endsWord = ({ word }) => /\s$/.test(word);
  const pieces = [];
  let cursor = x, row = 0, joined = false;
  words.forEach((piece, at) => {
    const rest = words.slice(at);
    const unit = rest.slice(0, rest.findIndex(endsWord) + 1 || rest.length);
    const unitWidth = unit.reduce((total, { word, font: face }) => total + measure(face, word.trimEnd(), size, track), 0);
    if (!joined && cursor > x && cursor + unitWidth > x + width) {
      cursor = x;
      row += 1;
    }
    pieces.push({ ...piece, left: cursor, row });
    cursor += measure(piece.font, piece.word, size, track);
    joined = !endsWord(piece);
  });
  const svg = pieces.map(({ word, left, row: at, font: face, fill: tone, underline }, index) => {
    const baseline = y + at * lead, next = pieces[index + 1];
    const reachesNext = next?.underline && next.row === at;
    const end = left + measure(face, reachesNext ? word : word.trimEnd(), size, track);
    const rule = underline ? `<path d="M${round(left)} ${round(baseline + size * 0.24)}H${round(end)}" stroke="${COLOR.text}" stroke-opacity=".3" stroke-width="2"/>` : '';
    return `${rule}${text(word.trimEnd(), left, baseline, size, { font: face, fill: tone, track })}`;
  }).join('');
  return { svg, lines: row + 1, height: row * lead };
}

export function icon(name, x, y, size, color) {
  const { viewBox: [vx, vy, vw, vh], body } = ICONS[name];
  const scale = size / Math.max(vw, vh);
  const dx = x + (size - vw * scale) / 2 - vx * scale;
  const dy = y + (size - vh * scale) / 2 - vy * scale;
  return `<g transform="translate(${round(dx)} ${round(dy)}) scale(${+scale.toFixed(4)})" fill="${color}" color="${color}">${body}</g>`;
}

export const picture = (href, x, y, w, h, radius, id) =>
  `<clipPath id="${id}"><rect x="${round(x)}" y="${round(y)}" width="${w}" height="${h}" rx="${radius}"/></clipPath><image href="${href}" x="${round(x)}" y="${round(y)}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice" clip-path="url(#${id})"/>`;

export const box = (x, y, w, h, radius, fill, stroke) => stroke
  ? `<rect x="${round(x + 0.5)}" y="${round(y + 0.5)}" width="${round(w - 1)}" height="${round(h - 1)}" rx="${radius}" fill="${fill}" stroke="${stroke}"/>`
  : `<rect x="${round(x)}" y="${round(y)}" width="${round(w)}" height="${round(h)}" rx="${radius}" fill="${fill}"/>`;

export const line = (x, y, w) => `<path d="M${round(x)} ${round(y + 0.5)}h${round(w)}" stroke="${COLOR.border}"/>`;

const MIME = { '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp' };
export const dataUri = (bytes, type) => `data:${type};base64,${Buffer.from(bytes).toString('base64')}`;
export const asset = (file) => dataUri(fs.readFileSync(path.join(ROOT, 'assets', file)), MIME[path.extname(file)]);

export const WIDE = { W: 846, x: 160, w: 662, rail: 136, top: 28, bottom: 28 };
export const PHONE = { W: 420, x: 18, w: 384, rail: 0, top: 24, bottom: 24 };

const GUIDE = `stroke="${COLOR.text}" stroke-opacity=".17" stroke-dasharray="3 3"`;
const RADIUS = 16;

export const heading = (layout, label) => layout.rail
  ? { svg: text(label, 20, layout.top + 15, 17.5, { font: BOLD, track: -0.03 }), top: layout.top }
  : { svg: text(label, layout.x, layout.top + 15, 18, { font: BOLD, track: -0.03 }), top: layout.top + 36 };

export function publish(name, layout, { height, body, title, css = '', from = 0, to = layout.W, first = false, last = false, divider = !last }) {
  const { W, rail } = layout, h = Math.round(height), r = RADIUS, edge = W - 0.5;
  const opened = `M.5 ${h}V${r}Q.5 .5 ${r} .5H${W - r}Q${edge} .5 ${edge} ${r}V${h}`;
  const closed = `M.5 0V${h - r}Q.5 ${h - 0.5} ${r} ${h - 0.5}H${W - r}Q${edge} ${h - 0.5} ${edge} ${h - r}V0`;
  const outline = first ? opened : last ? closed : `M.5 0V${h}M${edge} 0V${h}`;
  const sheet = first || last ? `<path d="${outline}Z" fill="${COLOR.bg}"/>` : `<rect width="${W}" height="${h}" fill="${COLOR.bg}"/>`;
  const guides = `${rail ? `<path d="M${rail + 0.5} 0V${h}" ${GUIDE}/>` : ''}${divider ? `<path d="M1 ${h - 0.5}H${W - 1}" ${GUIDE}/>` : ''}`;
  const motion = css ? `<style>${css}@media (prefers-reduced-motion:reduce){*{animation:none!important}}</style>` : '';
  const label = esc(title);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${to - from}" height="${h}" viewBox="${from} 0 ${to - from} ${h}" role="img" aria-label="${label}"><title>${label}</title>${motion}${sheet}${guides}${body}<path d="${outline}" fill="none" stroke="${COLOR.border}"/></svg>`;
  const file = `${name}${layout === PHONE ? '-phone' : ''}.svg`;
  fs.writeFileSync(path.join(OUT, file), svg);
  console.log(file.padEnd(28), `${to - from}x${h}`.padEnd(10), `${(Buffer.byteLength(svg) / 1024).toFixed(0)} KB`);
}
