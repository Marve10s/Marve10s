import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import {
  asset, BOLD, box, COLOR, dataUri, download, esc, heading, icon, line, measure, MEDIUM, paragraph, PHONE, picture, pixelText, publish, REGULAR, ROOT, text, WIDE,
} from './draw.mjs';

const OWNER = 'Marve10s';
const LAYOUTS = [WIDE, PHONE];
const readJson = (file) => JSON.parse(fs.readFileSync(path.join(ROOT, 'profile', file), 'utf8'));
const sum = (values) => values.reduce((total, value) => total + value, 0);
const compact = (n) => (n >= 1000 ? `${(n / 1000).toFixed(n >= 10000 ? 0 : 1).replace(/\.0$/, '')}k` : String(n));
const grouped = (n) => n.toLocaleString('en-US');
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

async function github(endpoint) {
  const headers = { accept: 'application/vnd.github+json', 'user-agent': 'node' };
  if (process.env.GITHUB_TOKEN) headers.authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  const res = await fetch(`https://api.github.com/${endpoint}`, { headers });
  if (!res.ok) throw new Error(`${res.status} ${endpoint}`);
  return res.json();
}

async function weeklyDownloads(pkg) {
  const res = await fetch(`https://api.npmjs.org/downloads/point/last-week/${pkg}`);
  if (!res.ok) throw new Error(`${res.status} npm downloads ${pkg}`);
  return (await res.json()).downloads;
}

const HIGHLIGHTS = [
  { glyph: 'users', title: '11k+', label: 'Monthly users' },
  { glyph: 'audio-lines', title: '20k+ hours', label: 'Audio generated each month' },
  { glyph: 'googlechrome', title: '2,000', label: 'Chrome extension users' },
  { glyph: 'smartphone', title: 'Mobile', label: 'Rewrote the Flutter app in React Native. Cut load time by 82% and JavaScript bundle size by 53%.' },
  { glyph: 'radio', title: 'Conversion', label: 'Built streaming PDF-to-audio conversion and rewrote speech rules in Rust.' },
  { glyph: 'shield-check', title: 'Security', label: 'Protected company service credentials during a targeted attack.' },
];

const BENCHMARKS = [
  { name: 'App load time', glyph: 'timer', before: '942.6 ms', after: '172.7 ms', change: '−82%' },
  { name: 'JS bundle', glyph: 'package', before: '22.57 MiB', after: '10.55 MiB', change: '−53%' },
  { name: 'Bundled assets', glyph: 'images', before: '12.62 MiB', after: '0.91 MiB', change: '−93%' },
  { name: 'Web import time', glyph: 'globe', before: '7.4 s', after: '1.3 s', change: '−82%' },
  { name: 'Text recognition', glyph: 'scan-text', before: '71.9 s', after: '19 s', change: '−74%' },
  { name: 'Words recovered', glyph: 'camera', before: '15%', after: '98%', change: '+83 pts' },
];

const FACTS = [
  { glyph: 'briefcase-business', title: 'Experience', lines: ['3+ years professionally', '5 years coding', 'Senior engineer at 21'] },
  { glyph: 'map-pin', title: 'Istanbul, Turkey', lines: ['From Odesa, Ukraine'] },
  { glyph: 'languages', title: 'Languages', pairs: [['English', 'Fluent'], ['Ukrainian', 'Native'], ['Russian', 'Native']] },
  { glyph: 'graduation-cap', title: 'Education', lines: ['BSc Computer Science', 'Odesa National Polytechnic', 'University, 2022–2026'] },
];

