import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { extname } from "node:path";
import { fileURLToPath } from "node:url";

const OWNER = "Marve10s";

const REPOS = [
  { owner: "Marve10s", repo: "Better-Fullstack", logo: "better-fullstack.svg", accent: "#C6E853" },
  {
    owner: "Marve10s",
    repo: "awesome-effect",
    logo: "effect.png",
    accent: "#E8612D",
    featured: "Featured in This Week in Effect #133",
    hideForks: true,
  },
];

// Without a logo, a contribution shows the owner's GitHub avatar.
const CONTRIBUTIONS = [
  { owner: "pingdotgg", repo: "t3code", logo: "t3code.svg" },
  { owner: "Effect-TS", repo: "effect", logo: "effect.png" },
  { owner: "Emanuele-web04", repo: "synara", logo: "synara.png" },
  // React Native lands PRs through Meta's tooling, which closes them instead of merging, so count landed commits.
  { owner: "react", repo: "react-native", logo: "react-native.svg", countCommits: true },
  { owner: "react-hook-form", repo: "react-hook-form" },
  { owner: "trpc", repo: "trpc" },
  { owner: "ianstormtaylor", repo: "slate", logo: "slate.png" },
  { owner: "immerjs", repo: "immer" },
  { owner: "floating-ui", repo: "floating-ui" },
  { owner: "margelo", repo: "nitro-ui" },
  { owner: "sveltejs", repo: "svelte" },
  { owner: "alchemy-run", repo: "distilled" },
  { owner: "mui", repo: "material-ui" },
  { owner: "withastro", repo: "astro" },
  { owner: "rolldown", repo: "rolldown" },
  { owner: "dcastil", repo: "tailwind-merge" },
  { owner: "alchemy-run", repo: "alchemy" },
  { owner: "solidjs", repo: "solid" },
  { owner: "TanStack", repo: "virtual" },
  { owner: "sharkdp", repo: "bat" },
  { owner: "cheeriojs", repo: "cheerio" },
  { owner: "oxc-project", repo: "oxc" },
  { owner: "e2e-inc", repo: "e2e" },
  { owner: "pixijs", repo: "pixijs" },
  { owner: "rust-unofficial", repo: "awesome-rust" },
  { owner: "semlinker", repo: "awesome-typescript" },
  { owner: "swiftformat", repo: "SwiftFormat", logo: "swift.svg" },
  { owner: "voidzero-dev", repo: "vite-plus", logo: "vite-plus.svg" },
  { owner: "react-hook-form", repo: "resolvers" },
  { owner: "ryansolid", repo: "dom-expressions", logo: "solid.svg" },
  { owner: "modevol-com", repo: "gqloom" },
  { owner: "Effect-TS", repo: "tsgo", logo: "effect.png" },
  { owner: "lucas-barake", repo: "effect-form", logo: "effect.png" },
  { owner: "nounder", repo: "effect-start", logo: "effect.png" },
  { owner: "lloydrichards", repo: "effect-boxes", logo: "effect.png" },
  { owner: "rjdellecese", repo: "effect-units", logo: "effect.png" },
  { owner: "tobimori", repo: "effect-attio", logo: "effect.png" },
  { owner: "tatemz", repo: "effect-bdd", logo: "effect.png" },
  { owner: "jarrednorrisdev", repo: "effect-atom-svelte", logo: "effect-svelte.svg" },
  { owner: "carloitaben", repo: "conform-to-effect", logo: "effect.png" },
  { owner: "joepjoosten", repo: "effect-avro", logo: "effect.png" },
  { owner: "leonitousconforti", repo: "eftar", logo: "effect.png" },
];

const featuredStars = 10_000;
const highlights = {
  "openclaw/openclaw": ["OpenClaw", "Fixed pasting macOS screenshots"],
  "affaan-m/ecc": ["ECC", "Fixed saved session aliases"],
  "rust-unofficial/awesome-rust": ["Awesome Rust", "Added Better Fullstack"],
  "sharkdp/bat": ["bat", "Fixed filenames that look like flags"],
  "pixijs/pixijs": ["PixiJS", "Stopped duplicate event handlers"],
  "ianstormtaylor/slate": ["Slate", "Fixed text and node insertion options"],
  "oxc-project/oxc": ["Oxc", "Added tests for comment order"],
  "e2e-inc/e2e": ["e2e", "Kept failures visible when tests skip"],
};

