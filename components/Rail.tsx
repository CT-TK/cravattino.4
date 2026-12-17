"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowIcon } from "./Icons";

export default function Rail({ title, labels, action, children, headingId }: { title: string; labels: { prev: string; next: string }; action?: ReactNode; children: ReactNode; headingId: string }) {
  const track = useRef<HTMLUListElement>(null);
  const [edge, setEdge] = useState({ start: true, end: false });

  const update = () => {
    const el = track.current;
    if (!el) return;
    const x = Math.abs(el.scrollLeft);
    setEdge({ start: x < 4, end: x + el.clientWidth >= el.scrollWidth - 4 });
  };

  useEffect(() => {
    update();
    const el = track.current;
    el?.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      el?.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  const go = (d: 1 | -1) => {
    const el = track.current;
    if (!el) return;
    const rtl = getComputedStyle(el).direction === "rtl" ? -1 : 1;
    el.scrollBy({ left: d * rtl * el.clientWidth * 0.9, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };

  return (
    <section className="section rail" aria-labelledby={headingId}>
      <div className="wrap section-head">
        <h2 id={headingId}>{title}</h2>
        <div className="controls">
          {action}
          <button type="button" className="rail-btn" onClick={() => go(-1)} disabled={edge.start} aria-label={labels.prev}><ArrowIcon dir="prev" /></button>
          <button type="button" className="rail-btn" onClick={() => go(1)} disabled={edge.end} aria-label={labels.next}><ArrowIcon dir="next" /></button>
        </div>
      </div>
      <ul className="rail-track" ref={track}>{children}</ul>
    </section>
  );
}