const LIBRARIES = [
  { name: 'Effect', repo: 'Effect-TS/effect', pkg: 'effect', glyph: 'effect', users: ['Cloudflare', 'Vercel', 'OpenRouter'] },
  { name: 'Material UI', repo: 'mui/material-ui', pkg: '@mui/material', glyph: 'mui', brand: '#2E96FF', users: ['Netflix', 'NASA', 'Spotify'] },
  { name: 'React Native', repo: 'react/react-native', pkg: 'react-native', glyph: 'react', brand: '#58C4DC', users: ['Meta', 'Microsoft', 'Amazon'] },
  { name: 'Astro', repo: 'withastro/astro', pkg: 'astro', glyph: 'astro', brand: '#BC52EE', users: ['Cloudflare', 'Microsoft', 'Google'] },
  { name: 'Solid', repo: 'solidjs/solid', pkg: 'solid-js', glyph: 'solid', brand: '#4F88C6', users: ['OpenCode'] },
  { name: 'React Hook Form', repo: 'react-hook-form/react-hook-form', pkg: 'react-hook-form', glyph: 'reacthookform', brand: '#EC5990', users: ['Grafana', 'Supabase', 'Cal.com'] },
  { name: 'tRPC', repo: 'trpc/trpc', pkg: '@trpc/server', glyph: 'trpc', brand: '#4FA3E0', users: ['Netflix', 'Google', 'PayPal'] },
  { name: 'Cheerio', repo: 'cheeriojs/cheerio', pkg: 'cheerio', glyph: 'cheerio', brand: '#E88C1F', users: ['Google', 'Microsoft', 'Elastic'] },
  { name: 'Floating UI', repo: 'floating-ui/floating-ui', pkg: '@floating-ui/dom', image: 'logos/used-by/floating-ui.png', users: ['Palantir', 'Microsoft', 'Grafana'] },
  { name: 'T3 Code', repo: 'pingdotgg/t3code', pkg: 't3', glyph: 't3code', users: ['Theo', 'Flavio Copes'] },
  { name: 'Svelte', repo: 'sveltejs/svelte', pkg: 'svelte', glyph: 'svelte', brand: '#FF3E00', users: ['Apple', 'Spotify', 'Square'] },
  { name: 'Rolldown', repo: 'rolldown/rolldown', pkg: 'rolldown', glyph: 'rolldown', brand: '#F47147', users: ['Vite', 'tsdown'] },
  { name: 'Vite+', repo: 'voidzero-dev/vite-plus', pkg: 'vite-plus', image: 'logos/vite-plus.svg', users: ['T3 Code', 'Rolldown'] },
  { name: 'Immer', repo: 'immerjs/immer', pkg: 'immer', glyph: 'immer', brand: '#00A5DE', users: ['Redux Toolkit', 'Zustand'] },
];

const COMPANIES = [
  ['Netflix', 'netflix', '#E50914'], ['Meta', 'meta', '#0081FB'], ['Google', 'google', '#4285F4'], ['Microsoft', 'microsoft'],
  ['Amazon', 'amazon', '#FF9900'], ['Apple', 'apple'], ['Cloudflare', 'cloudflare', '#F38020'], ['Spotify', 'spotify', '#1DB954'],
  ['NASA', 'nasa', '#FC3D21'], ['Shopify', 'shopify', '#7AB55C'], ['PayPal', 'paypal', '#009CDE'], ['Visa', 'visa'],
  ['IKEA', 'ikea', '#FFDA1A'], ['Porsche', 'porsche'], ['Vercel', 'vercel'], ['Docker', 'docker', '#2496ED'],
];

const SKILLS = [
  ['Languages & frameworks', [['TypeScript', 'typescript'], ['JavaScript', 'javascript'], ['React', 'react'], ['TanStack', 'tanstack'], ['Astro', 'astro'], ['Next.js', 'nextdotjs'], ['Effect-TS', 'effect']]],
  ['Apps & interfaces', [['React Native', 'react'], ['Expo', 'expo'], ['Electron', 'electron'], ['WXT', 'wxt'], ['Tailwind CSS', 'tailwindcss'], ['shadcn/ui', 'shadcnui'], ['Motion', 'motion']]],
  ['Backend & data', [['TanStack Start', 'tanstack'], ['HonoJS', 'hono'], ['Supabase', 'supabase'], ['PostgreSQL', 'postgresql'], ['Drizzle ORM', 'drizzle'], ['Convex', 'convex'], ['Bun', 'bun']]],
  ['Infrastructure & tools', [['Kubernetes', 'kubernetes'], ['GitHub Actions', 'githubactions'], ['RunPod', 'runpod'], ['Modal', 'modal'], ['AWS', 'amazonwebservices'], ['GitHub', 'github'], ['Codex', 'openai'], ['Claude Code', 'claude'], ['Vercel', 'vercel'], ['Railway', 'railway'], ['Render', 'render'], ['Netlify', 'netlify']]],
];

const UNLISTED = ['Emanuele-web04/synara'];

const contributions = readJson('contrib/contributions.json');
const mergeRate = readJson('contrib/merge-rate.json');
const activity = readJson('ai-stats.json');
const [betterFullstack, awesomeEffect, downloads] = await Promise.all([
  github(`repos/${OWNER}/Better-Fullstack`),
  github(`repos/${OWNER}/awesome-effect`),
  Promise.all(LIBRARIES.map(({ pkg }) => weeklyDownloads(pkg))),
]);

const merged = sum(contributions.map(({ prs }) => prs));
const openCount = Object.values(mergeRate.openPulls).flat().length;
const byRepo = new Map(contributions.map((repo) => [repo.fullName.toLowerCase(), repo]));
const libraries = LIBRARIES
  .flatMap((library) => {
    const repo = byRepo.get(library.repo.toLowerCase());
    return repo ? [{ ...library, prs: repo.prs, stars: repo.stars }] : [];
  })
  .sort((a, b) => b.prs - a.prs || b.stars - a.stars);
