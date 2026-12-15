import React from 'react';
import { BarChart3 } from 'lucide-react';
import { PolicyProposalId } from '../types/retirement';
import {
  getCohortRule,
  POLICY_PROPOSALS,
  REFERENCE_COHORT_YEARS,
} from '../utils/retirementEngine';

interface CohortOverviewTableProps {
  selectedBirthYear: number;
  proposalId: PolicyProposalId;
  onSelectBirthYear: (year: number) => void;
}

export const CohortOverviewTable: React.FC<CohortOverviewTableProps> = ({
  selectedBirthYear,
  proposalId,
  onSelectBirthYear,
}) => {
  // 축 범위: 59세(0) ~ 65세(6년) -> 60세 이전 1칸 + 60~65세 5칸 = 총 6칸
  const totalSpan = 6;
  const activeProposal =
    POLICY_PROPOSALS.find((p) => p.id === proposalId) ?? POLICY_PROPOSALS[0];

  return (
    <section className="rounded-3xl bg-white p-4 sm:p-6 shadow-sm ring-1 ring-slate-200/80">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-4">
        <div>
          <div className="flex items-center gap-2">
            <BarChart3 className="h-4.5 w-4.5 text-blue-600" />
            <h2 className="text-base sm:text-lg font-bold text-slate-900">
              1967~1974년생 전체 정년연장 로드맵
            </h2>
          </div>
          <p className="mt-0.5 text-xs text-slate-500">
            출생연도 행을 터치하면 해당 세대로 즉시 시뮬레이션이 전환됩니다.
          </p>
        </div>

        <span className="text-[11px] font-semibold text-blue-600">
          현재 기준: {activeProposal.shortName}
        </span>
      </div>

      {/* Axis Header */}
      <div className="grid grid-cols-[68px_1fr_62px] sm:grid-cols-[96px_1fr_92px] items-center gap-2 border-b border-slate-200 pb-2 text-[10px] sm:text-xs font-bold text-slate-500">
        <div>출생연도</div>
        <div className="grid grid-cols-6 text-center tabular-nums">
          <span>60세</span>
          <span>61세</span>
          <span>62세</span>
          <span>63세</span>
          <span>64세</span>
          <span>65세</span>
        </div>
        <div className="text-right">법정 공백</div>
      </div>

      {/* Rows */}
      <div className="mt-2 space-y-1.5">
        {REFERENCE_COHORT_YEARS.map((year) => {
          const r = getCohortRule(year, proposalId);
          const isSelected = year === selectedBirthYear;

          const baseWidth = (1 / totalSpan) * 100; // 59~60세
          const extWidth = (r.extensionYears / totalSpan) * 100;
          const rehireWidth = (r.rehireYears / totalSpan) * 100;
          const gapWidth = (r.legalGapYears / totalSpan) * 100;
          const pensionLeft = ((r.pensionAge - 59) / totalSpan) * 100;

          return (
            <button
              key={year}
              type="button"
              onClick={() => onSelectBirthYear(year)}
              className={`w-full grid grid-cols-[68px_1fr_62px] sm:grid-cols-[96px_1fr_92px] items-center gap-2 rounded-xl px-2 py-2 text-left transition ${
                isSelected
                  ? 'bg-blue-50 ring-2 ring-blue-500 shadow-xs'
                  : r.isCoreTransition
                  ? 'bg-slate-50/70 hover:bg-slate-100/90'
                  : 'hover:bg-slate-50'
              }`}
            >
              {/* Year Label */}
              <div className="tabular-nums">
                <div
                  className={`text-xs sm:text-sm font-extrabold ${
                    isSelected ? 'text-blue-700' : 'text-slate-900'
                  }`}
                >
                  {year}년생
                </div>
                <div className="text-[10px] text-slate-400">
                  법정 {r.statutoryAge}세
                </div>
              </div>

              {/* Stacked Bar */}
              <div className="relative h-7 w-full rounded-md bg-slate-100/70 flex items-center overflow-visible">
                {/* Base 60세 */}
                <div
                  style={{ width: `${baseWidth}%` }}
                  className="h-full bg-slate-300 text-slate-700 text-[10px] font-bold flex items-center justify-center rounded-l-md shrink-0"
                >
                  60
                </div>

                {/* Extension */}
                {r.extensionYears > 0 && (
                  <div
                    style={{ width: `${extWidth}%` }}
                    className="h-full bg-blue-600 text-white text-[10px] font-bold flex items-center justify-center shrink-0 tabular-nums"
                  >
                    +{r.extensionYears}년
                  </div>
                )}

                {/* Rehire */}
                {r.rehireYears > 0 && (
                  <div
                    style={{ width: `${rehireWidth}%` }}
                    className="h-full bg-teal-500 text-white text-[9px] sm:text-[10px] font-bold flex items-center justify-center shrink-0"
                  >
                    재고용
                  </div>
                )}

                {/* Legal Gap */}
                {r.legalGapYears > 0 && (
                  <div
                    style={{ width: `${gapWidth}%` }}
                    className="h-full bg-crevasse-hatch border border-rose-400 text-rose-600 text-[9px] sm:text-[10px] font-bold flex items-center justify-center shrink-0 tabular-nums"
                  >
                    {r.legalGapYears}년
                  </div>
                )}

                {/* Pension Diamond */}
                <div
                  style={{ left: `${Math.min(99, pensionLeft)}%` }}
                  title={`국민연금 만 ${r.pensionAge}세`}
                  className="pointer-events-none absolute top-1/2 -translate-x-1/2 -translate-y-1/2 z-10"
                >
                  <div className="h-2.5 w-2.5 rotate-45 bg-slate-900 ring-2 ring-white" />
                </div>
              </div>

              {/* Gap Badge */}
              <div className="text-right">
                <span
                  className={`inline-block rounded-lg px-2 py-1 text-[10px] sm:text-xs font-bold tabular-nums ${
                    r.legalGapYears === 0
                      ? 'bg-emerald-100 text-emerald-700'
                      : 'bg-rose-50 text-rose-600'
                  }`}
                >
                  공백 {r.legalGapYears}년
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
};
