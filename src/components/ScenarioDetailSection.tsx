import React, { useState } from 'react';
import {
  CalendarDays,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  ListChecks,
  ChevronRight,
} from 'lucide-react';
import {
  MonthCell,
  RetirementSimulation,
  ScenarioId,
  SegmentType,
} from '../types/retirement';
import { SEGMENT_STYLES } from '../constants/segmentStyles';
import {
  formatYM,
  formatMonthsKorean,
  formatMonthsCompact,
} from '../utils/retirementEngine';

interface ScenarioDetailSectionProps {
  sim: RetirementSimulation;
  activeScenarioId: ScenarioId;
  onSelectScenario: (id: ScenarioId) => void;
}

const MONTH_NUMS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

export const ScenarioDetailSection: React.FC<ScenarioDetailSectionProps> = ({
  sim,
  activeScenarioId,
  onSelectScenario,
}) => {
  const [selectedCellIdx, setSelectedCellIdx] = useState<number | null>(null);
  const scenario =
    sim.scenarios.find((s) => s.id === activeScenarioId) ?? sim.scenarios[0];

  const selectedCell: MonthCell | null =
    selectedCellIdx === null
      ? null
      : scenario.yearGrid
          .flatMap((row) => row.months)
          .find((cell) => cell.idx === selectedCellIdx) ?? null;

  const handleTabChange = (id: ScenarioId) => {
    onSelectScenario(id);
    setSelectedCellIdx(null);
  };

  const getCellTooltipLabel = (type: MonthCell['type']): string => {
    if (type === 'past_before_now') return '현재 시점 이전 (경과)';
    if (type === 'after_end') return '국민연금 수급 계속';
    return SEGMENT_STYLES[type].label;
  };

  return (
    <section className="rounded-3xl bg-white p-4 sm:p-6 shadow-sm ring-1 ring-slate-200/80">
      {/* Section Heading */}
      <div className="flex items-center gap-2 mb-3">
        <CalendarDays className="h-4.5 w-4.5 text-violet-600" />
        <h2 className="text-base sm:text-lg font-bold text-slate-900">
          시나리오별 월단위 상세 일정 &amp; 해설
        </h2>
      </div>

      {/* 3 Scenario Pill Tabs */}
      <div className="grid grid-cols-3 gap-1.5 rounded-2xl bg-slate-100 p-1.5">
        {sim.scenarios.map((s) => {
          const active = s.id === scenario.id;
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => handleTabChange(s.id)}
              className={`flex flex-col items-center justify-center rounded-xl px-2 py-2.5 text-center transition ${
                active
                  ? 'bg-white text-slate-900 shadow-sm ring-1 ring-slate-200/80'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <span
                className={`text-[10px] font-bold uppercase tracking-wide ${
                  active ? 'text-blue-600' : 'text-slate-400'
                }`}
              >
                {s.code}
              </span>
              <span className="mt-0.5 text-xs sm:text-sm font-bold leading-tight">
                {s.shortTitle}
              </span>
            </button>
          );
        })}
      </div>

      {/* Scenario Header Banner */}
      <div className="mt-4 rounded-2xl bg-slate-50 p-4 ring-1 ring-slate-200/70">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="inline-flex items-center rounded-md bg-blue-100 px-2 py-0.5 text-[11px] font-bold text-blue-700">
              {scenario.code} · {scenario.badge}
            </span>
            <h3 className="mt-1.5 text-base font-extrabold text-slate-900">
              {scenario.title}
            </h3>
            <p className="mt-0.5 text-xs text-slate-600">{scenario.subtitle}</p>
          </div>
        </div>

        {/* Scenario Key Metrics Strip */}
        <div className="mt-3.5 grid grid-cols-3 gap-2 border-t border-slate-200/80 pt-3">
          <div className="rounded-xl bg-white p-2.5 ring-1 ring-slate-200/60">
            <div className="text-[10px] font-semibold text-slate-400">안식년 기간</div>
            <div className="mt-0.5 text-xs sm:text-sm font-bold text-violet-700 tabular-nums">
              {scenario.sabbaticalPeriod
                ? `${formatYM(scenario.sabbaticalPeriod.startYM)}~${formatYM(scenario.sabbaticalPeriod.endYM)}`
                : '미적용 (0개월)'}
            </div>
          </div>
          <div className="rounded-xl bg-white p-2.5 ring-1 ring-slate-200/60">
            <div className="text-[10px] font-semibold text-slate-400">남은 실근무</div>
            <div className="mt-0.5 text-xs sm:text-sm font-bold text-slate-900 tabular-nums">
              {scenario.remainingWorkMonths}개월
              <span className="hidden sm:inline text-xs font-medium text-slate-400">
                {' '}
                ({formatMonthsCompact(scenario.remainingWorkMonths)})
              </span>
            </div>
          </div>
          <div className="rounded-xl bg-white p-2.5 ring-1 ring-slate-200/60">
            <div className="text-[10px] font-semibold text-slate-400">남은 총 재직</div>
            <div className="mt-0.5 text-xs sm:text-sm font-bold text-blue-700 tabular-nums">
              {scenario.remainingTotalEmploymentMonths}개월
              <span className="hidden sm:inline text-xs font-medium text-slate-400">
                {' '}
                ({formatMonthsCompact(scenario.remainingTotalEmploymentMonths)})
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Month-by-Month 12-Column Visual Calendar Grid */}
      <div className="mt-5">
        <div className="flex items-center justify-between mb-2">
          <h4 className="text-xs sm:text-sm font-bold text-slate-800">
            월단위 정밀 타임라인 캘린더 (1월 ~ 12월)
          </h4>
          <span className="text-[11px] text-slate-400">
            각 월 칸을 터치해 상세 확인
          </span>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-slate-50/50 p-2.5 sm:p-3.5">
          {/* Month Header Row */}
          <div className="grid grid-cols-[66px_1fr] sm:grid-cols-[84px_1fr] items-center gap-1.5 mb-1.5">
            <div className="text-[10px] font-bold text-slate-400 pl-1">연도(만나이)</div>
            <div className="grid grid-cols-12 gap-1 text-center">
              {MONTH_NUMS.map((m) => (
                <div
                  key={m}
                  className={`text-[10px] font-bold tabular-nums ${
                    m === sim.birthMonth ? 'text-blue-600' : 'text-slate-400'
                  }`}
                >
                  {m}
                </div>
              ))}
            </div>
          </div>

          {/* Year Rows */}
          <div className="space-y-1">
            {scenario.yearGrid.map((row) => (
              <div
                key={row.year}
                className="grid grid-cols-[66px_1fr] sm:grid-cols-[84px_1fr] items-center gap-1.5"
              >
                <div className="flex items-baseline gap-1 pl-1 tabular-nums">
                  <span className="text-[11px] sm:text-xs font-bold text-slate-800">
                    {row.year}
                  </span>
                  <span className="text-[9px] sm:text-[10px] font-medium text-slate-400">
                    {row.ageAtBirthMonth}세
                  </span>
                </div>

                <div className="grid grid-cols-12 gap-1">
                  {row.months.map((cell) => {
                    const isSelected = selectedCell?.idx === cell.idx;
                    let bgClass = 'bg-slate-100 text-slate-300';
                    if (cell.type === 'past_before_now') {
                      bgClass = 'bg-slate-200/50 text-slate-400/70';
                    } else if (cell.type === 'after_end') {
                      bgClass = 'bg-slate-800/80 text-amber-200/80';
                    } else {
                      bgClass = SEGMENT_STYLES[cell.type].cellClass;
                    }

                    let marker = '';
                    if (cell.isCurrentMonth) marker = '현';
                    else if (cell.isPensionStart) marker = '◆';
                    else if (cell.isFinalRetireMonth) marker = '퇴';
                    else if (cell.isStatutoryRetireMonth) marker = '정';

                    return (
                      <button
                        key={cell.idx}
                        type="button"
                        onClick={() => setSelectedCellIdx(cell.idx)}
                        title={`${cell.year}년 ${cell.month}월 · ${getCellTooltipLabel(cell.type)}`}
                        className={`relative h-6 sm:h-7 rounded-[5px] text-[9px] sm:text-[10px] font-extrabold leading-none flex items-center justify-center transition active:scale-90 ${bgClass} ${
                          cell.isCurrentMonth
                            ? 'ring-2 ring-indigo-500 ring-offset-1 z-10'
                            : isSelected
                            ? 'ring-2 ring-slate-900 ring-offset-1 z-10'
                            : ''
                        }`}
                      >
                        {marker}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          {/* Micro-Marker Key */}
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/80 pt-2.5 text-[10px] sm:text-[11px] text-slate-500">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <span>
                <strong className="text-indigo-600">현</strong> 현재월
              </span>
              <span>
                <strong className="text-blue-700">정</strong> 법정정년 말일
              </span>
              <span>
                <strong className="text-teal-700">퇴</strong> 최종퇴직 말일
              </span>
              <span>
                <strong className="text-slate-900">◆</strong> 국민연금 개시
              </span>
            </div>
            <span className="text-[10px] text-blue-600 font-semibold">
              파란 월 번호 = 생월 ({sim.birthMonth}월)
            </span>
          </div>

          {/* Selected Month Detail Banner */}
          {selectedCell && (
            <div className="mt-2.5 flex items-center justify-between gap-2 rounded-xl bg-slate-900 px-3 py-2 text-xs text-white tabular-nums">
              <div>
                <span className="font-bold text-blue-300">
                  {selectedCell.year}년 {selectedCell.month}월
                </span>
                <span className="mx-1.5 text-slate-500">|</span>
                <span className="font-semibold">
                  {getCellTooltipLabel(selectedCell.type)}
                </span>
              </div>
              <span className="shrink-0 text-[11px] text-slate-300">
                {selectedCell.idx === sim.currentIdx
                  ? '이번 달'
                  : selectedCell.idx > sim.currentIdx
                  ? `현재 +${selectedCell.idx - sim.currentIdx}개월`
                  : `${sim.currentIdx - selectedCell.idx}개월 전`}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Step-by-Step Schedule Table */}
      <div className="mt-5">
        <div className="flex items-center gap-1.5 mb-2.5">
          <ListChecks className="h-4 w-4 text-slate-700" />
          <h4 className="text-xs sm:text-sm font-bold text-slate-800">
            단계별 월단위 세부 일정표
          </h4>
        </div>

        <div className="divide-y divide-slate-100 rounded-2xl border border-slate-200 bg-white overflow-hidden">
          {scenario.segments
            .filter((seg) => seg.type !== 'pension')
            .map((seg) => {
              const style = SEGMENT_STYLES[seg.type as SegmentType];
              return (
                <div
                  key={seg.id}
                  className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1.5 px-3.5 py-3 hover:bg-slate-50/80 transition"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className={`h-3 w-3 shrink-0 rounded-sm ${style.dotClass}`}
                    />
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-xs sm:text-sm font-bold text-slate-900">
                          {seg.label}
                        </span>
                        {seg.isActiveNow && (
                          <span className="rounded-full bg-indigo-100 px-2 py-0.5 text-[10px] font-bold text-indigo-700">
                            진행 중
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] sm:text-xs font-medium text-slate-500 tabular-nums">
                        {formatYM(seg.startYM)} ~ {formatYM(seg.endYM)}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-3 pl-5 sm:pl-0 tabular-nums">
                    <span
                      className={`inline-flex items-center rounded-lg border px-2 py-0.5 text-xs font-bold ${style.badgeClass}`}
                    >
                      {formatMonthsKorean(seg.months)}
                    </span>
                    <span className="text-[11px] font-medium text-slate-400 min-w-[78px] text-right">
                      {seg.isPast
                        ? '경과'
                        : seg.isActiveNow
                        ? `잔여 ${seg.remainingMonthsFromNow}개월`
                        : `D+${seg.monthsUntilStartFromNow}개월`}
                    </span>
                  </div>
                </div>
              );
            })}

          {/* Final Pension Milestone Row */}
          <div className="flex items-center justify-between gap-2 bg-slate-900 px-3.5 py-3 text-white">
            <div className="flex items-center gap-2.5">
              <span className="inline-block h-2.5 w-2.5 rotate-45 bg-amber-400" />
              <div>
                <div className="text-xs sm:text-sm font-bold">
                  국민연금(노령연금) 수급 개시
                </div>
                <div className="text-[11px] text-slate-300 tabular-nums">
                  {formatYM(sim.pensionStartYM)}부터 매월 수령 (만 {sim.rule.pensionAge}세 생월 익월)
                </div>
              </div>
            </div>
            <span className="rounded-lg bg-white/10 px-2.5 py-1 text-xs font-bold text-amber-300 tabular-nums">
              {sim.monthsToPension > 0 ? `D+${sim.monthsToPension}개월` : '수급 중'}
            </span>
          </div>
        </div>
      </div>

      {/* Tailored Commentary Cards */}
      <div className="mt-5 space-y-3">
        {/* Core Summary */}
        <div className="rounded-2xl bg-blue-50/70 p-4 ring-1 ring-blue-100">
          <div className="flex items-center gap-1.5 text-xs sm:text-sm font-bold text-blue-900 mb-2">
            <Sparkles className="h-4 w-4 text-blue-600" />
            {sim.birthYear}년 {sim.birthMonth}월생 · {scenario.code} 핵심 해설
          </div>
          <ul className="space-y-1.5 text-xs sm:text-sm text-slate-700 leading-relaxed">
            {scenario.summaryPoints.map((pt, i) => (
              <li key={i} className="flex items-start gap-2">
                <ChevronRight className="mt-0.5 h-3.5 w-3.5 shrink-0 text-blue-500" />
                <span>{pt}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Pros & Considerations 2-col */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="rounded-2xl bg-emerald-50/60 p-4 ring-1 ring-emerald-100">
            <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-900 mb-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              유리한 점
            </div>
            <ul className="space-y-1.5 text-xs text-slate-700 leading-relaxed">
              {scenario.pros.map((item, idx) => (
                <li key={idx} className="flex items-start gap-1.5">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl bg-amber-50/60 p-4 ring-1 ring-amber-200/70">
            <div className="flex items-center gap-1.5 text-xs font-bold text-amber-900 mb-2">
              <AlertCircle className="h-4 w-4 text-amber-600" />
              유의사항 · 노사 협의 포인트
            </div>
            <ul className="space-y-1.5 text-xs text-slate-700 leading-relaxed">
              {scenario.considerations.map((item, idx) => (
                <li key={idx} className="flex items-start gap-1.5">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
};
