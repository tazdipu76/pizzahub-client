// Image uploads go through the authenticated Express endpoint
// (POST /api/uploads/image) so the ImgBB API key stays server-only.

export function isValidImageUrl(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

// MIME types the server/ImgBB accepts (mirrors the Express multer filter).
const UPLOADABLE_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
]);

const MAX_DIMENSION = 1400;
const PASSTHROUGH_MAX_BYTES = 900 * 1024;

// Validate + normalize an image before upload: phone photos are often
// 3-8 MB (over the server/host limits) or HEIC/AVIF (unsupported). Small
// already-supported files pass through untouched; everything else is
// decoded and re-encoded as a bounded JPEG. Throws a clear, user-facing
// message when the browser cannot decode the image at all — callers should
// run this *before* creating an account/submitting so the failure is
// visible up front instead of silently dropping the image.
export async function prepareImageForUpload(file: File): Promise<File> {
  if (!file.type.startsWith("image/")) {
    throw new Error("Please choose an image file.");
  }
  if (UPLOADABLE_TYPES.has(file.type) && file.size <= PASSTHROUGH_MAX_BYTES) {
    return file;
  }

  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    throw new Error(
      "This image format is not supported by your browser. Please use a JPEG, PNG or WebP image.",
    );
  }

  try {
    const scale = Math.min(
      1,
      MAX_DIMENSION / Math.max(bitmap.width, bitmap.height),
    );
    const width = Math.max(1, Math.round(bitmap.width * scale));
    const height = Math.max(1, Math.round(bitmap.height * scale));

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return file;
    ctx.drawImage(bitmap, 0, 0, width, height);

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/jpeg", 0.85),
    );
    if (!blob) return file;
    return new File([blob], "image.jpg", { type: "image/jpeg" });
  } finally {
    bitmap.close();
  }
}
