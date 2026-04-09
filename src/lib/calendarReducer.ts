import { isBefore } from "date-fns";

export interface DateRangeState {
  startDate: Date | null;
  endDate: Date | null;
  hoverDate: Date | null;
  selectionStep: 0 | 1 | 2; // 0=none, 1=start selected, 2=end selected
  currentYear: number;
  currentMonth: number;
}

export type DateRangeAction =
  | { type: "SELECT_DATE"; payload: Date }
  | { type: "HOVER_DATE"; payload: Date | null }
  | { type: "NAVIGATE_PREV" }
  | { type: "NAVIGATE_NEXT" }
  | { type: "RESET" };

function getInitialYearMonth(): { currentYear: number; currentMonth: number } {
  const now = new Date();
  return { currentYear: now.getFullYear(), currentMonth: now.getMonth() };
}

export const initialDateRangeState: DateRangeState = {
  startDate: null,
  endDate: null,
  hoverDate: null,
  selectionStep: 0,
  ...getInitialYearMonth(),
};

export function dateRangeReducer(state: DateRangeState, action: DateRangeAction): DateRangeState {
  switch (action.type) {
    case "SELECT_DATE": {
      const date = action.payload;
      if (state.selectionStep === 0 || state.selectionStep === 2) {
        // Start fresh
        return { ...state, startDate: date, endDate: null, selectionStep: 1 };
      } else if (state.selectionStep === 1) {
        // Complete the range
        if (state.startDate && isBefore(date, state.startDate)) {
          return { ...state, startDate: date, endDate: state.startDate, selectionStep: 2 };
        }
        return { ...state, endDate: date, selectionStep: 2 };
      }
      return state;
    }
    case "HOVER_DATE":
      return { ...state, hoverDate: action.payload };
    case "NAVIGATE_PREV": {
      const d = new Date(state.currentYear, state.currentMonth - 1, 1);
      return { ...state, currentYear: d.getFullYear(), currentMonth: d.getMonth() };
    }
    case "NAVIGATE_NEXT": {
      const d = new Date(state.currentYear, state.currentMonth + 1, 1);
      return { ...state, currentYear: d.getFullYear(), currentMonth: d.getMonth() };
    }
    case "RESET":
      return { ...state, startDate: null, endDate: null, hoverDate: null, selectionStep: 0 };
    default:
      return state;
  }
}