const adopted = {
  "pingdotgg/t3code": {
    13257: [18208, "Settings text for provider updates"],
    21754: [22902, "Resume fallback for the latest conversation turn"],
  },
  "effect-ts/effect": {
    9464: [9786, "OpenAPI test expectation for optional query parameters"],
    9619: [9864, "JSON round-trip test for undefined record values"],
    9923: [9943, "Removing a missing key from the file store"],
    9926: [9997, "Percent decoding in OpenTelemetry resource attributes"],
    9928: [9951, "SQL request batching across transactions"],
  },
  "oxc-project/oxc": { 26926: [27119, "Formatter regression fixtures for comments in test calls"] },
};

const NOT_DECLINED = {
  "middleapi/orpc": { 2616: "credited bug report, independently fixed in #2617" },
  "e2e-inc/e2e": { 873: "reproduction, replaced by #881" },
  "pingdotgg/t3code": {
    33802: "closed as a duplicate of #39471",
    13264: "closed for the orchestration V2 rewrite, landed again as #19636",
    14933: "closed in a policy cleanup, landed again as #19636",
    1569: "superseded by the same change on main",
    2259: "superseded by the same change on main",
    1888: "superseded by provider icons in V2",
    2260: "closed for the orchestration V2 rewrite",
    10932: "closed for the orchestration V2 rewrite",
    1983: "closed in a provider roadmap review after three months open",
    1785: "closed in a stale backlog cleanup",
    2167: "closed in a stale backlog cleanup",
    8072: "closed in a backlog cleanup",
    38606: "closed by the open PR limit for new contributors",
    38668: "closed by the open PR limit for new contributors",
  },
  "effect-ts/effect": {
    8470: "replaced by a different export strategy in #8482",
    9616: "replaced by #9696",
    8649: "superseded by #8932",
  },
  "babel/babel": { 18337: "duplicate of #18331" },
  "anomalyco/opencode": { 6155: "closed by the stale bot" },
  "vitest-dev/vitest": { 11399: "closed because only approved contributors can open PRs" },
  "withastro/astro": { 18431: "closed until an issue was filed, landed again as #18733" },
  "zeronsh/zeron": { 493: "closed for the v3 app rewrite" },
  "alchemy-run/distilled": { 660: "superseded by the #873 rewrite" },
  "sveltejs/kit": { 17471: "closed while the root cause was fixed upstream in svelte2tsx" },
};

const EXPERIENCE = [
  {
    slug: "listening",
    company: "Listening.com",
    role: "Full Stack TypeScript Developer",
    dates: "Jan 2025 – Now",
    logo: "listening.svg",
    description:
      "Building Listening across its web app, Chromium extension, React Native mobile app, and Electron desktop app.",
  },
  {
    slug: "upwork",
    company: "Upwork",
    role: "Full Stack TypeScript Developer",
    dates: "Jun 2024 – Now",
    logo: "upwork.png",
    description:
      "Delivered 10+ full-stack projects for international clients, from React and Astro frontends to TypeScript backends.",
  },
];

const SKILLS = {
  react: { name: "React", icon: "react.svg" },
  tanstack: { name: "TanStack", icon: "tanstack.png" },
  astro: { name: "Astro", icon: "astro.svg" },
  next: { name: "Next.js", icon: "nextjs.svg" },
  expo: { name: "Expo", icon: "expo.png" },
  hono: { name: "Hono", icon: "hono.svg" },
  effect: { name: "Effect-TS", icon: "effect.svg" },
};

// Mirrors the portfolio hero row.
const FEATURED_STACK = ["tanstack", "astro", "next", "expo", "hono", "react", "effect"];

const THEME = {
  bg: "#0C0C0C",
  title: "#EDEDED",
  body: "#A1A1A1",
  text: "#6B6B6B",
  border: "#262626",
  pill: "#161616",
};

const FONT = "-apple-system, 'Segoe UI', Helvetica, Arial, sans-serif";
const LINE_CHARS = 62;

const LANG_COLORS = {
  TypeScript: "#3178c6",
  JavaScript: "#f1e05a",
  Rust: "#dea584",
  Python: "#3572A5",
  Go: "#00ADD8",
  Java: "#b07219",
  Shell: "#89e051",
  HTML: "#e34c26",
  CSS: "#563d7c",
};

