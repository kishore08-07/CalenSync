"use client";

import { useReducer, useRef, useCallback, useEffect, useState } from "react";
import { dateRangeReducer, initialDateRangeState } from "@/lib/calendarReducer";
import { countRangeDays, normalizeRange, format } from "@/lib/dateUtils";
import CalendarGrid from "./CalendarGrid";
import HeroImage from "@/components/Hero/HeroImage";
import NotesPanel from "@/components/Notes/NotesPanel";
import gsap from "gsap";

// Month configs: hero image + accent color
const MONTH_CONFIGS = [
  { image: "/images/jan.png", accent: "#1a6bb5", accentLight: "#dceeff", name: "January" },
  { image: "/images/feb.png", accent: "#5c4ec9", accentLight: "#ede8ff", name: "February" },
  { image: "/images/mar.png", accent: "#d46ea5", accentLight: "#ffe4f3", name: "March" },
  { image: "/images/apr.png", accent: "#7c4db5", accentLight: "#f0e5ff", name: "April" },
  { image: "/images/may.png", accent: "#1398b5", accentLight: "#d5f6ff", name: "May" },
  { image: "/images/jun.png", accent: "#2e8a59", accentLight: "#d4f5e3", name: "June" },
  { image: "/images/jan.png", accent: "#c05621", accentLight: "#ffe8d9", name: "July" },
  { image: "/images/feb.png", accent: "#c0862a", accentLight: "#fff3d5", name: "August" },
  { image: "/images/mar.png", accent: "#b54040", accentLight: "#ffe0e0", name: "September" },
  { image: "/images/apr.png", accent: "#7a5c1a", accentLight: "#fff5d9", name: "October" },
  { image: "/images/may.png", accent: "#2d6e9e", accentLight: "#d8eeff", name: "November" },
  { image: "/images/jun.png", accent: "#1a6b5c", accentLight: "#d4f7f0", name: "December" },
];

