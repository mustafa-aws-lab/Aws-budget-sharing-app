import { expect, test } from "vitest";
import sharp from "sharp";
import { readReceipt } from "./receipt";

test("receipt is optional", async () => {
  expect(await readReceipt(null)).toEqual({});
  expect(await readReceipt(new File([], "blob"))).toEqual({});
  expect(await readReceipt(new File([], ""))).toEqual({});
});

test("rejects non-images, disguised files and oversized uploads", async () => {
  for (const entry of ["photo", new File(["not a photo"], "bad.jpg", { type: "image/jpeg" }),
    new File([new Uint8Array(5242881)], "large.png")]) {
    expect((await readReceipt(entry)).error).toBeTruthy();
  }
});

test("normalizes receipt photos and drops embedded metadata", async () => {
  const input = await sharp({ create: { width: 2300, height: 100, channels: 3, background: "white" } })
    .withMetadata().jpeg().toBuffer();
  const { image } = await readReceipt(new File([new Uint8Array(input)], "receipt.jpg"));
  expect(image).toBeDefined();
  const info = await sharp(image).metadata();
  expect(info.format).toBe("webp");
  expect(info.width).toBe(2200);
  expect(info.exif).toBeUndefined();
});