const STAR_PATH = "M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z";
const FORK_PATHS = `<circle cx="12" cy="18" r="3"/><circle cx="6" cy="6" r="3"/><circle cx="18" cy="6" r="3"/><path d="M18 9v2c0 .6-.4 1-1 1H7c-.6 0-1-.4-1-1V9"/><path d="M12 12v3"/>`;
const escapeXml = (s) =>
  s.replace(/[<>&'"]/g, (c) =>
    ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", "'": "&apos;", '"': "&quot;" })[c]
  );

function wrapDescription(text) {
  if (!text) return [];
  const words = text.split(/\s+/);
  const lines = [];
  let line = "";
  for (const word of words) {
    if ((line + " " + word).trim().length > LINE_CHARS) {
      if (line) lines.push(line.trim());
      line = word;
      if (lines.length === 2) break;
    } else {
      line = (line + " " + word).trim();
    }
  }
  if (lines.length < 2 && line) lines.push(line.trim());
  if (lines.length === 2) {
    const joined = lines.join(" ");
    if (joined.length > text.length) return lines;
    if (words.join(" ").length > joined.length) lines[1] = lines[1] + "…";
  }
  return lines.slice(0, 2);
}

function formatCount(n) {
  if (n >= 1000) {
    const k = n / 1000;
    return (k >= 10 ? Math.round(k) : Math.round(k * 10) / 10) + "k";
  }
  return String(n);
}

const MIME = { ".svg": "image/svg+xml", ".png": "image/png" };

function assetDataUri(file) {
  const path = fileURLToPath(new URL(`../assets/${file}`, import.meta.url));
  return `data:${MIME[extname(file)]};base64,${readFileSync(path).toString("base64")}`;
}

const logoDataUri = (file) => assetDataUri(`logos/${file}`);

// Stat pill; sized from a generous per-character width so bold digits never overlap.
function pill({ x, y, label, icon }) {
  const width = 38 + label.length * 7.6;
  const svg = `<rect x="${x}" y="${y}" width="${width}" height="24" rx="12" fill="${THEME.pill}"/>
  <g transform="translate(${x + 10},${y + 5}) scale(0.58)" fill="none" stroke="${THEME.title}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${icon}</g>
  <text x="${x + 29}" y="${y + 16}" font-size="12" font-weight="600" fill="${THEME.title}">${escapeXml(label)}</text>`;
  return { svg, width };
}

function repoCardSvg({ fullName, description, language, stars, forks, logo, accent, featured, hideForks }) {
  const [, name] = fullName.split("/");
  const width = 496;
  const height = 168;
  const descSvg = wrapDescription(description)
    .map((line, i) => `<text x="20" y="${98 + i * 20}" font-size="13.5" fill="${THEME.body}">${escapeXml(line)}</text>`)
    .join("\n  ");

  const starPill = pill({ x: 20, y: 132, label: formatCount(stars), icon: `<path d="${STAR_PATH}" fill="${accent}" stroke="${accent}"/>` });
  const forkSvg = hideForks ? "" : pill({ x: 28 + starPill.width, y: 132, label: formatCount(forks), icon: FORK_PATHS }).svg;
  const featuredSvg = featured
    ? `<text x="${width - 20}" y="148" text-anchor="end" font-size="12" font-weight="600" fill="${accent}">${escapeXml(featured)}</text>`
    : "";

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="${escapeXml(fullName)}: ${escapeXml(description)}">
  <style>text { font-family: ${FONT}; }</style>
  <defs>
    <radialGradient id="glow" cx="1" cy="0" r="0.75">
      <stop offset="0" stop-color="${accent}" stop-opacity="0.16"/>
      <stop offset="1" stop-color="${accent}" stop-opacity="0"/>
    </radialGradient>
    <clipPath id="logo"><rect x="20" y="20" width="48" height="48" rx="12"/></clipPath>
  </defs>
  <rect x="0.5" y="0.5" width="${width - 1}" height="${height - 1}" rx="12" fill="${THEME.bg}" stroke="${THEME.border}"/>
  <rect x="0.5" y="0.5" width="${width - 1}" height="${height - 1}" rx="12" fill="url(#glow)"/>
  <image href="${logoDataUri(logo)}" x="20" y="20" width="48" height="48" clip-path="url(#logo)"/>
  <text x="82" y="41" font-size="20" font-weight="600" fill="${THEME.title}">${escapeXml(name)}</text>
  ${language ? `<circle cx="86" cy="58" r="4" fill="${LANG_COLORS[language] ?? "#8b949e"}"/>
  <text x="96" y="62" font-size="12" fill="${THEME.text}">${escapeXml(language)}</text>` : ""}
  ${descSvg}
  ${starPill.svg}
  ${forkSvg}
  ${featuredSvg}
</svg>
`;
}

function experienceCardSvg({ company, role, dates, logo, description }) {
  const width = 496;
  const height = 124;
  const descSvg = wrapDescription(description)
    .map((line, i) => `<text x="20" y="${92 + i * 19}" font-size="13" fill="${THEME.body}">${escapeXml(line)}</text>`)
    .join("\n  ");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="${escapeXml(`${role} at ${company}, ${dates}`)}">
  <style>text { font-family: ${FONT}; }</style>
  <defs><clipPath id="logo"><rect x="20" y="20" width="40" height="40" rx="10"/></clipPath></defs>
  <rect x="0.5" y="0.5" width="${width - 1}" height="${height - 1}" rx="12" fill="${THEME.bg}" stroke="${THEME.border}"/>
  <image href="${logoDataUri(logo)}" x="20" y="20" width="40" height="40" clip-path="url(#logo)"/>
  <text x="74" y="36" font-size="16" font-weight="600" fill="${THEME.title}">${escapeXml(company)}</text>
  <text x="476" y="36" text-anchor="end" font-size="12" fill="${THEME.text}">${escapeXml(dates)}</text>
  <text x="74" y="56" font-size="13" fill="${THEME.body}">${escapeXml(role)}</text>
  ${descSvg}
</svg>
`;
}

// Rough glyph widths for the UI font at 1px; textLength then pins the label to this width.
function textWidth(text, size) {
  let units = 0;
  for (const c of text) {
    if ("iljtf.,/' ".includes(c)) units += 0.3;
    else if ("rI".includes(c)) units += 0.38;
    else if (c >= "A" && c <= "Z") units += 0.66;
    else units += 0.56;
  }
  return Math.round(units * size);
}

function stackChip(x, y, key, { height, iconSize, fontSize }) {
  const { name, icon } = SKILLS[key];
  const pad = (height - iconSize) / 2 + 2;
  const labelWidth = textWidth(name, fontSize);
  const width = pad + iconSize + 8 + labelWidth + pad + 2;
  const svg = `<rect x="${x + 0.5}" y="${y + 0.5}" width="${width - 1}" height="${height - 1}" rx="8" fill="${THEME.bg}" stroke="${THEME.border}"/>
  <image href="${assetDataUri(`stack/${icon}`)}" x="${x + pad}" y="${y + (height - iconSize) / 2}" width="${iconSize}" height="${iconSize}"/>
  <text x="${x + pad + iconSize + 8}" y="${y + height / 2 + fontSize * 0.35}" font-size="${fontSize}" font-weight="500" fill="${THEME.title}" textLength="${labelWidth}" lengthAdjust="spacing">${escapeXml(name)}</text>`;
  return { svg, width };
}

function stackSvg(label, width, height, body) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="${escapeXml(label)}">
  <style>text { font-family: ${FONT}; }</style>
  ${body}
</svg>
`;
}

function featuredStackSvg() {
  const size = { height: 40, iconSize: 20, fontSize: 14 };
  let x = 0;
  const chips = FEATURED_STACK.map((key) => {
    const chip = stackChip(x, 0, key, size);
    x += chip.width + 8;
    return chip.svg;
  });
  return stackSvg(`Main stack: ${FEATURED_STACK.map((key) => SKILLS[key].name).join(", ")}`, x - 8, size.height, chips.join("\n  "));
}

async function gh(path) {
  const headers = { Accept: "application/vnd.github+json", "User-Agent": "pin-card-generator" };
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  const res = await fetch(`https://api.github.com/${path}`, { headers });
  if (!res.ok) throw new Error(`${path}: ${res.status}`);
  return res.json();
}

