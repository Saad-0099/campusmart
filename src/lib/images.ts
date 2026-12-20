// Saves uploaded product images: in Vercel Blob (online storage) on the live site,
// and in the local "uploads" folder on your own computer. Vercel does not allow saving files on its servers.
import { randomUUID } from "node:crypto";
import { mkdir, readFile, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { del, put } from "@vercel/blob";
import { log } from "./log";

export const MAX_IMAGES = 5;
const MAX_BYTES = 4 * 1024 * 1024; // 4 MB
const online = Boolean(process.env.VERCEL || process.env.BLOB_READ_WRITE_TOKEN); // Vercel sets VERCEL=1
const folder = path.join(process.cwd(), "uploads");
const VALID_NAME = /^[\w-]+\.(jpg|png|webp)$/; // no slashes, so nobody can read other folders
const contentTypes = { jpg: "image/jpeg", png: "image/png", webp: "image/webp" };
type ImageType = keyof typeof contentTypes;

// The first bytes show the real type. The file name and type sent by the browser can be fake.
function imageType(bytes: Buffer): ImageType | undefined {
  if (bytes.subarray(0, 3).toString("hex") === "ffd8ff") return "jpg";
  if (bytes.subarray(0, 8).toString("hex") === "89504e470d0a1a0a") return "png";
  if (bytes.toString("latin1", 0, 4) === "RIFF" && bytes.toString("latin1", 8, 12) === "WEBP") return "webp";
  return undefined;
}

export async function saveImage(file: FormDataEntryValue | null): Promise<{ url: string } | { error: string }> {
  if (!(file instanceof File) || file.size === 0) return { error: "Choose an image first" };
  if (file.size > MAX_BYTES) return { error: "The image can be at most 4 MB" };

  const bytes = Buffer.from(await file.arrayBuffer());
  const type = imageType(bytes);
  if (!type) return { error: "Only JPG, PNG and WebP images are allowed" };
  const name = `${randomUUID()}.${type}`; // our own name, never the name from the user

  try {
    if (online) {
      const blob = await put(name, bytes, { access: "public", contentType: contentTypes[type] });
      return { url: blob.url };
    }
    await mkdir(folder, { recursive: true });
    await writeFile(path.join(folder, name), bytes);
    return { url: `/api/uploads/${name}` };
  } catch (error) {
    log("error", "image upload failed", { reason: String(error) }); // the exact reason is in the server logs
    return { error: "The photo could not be saved. Please try again later." };
  }
}

// Only for images in the local folder
export async function readImage(name: string) {
  const type = name.match(VALID_NAME)?.[1] as ImageType | undefined;
  if (!type) return undefined;
  const bytes = await readFile(path.join(folder, name)).catch(() => undefined); // undefined = does not exist
  return bytes && { bytes, contentType: contentTypes[type] };
}

export async function deleteImage(url: string) {
  if (url.startsWith("https://")) return del(url);
  const name = path.basename(url);
  if (VALID_NAME.test(name)) await unlink(path.join(folder, name)).catch(() => {});
}
