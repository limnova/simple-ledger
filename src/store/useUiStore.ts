import { create } from 'zustand';
import type { LedgerRecord, RecordType, RecurringRule } from '../types/ledger';
import { currentMonth, mondayOfStr, type YearMonth } from '../utils/ledger';

export type TypeFilter = 'all' | RecordType;
export type SortMode = 'time' | 'amount';
export type ReportMode = 'week' | 'month' | 'year';
export type SearchScope = 'month' | 'all';
export interface RecordsRange {
  start: string;
  end: string;
  label: string;
}

export interface ToastState {
  id: number;
  text: string;
  undoLabel?: string;
  onUndo?: () => void;
  duration: number;
}

export interface ConfirmState {
  title: string;
  text: string;
  confirmLabel?: string;
  onConfirm: () => void;
}

export type RecordPreset = Pick<LedgerRecord, 'type' | 'cat'>;

export interface RecordSheetState {
  open: boolean;
  mode: 'add' | 'edit';
  editRecord: LedgerRecord | null;
  asCopy: boolean;
  preset?: RecordPreset;
}

export interface RecurringSheetState {
  open: boolean;
  editRule: RecurringRule | null;
  preset?: Partial<Omit<RecurringRule, 'id' | 'ts' | 'lastGeneratedDate'>>;
}

interface UiState {
  // 流水页筛选状态
  recordsMonth: YearMonth;
  recordsRange: RecordsRange | null;
  recordsTypeFilter: TypeFilter;
  recordsCatFilter: string | null;
  recordsSearch: string;
  recordsSearchScope: SearchScope;
  recordsSort: SortMode;
  recordsCalendarOpen: boolean;
  recordsScrollNonce: number;
  openSwipeId: string | null;
  flashRecordId: string | null;

  // 报表页筛选状态
  reportMode: ReportMode;
  reportType: RecordType;
  reportWeekStart: string;
  reportMonth: YearMonth;
  reportYear: number;

  // 全局底部面板与对话框状态
  recordSheet: RecordSheetState;
  recurringSheet: RecurringSheetState;
  detailRecordId: string | null;
  budgetSheetTarget: string | null;
  helpSheetOpen: boolean;
  backupSheetOpen: boolean;
  confirmDialog: ConfirmState | null;
  toast: ToastState | null;

  // Actions
  setRecordsMonth: (mo: YearMonth) => void;
  setRecordsRange: (range: RecordsRange | null) => void;
  setRecordsTypeFilter: (type: TypeFilter) => void;
  setRecordsCatFilter: (cat: string | null) => void;
  setRecordsSearch: (q: string) => void;
  setRecordsSearchScope: (scope: SearchScope) => void;
  toggleRecordsSort: () => void;
  toggleRecordsCalendar: () => void;
  drillToRecords: (
    type: TypeFilter,
    cat: string | null,
    mo: YearMonth,
    range?: RecordsRange,
  ) => void;
  setOpenSwipeId: (id: string | null) => void;
  setFlashRecordId: (id: string | null) => void;

  setReportMode: (mode: ReportMode) => void;
  setReportType: (type: RecordType) => void;
  setReportWeekStart: (weekStart: string) => void;
  setReportMonth: (mo: YearMonth) => void;
  setReportYear: (year: number) => void;

  openRecordSheet: (
    editRecord?: LedgerRecord | null,
    asCopy?: boolean,
    preset?: RecordPreset,
  ) => void;
  closeRecordSheet: () => void;
  openRecurringSheet: (
    editRule?: RecurringRule | null,
    preset?: Partial<Omit<RecurringRule, 'id' | 'ts' | 'lastGeneratedDate'>>,
  ) => void;
  closeRecurringSheet: () => void;
  openDetailSheet: (id: string) => void;
  closeDetailSheet: () => void;
  openBudgetSheet: (target: string) => void;
  closeBudgetSheet: () => void;
  openHelpSheet: () => void;
  closeHelpSheet: () => void;
  openBackupSheet: () => void;
  closeBackupSheet: () => void;
  closeAllSheets: () => void;

  showConfirm: (confirm: ConfirmState) => void;
  hideConfirm: () => void;

  showToast: (
    text: string,
    options?: { onUndo?: () => void; undoLabel?: string; duration?: number },
  ) => void;
  hideToast: () => void;
}

let toastSeq = 0;