async function graphql(query, variables) {
  if (!process.env.GITHUB_TOKEN) throw new Error("GITHUB_TOKEN is required for the GraphQL API");
  const res = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.GITHUB_TOKEN}`, "User-Agent": "pin-card-generator" },
    body: JSON.stringify({ query, variables }),
  });
  const body = await res.json();
  if (!res.ok || body.errors) throw new Error(`graphql: ${res.status} ${JSON.stringify(body.errors ?? body)}`);
  return body.data;
}

const ACTIVE_PRS_QUERY = `query($login: String!, $cursor: String) {
  user(login: $login) {
    pullRequests(first: 100, states: [MERGED, OPEN], after: $cursor) {
      pageInfo { hasNextPage endCursor }
      nodes { title number state mergedAt repository { nameWithOwner isPrivate owner { login } } }
    }
  }
}`;

const CLOSED_PRS_QUERY = `query($login: String!, $cursor: String) {
  user(login: $login) {
    pullRequests(first: 50, states: CLOSED, after: $cursor) {
      pageInfo { hasNextPage endCursor }
      nodes {
        number
        repository { nameWithOwner isPrivate owner { login } }
        closed: timelineItems(itemTypes: CLOSED_EVENT, last: 1) { nodes { ... on ClosedEvent { actor { login } } } }
        references: timelineItems(itemTypes: CROSS_REFERENCED_EVENT, first: 10) {
          nodes {
            ... on CrossReferencedEvent {
              source {
                ... on PullRequest {
                  number merged
                  author { login }
                  repository { nameWithOwner }
                  mergeCommit { authors(first: 10) { nodes { user { login } } } }
                  commits(first: 50) { nodes { commit { authors(first: 3) { nodes { user { login } } } } } }
                }
              }
            }
          }
        }
      }
    }
  }
}`;

async function declinedPulls(contributions) {
  const excused = new Map(contributions.map(({ fullName, landedNumbers }) => [fullName.toLowerCase(), new Set(landedNumbers)]));
  const declined = [];
  const relanded = [];
  let cursor = null;
  do {
    const { pullRequests } = (await graphql(CLOSED_PRS_QUERY, { login: OWNER, cursor })).user;
    for (const { number, repository, closed, references } of pullRequests.nodes) {
      const key = repository.nameWithOwner.toLowerCase();
      const closer = closed.nodes[0]?.actor?.login;
      if (repository.isPrivate || repository.owner.login === OWNER) continue;
      if (excused.get(key)?.has(number)) continue;
      const url = `https://github.com/${repository.nameWithOwner}/pull/${number}`;
      const landedThrough = references.nodes
        .map(({ source }) => source)
        .filter((pull) => pull?.merged && pull.repository.nameWithOwner.toLowerCase() === key);
      const replacement = landedThrough.find((pull) => !isOwnPull(pull) && carriesOwnerCommits(pull));
      const [upstream, note] = adopted[key]?.[number] ?? [replacement?.number, "Commit carried forward"];
      if (upstream) relanded.push({ key, url, number, upstream, note });
      else if (closer !== OWNER && !NOT_DECLINED[key]?.[number] && !landedThrough.some(isOwnPull)) declined.push(url);
    }
    cursor = pullRequests.pageInfo.hasNextPage ? pullRequests.pageInfo.endCursor : null;
  } while (cursor);
  return { declined, relanded };
}