const libraryRepos = new Set(libraries.map(({ repo }) => repo.toLowerCase()));
const others = contributions.filter(({ fullName }) => !libraryRepos.has(fullName.toLowerCase()));

const starCount = (stars, right, y, size = 13) => {
  const label = compact(stars), start = right - measure(MEDIUM, label, size);
  return `${icon('star', start - size - 5, y - size + 1.5, size, COLOR.star)}${text(label, start, y, size, { font: MEDIUM, fill: COLOR.soft })}`;
};

const figure = (value, label, x, y, size = 25) =>
  `${text(value, x, y + size * 0.8, size, { font: BOLD, track: -0.035 })}${text(label, x, y + size * 0.8 + 20, 12.5, { fill: COLOR.soft })}`;

for (const layout of LAYOUTS) {
  const { x, w, top } = layout, wide = layout === WIDE;
  const size = wide ? 22.5 : 20, lead = wide ? 30.5 : 27;
  const named = ['Effect', 'Material UI', 'React Native'];
  const strong = { font: BOLD }, linked = { font: BOLD, underline: true };
  const pitch = paragraph([
    ['I build web, mobile and desktop apps at ', strong],
    ['Listening.com', linked],
    ['. I run the speech service that turns research papers into audio. Maintainers have accepted ', strong],
    [`${merged} of my changes`, linked],
    [` in ${named.join(', ')} and ${contributions.length - named.length} other open source projects.`, strong],
  ], x, top + size * 0.82, w, size, lead, { track: -0.028 });
  const factsTop = top + pitch.lines * lead + 20;
  const columns = wide ? [0, 174, 332, 494] : [0, 200, 0, 200];
  const facts = FACTS.map(({ glyph, title, lines = [], pairs = [] }, i) => {
    const left = x + columns[i], y = factsTop + (wide ? 0 : Math.floor(i / 2) * 92);
    const rows = lines.map((entry, row) => text(entry, left, y + 34 + row * 19, 12.5, { fill: COLOR.soft })).join('');
    const levels = pairs.map(([language, level], row) => `${text(language, left, y + 34 + row * 19, 12.5)}${text(level, left + 76, y + 34 + row * 19, 12.5, { fill: COLOR.soft })}`).join('');
    return `${icon(glyph, left, y, 15, COLOR.text)}${text(title, left + 21, y + 12.5, 14, { font: BOLD, track: -0.012 })}${rows}${levels}`;
  }).join('');
  const mark = wide ? `<g transform="translate(20 ${top - 2}) scale(${36 / 256})"><rect width="256" height="256" rx="56" fill="${COLOR.text}"/><path fill="#0B0B0B" d="M56 72h56v24H96v64h16v24H56v-24h16V96H56ZM136 72h64v24h-40v20h32v24h-32v20h40v24h-64Z"/></g>` : '';
  publish('intro', layout, {
    first: true,
    height: factsTop + (wide ? 72 : 164) + layout.bottom,
    title: `Ibrahim Elkamali, Senior Full Stack Engineer. I build web, mobile and desktop apps at Listening.com. Maintainers have accepted ${merged} of my changes in ${contributions.length} open source projects. Based in Istanbul, from Odesa.`,
    body: `${mark}${pitch.svg}${facts}`,
  });
}

function employer({ x, w, rail }, y, { logo, id, name, role, period }) {
  const runs = period.map(([label, style]) => [label, { font: MEDIUM, ...style }]);
  const periodWidth = sum(runs.map(([label, { font }]) => measure(font, label, 12.5)));
  const periodX = rail ? x + w - periodWidth : x + 52;
  const dates = paragraph(runs, periodX, y + (rail ? 14 : 35), periodWidth + 1, 12.5, 18, { fill: COLOR.soft });
  const position = text(role, rail ? x + 52 : x, y + (rail ? 35 : 62), 13.5, { fill: COLOR.soft });
  return {
    svg: `${picture(logo, x, y, 40, 40, 10, id)}${text(name, x + 52, y + 15, 17, { font: BOLD, track: -0.01 })}${position}${dates.svg}`,
    bottom: y + (rail ? 40 : 66),
  };
}

