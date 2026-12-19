import { randomUUID } from "crypto";
import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { getSession } from "@/lib/session";
import { detectImageExt, MAX_IMAGE_BYTES, UPLOAD_DIR } from "@/lib/uploads";

// قالب خطا مطابق انتظار CKEditor
const fail = (message: string, status: number) =>
  Response.json({ error: { message } }, { status });

export async function POST(request: Request) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") return fail("Unauthorized", 401);

  const form = await request.formData();
  // ImagePicker فیلد «file» و CKEditor فیلد «upload» می‌فرستد
  const file = form.get("file") ?? form.get("upload");

  if (!(file instanceof File)) return fail("No file", 400);
  if (file.size > MAX_IMAGE_BYTES) {
    return fail("Image is too large (max 5 MB)", 413);
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const ext = detectImageExt(buffer);
  if (!ext) {
    return fail("Unsupported image type (JPG, PNG, WebP, GIF, AVIF)", 415);
  }

  const name = `${randomUUID()}.${ext}`;
  const dir = path.join(UPLOAD_DIR, "pages");
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, name), buffer);

  return Response.json({ url: `/media/pages/${name}` });
}