const isOwnPull = (pull) => pull.author?.login === OWNER;
const carriesOwnerCommits = (pull) =>
  pull.mergeCommit?.authors.nodes.some(({ user }) => user?.login === OWNER) ||
  pull.commits.nodes.some(({ commit }) => commit.authors.nodes.some(({ user }) => user?.login === OWNER));

const RECENT_PULLS = 3;
const newestFirst = (pulls) => pulls.sort((a, b) => b.mergedAt.localeCompare(a.mergedAt)).slice(0, RECENT_PULLS);

async function publicPullsByRepo() {
  const open = new Map();
  const pulls = new Map();
  let cursor = null;
  do {
    const { pullRequests } = (await graphql(ACTIVE_PRS_QUERY, { login: OWNER, cursor })).user;
    for (const { repository, title, number, state, mergedAt } of pullRequests.nodes) {
      const key = repository.nameWithOwner.toLowerCase();
      if (repository.isPrivate || repository.owner.login === OWNER) continue;
      const name = repository.nameWithOwner;
      if (state === "OPEN") open.set(name, [...(open.get(name) ?? []), number]);
      else pulls.set(key, [...(pulls.get(key) ?? []), { title, number, mergedAt }]);
    }
    cursor = pullRequests.pageInfo.hasNextPage ? pullRequests.pageInfo.endCursor : null;
  } while (cursor);
  return { mergedPulls: pulls, openPulls: Object.fromEntries([...open].sort(([a], [b]) => a.localeCompare(b))) };
}