for (const layout of LAYOUTS) {
  const { x, w } = layout, wide = layout === WIDE, head = heading(layout, 'Experience');
  const job = employer(layout, head.top, {
    logo: asset('logos/listening.svg'), id: 'listening', name: 'Listening.com', role: 'Senior Full Stack Engineer since Oct 2026',
    period: [['Dec 2024 to ', {}], ['Present', { font: BOLD, fill: COLOR.green }]],
  });
  const scope = paragraph([['I maintain four apps, the API and the audio pipeline in a shared codebase of '], ['300,000+ lines', { font: BOLD }], ['.']], x, job.bottom + 24, w, 13.5, 20);
  const gap = 9, third = (w - gap * 2) / 3, pad = wide ? 14 : 11;
  let y = job.bottom + 24 + scope.height + 16;

  const stats = HIGHLIGHTS.slice(0, 3).map((stat, i) => {
    const left = x + i * (third + gap);
    return { ...stat, left, caption: paragraph([[stat.label]], left + pad, y + 48, third - pad * 2, wide ? 13 : 12, 16, { fill: COLOR.soft }) };
  });
  const statHeight = 62 + Math.max(...stats.map(({ caption }) => caption.height));
  const statCards = stats.map(({ glyph, title, left, caption }) =>
    `${box(left, y, third, statHeight, 11, COLOR.card, COLOR.border)}${wide ? icon(glyph, left + pad, y + 14, 17, COLOR.blue) : ''}${text(title, left + pad + (wide ? 25 : 0), y + 29.5, wide ? 20 : 17, { font: BOLD, track: -0.025 })}${caption.svg}`).join('');
  y += statHeight + gap;

  const cardWidth = wide ? third : w;
  const caption = (label, left, cardTop) => paragraph([[label]], left + pad, cardTop + 46, cardWidth - pad * 2, wide ? 12.5 : 13, 18, { fill: COLOR.soft });
  const heights = HIGHLIGHTS.slice(3).map(({ label }) => 60 + caption(label, 0, 0).height);
  const tallest = Math.max(...heights);
  const storyCards = HIGHLIGHTS.slice(3).map(({ glyph, title, label }, i) => {
    const left = wide ? x + i * (third + gap) : x;
    const cardTop = wide ? y : y + sum(heights.slice(0, i)) + gap * i;
    return `${box(left, cardTop, cardWidth, wide ? tallest : heights[i], 11, COLOR.card, COLOR.border)}${icon(glyph, left + pad, cardTop + 13, 17, COLOR.blue)}${text(title, left + pad + 25, cardTop + 27, 15.5, { font: BOLD, track: -0.02 })}${caption(label, left, cardTop).svg}`;
  }).join('');
  y += (wide ? tallest : sum(heights) + gap * 2) + 33;

  const label = text('Performance benchmarks', x, y, 13, { font: MEDIUM, fill: COLOR.soft });
  y += 14;
  const perRow = wide ? 2 : 1, columnGap = 28, column = (w - columnGap * (perRow - 1)) / perRow, rowHeight = 32;
  const rows = BENCHMARKS.map(({ name, glyph, before, after, change }, i) => {
    const left = x + (i % perRow) * (column + columnGap), rowTop = y + Math.floor(i / perRow) * rowHeight, baseline = rowTop + 21;
    const right = left + column, afterLeft = right - 58 - measure(MEDIUM, after, 12.5);
    const arrow = `<path d="M${(afterLeft - 15).toFixed(1)} ${baseline - 4.5}h9m-3.5 -3.5l3.5 3.5l-3.5 3.5" fill="none" stroke="${COLOR.soft}" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/>`;
    return `${line(left, rowTop, column)}${icon(glyph, left, rowTop + 9, 14, COLOR.soft)}${text(name, left + 22, baseline, 13, { font: MEDIUM })}${text(before, afterLeft - 21, baseline, 12.5, { fill: COLOR.soft, anchor: 'end' })}${arrow}${text(after, afterLeft, baseline, 12.5, { font: MEDIUM })}${text(change, right, baseline, 13, { font: BOLD, fill: COLOR.blue, anchor: 'end' })}`;
  }).join('');
  y += Math.ceil(BENCHMARKS.length / perRow) * rowHeight;

  publish('listening', layout, {
    height: y + 14,
    divider: false,
    title: `Listening.com, December 2024 to present. Senior Full Stack Engineer since October 2026. ${HIGHLIGHTS.map(({ title, label: detail }) => `${title}: ${detail}`).join(' ')} Benchmarks: ${BENCHMARKS.map(({ name, before, after }) => `${name} from ${before} to ${after}`).join(', ')}.`,
    body: `${head.svg}${job.svg}${scope.svg}${statCards}${storyCards}${label}${rows}`,
  });
}

