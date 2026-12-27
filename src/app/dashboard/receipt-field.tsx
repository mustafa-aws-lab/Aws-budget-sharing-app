"use client";

import { useEffect, useRef, useState } from "react";
import { receiptTotal } from "@/lib/receipt-total";
import { Paperclip } from "lucide-react";

export function ReceiptField({ attached = false }: { attached?: boolean }) {
  const [photo, setPhoto] = useState<File | null>(null);
  const [reading, setReading] = useState(false);
  const [hint, setHint] = useState("");
  const [amount, setAmount] = useState<string | null>(null);

  const inputRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const input = inputRef.current;
    const form = input?.form;
    function reset() {
      input?.setCustomValidity("");
      setPhoto(null);
      setAmount(null);
      setHint("");
    }
    form?.addEventListener("reset", reset);
    return () => form?.removeEventListener("reset", reset);
  }, []);

  async function scan() {
    if (!photo || reading) return;
    setReading(true);
    setHint("Reading receipt on this device…");
    try {
      const { createWorker, OEM } = await import("tesseract.js");
      const root = window.location.origin + "/receipt-reader";
      const worker = await createWorker("eng", OEM.LSTM_ONLY, {
        workerPath: root + "/worker.min.js",
        corePath: root + "/core.wasm.js",
        langPath: root,
        workerBlobURL: false,
      });
      try {
        const { data } = await worker.recognize(photo);
        if (inputRef.current?.files?.[0] !== photo) return;
        const total = receiptTotal(data.text);
        setAmount(total);
        setHint(total ? "Check the suggested total before saving." : "No clear total found. Enter it manually.");
      } finally {
        await worker.terminate();
      }
    } catch {
      setHint("Could not scan this image. You can still attach it and enter the total.");
    } finally {
      setReading(false);
    }
  }

  return (
    <div className="rounded-xl border border-dashed border-[#a2b8ab] bg-[#f7faf6] p-3 text-sm text-[#284b39]">
      <label className="block">
        <span className="flex items-center gap-2 font-semibold">
          <Paperclip size={16} />
          {attached ? "Replace receipt" : "Attach receipt"} (optional)
        </span>
        <span className="mt-1 block text-xs">JPG, PNG or WebP up to 5 MB · Shared with your household</span>
        <input
          ref={inputRef}
          type="file"
          name="receipt"
          accept="image/jpeg,image/png,image/webp"
          className="mt-2 block w-full text-xs file:mr-2 file:cursor-pointer file:rounded-lg file:bg-[#deecdf] file:px-3 file:py-2 file:font-semibold"
          onChange={({ currentTarget: input }) => {
            const file = input.files?.[0];
            input.setCustomValidity(file && file.size > 5242880 ? "Choose a photo up to 5 MB." : "");
            setPhoto(input.validity.valid && file ? file : null);
            setHint("");
            setAmount(null);
            input.reportValidity();
          }}
        />
      </label>
      {photo && (
        <div className="mt-2">
          <button
            type="button"
            disabled={reading}
            onClick={scan}
            className="rounded-lg border border-[#94ad98] px-3 py-2 font-semibold"
          >
            {reading ? "Scanning…" : "Scan total"}
          </button>
          {amount && (
            <button
              type="button"
              className="ms-2 rounded-lg bg-[#204936] px-3 py-2 text-white"
              onClick={(event) => {
                const form = event.currentTarget.form;
                const field = form?.elements.namedItem("amount");
                if (field instanceof HTMLInputElement) {
                  field.value = amount;
                  field.focus();
                }
              }}
            >
              Use {amount}
            </button>
          )}
          <p role="status" className="mt-1 text-xs">
            {hint}
          </p>
        </div>
      )}
      {attached && (
        <label className="mt-2 flex items-center gap-2">
          <input type="checkbox" name="removeReceipt" /> Remove current receipt
        </label>
      )}
    </div>
  );
}
