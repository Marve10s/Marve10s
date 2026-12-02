import { Redis } from "@upstash/redis";

const redis = Redis.fromEnv();
const KEY = "views:Marve10s";
const DIGIT_WIDTH = 8.4;
const COMMA_WIDTH = 3.8;
const LABEL_WIDTH = 37;
const FONT = "-apple-system, 'Segoe UI', Helvetica, Arial, sans-serif";
const EYE = '<path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"/><circle cx="12" cy="12" r="3"/>';

const badge = (count: number) => {
  const number = count.toLocaleString("en-US");
  const numberWidth = [...number].reduce((sum, char) => sum + (char === "," ? COMMA_WIDTH : DIGIT_WIDTH), 0);
  const labelX = 40 + numberWidth + 5;
  const width = Math.ceil(labelX + LABEL_WIDTH + 16);
  const label = `${number} profile views`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="36" viewBox="0 0 ${width} 36" role="img" aria-label="${label}"><title>${label}</title>
<rect x="0.5" y="0.5" width="${width - 1}" height="35" rx="8" fill="#1B0B2E" stroke="#3F2763"/>
<g transform="translate(16,10) scale(0.667)"><g fill="none" stroke="#FFF1DC" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${EYE}</g></g>
<text x="40" y="23" font-family="${FONT}" font-size="14" font-weight="700" fill="#FF5FAE" textLength="${numberWidth.toFixed(1)}" lengthAdjust="spacing">${number}</text>
<text x="${labelX.toFixed(1)}" y="23" font-family="${FONT}" font-size="14" font-weight="500" fill="#FFF1DC" textLength="${LABEL_WIDTH}" lengthAdjust="spacing">views</text>
</svg>`;
};

export async function GET(request: Request) {
  const peek = new URL(request.url).searchParams.has("peek");
  const count = peek ? ((await redis.get<number>(KEY)) ?? 0) : await redis.incr(KEY);
  return new Response(badge(count), {
    headers: {
      "content-type": "image/svg+xml; charset=utf-8",
      "cache-control": "max-age=0, no-cache, no-store, must-revalidate",
    },
  });
}