const upworkLogo = dataUri(await sharp(path.join(ROOT, 'assets', 'logos', 'upwork.png')).resize(96, 96).png().toBuffer(), 'image/png');
for (const layout of LAYOUTS) {
  const { x, w } = layout;
  const job = employer(layout, 22, { logo: upworkLogo, id: 'upwork', name: 'Upwork', role: 'Freelance full stack developer', period: [['Jun 2024 to autumn 2026', {}]] });
  const scope = paragraph([
    ['10+ client projects. ', { font: BOLD }],
    ['Built Walking Meditations for iOS and Android with Expo and the MathForBusiness site with Astro. Fixed stalled requests and expiring links in software serving over 100,000 users, and added Stripe webhook recovery with safeguards against duplicate charges.'],
  ], x, job.bottom + 24, w, 13.5, 20);
  publish('upwork', layout, {
    height: job.bottom + 24 + scope.height + 6 + layout.bottom,
    title: 'Upwork, June 2024 to autumn 2026. Freelance full stack developer with 10+ client projects.',
    body: `${line(x, 0, w)}${job.svg}${scope.svg}`,
  });
}

const slides = Array.from({ length: 5 }, (_, i) => asset(`projects/better-fullstack-${i + 1}.webp`));
const awesomeReadme = (await download(`https://raw.githubusercontent.com/${OWNER}/awesome-effect/main/README.md`)).toString();
const packages = [...awesomeReadme.matchAll(/^- <img[^>]*> \[([^\]]+)\]\(/gm)].map(([, name]) => name).filter((name) => /^[@a-z][\w./-]{0,12}$/.test(name)).slice(0, 36);
if (packages.length < 18) throw new Error('awesome-effect packages not found');

function slideDemo(x, y, w, h) {
  const seconds = 3.1;
  return {
    css: `@keyframes slide{0%{opacity:0}4.5%,20%{opacity:1}24.5%,100%{opacity:0}}.s{opacity:0;animation:slide ${slides.length * seconds}s linear infinite}.s0{opacity:1}`,
    svg: slides.map((href, i) => `<image class="s s${i}" style="animation-delay:${(i * seconds - 1).toFixed(1)}s" href="${href}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice"/>`).join(''),
  };
}

function packageDemo(x, y, w, h) {
  const columns = 3, rows = Math.floor(packages.length / columns), lead = 18, pitch = (w - 32) / columns;
  const lists = Array.from({ length: columns }, (_, column) => {
    const names = packages.slice(column * rows, (column + 1) * rows);
    const entries = [...names, ...names].map((name, i) =>
      `<text x="${(x + 16 + column * pitch).toFixed(1)}" y="${y + 13 + i * lead}" fill="${(i % rows + column) % 5 === 2 ? COLOR.text : '#5F5D59'}">${esc(name)}</text>`).join('');
    return `<g class="climb" style="animation-duration:${26 - column * 4}s">${entries}</g>`;
  }).join('');
  const stops = [[0, 1], [0.24, 0], [0.72, 0], [1, 1]].map(([at, alpha]) => `<stop offset="${at}" stop-color="${COLOR.card}" stop-opacity="${alpha}"/>`).join('');
  return {
    css: `text{font:11px ui-monospace,SFMono-Regular,Menlo,Consolas,monospace}@keyframes climb{to{transform:translateY(-${rows * lead}px)}}.climb{animation:climb 26s linear infinite}`,
    svg: `<defs><linearGradient id="fade" x1="0" y1="0" x2="0" y2="1">${stops}</linearGradient></defs>${lists}<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#fade)"/>`,
  };
}

function projectCard(x, y, w, { name, role, desc, stars, demo }) {
  const demoHeight = Math.round(w * 350 / 880), height = demoHeight + 64, plate = y + demoHeight;
  const preview = demo(x, y, w, demoHeight);
  const clips = `<clipPath id="card"><rect x="${x}" y="${y}" width="${w}" height="${height}" rx="12"/></clipPath><clipPath id="demo"><rect x="${x}" y="${y}" width="${w}" height="${demoHeight}"/></clipPath>`;
  const names = `${text(name, x + 15, plate + 26, 15.5, { font: BOLD, track: -0.01 })}${text(role, x + 23 + measure(BOLD, name, 15.5, -0.01), plate + 26, 12, { font: MEDIUM, fill: COLOR.soft })}`;
  return {
    height,
    css: preview.css,
    svg: `${clips}<g clip-path="url(#card)">${box(x, y, w, demoHeight, 0, COLOR.card)}<g clip-path="url(#demo)">${preview.svg}</g></g>${line(x, plate, w)}${names}${starCount(stars, x + w - 15, plate + 26)}${text(desc, x + 15, plate + 47, 12.5, { fill: COLOR.soft })}${box(x, y, w, height, 12, 'none', COLOR.border)}`,
  };
}

