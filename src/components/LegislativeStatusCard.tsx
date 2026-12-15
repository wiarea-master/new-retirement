import React, { useState, useEffect } from 'react';
import {
  Scale,
  ArrowRight,
  CheckSquare,
  Square,
  ChevronDown,
  ChevronUp,
  Info,
} from 'lucide-react';
import { RetirementSimulation } from '../types/retirement';

interface LegislativeStatusCardProps {
  sim: RetirementSimulation;
}

interface ChecklistItem {
  id: string;
  title: string;
  detail: string;
}

const CHECKLIST_ITEMS: ChecklistItem[] = [
  {
    id: 'rules',
    title: '사내 취업규칙의 정년퇴직일·안식년·임금피크 조항 확인',
    detail:
      '생월 말일 퇴직 규정과 안식년 기간 급여 지급률(퇴직금 평균임금 영향 여부)을 인사규정에서 미리 확인합니다.',
  },
  {
    id: 'db_dc',
    title: 'DB형 퇴직연금 가입자라면 DC형 전환 시점 선제 점검',
    detail:
      '임금피크제·임금조정이 도입될 경우 감액 개시 직전 연도에 DC형 전환이 가능한지 사내 퇴직연금 규약을 확인해 수천만 원 손실을 차단합니다.',
  },
  {
    id: 'nps_cap',
    title: '국민연금 예상 수령액 조회 & 의무가입 65세 상향 법안 추적',
    detail:
      "국민연금공단('내 곁에 국민연금')에서 예상 월액을 조회하고, 만 60세 의무가입 상한 상향 법안(의안번호 2223672) 통과 여부를 확인합니다.",
  },
  {
    id: 'health_36m',
    title: '잔존 공백기 IRP 가교 설계 & 건강보험 임의계속가입(36개월) 메모',
    detail:
      '영구 감액되는 조기노령연금(-6%/년) 대신 건보료 산정 제외 대상인 사적연금(IRP·연금저축)을 준비하고, 퇴직 후 2개월 내 임의계속가입 신청 일정을 기억해 둡니다.',
  },
  {
    id: 'legislative_watch',
    title: '2027년 상반기 국회 수정안(1년 순연 여부) 및 희망퇴직 손익 기준선 수립',
    detail:
      '시행일 순연·규모별 유예 수정 여부를 살피고, 2027~2028년 선제적 희망퇴직 제안 시 위로금 vs 연장 근무 세후 누적소득·건보료 절감액을 비교할 기준선을 세웁니다.',
  },
];

const STORAGE_KEY = 'retirement_calc_checklist_v1';

export const LegislativeStatusCard: React.FC<LegislativeStatusCardProps> = ({ sim }) => {
  const [showChecklist, setShowChecklist] = useState(true);
  const [checkedIds, setCheckedIds] = useState<string[]>(() => {
    if (typeof window === 'undefined') return [];
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(checkedIds));
    } catch {
      // ignore storage quota errors
    }
  }, [checkedIds]);

  const toggleItem = (id: string) => {
    setCheckedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  return (
    <section className="rounded-3xl bg-white p-4 sm:p-6 shadow-sm ring-1 ring-slate-200/80 space-y-4">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <Scale className="h-4.5 w-4.5 text-slate-700" />
            <h2 className="text-base sm:text-lg font-bold text-slate-900">
              입법 진행 현황 &amp; 2026~2027 실전 체크리스트
            </h2>
          </div>
          <p className="mt-0.5 text-xs text-slate-500">
            2026년 12월 15일 기준 국회 심사 현황과 {sim.birthYear}년생 재직자 누적 적용 구조를 요약합니다.
          </p>
        </div>

        <span className="inline-flex items-center rounded-full bg-blue-50 px-2.5 py-1 text-[11px] font-bold text-blue-700 ring-1 ring-inset ring-blue-200">
          의안번호 2223544 · 입법예고 단계
        </span>
      </div>

      {/* Legislative Status Strip */}
      <div className="rounded-2xl bg-slate-50 p-3.5 ring-1 ring-slate-200/80 text-xs space-y-2.5">
        <div className="flex items-start gap-2 text-slate-700 leading-relaxed">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
          <p>
            <strong className="text-slate-900">아직 본회의 미통과 상태입니다.</strong> 2026년 12월 3일
            더불어민주당 정년연장특위 중재안(소병훈 의원 대표발의)이 제출되어 12월 16일 입법예고
            마감·상임위 심사 대기 중이며, 2027년 상반기{' '}
            <strong>여야 수정 절충(1년 순연 가능성)</strong> 또는{' '}
            <strong>90일 패스트트랙 처리</strong>가 분수령이 될 전망입니다.
          </p>
        </div>

        {/* Cascading Statutory Age Steps (Page 4 Mechanism) */}
        {sim.rule.cascadeSteps.length > 0 && (
          <div className="border-t border-slate-200/80 pt-2.5">
            <div className="mb-1.5 text-[11px] font-bold text-slate-500">
              {sim.birthYear}년생 재직자 누적 적용(계단식 상승) 경로
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              {sim.rule.cascadeSteps.map((step, idx) => (
                <React.Fragment key={`${step.year}-${step.age}-${idx}`}>
                  <span
                    className={`rounded-lg px-2 py-1 text-[11px] font-semibold tabular-nums ${
                      idx === sim.rule.cascadeSteps.length - 1
                        ? 'bg-blue-600 text-white'
                        : 'bg-white text-slate-700 ring-1 ring-slate-200'
                    }`}
                  >
                    {step.label}
                  </span>
                  {idx < sim.rule.cascadeSteps.length - 1 && (
                    <ArrowRight className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                  )}
                </React.Fragment>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Interactive 5-Item Action Checklist */}
      <div className="rounded-2xl border border-slate-200 overflow-hidden">
        <button
          type="button"
          onClick={() => setShowChecklist((v) => !v)}
          className="flex w-full items-center justify-between bg-slate-50 px-4 py-3 text-left"
        >
          <div className="flex items-center gap-2">
            <span className="text-xs sm:text-sm font-bold text-slate-900">
              지금 준비할 5대 실전 체크리스트
            </span>
            <span className="rounded-full bg-blue-100 px-2 py-0.5 text-[11px] font-bold text-blue-700 tabular-nums">
              {checkedIds.length} / {CHECKLIST_ITEMS.length}
            </span>
          </div>
          {showChecklist ? (
            <ChevronUp className="h-4 w-4 text-slate-500" />
          ) : (
            <ChevronDown className="h-4 w-4 text-slate-500" />
          )}
        </button>

        {showChecklist && (
          <div className="divide-y divide-slate-100 bg-white">
            {CHECKLIST_ITEMS.map((item) => {
              const checked = checkedIds.includes(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => toggleItem(item.id)}
                  className="flex w-full items-start gap-3 px-4 py-3 text-left hover:bg-slate-50/80 transition"
                >
                  {checked ? (
                    <CheckSquare className="mt-0.5 h-4.5 w-4.5 shrink-0 text-blue-600" />
                  ) : (
                    <Square className="mt-0.5 h-4.5 w-4.5 shrink-0 text-slate-300" />
                  )}
                  <div>
                    <div
                      className={`text-xs sm:text-sm font-bold ${
                        checked ? 'text-slate-400 line-through' : 'text-slate-900'
                      }`}
                    >
                      {item.title}
                    </div>
                    <p
                      className={`mt-0.5 text-[11px] sm:text-xs leading-relaxed ${
                        checked ? 'text-slate-400' : 'text-slate-500'
                      }`}
                    >
                      {item.detail}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};
