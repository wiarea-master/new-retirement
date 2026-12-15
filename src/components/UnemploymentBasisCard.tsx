import React, { useState } from 'react';
import {
  FileText,
  SlidersHorizontal,
  RotateCcw,
  ChevronDown,
  ChevronUp,
  BadgeCheck,
  Info,
} from 'lucide-react';
import { RetirementSimulation, UnemploymentConfig } from '../types/retirement';
import {
  DEFAULT_UNEMPLOYMENT_CONFIG,
  formatKRW,
  formatYM,
} from '../utils/retirementEngine';

interface UnemploymentBasisCardProps {
  sim: RetirementSimulation;
  config: UnemploymentConfig;
  onChangeConfig: (next: UnemploymentConfig) => void;
}

const DAILY_PRESETS = [
  { label: '2026년 상한 (기본)', value: 68100 },
  { label: '2025년 상한', value: 66000 },
  { label: '향후 인상 가정', value: 72000 },
];

const DAYS_PRESETS = [
  { label: '270일 (9개월 · 10년↑ 기본)', value: 270 },
  { label: '240일 (8개월 · 5~10년)', value: 240 },
  { label: '210일 (7개월 · 3~5년)', value: 210 },
];

export const UnemploymentBasisCard: React.FC<UnemploymentBasisCardProps> = ({
  sim,
  config,
  onChangeConfig,
}) => {
  const [showCustom, setShowCustom] = useState(false);
  const { unemploymentPeriod, legalGapMonths, netGapMonths } = sim;

  const isDefault =
    config.dailyBenefit === DEFAULT_UNEMPLOYMENT_CONFIG.dailyBenefit &&
    config.totalDays === DEFAULT_UNEMPLOYMENT_CONFIG.totalDays;

  return (
    <section className="rounded-3xl bg-white p-4 sm:p-6 shadow-sm ring-1 ring-slate-200/80">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <FileText className="h-4.5 w-4.5 text-emerald-600" />
            <h2 className="text-base sm:text-lg font-bold text-slate-900">
              실업급여(구직급여) 기본 가정 &amp; 산출근거
            </h2>
          </div>
          <p className="mt-0.5 text-xs text-slate-500">
            우리 회사 정년퇴직 시 <strong className="text-slate-700">최고 상한액 · 최장 수급기간</strong>을
            기본값으로 타임라인에 자동 반영했습니다.
          </p>
        </div>

        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700 ring-1 ring-inset ring-emerald-200">
          <BadgeCheck className="h-3.5 w-3.5" />
          비과세 수령
        </span>
      </div>

      {/* Main Formula Highlight Box */}
      <div className="mt-4 rounded-2xl bg-gradient-to-br from-emerald-600 to-teal-700 p-4 sm:p-5 text-white shadow-md shadow-emerald-600/15">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 items-center">
          <div className="sm:col-span-2">
            <div className="text-xs font-medium text-emerald-100">
              최종 퇴직 직후 예상 구직급여 ({formatYM(unemploymentPeriod.startYM)} ~{' '}
              {formatYM(unemploymentPeriod.endYM)})
            </div>
            <div className="mt-1 text-2xl sm:text-3xl font-extrabold tracking-tight tabular-nums">
              {formatKRW(unemploymentPeriod.totalEstimate)}
            </div>
            <div className="mt-1.5 inline-flex flex-wrap items-center gap-x-2 gap-y-1 rounded-lg bg-black/15 px-2.5 py-1 text-xs font-semibold text-emerald-50 tabular-nums">
              <span>1일 {formatKRW(unemploymentPeriod.dailyBenefit)}</span>
              <span>×</span>
              <span>{unemploymentPeriod.days}일 ({unemploymentPeriod.months}개월)</span>
              <span>=</span>
              <span>월 환산 약 {formatKRW(unemploymentPeriod.monthlyEstimate)}</span>
            </div>
          </div>

          <div className="rounded-xl bg-white/15 p-3 backdrop-blur-xs text-xs tabular-nums">
            <div className="text-emerald-100 font-medium">소득공백 단축 효과</div>
            <div className="mt-1 flex items-baseline gap-1.5">
              <span className="text-emerald-200 line-through">{legalGapMonths}개월</span>
              <span>→</span>
              <span className="text-lg font-extrabold text-white">
                {netGapMonths}개월
              </span>
            </div>
            <div className="mt-0.5 text-[11px] text-emerald-100">
              {unemploymentPeriod.overlapWithPensionMonths > 0
                ? `연금과 ${unemploymentPeriod.overlapWithPensionMonths}개월 동시 수령`
                : `크레바스 ${legalGapMonths - netGapMonths}개월 완충`}
            </div>
          </div>
        </div>
      </div>

      {/* Structured Calculation Basis Table (산출근거) */}
      <div className="mt-4 rounded-2xl border border-slate-200 bg-slate-50/70 overflow-hidden">
        <div className="border-b border-slate-200 bg-slate-100/80 px-4 py-2.5 text-xs font-bold text-slate-700">
          항목별 산출근거 (고용보험법 기준)
        </div>
        <dl className="divide-y divide-slate-200/70 text-xs sm:text-sm">
          <div className="grid grid-cols-1 sm:grid-cols-[140px_1fr] gap-1 px-4 py-3">
            <dt className="font-bold text-slate-600">적용 법령·사유</dt>
            <dd className="text-slate-700 leading-relaxed">
              <strong>고용보험법 제45조·제46조·제50조</strong>. 정년퇴직 및 의무재고용 계약기간 만료에
              따른 퇴직은 <strong>비자발적 이직</strong>으로 구직급여 수급 자격이 인정됩니다.
            </dd>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-[140px_1fr] gap-1 px-4 py-3">
            <dt className="font-bold text-slate-600">소정급여일수 산출</dt>
            <dd className="text-slate-700 leading-relaxed tabular-nums">
              이직일 기준 <strong>만 50세 이상</strong> + <strong>고용보험 피보험기간 10년 이상</strong> 구간
              적용 → 법정 최장 <strong>{unemploymentPeriod.days}일 (약 {unemploymentPeriod.months}개월)</strong>.
              <span className="block text-[11px] text-slate-500 mt-0.5">
                ※ 대기기간 7일 후 1차(8일분), 이후 28일 단위 실업인정 지급으로 실제 체감 기간은 약 9개월입니다.
              </span>
            </dd>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-[140px_1fr] gap-1 px-4 py-3">
            <dt className="font-bold text-slate-600">1일 구직급여액</dt>
            <dd className="text-slate-700 leading-relaxed tabular-nums">
              원칙은 퇴직 전 3개월 평균임금의 60%이나, 상한액 적용 시{' '}
              <strong>1일 {formatKRW(unemploymentPeriod.dailyBenefit)}</strong> (2026년 1월 상향 고시 상한액
              68,100원 기준, 기존 2019~2025년은 66,000원).
              <span className="block text-[11px] text-slate-500 mt-0.5">
                ※ 30일 환산 월 약 {formatKRW(unemploymentPeriod.monthlyEstimate)} / 28일 인정주기 기준 회당 약{' '}
                {formatKRW(unemploymentPeriod.dailyBenefit * 28)} (전액 비과세)
              </span>
            </dd>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-[140px_1fr] gap-1 px-4 py-3">
            <dt className="font-bold text-slate-600">65세 퇴직·연금 중복</dt>
            <dd className="text-slate-700 leading-relaxed">
              <strong>고용보험법 제10조 제2항 단서</strong>에 따라 만 65세 이전부터 고용보험 피보험자격을
              계속 유지하다가 <strong>만 65세에 정년퇴직하는 경우에도 구직급여를 정상 수급</strong>할 수
              있습니다. 또한 <strong>정상 노령연금과 구직급여는 중복 수령이 가능</strong>합니다.
              <span className="block text-[11px] text-rose-600 mt-0.5">
                ※ 단, 조기노령연금(감액 수령) 신청 시에는 구직급여 수급 기간 동안 연금 지급이 정지됩니다.
              </span>
            </dd>
          </div>
        </dl>
      </div>

      {/* Expandable Optional Customizer */}
      <div className="mt-3">
        <button
          type="button"
          onClick={() => setShowCustom((v) => !v)}
          className="flex w-full items-center justify-between rounded-xl bg-slate-100 px-3.5 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-200/70 transition"
        >
          <span className="flex items-center gap-1.5">
            <SlidersHorizontal className="h-3.5 w-3.5 text-slate-500" />
            실업급여 가정 수치 직접 조정해 보기 {!isDefault && '(사용자 조정됨)'}
          </span>
          {showCustom ? (
            <ChevronUp className="h-4 w-4 text-slate-500" />
          ) : (
            <ChevronDown className="h-4 w-4 text-slate-500" />
          )}
        </button>

        {showCustom && (
          <div className="mt-2.5 rounded-2xl border border-slate-200 bg-white p-4 space-y-3.5">
            <div>
              <div className="mb-1.5 text-xs font-bold text-slate-700">1일 구직급여액</div>
              <div className="flex flex-wrap gap-1.5">
                {DAILY_PRESETS.map((p) => (
                  <button
                    key={p.value}
                    type="button"
                    onClick={() => onChangeConfig({ ...config, dailyBenefit: p.value })}
                    className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold tabular-nums transition ${
                      config.dailyBenefit === p.value
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {p.label} ({p.value.toLocaleString()}원)
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="mb-1.5 text-xs font-bold text-slate-700">소정급여일수</div>
              <div className="flex flex-wrap gap-1.5">
                {DAYS_PRESETS.map((p) => (
                  <button
                    key={p.value}
                    type="button"
                    onClick={() => onChangeConfig({ ...config, totalDays: p.value })}
                    className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold tabular-nums transition ${
                      config.totalDays === p.value
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-slate-100 pt-2.5">
              <span className="flex items-center gap-1 text-[11px] text-slate-400">
                <Info className="h-3.5 w-3.5" />
                변경 시 상단 차트와 실질 공백이 즉시 재계산됩니다.
              </span>
              {!isDefault && (
                <button
                  type="button"
                  onClick={() => onChangeConfig(DEFAULT_UNEMPLOYMENT_CONFIG)}
                  className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-200"
                >
                  <RotateCcw className="h-3 w-3" />
                  기본값 복원
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
