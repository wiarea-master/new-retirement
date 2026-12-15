import React, { useState } from 'react';
import {
  Landmark,
  PiggyBank,
  HeartPulse,
  AlertTriangle,
  CheckCircle2,
  ShieldAlert,
} from 'lucide-react';
import { RetirementSimulation } from '../types/retirement';

interface FinancialStrategyCardProps {
  sim: RetirementSimulation;
}

type FinanceTab = 'pension' | 'severance' | 'health';

function getCohortTailoredAdvice(birthYear: number, rehireYears: number) {
  if (birthYear <= 1967) {
    return {
      cohortBadge: `${birthYear}년생 · 준비기간 경계 세대`,
      pension:
        '현행 만 60세 정년 적용 대상입니다. 조기노령연금(1년당 -6% 영구 감액)보다 실업급여·IRP·연금저축으로 공백기를 메우고 정상 수령을 지키는 편이 유리합니다.',
      severance:
        '만 60세 정년퇴직 시 DB형 퇴직금 일괄 정산 후 IRP 이전(연금 수령 시 퇴직소득세 30~50% 절감)을 점검하세요.',
      health:
        '퇴직 직후 최초 지역고지서 납부기한 후 2개월 이내 건강보험 임의계속가입(최대 36개월)을 신청해 지역건보료 급증을 방어하세요.',
    };
  }
  if (birthYear <= 1969) {
    return {
      cohortBadge: `${birthYear}년생 · 3년 공백 방어 핵심 세대`,
      pension:
        '조기노령연금(3년 조기 시 손익분기 77.7~78.7세)은 평생 18% 감액되므로 신중해야 합니다. 60세 이후 국민연금 의무가입 상향 법안(의안번호 2223672) 통과 여부를 꼭 확인하세요.',
      severance:
        birthYear === 1968
          ? '만 60세 퇴직금 정산 후 1년 의무재고용 계약서에 기간이 "1년 이상" 명시되어야 1년치 퇴직금이 새로 발생합니다(11개월 29일 계약 주의).'
          : '법정 정년 61세 연장 구간에 임금피크가 적용된다면 감액 직전 연도에 DB형 → DC형 전환을 검토하고, 이후 1년 재고용 계약기간(1년 이상)을 꼼꼼히 확인하세요.',
      health:
        '퇴직 직후 3년 공백기 동안 건강보험 임의계속가입(최대 36개월)을 신청하면 직장 본인부담 수준으로 3년 전체를 방어할 수 있습니다. 생활비는 건보료 비과세인 IRP·연금저축 인출이 유리합니다.',
    };
  }
  if (birthYear <= 1971) {
    return {
      cohortBadge: `${birthYear}년생 · 1~2년 단기 공백 · DC 전환 핵심 세대`,
      pension:
        '국민연금 의무가입 상향 입법 시 추가 가입 연장이 극대화됩니다. 1~2년 단기 공백은 감액 페널티가 평생 남는 조기수령보다 실업급여(9개월)+퇴직금 연금 수령으로 메우는 전략이 유리합니다.',
      severance:
        '법정 정년이 2~3년 늘어나면서 취업규칙 특례에 따른 임금피크·임금조정 가능성이 높습니다. DB형 가입자라면 피크 임금 직전 연도에 DC형 전환 여부를 최우선으로 점검하세요.',
      health:
        '1~2년 공백기는 임의계속가입(최대 36개월)으로 충분히 방어 가능합니다. 향후 연금 수령액이 피부양자 탈락선(월 166.7만 원, 과표 5.4억 초과 시 월 83.3만 원)에 근접하면 배우자 분산·ISA 활용을 준비하세요.',
    };
  }
  return {
    cohortBadge: `${birthYear}년생 · 공백 0년 · 장기 연장 세대`,
    pension:
      '만 65세까지 근로소득과 국민연금 개시가 바로 연결됩니다. 65세 이후 재취업하더라도 월평균 소득 519만 3,511원 이하이면 연금이 감액되지 않는 완화 규정(2026.6 시행)을 적극 활용하세요.',
    severance:
      rehireYears > 0
        ? '4년 장기 연장 구간의 임금피크 가능성에 대비해 선제적 DC형 전환을 검토하고, 64세 정년 후 1년 의무재고용 계약서(1년 이상 명시)로 별도 퇴직금까지 챙기세요.'
        : '5년 장기 연장 구간에서 임금피크·직무급 전환 가능성이 가장 큽니다. DB형 유지 시 과거 퇴직금까지 깎일 위험이 크므로 임금 감액 직전 선제적 DC형 전환과 분산 운용이 필수입니다.',
    health:
      '만 65세까지 직장가입자 자격을 유지해 5년간 재산 건보료 0원 혜택을 누립니다. 다만 은퇴 후 높아진 국민연금으로 자녀 피부양자 탈락 가능성이 높으므로 지역건보료 예산을 미리 반영해 두세요.',
  };
}