const PROJECTS = [
  { file: 'better-fullstack', name: 'Better Fullstack', role: 'Maintainer', desc: 'Visual builder, CLI and MCP server for full-stack apps.', stars: betterFullstack.stargazers_count, demo: slideDemo },
  { file: 'awesome-effect', name: 'Awesome Effect', role: 'Creator', desc: 'Libraries, tools and learning resources for Effect.', stars: awesomeEffect.stargazers_count, demo: packageDemo },
];
for (const layout of LAYOUTS) {
  const { x, w, W } = layout, wide = layout === WIDE, gap = 12, cardWidth = wide ? (w - gap) / 2 : w;
  const seam = x + cardWidth + gap / 2, head = heading(layout, 'Projects');
  const spans = wide ? [{ to: seam }, { from: seam, to: W }] : [{}, {}];
  PROJECTS.forEach((project, i) => {
    const opens = i === 0, closes = i === PROJECTS.length - 1;
    const cardTop = wide || opens ? head.top : 0;
    const card = projectCard(wide ? x + i * (cardWidth + gap) : x, cardTop, cardWidth, project);
    publish(project.file, layout, {
      ...spans[i],
      height: cardTop + card.height + (wide || closes ? layout.bottom : gap),
      divider: wide || closes,
      css: card.css,
      title: `${project.name}, ${project.role.toLowerCase()}. ${project.desc} ${plural(project.stars, 'star')}.`,
      body: `${opens ? head.svg : ''}${card.svg}`,
    });
  });
}

for (const layout of LAYOUTS) {
  const { x, w } = layout, wide = layout === WIDE, head = heading(layout, 'Contributions'), right = x + w;
  const npm = `${Math.round(sum(downloads) / 1e6)}M`;
  const totals = [[String(merged), 'Accepted PRs'], [String(contributions.length), 'Repositories'], [`${mergeRate.rate}%`, 'Acceptance rate'], [npm, 'Weekly npm downloads']];
  const summary = totals.map(([value, label], i) => wide
    ? figure(value, label, x + [0, 176, 352, 526][i], head.top)
    : figure(value, label, x + (i % 2) * 200, head.top + Math.floor(i / 2) * 58, 23)).join('');

  let y = head.top + (wide ? 62 : 118);
  const perRow = wide ? 8 : 4, cell = w / perRow, companyTop = y + 46, companyHeight = 58;
  const companies = COMPANIES.map(([company, glyph, brand = COLOR.text], i) => {
    const middle = x + (i % perRow + 0.5) * cell, cellTop = companyTop + Math.floor(i / perRow) * companyHeight;
    return `${icon(glyph, middle - 12, cellTop, 24, brand)}${text(company, middle, cellTop + 40, 12, { font: MEDIUM, anchor: 'middle' })}`;
  }).join('');
  const adopters = `${line(x, y, w)}${text('Companies that run these libraries in production', x, y + 28, 12.5, { fill: COLOR.soft })}${companies}`;

  y = companyTop + COMPANIES.length / perRow * companyHeight;
  const report = paragraph([['I reported 3 confirmed vulnerabilities in Effect, including one rated high severity.']], x + 25, y + 27, w - 25, 13, 18, { fill: COLOR.soft });
  const security = `${line(x, y, w)}${icon('shield-check', x, y + 14, 17, COLOR.text)}${report.svg}`;

  y += 44 + report.height;
  const starsX = x + 150, prsX = x + 268, usersX = x + 330;
  const columns = wide
    ? [['Repository', x, 'start'], ['GitHub stars', starsX, 'start'], ['Accepted PRs', prsX, 'middle'], ['Used by', usersX, 'start']]
      .map(([label, left, anchor]) => text(label, left, y + 12, 12.5, { font: MEDIUM, fill: COLOR.soft, anchor })).join('')
    : '';
  if (wide) y += 22;
  const rowHeight = wide ? 29 : 52;
  const rows = libraries.map((library, i) => {
    const rowTop = y + i * rowHeight, baseline = rowTop + (wide ? 19.5 : 22), users = library.users.join(', ');
    const logo = library.image
      ? picture(asset(library.image), x, baseline - 13.5, 17, 17, 4, `library${i}`)
      : icon(library.glyph, x, baseline - 13.5, 17, library.brand ?? COLOR.text);
    const cells = wide
      ? `${text(compact(library.stars), starsX, baseline, 13, { font: MEDIUM, fill: COLOR.soft })}${text(String(library.prs), prsX, baseline, 14, { font: BOLD, anchor: 'middle' })}${text(users, usersX, baseline, 13, { fill: COLOR.soft })}`
      : `${starCount(library.stars, right - 66, baseline)}${text(plural(library.prs, 'PR'), right, baseline, 13, { font: BOLD, anchor: 'end' })}${text(`Used by ${users}`, x, baseline + 19, 12, { fill: COLOR.soft })}`;
    return `${line(x, rowTop, w)}${logo}${text(library.name, x + 26, baseline, 14, { font: BOLD, track: -0.01 })}${cells}`;
  }).join('');

  y += libraries.length * rowHeight;
  const teased = others
    .filter(({ fullName }) => !UNLISTED.includes(fullName))
    .sort((a, b) => b.stars - a.stars)
    .filter((repo, at, all) => all.findIndex(({ image }) => image === repo.image) === at)
    .slice(0, 6);
  const logos = teased.map(({ image }, i) => picture(image, right - 26 - (teased.length - i) * 25, y + 13, 19, 19, 5, `more${i}`)).join('');
  const more = `${line(x, y, w)}${text(`${others.length} more repos · ${openCount} open PRs`, x, y + 27, 14, { font: BOLD, track: -0.01 })}${logos}${icon('arrow-right', right - 16, y + 14.5, 16, COLOR.text)}`;

  publish('contributions', layout, {
    height: y + 32 + layout.bottom,
    title: `${merged} accepted changes across ${contributions.length} repositories. ${mergeRate.rate}% acceptance rate. Excludes withdrawals, duplicates, stale closures and rewrites. ${npm} weekly npm downloads across the listed libraries. 3 confirmed vulnerabilities reported in Effect, one rated high severity. ${libraries.map(({ name, prs, users }) => `${name}: ${plural(prs, 'PR')}, used by ${users.join(', ')}`).join('. ')}.`,
    body: `${head.svg}${summary}${adopters}${security}${columns}${rows}${more}`,
  });
}

