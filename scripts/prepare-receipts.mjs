import { copyFile, mkdir } from "node:fs/promises";

const folder = "public/receipt-reader";
await mkdir(folder, { recursive: true });
for (const [source, name] of [
  ["tesseract.js/dist/worker.min.js", "worker.min.js"],
  ["tesseract.js/dist/worker.min.js.LICENSE.txt", "worker.min.js.LICENSE.txt"],
  ["tesseract.js/LICENSE.md", "engine-license.txt"],
  ["tesseract.js-core/LICENSE", "core-license.txt"],
  ["tesseract.js-core/tesseract-core-lstm.wasm.js", "core.wasm.js"],
  ["@tesseract.js-data/eng/4.0.0_best_int/eng.traineddata.gz", "eng.traineddata.gz"],
]) {
  await copyFile("node_modules/" + source, folder + "/" + name);
}
