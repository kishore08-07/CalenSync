"use client";

import { useRef, useEffect, useState, useCallback } from "react";
import { generateCalendarGrid, isInRange, isRangeStart, isRangeEnd } from "@/lib/dateUtils";
import { isSameDay } from "@/lib/dateUtils";
import DayCell from "./DayCell";
import { useCalendarEntryAnimation } from "@/components/Animations/useGSAPAnimations";
import gsap from "gsap";

const DAYS_OF_WEEK = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

interface CalendarGridProps {
  year: number;
  month: number;
  startDate: Date | null;
  endDate: Date | null;
  hoverDate: Date | null;
  onSelectDate: (date: Date) => void;
  onHoverDate: (date: Date | null) => void;
  onReset: () => void;
  accentColor: string;
  accentLight: string;
}

export default function CalendarGrid({
  year,
  month,
  startDate,
  endDate,
  hoverDate,
  onSelectDate,
  onHoverDate,
  onReset,
  accentColor,
  accentLight,
}: CalendarGridProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const cellRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const prevMonthRef = useRef(`${year}-${month}`);
  const [focusedIndex, setFocusedIndex] = useState<number>(-1);

  useCalendarEntryAnimation(containerRef as React.RefObject<HTMLElement | null>);

  // Re-animate day cells on month change
  useEffect(() => {
    const key = `${year}-${month}`;
    if (key !== prevMonthRef.current && containerRef.current) {
      prevMonthRef.current = key;
      const cells = containerRef.current.querySelectorAll(".day-cell");
      gsap.fromTo(
        cells,
        { opacity: 0, y: 15, rotateX: -45, transformPerspective: 800 },
        { opacity: 1, y: 0, rotateX: 0, duration: 0.4, stagger: 0.015, ease: "back.out(1.2)", clearProps: "transform" }
      );
    }
  }, [year, month]);

  const days = generateCalendarGrid(year, month);

  // Find the index of the first day of the current month
  const firstCurrentMonthIdx = days.findIndex((d) => d.isCurrentMonth);

  // Focus cell when focusedIndex changes
  useEffect(() => {
    if (focusedIndex >= 0 && focusedIndex < cellRefs.current.length) {
      cellRefs.current[focusedIndex]?.focus();
    }
  }, [focusedIndex]);

  const setCellRef = useCallback((index: number) => (el: HTMLButtonElement | null) => {
    cellRefs.current[index] = el;
  }, []);

  // Keyboard navigation handler for the grid
  const handleGridKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      const currentIdx = focusedIndex >= 0 ? focusedIndex : firstCurrentMonthIdx;
      let nextIdx = currentIdx;

      switch (e.key) {
        case "ArrowRight":
          e.preventDefault();
          nextIdx = Math.min(currentIdx + 1, days.length - 1);
          break;
        case "ArrowLeft":
          e.preventDefault();
          nextIdx = Math.max(currentIdx - 1, 0);
          break;
        case "ArrowDown":
          e.preventDefault();
          nextIdx = Math.min(currentIdx + 7, days.length - 1);
          break;
        case "ArrowUp":
          e.preventDefault();
          nextIdx = Math.max(currentIdx - 7, 0);
          break;
        case "Home":
          e.preventDefault();
          nextIdx = firstCurrentMonthIdx;
          break;
        case "End":
          e.preventDefault();
          // Find last current month day
          for (let i = days.length - 1; i >= 0; i--) {
            if (days[i].isCurrentMonth) { nextIdx = i; break; }
          }
          break;
        case "Enter":
        case " ":
          e.preventDefault();
          if (currentIdx >= 0 && currentIdx < days.length) {
            onSelectDate(days[currentIdx].date);
          }
          return;
        case "Escape":
          e.preventDefault();
          onReset();
          return;
        default:
          return;
      }

      setFocusedIndex(nextIdx);
    },
    [focusedIndex, firstCurrentMonthIdx, days, onSelectDate, onReset]
  );

  // Effective hover end: use hoverDate if only start selected
  const effectiveEnd = endDate ?? (startDate && hoverDate ? hoverDate : null);

  return (
    <div
      ref={containerRef}
      className="w-full"
      role="grid"
      aria-label={`Calendar for ${year}-${month + 1}`}
      tabIndex={0}
      onFocus={() => {
        if (focusedIndex < 0 && firstCurrentMonthIdx >= 0) {
          setFocusedIndex(firstCurrentMonthIdx);
          cellRefs.current[firstCurrentMonthIdx]?.focus();
        }
      }}
      onKeyDown={handleGridKeyDown}
    >
      {/* Day of week headers */}
      <div className="grid grid-cols-7 mb-1" role="row">
        {DAYS_OF_WEEK.map((d) => (
          <div
            key={d}
            role="columnheader"
            className="text-center text-[10px] md:text-xs font-bold uppercase tracking-widest theme-muted py-1"
          >
            {d}
          </div>
        ))}
      </div>

      {/* Day grid */}
      <div className="grid grid-cols-7 gap-y-0.5">
        {days.map((day, idx) => {
          const inRange = isInRange(day.date, startDate, effectiveEnd);
          const isStart = isRangeStart(day.date, startDate, effectiveEnd);
          const isEnd = isRangeEnd(day.date, startDate, effectiveEnd);

          // Hover preview range (before end is selected)
          const isHoverRange =
            !endDate &&
            startDate &&
            hoverDate &&
            isInRange(day.date, startDate, hoverDate) &&
            !isSameDay(day.date, startDate);

          return (
            <DayCell
              key={idx}
              day={day}
              isStart={!!isStart}
              isEnd={!!isEnd}
              isInRange={!!inRange && !isStart && !isEnd}
              isHoverRange={!!isHoverRange}
              isFocused={focusedIndex === idx}
              onClick={onSelectDate}
              onMouseEnter={onHoverDate}
              onMouseLeave={() => onHoverDate(null)}
              onFocus={() => setFocusedIndex(idx)}
              cellRef={setCellRef(idx)}
              accentColor={accentColor}
              accentLight={accentLight}
            />
          );
        })}
      </div>
      <div className="mt-3 flex items-center gap-2 text-[11px] font-semibold theme-muted">
        <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-amber-400 text-slate-900 text-[10px] shadow-sm">
          ★
        </span>
        Holiday marker
      </div>
    </div>
  );
}
