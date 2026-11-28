"use client";
// Eased wheel scrolling for mouse and trackpad users (dependency-free).
// Wheel input moves a target position; each frame the page glides toward it.
// Left native: touch devices, reduced-motion users, pinch-zoom, sideways
// gestures, inner scroll areas (textarea, menus) and locked-body states.
import { useEffect } from "react";
import { usePathname } from "next/navigation";

const EASE = 0.12; // share of the remaining distance covered per 60fps frame
const LINE_HEIGHT = 40; // px per "line" for wheel events reported in lines

// True if an element between the event target and <body> can still scroll in
// the wheel's direction, so the wheel belongs to that element instead.
function canScrollInside(node, deltaY) {
  let el = node instanceof Element ? node : null;
  while (el && el !== document.body && el !== document.documentElement) {
    const { overflowY } = getComputedStyle(el);
    if ((overflowY === "auto" || overflowY === "scroll") && el.scrollHeight > el.clientHeight + 1) {
      const atTop = el.scrollTop <= 0;
      const atBottom = el.scrollTop + el.clientHeight >= el.scrollHeight - 1;
      if ((deltaY < 0 && !atTop) || (deltaY > 0 && !atBottom)) return true;
    }
    el = el.parentElement;
  }
  return false;
}

export default function SmoothScroll() {
  const pathname = usePathname();

  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches) return undefined;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;

    const root = document.documentElement;
    const maxScroll = () => root.scrollHeight - window.innerHeight;
    let target = window.scrollY;
    let current = target;
    let frame = 0;
    let last = 0;

    const stop = () => {
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
    };

    const tick = (time) => {
      const dt = last ? Math.min(time - last, 64) : 16.7;
      last = time;
      // Frame-rate independent easing.
      current += (target - current) * (1 - Math.pow(1 - EASE, dt / 16.7));
      if (Math.abs(target - current) < 0.5) current = target;
      // "instant" so the CSS scroll-behavior: smooth (kept for anchor links) does not interfere.
      window.scrollTo({ top: current, behavior: "instant" });
      frame = current === target ? 0 : requestAnimationFrame(tick);
    };

    const onWheel = (event) => {
      if (event.ctrlKey || event.defaultPrevented) return; // pinch-zoom or handled elsewhere
      if (Math.abs(event.deltaX) > Math.abs(event.deltaY)) return; // sideways swipe
      if (document.body.style.overflow === "hidden") return; // mobile menu / modal open
      if (canScrollInside(event.target, event.deltaY)) return;

      event.preventDefault();
      const unit = event.deltaMode === 1 ? LINE_HEIGHT : event.deltaMode === 2 ? window.innerHeight : 1;
      // Start from where the page really is if something else moved it (keys, scrollbar, anchors).
      if (!frame) {
        current = window.scrollY;
        target = current;
        last = 0;
      }
      target = Math.max(0, Math.min(maxScroll(), target + event.deltaY * unit));
      if (!frame) frame = requestAnimationFrame(tick);
    };

    window.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      window.removeEventListener("wheel", onWheel);
      stop();
    };
  }, [pathname]);

  return null;
}
