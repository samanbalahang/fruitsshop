import { decodeEntities, translateText } from "./mymemory";
const SKIP_TAGS = new Set(["script", "style", "code", "pre"]); // محتوای این تگ‌ها ترجمه نمی‌شود
const CONCURRENCY = 3;

const decode = (s: string) => decodeEntities(s.replace(/&nbsp;/g, "\u00a0"));
const escapeText = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export async function translateHtml(
  html: string,
  from: string,
  to: string
): Promise<string> {
  // اندیس‌های فرد = تگ، اندیس‌های زوج = متن
  const parts = html.split(/(<[^>]+>)/);
  const jobs: { index: number; lead: string; core: string; trail: string }[] = [];
  let skip = 0;

  parts.forEach((part, index) => {
    if (index % 2 === 1) {
      const m = /^<(\/?)([a-z][a-z0-9]*)/i.exec(part);
      if (m && SKIP_TAGS.has(m[2].toLowerCase())) {
        if (m[1]) skip = Math.max(0, skip - 1);
        else if (!part.endsWith("/>")) skip++;
      }
      return;
    }

    if (skip > 0 || !part.trim()) return;

    const text = decode(part);
    const match = /^(\s*)([\s\S]*?)(\s*)$/.exec(text);
    if (!match) return;
    const [, lead, core, trail] = match;

    // متن بدون حرف (عدد، علامت، فاصله) ترجمه نمی‌شود
    if (!/\p{L}/u.test(core)) return;

    jobs.push({ index, lead, core, trail });
  });

  let next = 0;
  let failure: unknown = null;

  async function worker() {
    while (!failure && next < jobs.length) {
      const job = jobs[next++];
      try {
        const translated = await translateText(job.core, from, to);
        parts[job.index] = job.lead + escapeText(translated) + job.trail;
      } catch (e) {
        failure = failure ?? e;
      }
    }
  }

  await Promise.all(
    Array.from({ length: Math.min(CONCURRENCY, jobs.length) }, worker)
  );
  if (failure) throw failure;

  return parts.join("");
}

