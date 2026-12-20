import sharp from "sharp";

export async function readReceipt(entry: FormDataEntryValue | null) {
  if (entry === null || (typeof entry !== "string" && entry.size === 0)) return {};
  if (typeof entry === "string" || entry.size > 5 * 1024 * 1024) {
    return { error: "Choose a receipt photo up to 5 MB." };
  }
  try {
    const photo = sharp(await entry.arrayBuffer(), { limitInputPixels: 32_000_000 });
    const { format, pages } = await photo.metadata();
    if (!["jpeg", "png", "webp"].includes(format) || (pages && pages > 1)) {
      return { error: "Choose a still JPG, PNG or WebP photo." };
    }
    const bytes = await photo.rotate().resize(2200, 3000, { fit: "inside", withoutEnlargement: true })
      .flatten({ background: "white" }).webp({ quality: 88 }).toBuffer();
    return { image: new Uint8Array(bytes) };
  } catch {
    return { error: "Could not read this receipt. Try a smaller JPG, PNG or WebP." };
  }
}
