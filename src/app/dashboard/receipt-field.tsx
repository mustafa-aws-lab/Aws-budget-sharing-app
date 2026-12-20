"use client";

import { Paperclip } from "lucide-react";

export function ReceiptField({ attached = false }: { attached?: boolean }) {
  return (
    <div className="rounded-xl border border-dashed border-[#a2b8ab] bg-[#f7faf6] p-3 text-sm text-[#284b39]">
      <label className="block">
        <span className="flex items-center gap-2 font-semibold"><Paperclip size={16}/>{attached ? "Replace receipt" : "Attach receipt"} (optional)</span>
        <span className="mt-1 block text-xs">JPG, PNG or WebP up to 5 MB · Shared with your household</span>
        <input type="file" name="receipt" accept="image/jpeg,image/png,image/webp"
          className="mt-2 block w-full text-xs file:mr-2 file:cursor-pointer file:rounded-lg file:bg-[#deecdf] file:px-3 file:py-2 file:font-semibold"
          onChange={({ currentTarget: input }) => {
            const file = input.files?.[0];
            input.setCustomValidity(file && file.size > 5242880 ? "Choose a photo up to 5 MB." : "");
            input.reportValidity();
          }} />
      </label>
      {attached && <label className="mt-2 flex items-center gap-2"><input type="checkbox" name="removeReceipt"/> Remove current receipt</label>}
    </div>
  );
}
