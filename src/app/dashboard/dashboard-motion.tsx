"use client";

import { useEffect, useRef, type ReactNode } from "react";

export function DashboardMotion({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const panel = root.current;
    if (!panel || !("IntersectionObserver" in window)) return;
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add("in-view");
        observer.unobserve(entry.target);
      }
    });
    function watch() {
      observer.disconnect();
      if (preference.matches) return;
      panel
        ?.querySelectorAll(":scope > section, :scope > div > section, .overview-stats > a, [data-chart]")
        .forEach((element) => {
          if (!element.classList.contains("in-view")) observer.observe(element);
        });
    }
    watch();
    preference.addEventListener("change", watch);
    return () => {
      preference.removeEventListener("change", watch);
      observer.disconnect();
    };
  }, [children]);

  return (
    <div ref={root} className="dashboard-content mx-auto max-w-7xl space-y-5 px-4 pt-5 sm:px-8 sm:pt-7">
      {children}
    </div>
  );
}
