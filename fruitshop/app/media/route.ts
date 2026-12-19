import { readFile } from "fs/promises";
import path from "path";
import { IMAGE_TYPES, UPLOAD_DIR } from "@/lib/uploads";

const FOLDER_RE = /^[a-z0-9-]+$/;
const FILE_RE = /^[a-f0-9-]{36}\.(jpg|png|webp|gif|avif)$/;

export async function GET(
  _request: Request,
  ctx: { params: Promise<{ path: string[] }> }
) {
  const { path: parts } = await ctx.params;

  // فقط مسیرهای دقیقاً از شکل «پوشه/فایل» قابل قبول‌اند (جلوگیری از خواندن فایل‌های دیگر)
  if (
    parts.length !== 2 ||
    !FOLDER_RE.test(parts[0]) ||
    !FILE_RE.test(parts[1])
  ) {
    return new Response("Not found", { status: 404 });
  }

  try {
    const data = await readFile(path.join(UPLOAD_DIR, parts[0], parts[1]));
    const ext = parts[1].split(".").pop() as string;

    return new Response(new Uint8Array(data), {
      headers: {
        "Content-Type": IMAGE_TYPES[ext],
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}