function contributionGraph(days, x, y, w) {
  const values = days.map(({ value }) => value).filter(Boolean).sort((a, b) => a - b);
  const steps = [0.25, 0.5, 0.75, 0.9].map((ratio) => values[Math.floor((values.length - 1) * ratio)] ?? 0);
  const strength = [0.26, 0.45, 0.64, 0.82];
  const offset = new Date(`${days[0].date}T00:00:00Z`).getUTCDay();
  const columns = Math.ceil((offset + days.length) / 7), gap = 2, cell = (w - gap * (columns - 1)) / columns;
  const columnX = (index) => x + Math.floor((offset + index) / 7) * (cell + gap);
  const cells = days.map(({ value }, index) => {
    const rowY = y + ((offset + index) % 7) * (cell + gap);
    const paint = value ? `fill="${COLOR.graph}" fill-opacity="${strength[steps.findIndex((step) => value <= step)] ?? 1}"` : `fill="${COLOR.text}" fill-opacity=".07"`;
    return `<rect x="${columnX(index).toFixed(2)}" y="${rowY.toFixed(2)}" width="${cell.toFixed(2)}" height="${cell.toFixed(2)}" rx="1.6" ${paint}/>`;
  }).join('');
  const labelY = y + 7 * cell + 6 * gap + 16;
  const month = new Intl.DateTimeFormat('en', { month: 'short', timeZone: 'UTC' });
  const months = days
    .map(({ date }, index) => ({ date, left: columnX(index) }))
    .filter(({ date, left }) => date.endsWith('-01') && left < x + w - 24)
    .map(({ date, left }) => pixelText(month.format(new Date(`${date}T00:00:00Z`)).toUpperCase(), left, labelY, 9, COLOR.soft)).join('');
  return { svg: cells + months, bottom: labelY };
}

