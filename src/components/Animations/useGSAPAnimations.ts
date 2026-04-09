"use client";

import { useEffect, useRef, useCallback } from "react";
import gsap from "gsap";

export function useCalendarEntryAnimation(containerRef: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    if (!containerRef.current) return;
    const cells = containerRef.current.querySelectorAll(".day-cell");
    gsap.fromTo(
      cells,
      { opacity: 0, y: 20, rotateX: -60, transformPerspective: 800 },
      {
        opacity: 1,
        y: 0,
        rotateX: 0,
        duration: 0.45,
        stagger: 0.02,
        ease: "back.out(1.5)",
        clearProps: "transform",
      }
    );
  }, [containerRef]);
}

export function useMonthTransitionAnimation() {
  const isAnimating = useRef(false);

  const animateOut = useCallback(
    (el: HTMLElement, direction: "left" | "right"): Promise<void> => {
      return new Promise((resolve) => {
        gsap.to(el, {
          x: direction === "left" ? -40 : 40,
          opacity: 0,
          duration: 0.22,
          ease: "power2.in",
          onComplete: resolve,
        });
      });
    },
    []
  );

  const animateIn = useCallback((el: HTMLElement, direction: "left" | "right") => {
    gsap.fromTo(
      el,
      { x: direction === "left" ? 40 : -40, opacity: 0 },
      { x: 0, opacity: 1, duration: 0.28, ease: "power3.out", clearProps: "transform" }
    );
  }, []);

  return { isAnimating, animateOut, animateIn };
}

export function useDayCellAnimation() {
  const animateSelect = useCallback((el: HTMLElement) => {
    gsap.fromTo(
      el,
      { scale: 0.82 },
      { scale: 1, duration: 0.45, ease: "elastic.out(1, 0.55)", clearProps: "transform" }
    );
  }, []);

  return { animateSelect };
}

export function useParallaxAnimation(containerRef: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const handleMouseMove = (e: MouseEvent) => {
      const rect = el.getBoundingClientRect();
      const x = (e.clientX - rect.left - rect.width / 2) / rect.width;
      const y = (e.clientY - rect.top - rect.height / 2) / rect.height;
      const img = el.querySelector(".parallax-img") as HTMLElement;
      if (img) {
        gsap.to(img, {
          x: x * 18,
          y: y * 10,
          duration: 0.6,
          ease: "power2.out",
        });
      }
    };

    const handleMouseLeave = () => {
      const img = el.querySelector(".parallax-img") as HTMLElement;
      if (img) {
        gsap.to(img, { x: 0, y: 0, duration: 0.6, ease: "power2.out" });
      }
    };

    el.addEventListener("mousemove", handleMouseMove);
    el.addEventListener("mouseleave", handleMouseLeave);
    return () => {
      el.removeEventListener("mousemove", handleMouseMove);
      el.removeEventListener("mouseleave", handleMouseLeave);
    };
  }, [containerRef]);
}

export function useNotesPanelAnimation(panelRef: React.RefObject<HTMLElement | null>, visible: boolean) {
  useEffect(() => {
    if (!panelRef.current) return;
    if (visible) {
      gsap.fromTo(
        panelRef.current,
        { opacity: 0, y: 16 },
        { opacity: 1, y: 0, duration: 0.4, ease: "power3.out" }
      );
    }
  }, [panelRef, visible]);
}