export const FinancialStrategyCard: React.FC<FinancialStrategyCardProps> = ({ sim }) => {
  const [activeTab, setActiveTab] = useState<FinanceTab>('pension');
  const advice = getCohortTailoredAdvice(sim.birthYear, sim.rule.rehireYears);

  return (
    <section className="rounded-3xl bg-white p-4 sm:p-6 shadow-sm ring-1 ring-slate-200/80">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-2 mb-4">
        <div>
          <div className="flex items-center gap-2">
            <ShieldAlert className="h-4.5 w-4.5 text-amber-600" />
            <h2 className="text-base sm:text-lg font-bold text-slate-900">
              실전 3대 재무 전략 &amp; 놓치기 쉬운 함정
            </h2>
          </div>
          <p className="mt-0.5 text-xs text-slate-500">
            2026년 연금개혁 · DB/DC 퇴직연금 · 2027년 확정 건보/장기요양 요율을 반영한 실무 가이드입니다.
          </p>
        </div>
        <span className="inline-flex items-center rounded-full bg-amber-50 px-2.5 py-1 text-[11px] font-bold text-amber-800 ring-1 ring-inset ring-amber-200">
          {advice.cohortBadge}
        </span>
      </div>

      {/* 3 Pillar Tabs */}
      <div className="grid grid-cols-3 gap-1.5 rounded-2xl bg-slate-100 p-1.5">
        <button
          type="button"
          onClick={() => setActiveTab('pension')}
          className={`flex items-center justify-center gap-1.5 rounded-xl px-2 py-2.5 text-xs sm:text-sm font-bold transition ${
            activeTab === 'pension'
              ? 'bg-white text-blue-700 shadow-xs ring-1 ring-slate-200/80'
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <Landmark className="h-3.5 w-3.5 shrink-0" />
          <span>국민연금</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('severance')}
          className={`flex items-center justify-center gap-1.5 rounded-xl px-2 py-2.5 text-xs sm:text-sm font-bold transition ${
            activeTab === 'severance'
              ? 'bg-white text-violet-700 shadow-xs ring-1 ring-slate-200/80'
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <PiggyBank className="h-3.5 w-3.5 shrink-0" />
          <span>퇴직금 DB/DC</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('health')}
          className={`flex items-center justify-center gap-1.5 rounded-xl px-2 py-2.5 text-xs sm:text-sm font-bold transition ${
            activeTab === 'health'
              ? 'bg-white text-emerald-700 shadow-xs ring-1 ring-slate-200/80'
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <HeartPulse className="h-3.5 w-3.5 shrink-0" />
          <span>건보료 방어</span>
        </button>
      </div>

      {/* Tab Content */}
      <div className="mt-4 space-y-3">
        {activeTab === 'pension' && (
          <>
            {/* Tailored Cohort Box */}
            <div className="rounded-2xl bg-blue-50/80 p-3.5 ring-1 ring-blue-100 text-xs sm:text-sm text-slate-800 leading-relaxed">
              <div className="font-bold text-blue-900 mb-1">
                {sim.birthYear}년생 국민연금 핵심 전략
              </div>
              {advice.pension}
            </div>

            {/* Key Facts Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="rounded-2xl border border-rose-200 bg-rose-50/50 p-3.5">
                <div className="flex items-center gap-1.5 font-bold text-rose-800 mb-1.5">
                  <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                  함정 1 · 만 60세 의무가입 상한
                </div>
                <p className="text-slate-700 leading-relaxed">
                  현행 국민연금법 제8조는 의무가입이 <strong>만 60세 미만</strong>에 묶여 있어, 별도 법
                  개정(의안번호 2223672)이 없으면 60세 이후 근무해도 <strong>회사 50% 지원이 중단</strong>
                  됩니다. 임의계속가입 시 인상된 보험료(2033년 13%) 100% 본인부담으로 원금 회수기간이{' '}
                  <strong>12.1~16.3년</strong>으로 길어집니다(의무가입 상향 시 6.0~8.1년).
                </p>
              </div>

              <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-3.5">
                <div className="flex items-center gap-1.5 font-bold text-emerald-800 mb-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                  팩트체크 · 임금 깎여도 추가 납부가 유리
                </div>
                <p className="text-slate-700 leading-relaxed tabular-nums">
                  &ldquo;임금피크로 월급이 줄면 연금이 손해&rdquo;는 속설입니다. 2026년 개혁(소득대체율
                  43%) 기준 30년 가입자(B=500만)가 60~65세 5년간 <strong>임금피크 70%(350만)</strong>로
                  더 내면 월 연금이 <strong>+17.7만 원(+12.3%)</strong>, 최저임금(220만)으로도{' '}
                  <strong>+13.9만 원(+9.7%)</strong> 평생 순증가합니다.
                </p>
              </div>
            </div>

            <div className="rounded-xl bg-slate-50 px-3.5 py-2.5 text-[11px] sm:text-xs text-slate-600 leading-relaxed tabular-nums">
              <strong className="text-slate-800">2026년 확정 기준:</strong> 보험료율 9.5%→2033년
              13.0%(매년 +0.5%p) · A값 3,193,511원 · 상한 659만 원 · 재직자 노령연금 감액 완화로{' '}
              <strong className="text-blue-700">월 소득 519만 3,511원 이하 무감액</strong>(2026.6.17 시행).
            </div>
          </>
        )}

        {activeTab === 'severance' && (
          <>
            <div className="rounded-2xl bg-violet-50/80 p-3.5 ring-1 ring-violet-100 text-xs sm:text-sm text-slate-800 leading-relaxed">
              <div className="font-bold text-violet-900 mb-1">
                {sim.birthYear}년생 퇴직연금(DB/DC) 핵심 전략
              </div>
              {advice.severance}
            </div>

            {/* DB vs DC Concrete Comparison Visual */}
            <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-3.5">
              <div className="text-xs font-bold text-slate-800 mb-2">
                70% 임금피크 5년 적용 시 퇴직금 격차 예시 (기존 근속 25년 · 월 600만 원)
              </div>
              <div className="space-y-2 text-xs tabular-nums">
                <div>
                  <div className="flex justify-between mb-0.5">
                    <span className="font-semibold text-rose-700">DB형 유지 (미조치 · 30년×420만)</span>
                    <span className="font-extrabold text-rose-600">1억 2,600만 원 (-2,400만 손실)</span>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-slate-200 overflow-hidden">
                    <div className="h-full w-[64%] rounded-full bg-rose-500" />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between mb-0.5">
                    <span className="font-semibold text-slate-600">60세 정년 시점 기준선 (25년×600만)</span>
                    <span className="font-bold text-slate-700">1억 5,000만 원</span>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-slate-200 overflow-hidden">
                    <div className="h-full w-[76%] rounded-full bg-slate-400" />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between mb-0.5">
                    <span className="font-semibold text-teal-700">60세 DC 전환 (수익률 0% 원금만)</span>
                    <span className="font-extrabold text-teal-700">1억 7,100만 원 (+4,500만 방어)</span>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-slate-200 overflow-hidden">
                    <div className="h-full w-[87%] rounded-full bg-teal-500" />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between mb-0.5">
                    <span className="font-semibold text-blue-700">60세 DC 전환 (연 3% 복리 운용)</span>
                    <span className="font-extrabold text-blue-700">1억 9,619만 원 (+7,019만 방어)</span>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-slate-200 overflow-hidden">
                    <div className="h-full w-[100%] rounded-full bg-blue-600" />
                  </div>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-amber-200 bg-amber-50/60 p-3.5 text-xs text-slate-700 leading-relaxed">
              <strong className="text-amber-900">우리 회사 안식년 + 의무재고용 체크 포인트:</strong>
              <ul className="mt-1 space-y-1 list-disc pl-4">
                <li>
                  <strong>안식년 평균임금 보호</strong>: DB형 가입자가 정년 직전 안식년(안 B)을 쓸 때,
                  안식년 감액 급여가 퇴직 직전 3개월 평균임금에 반영되지 않는지 사규를 반드시 확인하세요.
                </li>
                <li>
                  <strong>1년 의무재고용 별도 퇴직금</strong>: 재고용은 정년 퇴직금 정산 후 새 촉탁 계약으로
                  진행되며, 계약기간이 <strong>1년 이상</strong>(주 15시간 이상)이면 1년치 퇴직금이 새로
                  발생합니다. 또한 법안상 정년 <strong>3개월 전 절차 안내 의무</strong> 및 부당 거부 시{' '}
                  <strong>노동위원회 구제신청</strong> 권리가 신설됩니다.
                </li>
              </ul>
            </div>
          </>
        )}

        {activeTab === 'health' && (
          <>
            <div className="rounded-2xl bg-emerald-50/80 p-3.5 ring-1 ring-emerald-100 text-xs sm:text-sm text-slate-800 leading-relaxed">
              <div className="font-bold text-emerald-900 mb-1">
                {sim.birthYear}년생 건강보험료 · 피부양자 방어 전략
              </div>
              {advice.health}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-3.5">
                <div className="font-bold text-slate-900 mb-1.5">
                  2027년 확정 요율 &amp; 직장가입자 가치
                </div>
                <ul className="space-y-1 text-slate-700 leading-relaxed tabular-nums">
                  <li>• 건보료율 <strong>7.19% 동결</strong> (직장 본인 3.595%)</li>
                  <li>
                    • 장기요양보험료율 <strong>13.90% (+5.78% 인상)</strong>
                  </li>
                  <li>• 직장가입자는 보유 주택·토지 <strong>재산건보료 0원</strong></li>
                  <li>
                    • 지역가입자 전환 시 소득 0원이어도 과표 4억 주택(공시가 약 9억) 보유 시{' '}
                    <strong className="text-rose-600">월 약 16.4만 원(연 197만 원)</strong> 부과
                  </li>
                </ul>
              </div>

              <div className="rounded-2xl border border-rose-200 bg-rose-50/50 p-3.5">
                <div className="font-bold text-rose-900 mb-1.5">
                  자녀 피부양자 3중 탈락 기준선
                </div>
                <ul className="space-y-1 text-slate-700 leading-relaxed tabular-nums">
                  <li>
                    • 연 합산소득 <strong>2,000만 원 초과</strong> (월 약 166.7만 원)
                  </li>
                  <li>
                    • 재산 과표 <strong>5.4억 초과~9억 이하</strong>: 연 소득{' '}
                    <strong>1,000만 원 초과</strong> (월 83.3만 원)
                  </li>
                  <li>
                    • 재산 과표 <strong>9억 원 초과</strong>: 소득 무관 즉시 탈락
                  </li>
                  <li className="text-[11px] text-rose-700">
                    ※ 소득 요건 위반 시 무소득 배우자도 부부 동반 탈락 · 공적연금 50% 평가 반영(사적연금 IRP·연금저축은 미반영)
                  </li>
                </ul>
              </div>
            </div>

            <div className="rounded-xl bg-slate-900 px-3.5 py-3 text-xs text-slate-200 leading-relaxed">
              <strong className="text-emerald-300">필수 방어막 · 건강보험 임의계속가입(최대 36개월):</strong>{' '}
              퇴직 전 18개월 중 통산 1년 이상 직장가입자였다면,{' '}
              <strong className="text-white">최초 지역고지서 납부기한 후 2개월 이내</strong> 신청 시 최대
              3년간 퇴직 전 직장 본인부담 수준으로 건보료를 방어할 수 있습니다.
            </div>
          </>
        )}
      </div>
    </section>
  );
};