for (const layout of LAYOUTS) {
  const { x, w } = layout, wide = layout === WIDE, head = heading(layout, 'Activity');
  const { github: stats, totalTokens, agentCount, period } = activity;
  const since = new Intl.DateTimeFormat('en', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${period.from}T00:00:00Z`));
  const { longest } = stats.days.reduce((run, { value }) => {
    const streak = value > 0 ? run.streak + 1 : 0;
    return { streak, longest: Math.max(run.longest, streak) };
  }, { streak: 0, longest: 0 });
  const figures = [
    [grouped(stats.mergedPullRequests), 'Merged PRs overall'],
    [grouped(stats.commits), `Commits since ${stats.commitsSince}`],
    [`${longest} days`, 'Longest GitHub streak'],
    [`${(totalTokens / 1e9).toFixed(1)}B`, `AI tokens, ${agentCount} agents`],
  ];
  const numbers = figures.map(([value, label], i) => figure(value, label, x + (i % 2) * (wide ? 156 : 200), head.top + Math.floor(i / 2) * 62)).join('');
  const graphX = wide ? x + 330 : x, graphTop = wide ? head.top + 4 : head.top + 140, graphWidth = wide ? w - 330 : w;
  const caption = `<circle cx="${graphX + 3.5}" cy="${graphTop + 3.5}" r="3.5" fill="${COLOR.graph}"/>${pixelText('GITHUB', graphX + 14, graphTop + 7.5, 10.5, COLOR.text)}`;
  const graph = contributionGraph(stats.days, graphX, graphTop + 20, graphWidth);
  const total = paragraph([[`${grouped(stats.contributions)} `, { font: BOLD, fill: COLOR.text }], [`contributions since ${since}`]], graphX, graph.bottom + 23, graphWidth, 12, 16, { fill: COLOR.soft });
  publish('activity', layout, {
    height: graph.bottom + 23 + layout.bottom,
    title: `${figures.map(([value, label]) => `${label}: ${value}`).join('. ')}. ${grouped(stats.contributions)} GitHub contributions since ${since}.`,
    body: `${head.svg}${numbers}${caption}${graph.svg}${total.svg}`,
  });
}

for (const layout of LAYOUTS) {
  const { x, w } = layout, head = heading(layout, 'Skills & tools');
  const chip = 30, gap = 5, size = 12.5;
  let y = head.top, body = '';
  SKILLS.forEach(([label, skills], group) => {
    if (group > 0) {
      body += line(x, y, w);
      y += 14;
    }
    body += text(label, x, y + 11, 13, { fill: COLOR.soft });
    y += 21;
    let left = x;
    for (const [name, glyph] of skills) {
      const width = 37 + measure(REGULAR, name, size);
      if (left + width > x + w) {
        left = x;
        y += chip + gap;
      }
      body += `${box(left, y, width, chip, 8, COLOR.chip)}${icon(glyph, left + 8, y + 7.5, 15, COLOR.text)}${text(name, left + 29, y + 19.5, size)}`;
      left += width + gap;
    }
    y += chip + 14;
  });
  publish('skills', layout, {
    height: y - 14 + layout.bottom,
    title: SKILLS.map(([label, skills]) => `${label}: ${skills.map(([name]) => name).join(', ')}`).join('. '),
    body: `${head.svg}${body}`,
  });
}

const PROFILES = [['linkedin', 'LinkedIn'], ['telegram', 'Telegram'], ['x', 'X']];
const PROFILE_CUTS = [650, 724, 803, WIDE.W];
for (const layout of LAYOUTS) {
  const { x, w, W } = layout, wide = layout === WIDE, head = heading(layout, 'Contact');
  const baseline = head.top + 18, rowHeight = head.top + (wide ? 48 : 34);
  const email = paragraph([['ibrahimelkamali@gmail.com', { font: BOLD, underline: true }]], x, baseline, w, wide ? 23 : 22, 30, { track: -0.035 });
  publish('email', layout, { to: wide ? PROFILE_CUTS[0] : W, height: rowHeight, divider: false, title: 'Email me', body: `${head.svg}${email.svg}` });

  const cuts = wide ? PROFILE_CUTS : [0, 140, 280, W];
  const widths = PROFILES.map(([, label]) => measure(BOLD, label, 13.5));
  PROFILES.forEach(([file, label], i) => {
    const start = wide ? x + w - sum(widths.slice(i)) - 20 * (PROFILES.length - 1 - i) : cuts[i] + x;
    publish(file, layout, { from: cuts[i], to: cuts[i + 1], height: wide ? rowHeight : 40, divider: false, title: label, body: text(label, start, wide ? baseline : 20, 13.5, { font: BOLD }) });
  });

  const photoHeight = wide ? 172 : 150;
  const source = sharp(path.join(ROOT, 'assets', 'photos', 'odesa-lanzheron-2606908.jpg'));
  const { width: sourceWidth, height: sourceHeight } = await source.metadata();
  const cropHeight = Math.round(sourceWidth * photoHeight / w);
  const photo = await source
    .extract({ left: 0, top: Math.round((sourceHeight - cropHeight) * 0.72), width: sourceWidth, height: cropHeight })
    .resize(Math.min(sourceWidth, w * 2)).jpeg({ quality: 82, mozjpeg: true }).toBuffer();
  const place = 'My hometown, Odesa', placeLeft = x + w - 16 - measure(MEDIUM, place, 13);
  const shade = `<defs><linearGradient id="shade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#001222" stop-opacity="0"/><stop offset="1" stop-color="#001222" stop-opacity=".6"/></linearGradient></defs><rect x="${x}" y="${photoHeight - 74}" width="${w}" height="74" fill="url(#shade)" clip-path="url(#photo)"/>`;
  publish('odesa', layout, {
    last: true,
    height: photoHeight + layout.bottom,
    title: 'Gulls over the Black Sea at snowy Lanzheron Beach in Odesa, Ukraine. Photo by reksik004 on Pixabay.',
    body: `${picture(dataUri(photo, 'image/jpeg'), x, 0, w, photoHeight, 14, 'photo')}${shade}${icon('map-pin', placeLeft - 21, photoHeight - 27.5, 15, '#FFFFFF')}${text(place, placeLeft, photoHeight - 15.5, 13, { font: MEDIUM, fill: '#FFFFFF' })}`,
  });
}