export const useUiStore = create<UiState>()(set => ({
  recordsMonth: currentMonth(),
  recordsRange: null,
  recordsTypeFilter: 'all',
  recordsCatFilter: null,
  recordsSearch: '',
  recordsSearchScope: 'month',
  recordsSort: 'time',
  recordsCalendarOpen: true,
  recordsScrollNonce: 0,
  openSwipeId: null,
  flashRecordId: null,

  reportMode: 'week',
  reportType: 'expense',
  reportWeekStart: mondayOfStr(),
  reportMonth: currentMonth(),
  reportYear: new Date().getFullYear(),

  recordSheet: { open: false, mode: 'add', editRecord: null, asCopy: false },
  recurringSheet: { open: false, editRule: null },
  detailRecordId: null,
  budgetSheetTarget: null,
  helpSheetOpen: false,
  backupSheetOpen: false,
  confirmDialog: null,
  toast: null,

  setRecordsMonth: mo => set({ recordsMonth: mo, recordsRange: null }),
  setRecordsRange: range => set({ recordsRange: range }),
  setRecordsTypeFilter: type =>
    set(state => ({
      recordsTypeFilter: type,
      recordsCatFilter:
        type === state.recordsTypeFilter ? state.recordsCatFilter : null,
    })),
  setRecordsCatFilter: cat => set({ recordsCatFilter: cat }),
  setRecordsSearch: q => set({ recordsSearch: q }),
  setRecordsSearchScope: scope =>
    set({ recordsSearchScope: scope, recordsRange: null }),
  toggleRecordsSort: () =>
    set(state => ({
      recordsSort: state.recordsSort === 'time' ? 'amount' : 'time',
    })),
  toggleRecordsCalendar: () =>
    set(state => ({
      recordsCalendarOpen: !state.recordsCalendarOpen,
    })),
  drillToRecords: (type, cat, mo, range) =>
    set(state => ({
      recordsMonth: { ...mo },
      recordsRange: range ?? null,
      recordsSort: 'time',
      recordsTypeFilter: type,
      recordsCatFilter: cat,
      recordsSearch: '',
      recordsSearchScope: 'month',
      recordsScrollNonce: state.recordsScrollNonce + 1,
    })),
  setOpenSwipeId: id => set({ openSwipeId: id }),
  setFlashRecordId: id => set({ flashRecordId: id }),

  setReportMode: mode => set({ reportMode: mode }),
  setReportType: type => set({ reportType: type }),
  setReportWeekStart: weekStart => set({ reportWeekStart: weekStart }),
  setReportMonth: mo => set({ reportMonth: mo }),
  setReportYear: year => set({ reportYear: year }),

  openRecordSheet: (editRecord = null, asCopy = false, preset) =>
    set({
      detailRecordId: null,
      budgetSheetTarget: null,
      helpSheetOpen: false,
      backupSheetOpen: false,
      recordSheet: {
        open: true,
        preset,
        mode: editRecord && !asCopy ? 'edit' : 'add',
        editRecord: editRecord ?? null,
        asCopy,
      },
    }),
  closeRecordSheet: () =>
    set(state => ({
      recordSheet: { ...state.recordSheet, open: false },
    })),

  openRecurringSheet: (editRule = null, preset) =>
    set({
      recordSheet: {
        open: false,
        mode: 'add',
        editRecord: null,
        asCopy: false,
      },
      detailRecordId: null,
      budgetSheetTarget: null,
      helpSheetOpen: false,
      backupSheetOpen: false,
      recurringSheet: {
        open: true,
        editRule: editRule ?? null,
        preset,
      },
    }),
  closeRecurringSheet: () =>
    set(state => ({
      recurringSheet: { ...state.recurringSheet, open: false },
    })),

  openDetailSheet: id =>
    set({
      recordSheet: {
        open: false,
        mode: 'add',
        editRecord: null,
        asCopy: false,
      },
      budgetSheetTarget: null,
      helpSheetOpen: false,
      backupSheetOpen: false,
      detailRecordId: id,
    }),
  closeDetailSheet: () => set({ detailRecordId: null }),

  openBudgetSheet: target =>
    set({
      recordSheet: {
        open: false,
        mode: 'add',
        editRecord: null,
        asCopy: false,
      },
      detailRecordId: null,
      helpSheetOpen: false,
      backupSheetOpen: false,
      budgetSheetTarget: target,
    }),
  closeBudgetSheet: () => set({ budgetSheetTarget: null }),

  openHelpSheet: () =>
    set({
      recordSheet: {
        open: false,
        mode: 'add',
        editRecord: null,
        asCopy: false,
      },
      detailRecordId: null,
      budgetSheetTarget: null,
      backupSheetOpen: false,
      helpSheetOpen: true,
    }),
  closeHelpSheet: () => set({ helpSheetOpen: false }),

  openBackupSheet: () =>
    set({
      recordSheet: {
        open: false,
        mode: 'add',
        editRecord: null,
        asCopy: false,
      },
      detailRecordId: null,
      budgetSheetTarget: null,
      helpSheetOpen: false,
      backupSheetOpen: true,
    }),
  closeBackupSheet: () => set({ backupSheetOpen: false }),

  closeAllSheets: () =>
    set({
      recordSheet: {
        open: false,
        mode: 'add',
        editRecord: null,
        asCopy: false,
      },
      recurringSheet: { open: false, editRule: null },
      detailRecordId: null,
      budgetSheetTarget: null,
      helpSheetOpen: false,
      backupSheetOpen: false,
    }),

  showConfirm: confirm => set({ confirmDialog: confirm }),
  hideConfirm: () => set({ confirmDialog: null }),

  showToast: (text, options) => {
    const id = ++toastSeq;
    const duration = options?.duration ?? (options?.onUndo ? 5000 : 2600);
    set({
      toast: {
        id,
        text,
        onUndo: options?.onUndo,
        undoLabel: options?.undoLabel ?? '撤销',
        duration,
      },
    });
  },
  hideToast: () => set({ toast: null }),
}));
