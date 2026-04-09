"use client";

import { useRef, useState } from "react";
import { formatDateKey, formatRangeLabel } from "@/lib/dateUtils";
import { useNotesPanelAnimation } from "@/components/Animations/useGSAPAnimations";

interface NotesPanelProps {
  startDate: Date | null;
  endDate: Date | null;
  month: number;
  year: number;
  accentColor: string;
  hasInteracted?: boolean;
}

function getMonthKey(year: number, month: number) {
  return `calensync-month-note-${year}-${month}`;
}

function getRangeKey(start: Date, end: Date | null) {
  if (!end) return `calensync-selection-note-${formatDateKey(start)}`;
  return `calensync-selection-note-${formatDateKey(start)}-${formatDateKey(end)}`;
}

function getMockMonthMemo(month: number): string {
  if (month === 1) {
    return [
      "- Prepare PPT for academic project 1st review.",
      "- Submit 1st review PPT to faculty guide.",
    ].join("\n");
  }

  if (month === 2) {
    return [
      "- Academic major project planning and milestone tracking.",
      "- Curate research paper references and drafts.",
      "- Submit research paper.",
      "- Prepare GSoC proposal.",
      "- Submit GSoC proposal.",
    ].join("\n");
  }

  return "";
}

function getMockSelectionNote(startDate: Date | null, endDate: Date | null): string {
  if (!startDate) return "";

  const month = startDate.getMonth();

  if (
    month === 3 &&
    endDate &&
    startDate.getDate() === 7 &&
    endDate.getDate() === 9
  ) {
    return [
      "- TUF intern assignment",
      "- Complete tasks for Apr 7 to Apr 9",
    ].join("\n");
  }

  if (month === 1) {
    return [
      "- Finalize slides for project 1st review.",
      "- Share draft with team and collect feedback.",
    ].join("\n");
  }

  if (month === 2) {
    return [
      "- Work on major project implementation and updates.",
      "- Refine research paper sections before submission.",
      "- Keep GSoC proposal progress on schedule.",
    ].join("\n");
  }

  return "";
}

function readStoredNote(key: string, fallbackValue = ""): string {
  if (typeof window === "undefined") return "";
  try {
    return localStorage.getItem(key) ?? fallbackValue;
  } catch {
    return fallbackValue;
  }
}

function writeStoredNote(key: string, value: string): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(key, value);
  } catch {}
}

interface PersistedNoteEditorProps {
  storageKey: string;
  header: string;
  placeholder: string;
  noteColor: string;
  tilt: string;
  defaultValue?: string;
}

function PersistedNoteEditor({
  storageKey,
  header,
  placeholder,
  noteColor,
  tilt,
  defaultValue = "",
}: PersistedNoteEditorProps) {
  const [value, setValue] = useState(() => readStoredNote(storageKey, defaultValue));

  const onChange = (nextValue: string) => {
    setValue(nextValue);
    writeStoredNote(storageKey, nextValue);
  };

  return (
    <div className="sticky-note w-[95%] max-w-sm flex-1 flex flex-col p-4 mt-1" style={{ backgroundColor: noteColor, transform: tilt }}>
      <div className="text-[11px] font-bold tracking-widest uppercase text-slate-500 border-b border-black/5 pb-2 mb-3 mt-1 text-center">
        {header}
      </div>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="flex-1 min-h-[110px] w-full resize-none bg-transparent text-sm focus:outline-none placeholder:text-slate-400 font-medium leading-relaxed"
        style={{ fontFamily: "'Inter', sans-serif" }}
      />
      <p className="text-[9px] font-bold text-slate-300 text-right mt-1 uppercase tracking-widest">Saved</p>
    </div>
  );
}

export default function NotesPanel({
  startDate,
  endDate,
  month,
  year,
  accentColor,
  hasInteracted = false,
}: NotesPanelProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const [activeTab, setActiveTab] = useState<"range" | "month">("range");

  useNotesPanelAnimation(panelRef as React.RefObject<HTMLElement | null>, true);

  const hasRange = !!startDate;
  const monthNoteKey = getMonthKey(year, month);
  const selectionNoteKey = hasRange && startDate ? getRangeKey(startDate, endDate) : null;
  const monthMockValue = getMockMonthMemo(month);
  const selectionMockValue = getMockSelectionNote(startDate, endDate);
  const rangeLabel = formatRangeLabel(startDate, endDate);
  const selectionTitle = hasRange
    ? `Selection: ${rangeLabel}`
    : hasInteracted
    ? "Selection cleared"
    : "No selection yet";

  return (
    <div ref={panelRef} className="flex flex-col h-full">
      <div className="flex gap-1 mb-3">
        <button
          onClick={() => setActiveTab("range")}
          className={[
            "flex-1 text-xs font-semibold py-1.5 px-3 rounded-lg transition-all duration-200 border",
            activeTab === "range"
              ? "text-white shadow-sm border-white/30"
              : "text-white/50 hover:text-white/80 bg-white/5 border-transparent",
          ].join(" ")}
          style={activeTab === "range" ? { backgroundColor: accentColor } : {}}
        >
          Selection Note {hasRange ? "●" : ""}
        </button>
        <button
          onClick={() => setActiveTab("month")}
          className={[
            "flex-1 text-xs font-semibold py-1.5 px-3 rounded-lg transition-all duration-200 border",
            activeTab === "month"
              ? "text-white shadow-sm border-white/30"
              : "text-white/50 hover:text-white/80 bg-white/5 border-transparent",
          ].join(" ")}
          style={activeTab === "month" ? { backgroundColor: accentColor } : {}}
        >
          Month Memo
        </button>
      </div>

      <div className="flex-1 flex flex-col justify-center items-center py-1 relative overflow-visible">
        {activeTab === "range" ? (
          <div className="w-full flex-1 flex flex-col items-center">
            <p className="theme-muted text-[11px] font-semibold uppercase tracking-wider mb-2 text-center">
              {selectionTitle}
            </p>
            {!hasRange ? (
              <div className="flex-1 min-h-[130px] w-full rounded-xl border border-dashed theme-border theme-surface flex flex-col items-center justify-center text-center gap-2 px-4">
                <div className="w-10 h-10 rounded-full flex items-center justify-center theme-text text-lg theme-surface-strong shadow-inner">
                  <span>📅</span>
                </div>
                <p className="theme-muted text-xs font-medium">
                  Pick a day or range to attach a note.
                </p>
              </div>
            ) : (
              <PersistedNoteEditor
                key={selectionNoteKey ?? "selection-empty"}
                storageKey={selectionNoteKey ?? "selection-empty"}
                header={`📌 ${rangeLabel}`}
                placeholder="- Add a point\n- Add next point"
                noteColor="#fef3c7"
                tilt="rotate(-1.5deg)"
                defaultValue={selectionMockValue}
              />
            )}
          </div>
        ) : (
          <div className="w-full flex-1 flex flex-col items-center">
            <p className="theme-muted text-[11px] font-semibold uppercase tracking-wider mb-2 text-center">
              Month-wide notes for {new Date(year, month, 1).toLocaleString("en-US", { month: "long" })}
            </p>
            <PersistedNoteEditor
              key={monthNoteKey}
              storageKey={monthNoteKey}
              header="📋 Month Memo"
              placeholder="- Monthly goal\n- Reminder"
              noteColor="#faddd5"
              tilt="rotate(1.5deg)"
              defaultValue={monthMockValue}
            />
          </div>
        )}
      </div>
    </div>
  );
}
