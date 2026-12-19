export class QuotaError extends Error {}

const ENDPOINT = "https://api.mymemory.translated.net/get";
const MAX_BYTES = 450; // سقف سرویس ۵۰۰ بایت است؛ کمی حاشیه می‌گذاریم
const CONCURRENCY = 3;

const encoder = new TextEncoder();
const byteLen = (s: string) => encoder.encode(s).length;

// یک خط را به تکه‌های کمتر از حد مجاز می‌شکند (اول با جمله، در نهایت با کاراکتر)
function chunkLine(line: string): string[] {
  if (byteLen(line) <= MAX_BYTES) return [line];

  const pieces: string[] = [];
  for (const sentence of line.split(/(?<=[.!?؟…])\s+/u)) {
    if (byteLen(sentence) <= MAX_BYTES) {
      pieces.push(sentence);
      continue;
    }
    let part = "";
    for (const ch of sentence) {
      if (byteLen(part + ch) > MAX_BYTES) {
        pieces.push(part);
        part = "";
      }
      part += ch;
    }
    if (part) pieces.push(part);
  }

  // جمله‌های کوتاه را تا حد مجاز به هم می‌چسبانیم تا تعداد درخواست کم شود
  const chunks: string[] = [];
  let cur = "";
  for (const p of pieces) {
    const joined = cur ? `${cur} ${p}` : p;
    if (byteLen(joined) <= MAX_BYTES) {
      cur = joined;
    } else {
      if (cur) chunks.push(cur);
      cur = p;
    }
  }
  if (cur) chunks.push(cur);
  return chunks;
}

// سرویس گاهی کاراکترها را به صورت HTML entity برمی‌گرداند
export function decodeEntities(s: string) {
  return s
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&");
}

async function translateChunk(text: string, from: string, to: string) {
  const params = new URLSearchParams({ q: text, langpair: `${from}|${to}` });
  const email = process.env.MYMEMORY_EMAIL;
  if (email) params.set("de", email);

  const res = await fetch(`${ENDPOINT}?${params}`, {
    cache: "no-store",
    signal: AbortSignal.timeout(15_000),
  });

  if (res.status === 429) throw new QuotaError();
  if (!res.ok) throw new Error(`MyMemory HTTP ${res.status}`);

  const json = await res.json();
  const out = String(json?.responseData?.translatedText ?? "");

  // وقتی سهمیه تمام شود، سرویس یک پیام هشدار به‌جای ترجمه برمی‌گرداند
  if (json?.quotaFinished || /^MYMEMORY WARNING/i.test(out)) {
    throw new QuotaError();
  }
  if (Number(json?.responseStatus) !== 200) {
    throw new Error(String(json?.responseDetails || "MyMemory error"));
  }
  return decodeEntities(out);
}

export async function translateText(
  text: string,
  from: string,
  to: string
): Promise<string> {
  const lines = text.replace(/\r\n/g, "\n").split("\n");

  const tasks: { li: number; ci: number; text: string }[] = [];
  lines.forEach((line, li) => {
    if (!line.trim()) return; // خط خالی همان‌طور حفظ می‌شود
    chunkLine(line.trim()).forEach((chunk, ci) =>
      tasks.push({ li, ci, text: chunk })
    );
  });

  const out: string[][] = lines.map(() => []);
  let next = 0;
  let failure: unknown = null;

  async function worker() {
    while (!failure && next < tasks.length) {
      const task = tasks[next++];
      try {
        out[task.li][task.ci] = await translateChunk(task.text, from, to);
      } catch (e) {
        failure = failure ?? e;
      }
    }
  }

  await Promise.all(
    Array.from({ length: Math.min(CONCURRENCY, tasks.length) }, worker)
  );
  if (failure) throw failure;

  return out.map((parts) => parts.join(" ")).join("\n");
}