export default function Calendar() {
  const [state, dispatch] = useReducer(dateRangeReducer, initialDateRangeState);
  const calendarPanelRef = useRef<HTMLDivElement>(null);
  const isTransitioning = useRef(false);
  const [hasInteracted, setHasInteracted] = useState(false);

  const config = MONTH_CONFIGS[state.currentMonth];

  // Animate in on initial mount
  useEffect(() => {
    if (calendarPanelRef.current) {
      gsap.fromTo(
        calendarPanelRef.current,
        { opacity: 0, y: 30, scale: 0.98 },
        { opacity: 1, y: 0, scale: 1, duration: 0.6, ease: "power3.out", clearProps: "transform" }
      );
    }
  }, []);

  const animateMonthTransition = async (direction: "prev" | "next") => {
    if (isTransitioning.current || !calendarPanelRef.current) return;
    isTransitioning.current = true;

    const el = calendarPanelRef.current.querySelector(".calendar-grid-wrapper") as HTMLElement;
    if (el) {
      await new Promise<void>((resolve) => {
        gsap.to(el, {
          rotateY: direction === "next" ? -90 : 90,
          opacity: 0,
          transformPerspective: 1000,
          duration: 0.25,
          ease: "back.in(1.2)",
          onComplete: resolve,
        });
      });
    }

    dispatch({ type: direction === "next" ? "NAVIGATE_NEXT" : "NAVIGATE_PREV" });

    if (el) {
      gsap.fromTo(
        el,
        { rotateY: direction === "next" ? 90 : -90, opacity: 0, transformPerspective: 1000 },
        { rotateY: 0, opacity: 1, duration: 0.35, ease: "back.out(1.2)", clearProps: "transform" }
      );
    }

    setTimeout(() => {
      isTransitioning.current = false;
    }, 300);
  };

  const handleSelectDate = useCallback((date: Date) => {
    dispatch({ type: "SELECT_DATE", payload: date });
    setHasInteracted(true);
  }, []);

  const handleHoverDate = useCallback((date: Date | null) => {
    dispatch({ type: "HOVER_DATE", payload: date });
  }, []);

  const handleReset = () => {
    dispatch({ type: "RESET" });
    setHasInteracted(false);
  };

  const normalizedRange = normalizeRange(state.startDate, state.endDate);
  const selectedDays = countRangeDays(state.startDate, state.endDate);
  const selectionStatus =
    state.selectionStep === 0
      ? "Tap a date to choose your range start"
      : state.selectionStep === 1 && state.startDate
      ? `Start: ${format(state.startDate, "EEE, MMM d")} — now pick an end date`
      : `${selectedDays} day${selectedDays > 1 ? "s" : ""} selected`;
  const rangeContextLabel =
    normalizedRange.start && normalizedRange.end
      ? `${format(normalizedRange.start, "MMM d")} to ${format(normalizedRange.end, "MMM d, yyyy")}`
      : normalizedRange.start
      ? format(normalizedRange.start, "MMM d, yyyy")
      : "No date selected";

  return (
    <div
      className="h-full w-full flex items-center justify-center px-3 pb-4 sm:px-5 md:px-8 md:pb-8"
      style={{ perspective: "1000px" }}
    >
      <div
        ref={calendarPanelRef}
        className="glass-panel w-full max-w-6xl rounded-3xl overflow-hidden"
      >
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(280px,36%)_1fr]">
          <div className="p-3 md:p-4 lg:p-5 lg:border-r lg:border-white/15">
            <div className="h-56 sm:h-64 md:h-72 lg:h-full" style={{ minHeight: 260 }}>
              <HeroImage
                src={config.image}
                month={config.name}
                year={state.currentYear}
                accentColor={config.accent}
              />
            </div>
          </div>

          <div className="flex flex-col p-4 md:p-6 lg:p-7 gap-4 md:gap-5">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="theme-text text-2xl md:text-3xl font-black tracking-tight leading-none drop-shadow-md">
                  {config.name}
                </h2>
                <p className="theme-muted text-xs font-semibold tracking-wider mt-0.5">
                  {state.currentYear}
                </p>
              </div>
              <div className="flex items-center gap-2">
                {state.selectionStep > 0 && (
                  <button
                    onClick={handleReset}
                    className="text-xs px-3 py-1.5 rounded-lg font-semibold transition-all duration-200 hover:bg-white/10 active:scale-95 theme-text theme-border border shadow-inner"
                  >
                    Reset
                  </button>
                )}
                <button
                  onClick={() => animateMonthTransition("prev")}
                  className="w-10 h-10 rounded-full flex items-center justify-center transition-all duration-150 hover:bg-white/10 active:scale-90 theme-muted hover:text-[color:var(--theme-text)]"
                  aria-label="Previous month"
                >
                  ←
                </button>
                <button
                  onClick={() => animateMonthTransition("next")}
                  className="w-10 h-10 rounded-full flex items-center justify-center transition-all duration-150 hover:bg-white/10 active:scale-90 theme-muted hover:text-[color:var(--theme-text)]"
                  aria-label="Next month"
                >
                  →
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold transition-all duration-300 border shadow-inner theme-border theme-text"
                style={{
                  backgroundColor:
                    state.selectionStep === 2 ? config.accent : "rgba(255,255,255,0.15)",
                }}
              >
                <span className={state.selectionStep === 1 ? "animate-pulse" : ""}>
                  {state.selectionStep === 1 ? "⬤" : state.selectionStep === 2 ? "✓" : "○"}
                </span>
                {selectionStatus}
              </div>
              <div className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold border theme-border theme-surface theme-text">
                {rangeContextLabel}
              </div>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1.45fr)_minmax(260px,1fr)] gap-4 md:gap-5">
              <section className="calendar-grid-wrapper rounded-2xl border theme-border theme-surface p-3 sm:p-4 md:p-5">
                <CalendarGrid
                  year={state.currentYear}
                  month={state.currentMonth}
                  startDate={state.startDate}
                  endDate={state.endDate}
                  hoverDate={state.hoverDate}
                  onSelectDate={handleSelectDate}
                  onHoverDate={handleHoverDate}
                  onReset={handleReset}
                  accentColor={config.accent}
                  accentLight={config.accentLight}
                />
              </section>

              <section className="rounded-2xl border theme-border theme-surface p-3 sm:p-4 md:p-5 min-h-[230px]">
                <NotesPanel
                  startDate={normalizedRange.start}
                  endDate={normalizedRange.end}
                  month={state.currentMonth}
                  year={state.currentYear}
                  accentColor={config.accent}
                  hasInteracted={hasInteracted}
                />
              </section>
            </div>

            <div className="theme-muted text-[11px] flex flex-wrap gap-x-3 gap-y-1 px-1">
              <span>Start and end dates are highlighted distinctly.</span>
              <span>Dates between them are filled as the active range.</span>
              <span>Notes auto-save locally in this browser.</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
