import { useEffect } from "react";

// Animate only on entry. Content stays visible with scripting or motion disabled.
export function useScrollMotion(route: string) {
  useEffect(() => {
    const root = document.querySelector("main");
    if (!root || !("IntersectionObserver" in window)) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const elements = root.querySelectorAll<HTMLElement>(
      ".entries > a, .questions details, .cards > .card, .sectors > div, .prose li"
    );
    const observer = new IntersectionObserver(entries => {
      let offset = 0;
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const el = entry.target as HTMLElement;
        observer.unobserve(el);
        if (reduced.matches || entry.boundingClientRect.top < 0) continue;
        el.style.setProperty("--stagger", Math.min(offset++, 4) * 70 + "ms");
        el.classList.add("arrive");
      }
    }, {rootMargin:"0px 0px -3% 0px"});
    elements.forEach(el => observer.observe(el));
    return () => {
      observer.disconnect();
      elements.forEach(el => el.classList.remove("arrive"));
    };
  }, [route]);
}
