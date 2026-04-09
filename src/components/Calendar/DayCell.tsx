"use client";

import { useRef, memo, useState, useMemo } from "react";
import { CalendarDay, getHolidayVisual } from "@/lib/dateUtils";
import { useDayCellAnimation } from "@/components/Animations/useGSAPAnimations";
import { format } from "date-fns";
import Image from "next/image";

interface DayCellProps {
  day: CalendarDay;
  isStart: boolean;
  isEnd: boolean;
  isInRange: boolean;
  isHoverRange: boolean;
  isFocused: boolean;
  onClick: (date: Date) => void;
  onMouseEnter: (date: Date) => void;
  onMouseLeave: () => void;
  onFocus: () => void;
  cellRef: (el: HTMLButtonElement | null) => void;
  accentColor: string;
  accentLight: string;
}

const DayCell = memo(function DayCell({
  day,
  isStart,
  isEnd,
  isInRange,
  isHoverRange,
  isFocused,
  onClick,
  onMouseEnter,
  onMouseLeave,
  onFocus,
  cellRef,
  accentColor,
  accentLight,
}: DayCellProps) {
  const internalRef = useRef<HTMLButtonElement>(null);
  const { animateSelect } = useDayCellAnimation();
  const [showHolidayTooltip, setShowHolidayTooltip] = useState(false);

  const holidayVisual = useMemo(() => {
    if (!day.isHoliday || !day.holidayName) return null;
    return getHolidayVisual(day.holidayName);
  }, [day.holidayName, day.isHoliday]);

  const handleClick = () => {
    onClick(day.date);
    if (internalRef.current) animateSelect(internalRef.current);
  };

  const setRef = (el: HTMLButtonElement | null) => {
    (internalRef as React.MutableRefObject<HTMLButtonElement | null>).current = el;
    cellRef(el);
  };

  const isSelected = isStart || isEnd;
  const inHighlight = isInRange || isHoverRange;
  const isSingleDayRange = isStart && isEnd;

  const getStyle = (): React.CSSProperties => {
    if (isSingleDayRange) {
      return {
        background: `linear-gradient(140deg, ${accentColor}, #111827)`,
        color: "#fff",
        boxShadow: "0 6px 16px rgba(0,0,0,0.28)",
      };
    }
    if (isStart) {
      return {
        background: `linear-gradient(140deg, ${accentColor}, #0f172a)`,
        color: "#fff",
        boxShadow: "0 6px 16px rgba(0,0,0,0.28)",
      };
    }
    if (isEnd) {
      return {
        background: `linear-gradient(140deg, #0f172a, ${accentColor})`,
        color: "#fff",
        boxShadow: "0 6px 16px rgba(0,0,0,0.28)",
      };
    }
    if (inHighlight) {
      return {
        backgroundColor: accentLight,
        color: "#0f172a",
      };
    }
    return {};
  };

  // Build aria-label with holiday name
  const ariaLabel = day.holidayName
    ? `${format(day.date, "MMMM d, yyyy")} — ${day.holidayName}`
    : format(day.date, "MMMM d, yyyy");

  return (
    <div
      className="relative flex items-center justify-center overflow-visible"
      style={{ paddingTop: "0", paddingBottom: "0" }}
    >
      {day.isHoliday && day.isCurrentMonth && showHolidayTooltip && holidayVisual && (
        <div className="absolute bottom-full left-1/2 z-30 mb-2 w-44 -translate-x-1/2 pointer-events-none">
          <div className="rounded-2xl border theme-border theme-surface-strong backdrop-blur-xl shadow-2xl p-2">
            <Image
              src={holidayVisual.imageSrc}
              alt={`${holidayVisual.title} illustration`}
              width={240}
              height={160}
              unoptimized
              className="h-20 w-full rounded-xl object-cover"
            />
            <div className="mt-2 text-center">
              <div className="text-[10px] font-black uppercase tracking-[0.22em] theme-text">
                {holidayVisual.title}
              </div>
              <div className="text-[10px] font-medium theme-muted mt-0.5">
                {holidayVisual.subtitle}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Range connector bar */}
      {(isInRange || isHoverRange) && !isStart && !isEnd && (
        <div
          className="absolute inset-y-0 left-0 right-0 pointer-events-none"
          style={{ backgroundColor: accentLight, top: "20%", bottom: "20%", borderRadius: 0, opacity: 0.7 }}
        />
      )}
      {isStart && (isEnd ? false : true) && (
        <div
          className="absolute inset-y-0 right-0 w-1/2 pointer-events-none"
          style={{ backgroundColor: accentLight, top: "20%", bottom: "20%", opacity: 0.7 }}
        />
      )}
      {isEnd && (isStart ? false : true) && (
        <div
          className="absolute inset-y-0 left-0 w-1/2 pointer-events-none"
          style={{ backgroundColor: accentLight, top: "20%", bottom: "20%", opacity: 0.7 }}
        />
      )}

      <button
        ref={setRef}
        onClick={handleClick}
        onMouseEnter={() => {
          onMouseEnter(day.date);
          if (day.isHoliday) setShowHolidayTooltip(true);
        }}
        onMouseLeave={() => {
          onMouseLeave();
          setShowHolidayTooltip(false);
        }}
        onFocus={() => {
          onFocus();
          if (day.isHoliday) setShowHolidayTooltip(true);
        }}
        onBlur={() => setShowHolidayTooltip(false)}
        title={day.holidayName || undefined}
        className={[
          "day-cell relative z-10 w-10 h-10 md:w-11 md:h-11 rounded-full flex flex-col items-center justify-center",
          "text-xs md:text-sm font-medium transition-all duration-150 select-none",
          "focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-1",
          "touch-action-manipulation",
          !day.isCurrentMonth ? "opacity-25 cursor-default" : "cursor-pointer",
          day.isToday && !isSelected ? "ring-2 ring-offset-0 font-bold" : "",
          day.isHoliday && day.isCurrentMonth ? "ring-1 ring-amber-300/70" : "",
          isSelected
            ? "shadow-lg scale-105 font-bold"
            : inHighlight
            ? ""
            : day.isCurrentMonth
            ? "hover:bg-black/8 active:scale-95"
            : "",
          day.isWeekend && !isSelected && !inHighlight ? "text-rose-400" : "",
        ]
          .filter(Boolean)
          .join(" ")}
        style={{
          ...getStyle(),
          ...(day.isToday && !isSelected ? { ringColor: accentColor } : {}),
        }}
        aria-label={ariaLabel}
        tabIndex={isFocused || (day.isToday && day.isCurrentMonth) ? 0 : -1}
        role="gridcell"
      >
        <span className="leading-none">{format(day.date, "d")}</span>
        {isStart && !isSingleDayRange && (
          <span className="absolute -top-1 -left-1 text-[9px] leading-none bg-black/70 text-white rounded-full w-4 h-4 flex items-center justify-center font-bold">
            S
          </span>
        )}
        {isEnd && !isSingleDayRange && (
          <span className="absolute -top-1 -right-1 text-[9px] leading-none bg-black/70 text-white rounded-full w-4 h-4 flex items-center justify-center font-bold">
            E
          </span>
        )}
        {day.isHoliday && day.isCurrentMonth && (
          <span
            className="absolute -top-2 -right-2 w-5 h-5 rounded-full bg-amber-400 text-slate-900 text-[10px] leading-none flex items-center justify-center font-black shadow-lg"
            title={day.holidayName}
          >
            ★
          </span>
        )}
      </button>
    </div>
  );
});

export default DayCell;
