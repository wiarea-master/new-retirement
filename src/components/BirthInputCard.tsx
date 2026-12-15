import React from 'react';
import { Calendar, Sparkles, Clock, Gavel } from 'lucide-react';
import { YearMonth, CohortRule, PolicyProposalId } from '../types/retirement';
import {
  formatYMKorean,
  POLICY_PROPOSALS,
  REFERENCE_COHORT_YEARS,
} from '../utils/retirementEngine';

interface BirthInputCardProps {
  birthYear: number;
  birthMonth: number;
  proposalId: PolicyProposalId;
  currentYM: YearMonth;
  currentFullAge: number;
  rule: CohortRule;
  onChangeBirthYear: (year: number) => void;
  onChangeBirthMonth: (month: number) => void;
  onChangeProposalId: (id: PolicyProposalId) => void;
}

const BIRTH_YEARS = Array.from({ length: 36 }, (_, i) => 1960 + i); // 1960 ~ 1995
const MONTHS = Array.from({ length: 12 }, (_, i) => i + 1);

export const BirthInputCard: React.FC<BirthInputCardProps> = ({
  birthYear,
  birthMonth,
  proposalId,
  currentYM,
  currentFullAge,
  rule,
  onChangeBirthYear,
  onChangeBirthMonth,
  onChangeProposalId,
}) => {
  const activeProposal =
    POLICY_PROPOSALS.find((p) => p.id === proposalId) ?? POLICY_PROPOSALS[0];
  return (
    <section className="relative overflow-hidden rounded-3xl bg-slate-900 text-white shadow-xl shadow-slate-900/15">
      {/* Subtle decorative gradients */}
      <div className="pointer-events-none absolute -top-24 -right-20 h-60 w-60 rounded-full bg-blue-500/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -left-16 h-56 w-56 rounded-full bg-violet-500/20 blur-3xl" />

      <div className="relative p-5 sm:p-7">
        {/* Top Meta Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-blue-200 ring-1 ring-inset ring-white/15">
            <Sparkles className="h-3.5 w-3.5 text-blue-300" />
            우리 회사 특화 정년·안식년 시뮬레이터
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-800/90 px-3 py-1 text-xs font-medium text-slate-300 tabular-nums ring-1 ring-inset ring-white/10">
            <Clock className="h-3.5 w-3.5 text-emerald-400" />
            현재 기준 {formatYMKorean(currentYM)}
          </span>
        </div>

        {/* Title */}
        <h1 className="text-xl sm:text-2xl font-bold tracking-tight leading-snug text-white">
          나의 정년연장 · 안식년 · 실업급여
          <span className="block text-blue-300">월단위 로드맵 계산기</span>
        </h1>
        <p className="mt-2 text-xs sm:text-sm text-slate-300 leading-relaxed">
          생년월을 입력하면 <strong className="text-white font-semibold">생월 말일 퇴직 원칙</strong>과{' '}
          <strong className="text-violet-300 font-semibold">안식년 3가지 시나리오</strong>를 현재 기준 월단위로
          비교합니다.
        </p>

        {/* Input Box */}
        <div className="mt-5 rounded-2xl bg-white p-4 text-slate-900 shadow-lg">
          <div className="grid grid-cols-2 gap-3">
            {/* Birth Year */}
            <div>
              <label
                htmlFor="birth-year-select"
                className="mb-1.5 flex items-center gap-1 text-xs font-semibold text-slate-500"
              >
                <Calendar className="h-3.5 w-3.5 text-blue-600" />
                출생 연도
              </label>
              <select
                id="birth-year-select"
                value={birthYear}
                onChange={(e) => onChangeBirthYear(Number(e.target.value))}
                className="w-full min-h-[48px] rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-base font-bold text-slate-900 tabular-nums transition focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              >
                {BIRTH_YEARS.map((y) => (
                  <option key={y} value={y}>
                    {y}년생
                  </option>
                ))}
              </select>
            </div>

            {/* Birth Month */}
            <div>
              <label
                htmlFor="birth-month-select"
                className="mb-1.5 flex items-center gap-1 text-xs font-semibold text-slate-500"
              >
                <Calendar className="h-3.5 w-3.5 text-blue-600" />
                출생 월 (말일 퇴직)
              </label>
              <select
                id="birth-month-select"
                value={birthMonth}
                onChange={(e) => onChangeBirthMonth(Number(e.target.value))}
                className="w-full min-h-[48px] rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-base font-bold text-slate-900 tabular-nums transition focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              >
                {MONTHS.map((m) => (
                  <option key={m} value={m}>
                    {m}월생 ({m}월 말일 정년)
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Quick Cohort Selector Chips */}
          <div className="mt-3.5">
            <div className="mb-1.5 flex items-center justify-between">
              <span className="text-[11px] font-medium text-slate-400">핵심 구간 빠른 선택</span>
              <span className="text-[11px] font-semibold text-blue-600 tabular-nums">
                현재 만 {currentFullAge}세 · {rule.shortTag}
              </span>
            </div>
            <div className="flex gap-1.5 overflow-x-auto pb-0.5 no-scrollbar">
              {REFERENCE_COHORT_YEARS.map((y) => {
                const active = birthYear === y;
                return (
                  <button
                    key={y}
                    type="button"
                    onClick={() => onChangeBirthYear(y)}
                    className={`shrink-0 rounded-lg px-2.5 py-1.5 text-xs font-semibold tabular-nums transition ${
                      active
                        ? 'bg-blue-600 text-white shadow-sm shadow-blue-600/30'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200 active:scale-95'
                    }`}
                  >
                    {String(y).slice(2)}년생
                  </button>
                );
              })}
            </div>
          </div>

          {/* Legislative Proposal Switcher */}
          <div className="mt-3.5 border-t border-slate-100 pt-3">
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500">
                <Gavel className="h-3 w-3 text-slate-400" />
                적용 입법안 비교
              </span>
              <span className="text-[10px] font-semibold text-slate-400">
                {activeProposal.badge}
              </span>
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              {POLICY_PROPOSALS.map((p) => {
                const active = p.id === proposalId;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => onChangeProposalId(p.id)}
                    className={`rounded-xl px-2 py-2 text-[11px] sm:text-xs font-bold leading-tight transition ${
                      active
                        ? 'bg-slate-900 text-white shadow-xs'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {p.shortName}
                  </button>
                );
              })}
            </div>
            <p className="mt-2 text-[11px] text-slate-500 leading-relaxed">
              {activeProposal.summary}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