async function fetchRepo({ owner, repo, ...card }) {
  const data = await gh(`repos/${owner}/${repo}`);
  return {
    ...card,
    fullName: data.full_name,
    description: data.description ?? "",
    language: data.language ?? "",
    stars: data.stargazers_count,
    forks: data.forks_count,
  };
}

async function avatarDataUri(owner) {
  const res = await fetch(`https://github.com/${owner}.png?size=80`);
  if (!res.ok) throw new Error(`${owner} avatar: ${res.status}`);
  const buf = Buffer.from(await res.arrayBuffer());
  return `data:${res.headers.get("content-type")};base64,${buf.toString("base64")}`;
}

async function landedCommits(owner, repo) {
  const commits = await gh(`repos/${owner}/${repo}/commits?author=${OWNER}&per_page=100`);
  return commits.map(({ commit }) => {
    const subject = commit.message.split("\n")[0];
    const landed = subject.match(/^(.*) \(#(\d+)\)$/);
    return { title: landed?.[1] ?? subject, ...(landed ? { number: Number(landed[2]) } : {}), mergedAt: commit.author.date };
  });
}

async function fetchContribution({ owner, repo, logo, countCommits = false }, mergedPulls) {
  const data = await gh(`repos/${owner}/${repo}`);
  if (data.private || data.owner.login === OWNER) throw new Error(`Expected a public external repository: ${data.full_name}`);
  const landed = countCommits ? await landedCommits(data.owner.login, data.name) : (mergedPulls.get(data.full_name.toLowerCase()) ?? []);
  const image = logo ? logoDataUri(logo) : await avatarDataUri(data.owner.login);
  return {
    fullName: data.full_name,
    stars: data.stargazers_count,
    prs: landed.length,
    pulls: newestFirst(landed.map(({ title, number, mergedAt }) => ({ title, number, mergedAt }))),
    image,
    landedNumbers: landed.flatMap(({ number }) => (number ? [number] : [])),
  };
}

const stackDir = fileURLToPath(new URL("./stack/", import.meta.url));
mkdirSync(stackDir, { recursive: true });
writeFileSync(`${stackDir}featured.svg`, featuredStackSvg());
console.log("Generated stack row");

const experienceDir = fileURLToPath(new URL("./experience/", import.meta.url));
mkdirSync(experienceDir, { recursive: true });
for (const job of EXPERIENCE) writeFileSync(`${experienceDir}${job.slug}.svg`, experienceCardSvg(job));
console.log(`Generated ${EXPERIENCE.length} experience cards`);

const results = await Promise.all(REPOS.map(fetchRepo));
const pinsDir = fileURLToPath(new URL("./pins/", import.meta.url));
mkdirSync(pinsDir, { recursive: true });
for (const data of results) {
  const svg = repoCardSvg(data);
  const filename = data.fullName.toLowerCase().replace("/", "-") + ".svg";
  writeFileSync(pinsDir + filename, svg);
}
console.log(`Generated ${results.length} pin cards`);

const { mergedPulls, openPulls } = await publicPullsByRepo();
const contributions = await Promise.all(CONTRIBUTIONS.map((contribution) => fetchContribution(contribution, mergedPulls)));
const { declined, relanded } = await declinedPulls(contributions);
const listed = new Map(contributions.map((contribution) => [contribution.fullName.toLowerCase(), contribution]));
if (listed.size !== contributions.length) throw new Error("Two configured repositories resolve to the same project");
const discoveredRepos = [...new Set([...mergedPulls.keys(), ...relanded.map(({ key }) => key)])]
  .filter((key) => !listed.has(key));
for (const key of discoveredRepos) {
  const [owner, repo] = key.split("/");
  const contribution = await fetchContribution({ owner, repo }, mergedPulls);
  contributions.push(contribution);
  listed.set(key, contribution);
}
for (const { key } of relanded) listed.get(key).prs += 1;
for (const { fullName, prs } of contributions) if (!prs) throw new Error(`No accepted changes found for ${fullName}`);
const landed = contributions.reduce((sum, { prs }) => sum + prs, 0);
for (const contribution of contributions) {
  delete contribution.landedNumbers;
  if (contribution.stars < featuredStars) continue;
  const { fullName } = contribution;
  const [name, detail] = highlights[fullName.toLowerCase()] ?? [fullName.split("/")[1]];
  contribution.featured = { name, detail };
}
contributions.sort((a, b) => b.stars - a.stars || a.fullName.localeCompare(b.fullName));
const contribDir = fileURLToPath(new URL("./contrib/", import.meta.url));
mkdirSync(contribDir, { recursive: true });
writeFileSync(`${contribDir}contributions.json`, `${JSON.stringify(contributions, null, 2)}\n`);
writeFileSync(`${contribDir}merge-rate.json`, `${JSON.stringify({ updatedOn: new Date().toISOString().slice(0, 10), landed, declined: declined.length, rate: Math.round((landed / (landed + declined.length)) * 100), declinedPulls: declined, openPulls, relandedPulls: relanded.map(({ url }) => url) }, null, 2)}\n`);
console.log(`Generated data for ${contributions.length} repos`);

const prLink = (repo, number) => `[#${number}](https://github.com/${repo}/pull/${number})`;
const acceptedTable = (projects) => [
  "| Repository | Stars | Accepted | Evidence |",
  "| --- | ---: | ---: | --- |",
  ...projects.map(({ fullName, prs, stars }) => {
    const key = fullName.toLowerCase();
    const evidence = [];
    if (mergedPulls.has(key)) evidence.push(`[Merged PRs](https://github.com/${fullName}/pulls?q=is%3Apr+is%3Amerged+author%3A${OWNER})`);
    if (key === "react/react-native") evidence.push(`[Imported commits](https://github.com/${fullName}/commits?author=${OWNER})`);
    for (const item of relanded.filter((pull) => pull.key === key)) evidence.push(prLink(fullName, item.upstream));
    return `| [${fullName}](https://github.com/${fullName}) | ${stars.toLocaleString("en-US")} | ${prs} | ${evidence.join(" · ")} |`;
  }),
  "",
];
const smaller = contributions.filter((project) => !project.featured);
const index = [
  "# Open source contributions",
  "",
  `I contributed ${landed} changes across ${contributions.length} repositories. Each original pull request counts once, including changes maintainers imported or merged through another pull request.`,
  "",
  "## Accepted changes",
  "",
  ...acceptedTable(contributions.filter((project) => project.featured)),
  ...(smaller.length ? [
    "<details>",
    `<summary>${smaller.length} more repositories</summary>`,
    "",
    ...acceptedTable(smaller),
    "</details>",
    "",
  ] : []),
  "## Changes merged through another PR",
  "",
  "| Repository | My PR | Merged PR | What carried over |",
  "| --- | --- | --- | --- |",
  ...relanded.map(({ key, number, upstream, note }) => {
    const { fullName } = listed.get(key);
    return `| ${fullName} | ${prLink(fullName, number)} | ${prLink(fullName, upstream)} | ${note} |`;
  }),
  "",
  "Meta imported my React Native fixes for [iOS resource bundles](https://github.com/react/react-native/commit/d45fc2d2895057cec5acbd857a2150d10b35a378) and [URL parameter sorting](https://github.com/react/react-native/commit/778fef746dd8bc6585b5c01556ab8c625ae0d967) directly.",
  "",
  "<details>",
  `<summary>${Object.values(openPulls).flat().length} open pull requests</summary>`,
  "",
  ...Object.entries(openPulls).map(([repo, numbers]) => `- **${repo}** ${numbers.map((n) => prLink(repo, n)).join(" · ")}`),
  "",
  "</details>",
  "",
  "## Other contributions",
  "",
  "These are separate from the accepted PR count.",
  "",
  "- [Listening for Cursor](https://github.com/ListeningApp/listening-cursor-plugin/commit/ac9a26c32c2e344c0bb070d06270a1d86bcdcf28) was a direct commit that added the plugin.",
  "- [oRPC](https://github.com/middleapi/orpc/pull/2617) credited my report about how OpenAPI encodes sets in query strings.",
  "- I shared a [reproduction for e2e](https://github.com/e2e-inc/e2e/pull/873) that showed why wait times grew after replay.",
  "- [Effect](https://github.com/Effect-TS/effect/pull/8470) adopted a different fix for string lengths in exported JSON Schema.",
  "",
  "## Personal repositories",
  "",
  ...(await gh(`users/${OWNER}/repos?type=owner&sort=created&per_page=100`))
    .filter((repo) => !repo.private && !repo.fork && repo.created_at >= "2026-01-01")
    .map(({ name, html_url }) => `- [${name}](${html_url})`),
  "",
  `[All public repositories](https://github.com/${OWNER}?tab=repositories)`,
  "",
];
writeFileSync(`${contribDir}README.md`, index.join("\n"));
