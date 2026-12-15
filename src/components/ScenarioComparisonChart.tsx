import React, { useState, useMemo } from 'react';
import { Info, Layers } from 'lucide-react';
import {
  RetirementSimulation,
  ScenarioId,
  TimelineSegment,
  SegmentType,
} from '../types/retirement';
import { SEGMENT_STYLES } from '../constants/segmentStyles';
import {
  formatYM,
  formatMonthsKorean,
  toMonthIndex,
  fromMonthIndex,
} from '../utils/retirementEngine';

interface ScenarioComparisonChartProps {
  sim: RetirementSimulation;
  activeScenarioId: ScenarioId;
  onSelectScenario: (id: ScenarioId) => void;
}

const LEGEND_ITEMS: { type: SegmentType; label: string }[] = [
  { type: 'work_base', label: '현행 재직' },
  { type: 'sabbatical', label: '안식년 (1년)' },
  { type: 'work_extended', label: '법정 정년연장' },
  { type: 'rehire', label: '의무재고용 (1년)' },
  { type: 'unemployment', label: '실업급여 (9개월)' },
  { type: 'gap', label: '실질 소득공백' },
];

export const ScenarioComparisonChart: React.FC<ScenarioComparisonChartProps> = ({
  sim,
  activeScenarioId,
  onSelectScenario,
}) => {
  const [viewMode, setViewMode] = useState<'focus' | 'full'>('focus');
  const [selectedSegId, setSelectedSegId] = useState<string | null>(null);

  const selectedSeg = useMemo<{
    scenarioCode: string;
    segment: TimelineSegment;
  } | null>(() => {
    if (!selectedSegId) return null;
    for (const sc of sim.scenarios) {
      const found = sc.segments.find((s) => s.id === selectedSegId);
      if (found) return { scenarioCode: sc.code, segment: found };
    }
    return null;
  }, [sim.scenarios, selectedSegId]);

  const axisStartIdx = viewMode === 'focus' ? sim.focusStartIdx : sim.fullStartIdx;
  const axisEndIdx = sim.timelineEndIdx;
  const totalAxisMonths = Math.max(1, axisEndIdx - axisStartIdx + 1);

  // 연령 눈금 생성 (59세 ~ max(연금개시연령, 65세))
  const ageTicks = useMemo(() => {
    const ticks: { age: number; idx: number; year: number; pct: number }[] = [];
    const minAge = viewMode === 'focus' ? 59 : Math.max(sim.currentFullAge, 40);
    const maxAge = Math.max(sim.rule.pensionAge, 65);
    const step = viewMode === 'full' && maxAge - minAge > 12 ? 5 : 1;

    for (let age = minAge; age <= maxAge; age++) {
      if (step > 1 && age !== minAge && age !== 60 && age !== maxAge && age % 5 !== 0) {
        continue;
      }
      // 생월 말일(=해당 만 나이 도달월) 기준 눈금
      const idx = toMonthIndex(sim.birthYear + age, sim.birthMonth);
      if (idx >= axisStartIdx && idx <= axisEndIdx) {
        const pct = ((idx - axisStartIdx + 1) / totalAxisMonths) * 100;
        ticks.push({ age, idx, year: sim.birthYear + age, pct });
      }
    }
    return ticks;
  }, [sim.birthYear, sim.birthMonth, sim.currentFullAge, sim.rule.pensionAge, viewMode, axisStartIdx, axisEndIdx, totalAxisMonths]);

  // 국민연금 개시 위치 (%)
  const pensionPct =
    ((sim.pensionStartIdx - axisStartIdx) / totalAxisMonths) * 100;

  // 현재월 위치 (%)
  const nowPct =
    sim.currentIdx >= axisStartIdx && sim.currentIdx <= axisEndIdx
      ? ((sim.currentIdx - axisStartIdx) / totalAxisMonths) * 100
      : null;

  const hasOverlap = sim.unemploymentPeriod.overlapWithPensionMonths > 0;

  return (
    <section className="rounded-3xl bg-white p-4 sm:p-6 shadow-sm ring-1 ring-slate-200/80">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <Layers className="h-4.5 w-4.5 text-blue-600" />
            <h2 className="text-base sm:text-lg font-bold text-slate-900">
              안식년 3가지 시나리오 한눈에 비교
            </h2>
          </div>
          <p className="mt-0.5 text-xs text-slate-500">
            막대 구간을 터치하면 월단위 기간과 현재 기준 남은 개월 수를 바로 볼 수 있습니다.
          </p>
        </div>

        {/* View Mode Toggle */}
        <div className="inline-flex self-start rounded-xl bg-slate-100 p-1 text-xs font-semibold">
          <button
            type="button"
            onClick={() => setViewMode('focus')}
            className={`rounded-lg px-3 py-1.5 transition ${
              viewMode === 'focus'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            전환기 집중 (58세~)
          </button>
          <button
            type="button"
            onClick={() => setViewMode('full')}
            className={`rounded-lg px-3 py-1.5 transition ${
              viewMode === 'full'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            현재({formatYM(sim.currentYM)})부터
          </button>
        </div>
      </div>

      {/* Legend */}
      <div className="mt-4 flex flex-wrap items-center gap-x-3.5 gap-y-2 rounded-xl bg-slate-50 px-3.5 py-2.5 text-[11px] sm:text-xs font-medium text-slate-600">
        {LEGEND_ITEMS.map((item) => (
          <span key={item.type} className="inline-flex items-center gap-1.5">
            <span
              className={`inline-block h-2.5 w-2.5 rounded-[3px] ${SEGMENT_STYLES[item.type].dotClass}`}
            />
            {item.label}
          </span>
        ))}
        {hasOverlap && (
          <span className="inline-flex items-center gap-1.5 text-emerald-800 font-semibold">
            <span
              className={`inline-block h-2.5 w-2.5 rounded-[3px] ${SEGMENT_STYLES.unemployment_overlap.dotClass}`}
            />
            실업급여+연금 동시
          </span>
        )}
        <span className="inline-flex items-center gap-1.5 font-semibold text-slate-900">
          <span className="inline-block h-2.5 w-2.5 rotate-45 bg-slate-900 scale-75" />
          국민연금 개시 ({formatYM(sim.pensionStartYM)})
        </span>
      </div>

      {/* Scrollable Chart Area on narrow screens while remaining readable without scroll on 375px+ */}
      <div className="mt-5">
        {/* Top Axis Labels */}
        <div className="relative h-8 mb-1.5 border-b border-slate-200 select-none">
          <div className="absolute left-0 top-0 text-[10px] font-medium text-slate-400 tabular-nums">
            {formatYM(fromMonthIndex(axisStartIdx))}
          </div>
          {ageTicks.map((t) => (
            <div
              key={t.age}
              style={{ left: `${Math.min(97, Math.max(3, t.pct))}%` }}
              className="absolute top-0 -translate-x-1/2 flex flex-col items-center"
            >
              <span className="text-[11px] font-bold text-slate-700 tabular-nums">
                {t.age}세
              </span>
              <span className="text-[9px] text-slate-400 tabular-nums hidden sm:inline">
                {t.year}.{String(sim.birthMonth).padStart(2, '0')}
              </span>
            </div>
          ))}
        </div>

        {/* 3 Scenario Rows */}
        <div className="space-y-3.5">
          {sim.scenarios.map((scenario) => {
            const isSelectedScenario = scenario.id === activeScenarioId;

            // Clip segments to visible axis [axisStartIdx, axisEndIdx]
            const visibleSegments = scenario.segments
              .filter(
                (seg) =>
                  seg.type !== 'pension' &&
                  seg.endIdx >= axisStartIdx &&
                  seg.startIdx <= axisEndIdx
              )
              .map((seg) => {
                const clippedStart = Math.max(seg.startIdx, axisStartIdx);
                const clippedEnd = Math.min(seg.endIdx, axisEndIdx);
                const clippedMonths = clippedEnd - clippedStart + 1;
                const leftPct = ((clippedStart - axisStartIdx) / totalAxisMonths) * 100;
                const widthPct = (clippedMonths / totalAxisMonths) * 100;
                return { seg, leftPct, widthPct, clippedMonths };
              });

            return (
              <div
                key={scenario.id}
                onClick={() => onSelectScenario(scenario.id)}
                className={`cursor-pointer rounded-2xl p-3 sm:p-3.5 transition ${
                  isSelectedScenario
                    ? 'bg-blue-50/70 ring-2 ring-blue-500/70 shadow-xs'
                    : 'bg-slate-50/80 ring-1 ring-slate-200/80 hover:bg-slate-100/70'
                }`}
              >
                {/* Row Label Header */}
                <div className="mb-2 flex flex-wrap items-center justify-between gap-1.5">
                  <div className="flex items-center gap-2">
                    <span
                      className={`rounded-md px-2 py-0.5 text-[11px] font-bold ${
                        isSelectedScenario
                          ? 'bg-blue-600 text-white'
                          : 'bg-slate-200 text-slate-700'
                      }`}
                    >
                      {scenario.code}
                    </span>
                    <span className="text-xs sm:text-sm font-bold text-slate-900">
                      {scenario.shortTitle}
                    </span>
                    {scenario.isSameAsScenario1 && (
                      <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-800">
                        안 A와 동일
                      </span>
                    )}
                  </div>
                  <span className="text-[11px] font-medium text-slate-500 tabular-nums">
                    {scenario.sabbaticalPeriod
                      ? `안식년 ${formatYM(scenario.sabbaticalPeriod.startYM)}~${formatYM(scenario.sabbaticalPeriod.endYM)}`
                      : '안식년 없음 (실근무 +12개월)'}
                  </span>
                </div>

                {/* Gantt Track */}
                <div className="relative h-10 sm:h-11 w-full rounded-xl bg-white ring-1 ring-slate-200/80 overflow-visible">
                  {/* Subtle vertical gridlines at age ticks */}
                  {ageTicks.map((t) => (
                    <div
                      key={t.age}
                      style={{ left: `${t.pct}%` }}
                      className="pointer-events-none absolute top-0 bottom-0 w-px bg-slate-200/70"
                    />
                  ))}

                  {/* Current Month Vertical Marker */}
                  {nowPct !== null && (
                    <div
                      style={{ left: `${nowPct}%` }}
                      className="pointer-events-none absolute -top-1 -bottom-1 z-20 w-0.5 bg-indigo-500"
                    >
                      <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 rounded bg-indigo-600 px-1 py-px text-[9px] font-bold text-white whitespace-nowrap">
                        현재
                      </span>
                    </div>
                  )}

                  {/* Segments */}
                  {visibleSegments.map(({ seg, leftPct, widthPct }) => {
                    const style = SEGMENT_STYLES[seg.type];
                    const isSegSelected =
                      selectedSeg?.segment.id === seg.id;
                    const showFullText = widthPct >= 14;
                    const showMiniText = widthPct >= 7 && widthPct < 14;

                    return (
                      <button
                        key={seg.id}
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectScenario(scenario.id);
                          setSelectedSegId(seg.id);
                        }}
                        style={{
                          left: `${leftPct}%`,
                          width: `${Math.max(widthPct, 1.2)}%`,
                        }}
                        title={`${seg.label}: ${formatYM(seg.startYM)} ~ ${formatYM(seg.endYM)} (${seg.months}개월)`}
                        className={`absolute top-1 bottom-1 flex items-center justify-center rounded-md px-1 text-[10px] sm:text-[11px] font-bold transition hover:brightness-105 active:scale-[0.98] overflow-hidden ${
                          style.barClass
                        } ${
                          isSegSelected ? 'ring-2 ring-slate-900 ring-offset-1 z-10' : ''
                        }`}
                      >
                        <span className="truncate leading-none tabular-nums">
                          {showFullText
                            ? `${seg.shortLabel} ${seg.months}m`
                            : showMiniText
                            ? `${seg.months}m`
                            : ''}
                        </span>
                      </button>
                    );
                  })}

                  {/* National Pension Diamond Marker */}
                  {pensionPct >= 0 && pensionPct <= 100 && (
                    <div
                      style={{ left: `${pensionPct}%` }}
                      title={`국민연금 개시: ${formatYM(sim.pensionStartYM)} (만 ${sim.rule.pensionAge}세)`}
                      className="pointer-events-none absolute top-1/2 z-20 -translate-x-1/2 -translate-y-1/2"
                    >
                      <div className="h-3.5 w-3.5 rotate-45 rounded-[2px] bg-slate-900 ring-2 ring-white shadow-sm" />
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Interactive Selected Segment Inspector Bar */}
      <div className="mt-4 rounded-2xl bg-slate-900 px-4 py-3 text-white">
        {selectedSeg ? (
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <div className="flex items-start gap-2.5">
              <span
                className={`mt-1 h-3 w-3 shrink-0 rounded-sm ${SEGMENT_STYLES[selectedSeg.segment.type].dotClass}`}
              />
              <div>
                <div className="flex flex-wrap items-center gap-1.5 text-xs sm:text-sm font-bold">
                  <span className="rounded bg-white/15 px-1.5 py-0.5 text-[11px] text-blue-200">
                    {selectedSeg.scenarioCode}
                  </span>
                  <span>{selectedSeg.segment.label}</span>
                  <span className="text-blue-300 tabular-nums">
                    ({formatYM(selectedSeg.segment.startYM)} ~ {formatYM(selectedSeg.segment.endYM)})
                  </span>
                </div>
                <p className="mt-0.5 text-[11px] sm:text-xs text-slate-300">
                  {selectedSeg.segment.description}
                </p>
              </div>
            </div>
            <div className="shrink-0 flex sm:flex-col items-center sm:items-end justify-between border-t sm:border-t-0 border-white/10 pt-2 sm:pt-0 text-xs tabular-nums">
              <span className="font-bold text-emerald-300">
                총 {formatMonthsKorean(selectedSeg.segment.months)}
              </span>
              <span className="text-[11px] text-slate-300">
                {selectedSeg.segment.isPast
                  ? '이미 경과한 구간'
                  : selectedSeg.segment.isActiveNow
                  ? `현재 진행 중 · 잔여 ${selectedSeg.segment.remainingMonthsFromNow}개월`
                  : `현재로부터 ${selectedSeg.segment.monthsUntilStartFromNow}개월 후 시작`}
              </span>
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-2 text-xs text-slate-300">
            <Info className="h-4 w-4 shrink-0 text-blue-400" />
            <span>
              위 타임라인의 <strong className="text-white">색상 막대</strong>를 터치하면 해당 구간의
              정확한 <strong className="text-white">시작·종료년월과 남은 개월 수</strong>가 여기에 표시됩니다.
            </span>
          </div>
        )}
      </div>
    </section>
  );
};
