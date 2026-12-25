import { randomUUID } from "node:crypto";
import { existsSync } from "node:fs";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

export const MEDIA_UPLOAD_URL_PREFIX = "/api/storage/uploads/";
const moduleDirectory = dirname(fileURLToPath(import.meta.url));

function findWorkspaceRoot(startDirectory: string): string {
  let current = startDirectory;
  while (true) {
    if (existsSync(resolve(current, "pnpm-workspace.yaml"))) return current;
    const parent = dirname(current);
    if (parent === current) break;
    current = parent;
  }
  return resolve(process.cwd());
}

export const MEDIA_UPLOAD_DIRECTORY = resolve(findWorkspaceRoot(moduleDirectory), "image/uploads");
export const MAX_IMAGE_UPLOAD_BYTES = 12 * 1024 * 1024;
export const MAX_VIDEO_UPLOAD_BYTES = 100 * 1024 * 1024;

const mediaTypes = {
  "image/jpeg": { extension: "jpg", maxBytes: MAX_IMAGE_UPLOAD_BYTES },
  "image/png": { extension: "png", maxBytes: MAX_IMAGE_UPLOAD_BYTES },
  "image/webp": { extension: "webp", maxBytes: MAX_IMAGE_UPLOAD_BYTES },
  "image/avif": { extension: "avif", maxBytes: MAX_IMAGE_UPLOAD_BYTES },
  "image/gif": { extension: "gif", maxBytes: MAX_IMAGE_UPLOAD_BYTES },
  "video/mp4": { extension: "mp4", maxBytes: MAX_VIDEO_UPLOAD_BYTES },
  "video/webm": { extension: "webm", maxBytes: MAX_VIDEO_UPLOAD_BYTES },
  "video/ogg": { extension: "ogv", maxBytes: MAX_VIDEO_UPLOAD_BYTES },
  "video/quicktime": { extension: "mov", maxBytes: MAX_VIDEO_UPLOAD_BYTES },
} as const;

const managedFilenamePattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(?:jpg|png|webp|avif|gif|mp4|webm|ogv|mov)$/i;

export type SupportedMediaType = keyof typeof mediaTypes;

export function getMediaUploadPolicy(contentType: string) {
  return Object.hasOwn(mediaTypes, contentType)
    ? mediaTypes[contentType as SupportedMediaType]
    : undefined;
}

export function getManagedMediaType(filename: string): SupportedMediaType | undefined {
  if (!managedFilenamePattern.test(filename)) return undefined;
  const extension = filename.slice(filename.lastIndexOf(".") + 1).toLowerCase();
  const typeByExtension: Record<string, SupportedMediaType> = {
    jpg: "image/jpeg",
    png: "image/png",
    webp: "image/webp",
    avif: "image/avif",
    gif: "image/gif",
    mp4: "video/mp4",
    webm: "video/webm",
    ogv: "video/ogg",
    mov: "video/quicktime",
  };
  return typeByExtension[extension];
}

export function hasExpectedMediaSignature(data: Buffer, contentType: SupportedMediaType): boolean {
  const startsWith = (...bytes: number[]) => data.subarray(0, bytes.length).equals(Buffer.from(bytes));
  const isoBmffBrand = data.length >= 12 && data.subarray(4, 8).toString("ascii") === "ftyp"
    ? data.subarray(8, 12).toString("ascii")
    : "";

  switch (contentType) {
    case "image/jpeg":
      return startsWith(0xff, 0xd8, 0xff);
    case "image/png":
      return startsWith(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a);
    case "image/webp":
      return data.length >= 12
        && data.subarray(0, 4).toString("ascii") === "RIFF"
        && data.subarray(8, 12).toString("ascii") === "WEBP";
    case "image/avif":
      return isoBmffBrand === "avif" || isoBmffBrand === "avis";
    case "image/gif":
      return data.subarray(0, 6).toString("ascii") === "GIF87a"
        || data.subarray(0, 6).toString("ascii") === "GIF89a";
    case "video/mp4":
      return Boolean(isoBmffBrand && isoBmffBrand !== "qt  ");
    case "video/quicktime":
      return isoBmffBrand === "qt  ";
    case "video/webm":
      return startsWith(0x1a, 0x45, 0xdf, 0xa3);
    case "video/ogg":
      return data.subarray(0, 4).toString("ascii") === "OggS";
  }
}

export async function saveUploadedMedia(
  data: Buffer,
  contentType: SupportedMediaType,
): Promise<string> {
  const policy = mediaTypes[contentType];
  const filename = `${randomUUID()}.${policy.extension}`;
  await mkdir(MEDIA_UPLOAD_DIRECTORY, { recursive: true });
  await writeFile(resolve(MEDIA_UPLOAD_DIRECTORY, filename), data, { flag: "wx", mode: 0o644 });
  return `${MEDIA_UPLOAD_URL_PREFIX}${filename}`;
}

function collectManagedMediaFilenames(value: unknown, filenames = new Set<string>()): Set<string> {
  if (typeof value === "string" && value.startsWith(MEDIA_UPLOAD_URL_PREFIX)) {
    const filename = value.slice(MEDIA_UPLOAD_URL_PREFIX.length).split(/[?#]/, 1)[0];
    if (getManagedMediaType(filename)) filenames.add(filename);
  } else if (Array.isArray(value)) {
    value.forEach((item) => collectManagedMediaFilenames(item, filenames));
  } else if (typeof value === "object" && value !== null) {
    Object.values(value).forEach((item) => collectManagedMediaFilenames(item, filenames));
  }
  return filenames;
}

export async function removeReplacedMediaFiles(previousContent: unknown, nextContent: unknown): Promise<string[]> {
  const stillUsed = collectManagedMediaFilenames(nextContent);
  const noLongerUsed = [...collectManagedMediaFilenames(previousContent)]
    .filter((filename) => !stillUsed.has(filename));
  const failed: string[] = [];

  for (const filename of noLongerUsed) {
    try {
      await unlink(resolve(MEDIA_UPLOAD_DIRECTORY, filename));
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== "ENOENT") failed.push(filename);
    }
  }
  return failed;
}
