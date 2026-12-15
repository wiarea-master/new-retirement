import React from 'react';
import { Briefcase, ShieldCheck, Wallet, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { RetirementSimulation } from '../types/retirement';
import {
  formatYM,
  formatMonthsCompact,
  formatKRWMan,
} from '../utils/retirementEngine';

interface SummaryKpiGridProps {
  sim: RetirementSimulation;
}

export const SummaryKpiGrid: React.FC<SummaryKpiGridProps> = ({ sim }) => {
  const {
    rule,
    statutoryEndDateStr,
    finalRetireDateStr,
    rehirePeriod,
    unemploymentPeriod,
    pensionStartYM,
    monthsToStatutory,
    monthsToFinalRetire,
    legalGapMonths,
    netGapMonths,
  } = sim;

  const isGapZero = netGapMonths === 0;

  return (
    <section aria-label="핵심 요약" className="grid grid-cols-2 lg:grid-cols-4 gap-3">
      {/* 1. 법정 정년 */}
      <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200/80 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between gap-1">
            <span className="text-xs font-semibold text-slate-500">법정 정년퇴직</span>
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
              <Briefcase className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-2 text-lg sm:text-xl font-extrabold text-slate-900 tabular-nums tracking-tight">
            {statutoryEndDateStr}
          </div>
          <div className="mt-0.5 text-xs font-semibold text-blue-600">
            만 {rule.statutoryAge}세
            {rule.extensionYears > 0 ? ` (현행 대비 +${rule.extensionYears}년)` : ' (현행 유지)'}
          </div>
        </div>
        <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between text-xs">
          <span className="text-slate-400">현재 기준</span>
          <span className="font-bold text-slate-800 tabular-nums">
            {monthsToStatutory > 0
              ? `${monthsToStatutory}개월 (${formatMonthsCompact(monthsToStatutory)})`
              : '도달 완료'}
          </span>
        </div>
      </div>

      {/* 2. 의무재고용 & 최종 퇴직 */}
      <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200/80 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between gap-1">
            <span className="text-xs font-semibold text-slate-500">의무재고용 · 최종퇴직</span>
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-teal-50 text-teal-600">
              <ShieldCheck className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-2 text-lg sm:text-xl font-extrabold text-slate-900 tabular-nums tracking-tight">
            {finalRetireDateStr}
          </div>
          <div className="mt-0.5 text-xs font-semibold text-teal-600">
            {rehirePeriod
              ? `재고용 ${rehirePeriod.months}개월 (만 ${rule.finalRetireAge}세)`
              : `의무재고용 없음 (만 ${rule.finalRetireAge}세)`}
          </div>
        </div>
        <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between text-xs">
          <span className="text-slate-400">최종 퇴직까지</span>
          <span className="font-bold text-slate-800 tabular-nums">
            {monthsToFinalRetire > 0
              ? `${monthsToFinalRetire}개월 (${formatMonthsCompact(monthsToFinalRetire)})`
              : '도달 완료'}
          </span>
        </div>
      </div>

      {/* 3. 실업급여 (최장기·최고액 가정) */}
      <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200/80 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between gap-1">
            <span className="text-xs font-semibold text-slate-500">실업급여 (기본 가정)</span>
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
              <Wallet className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-2 text-lg sm:text-xl font-extrabold text-emerald-700 tabular-nums tracking-tight">
            {formatKRWMan(unemploymentPeriod.totalEstimate)}
          </div>
          <div className="mt-0.5 text-xs font-semibold text-slate-600 tabular-nums">
            {formatYM(unemploymentPeriod.startYM)} ~ {formatYM(unemploymentPeriod.endYM)}
          </div>
        </div>
        <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between text-xs">
          <span className="text-slate-400">최장 수급</span>
          <span className="font-bold text-emerald-700 tabular-nums">
            {unemploymentPeriod.months}개월 ({unemploymentPeriod.days}일)
          </span>
        </div>
      </div>

      {/* 4. 실질 소득공백 & 국민연금 */}
      <div
        className={`rounded-2xl p-4 shadow-sm ring-1 flex flex-col justify-between ${
          isGapZero
            ? 'bg-emerald-50/70 ring-emerald-200'
            : 'bg-rose-50/50 ring-rose-200/90'
        }`}
      >
        <div>
          <div className="flex items-center justify-between gap-1">
            <span className="text-xs font-semibold text-slate-600">실질 소득공백</span>
            <span
              className={`flex h-7 w-7 items-center justify-center rounded-lg ${
                isGapZero ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-600'
              }`}
            >
              {isGapZero ? (
                <CheckCircle2 className="h-4 w-4" />
              ) : (
                <AlertTriangle className="h-4 w-4" />
              )}
            </span>
          </div>
          <div
            className={`mt-2 text-lg sm:text-xl font-extrabold tabular-nums tracking-tight ${
              isGapZero ? 'text-emerald-700' : 'text-rose-600'
            }`}
          >
            {isGapZero ? '공백 0개월!' : `${netGapMonths}개월 (${formatMonthsCompact(netGapMonths)})`}
          </div>
          <div className="mt-0.5 text-xs font-medium text-slate-600 tabular-nums">
            {isGapZero
              ? unemploymentPeriod.overlapWithPensionMonths > 0
                ? `연금·실업급여 ${unemploymentPeriod.overlapWithPensionMonths}개월 동시`
                : '연금 개시와 완벽 연결'
              : `법정 ${legalGapMonths}개월 → 실업급여로 -${legalGapMonths - netGapMonths}개월`}
          </div>
        </div>
        <div className="mt-3 pt-2.5 border-t border-slate-200/60 flex items-center justify-between text-xs">
          <span className="text-slate-500">◆ 국민연금 개시</span>
          <span className="font-bold text-slate-900 tabular-nums">
            {formatYM(pensionStartYM)} (만 {rule.pensionAge}세)
          </span>
        </div>
      </div>
    </section>
  );
};
