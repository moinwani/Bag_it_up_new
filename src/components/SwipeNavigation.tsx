"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";

const SWIPE_MIN_DISTANCE = 70;
const SWIPE_MAX_DURATION = 700;
const SWIPE_DIRECTION_RATIO = 1.5;

// A touch that starts inside anything the page itself scrolls horizontally
// (the product-thumbnail row, a scrollable admin/orders table, the
// pinch-zoom pan view) keeps its native swipe-to-scroll behavior instead of
// triggering back/forward navigation. Detected dynamically via actual
// scrollability rather than a hardcoded list, so any current or future
// horizontal scroller is covered automatically.
function startsInsideHorizontalScroller(target: EventTarget | null): boolean {
  let el = target instanceof Element ? target : null;
  while (el && el !== document.body) {
    if (el.scrollWidth > el.clientWidth + 1) {
      const overflowX = getComputedStyle(el).overflowX;
      if (overflowX === "auto" || overflowX === "scroll") return true;
    }
    el = el.parentElement;
  }
  return false;
}

// Global swipe-to-navigate: a left-to-right swipe goes back, a right-to-left
// swipe goes forward — a JS-level substitute for the browser's native edge-
// swipe gesture, since that gesture is inconsistent (or absent entirely, e.g.
// in the Instagram in-app browser most of our ad traffic arrives through).
export function SwipeNavigation() {
  const router = useRouter();
  const start = useRef<{ x: number; y: number; time: number; ignore: boolean } | null>(null);

  useEffect(() => {
    function onTouchStart(e: TouchEvent) {
      if (e.touches.length !== 1) {
        start.current = null;
        return;
      }
      const touch = e.touches[0];
      start.current = {
        x: touch.clientX,
        y: touch.clientY,
        time: Date.now(),
        ignore: startsInsideHorizontalScroller(e.target),
      };
    }

    function onTouchEnd(e: TouchEvent) {
      const s = start.current;
      start.current = null;
      if (!s || s.ignore) return;
      const touch = e.changedTouches[0];
      if (!touch) return;

      const dx = touch.clientX - s.x;
      const dy = touch.clientY - s.y;
      const elapsed = Date.now() - s.time;

      if (elapsed > SWIPE_MAX_DURATION) return;
      if (Math.abs(dx) < SWIPE_MIN_DISTANCE) return;
      if (Math.abs(dx) < Math.abs(dy) * SWIPE_DIRECTION_RATIO) return;

      if (dx > 0) router.back();
      else router.forward();
    }

    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchend", onTouchEnd, { passive: true });
    return () => {
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchend", onTouchEnd);
    };
  }, [router]);

  return null;
}
