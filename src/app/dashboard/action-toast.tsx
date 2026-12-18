"use client";
import { useEffect, useState } from "react";

export function ActionToast({ message, eventKey }: { message: string | null; eventKey?: unknown }) {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    if (!message) return;
    const frame = window.requestAnimationFrame(() => setVisible(true));
    const timeout = window.setTimeout(() => setVisible(false), 3500);
    return () => { window.cancelAnimationFrame(frame); window.clearTimeout(timeout); };
  }, [message, eventKey]);
  return visible && message ? <div role="status" className="fixed bottom-4 right-4 z-50 max-w-sm rounded-2xl bg-[#214b38] px-5 py-3 text-sm font-semibold text-white shadow-lg">{message}</div> : null;
}
