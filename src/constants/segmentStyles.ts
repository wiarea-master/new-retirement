import { SegmentType } from '../types/retirement';

export interface SegmentVisualStyle {
  label: string;
  barClass: string;
  textClass: string;
  cellClass: string;
  dotClass: string;
  badgeClass: string;
}

export const SEGMENT_STYLES: Record<SegmentType, SegmentVisualStyle> = {
  work_base: {
    label: '현행 재직 (60세 전)',
    barClass: 'bg-slate-300 text-slate-800 border border-slate-300/80',
    textClass: 'text-slate-700',
    cellClass: 'bg-slate-300 text-slate-700',
    dotClass: 'bg-slate-300 border border-slate-400/50',
    badgeClass: 'bg-slate-100 text-slate-700 border-slate-200',
  },
  sabbatical: {
    label: '안식년 (1년)',
    barClass: 'bg-sabbatical-pattern text-white border border-violet-700/30 shadow-xs',
    textClass: 'text-violet-700',
    cellClass: 'bg-violet-600 text-white',
    dotClass: 'bg-violet-600',
    badgeClass: 'bg-violet-50 text-violet-700 border-violet-200',
  },
  work_extended: {
    label: '법정 정년연장',
    barClass: 'bg-blue-600 text-white border border-blue-700/30',
    textClass: 'text-blue-700',
    cellClass: 'bg-blue-600 text-white',
    dotClass: 'bg-blue-600',
    badgeClass: 'bg-blue-50 text-blue-700 border-blue-200',
  },
  rehire: {
    label: '의무 재고용 (1년)',
    barClass: 'bg-teal-600 text-white border border-teal-700/30',
    textClass: 'text-teal-700',
    cellClass: 'bg-teal-500 text-white',
    dotClass: 'bg-teal-600',
    badgeClass: 'bg-teal-50 text-teal-700 border-teal-200',
  },
  unemployment: {
    label: '실업급여 (9개월)',
    barClass: 'bg-emerald-500 text-white border border-emerald-600/30',
    textClass: 'text-emerald-700',
    cellClass: 'bg-emerald-500 text-white',
    dotClass: 'bg-emerald-500',
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  },
  unemployment_overlap: {
    label: '실업급여+연금 동시',
    barClass: 'bg-overlap-pattern text-white border border-emerald-700/40',
    textClass: 'text-emerald-800',
    cellClass: 'bg-emerald-600 text-amber-100 ring-1 ring-inset ring-amber-300/80',
    dotClass: 'bg-emerald-600 ring-1 ring-amber-400',
    badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-300',
  },
  gap: {
    label: '실질 소득공백',
    barClass: 'bg-crevasse-hatch text-rose-700 border border-rose-400',
    textClass: 'text-rose-600',
    cellClass: 'bg-crevasse-hatch text-rose-600 border border-rose-300',
    dotClass: 'bg-crevasse-hatch border border-rose-500',
    badgeClass: 'bg-rose-50 text-rose-700 border-rose-200',
  },
  pension: {
    label: '국민연금 수급',
    barClass: 'bg-slate-900/10 text-slate-700 border border-dashed border-slate-400',
    textClass: 'text-slate-900',
    cellClass: 'bg-slate-800 text-amber-300',
    dotClass: 'bg-slate-900 rotate-45 scale-75',
    badgeClass: 'bg-slate-100 text-slate-900 border-slate-300',
  },
};
