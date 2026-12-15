import { useMemo, useState, useEffect } from 'react';
import { Share2, Check } from 'lucide-react';
import {
  calculateRetirementSimulation,
  DEFAULT_UNEMPLOYMENT_CONFIG,
} from './utils/retirementEngine';
import {
  PolicyProposalId,
  ScenarioId,
  UnemploymentConfig,
} from './types/retirement';
import { BirthInputCard } from './components/BirthInputCard';
import { SummaryKpiGrid } from './components/SummaryKpiGrid';
import { ScenarioComparisonChart } from './components/ScenarioComparisonChart';
import { ScenarioDetailSection } from './components/ScenarioDetailSection';
import { UnemploymentBasisCard } from './components/UnemploymentBasisCard';
import { FinancialStrategyCard } from './components/FinancialStrategyCard';
import { LegislativeStatusCard } from './components/LegislativeStatusCard';
import { CohortOverviewTable } from './components/CohortOverviewTable';

function getInitialParamsFromUrl(): {
  year: number;
  month: number;
  proposal: PolicyProposalId;
} {
  if (typeof window === 'undefined') {
    return { year: 1970, month: 6, proposal: 'so_original' };
  }
  const params = new URLSearchParams(window.location.search);
  const y = Number(params.get('y'));
  const m = Number(params.get('m'));
  const p = params.get('p');
  const year = y >= 1960 && y <= 1995 ? y : 1970;
  const month = m >= 1 && m <= 12 ? m : 6;
  const proposal: PolicyProposalId =
    p === 'delayed_1y' || p === 'eslc_rehire' ? p : 'so_original';
  return { year, month, proposal };
}

export default function App() {
  const initial = useMemo(() => getInitialParamsFromUrl(), []);
  const [birthYear, setBirthYear] = useState<number>(initial.year);
  const [birthMonth, setBirthMonth] = useState<number>(initial.month);
  const [proposalId, setProposalId] = useState<PolicyProposalId>(initial.proposal);
  const [activeScenarioId, setActiveScenarioId] =
    useState<ScenarioId>('sabbatical_59');
  const [unemploymentConfig, setUnemploymentConfig] =
    useState<UnemploymentConfig>(DEFAULT_UNEMPLOYMENT_CONFIG);
  const [copied, setCopied] = useState(false);

  // URL 쿼리 동기화 (동료 공유·홈 화면 즐겨찾기 지원)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const url = new URL(window.location.href);
    url.searchParams.set('y', String(birthYear));
    url.searchParams.set('m', String(birthMonth));
    if (proposalId === 'so_original') {
      url.searchParams.delete('p');
    } else {
      url.searchParams.set('p', proposalId);
    }
    window.history.replaceState({}, '', url.toString());
  }, [birthYear, birthMonth, proposalId]);

  const sim = useMemo(
    () =>
      calculateRetirementSimulation(
        birthYear,
        birthMonth,
        unemploymentConfig,
        proposalId
      ),
    [birthYear, birthMonth, unemploymentConfig, proposalId]
  );

  const handleShare = async () => {
    const shareUrl = window.location.href;
    const shareText = `${birthYear}년 ${birthMonth}월생 정년연장·안식년 시뮬레이션 결과 (법정 정년 ${sim.statutoryEndDateStr}, 최종 퇴직 ${sim.finalRetireDateStr})`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: '우리 회사 정년연장 · 안식년 시뮬레이터',
          text: shareText,
          url: shareUrl,
        });
        return;
      } catch {
        // 사용자가 공유 창을 닫은 경우 무시
      }
    }

    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // 클립보드 권한 불가 시 무시
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 pb-14">
      <main className="mx-auto max-w-4xl px-3.5 sm:px-6 pt-4 sm:pt-7 space-y-4 sm:space-y-5">
        {/* 1. 생년월 입력 · 입법안 스위치 히어로 카드 */}
        <BirthInputCard
          birthYear={birthYear}
          birthMonth={birthMonth}
          proposalId={proposalId}
          currentYM={sim.currentYM}
          currentFullAge={sim.currentFullAge}
          rule={sim.rule}
          onChangeBirthYear={setBirthYear}
          onChangeBirthMonth={setBirthMonth}
          onChangeProposalId={setProposalId}
        />

        {/* 2. 핵심 요약 4-KPI 대시보드 */}
        <SummaryKpiGrid sim={sim} />

        {/* 3. 안식년 3가지 시나리오 통합 비교 타임라인 차트 */}
        <ScenarioComparisonChart
          sim={sim}
          activeScenarioId={activeScenarioId}
          onSelectScenario={setActiveScenarioId}
        />

        {/* 4. 시나리오별 월단위 정밀 캘린더 + 일정표 + 해설 */}
        <ScenarioDetailSection
          sim={sim}
          activeScenarioId={activeScenarioId}
          onSelectScenario={setActiveScenarioId}
        />

        {/* 5. 실업급여 기본 가정 및 산출근거 */}
        <UnemploymentBasisCard
          sim={sim}
          config={unemploymentConfig}
          onChangeConfig={setUnemploymentConfig}
        />

        {/* 6. 출생연도 맞춤 3대 실전 재무 전략 (국민연금·DB/DC·건보료 36개월 방어막) */}
        <FinancialStrategyCard sim={sim} />

        {/* 7. 입법 진행 현황 · 계단식 누적 적용 경로 & 5대 실전 체크리스트 */}
        <LegislativeStatusCard sim={sim} />

        {/* 8. 1967~1974년생 전체 세대 비교표 */}
        <CohortOverviewTable
          selectedBirthYear={birthYear}
          proposalId={proposalId}
          onSelectBirthYear={(y) => {
            setBirthYear(y);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        />

        {/* Footer & Share Button */}
        <footer className="rounded-2xl bg-slate-100/90 px-4 py-4 text-center space-y-3">
          <button
            type="button"
            onClick={handleShare}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-bold text-white shadow-xs transition hover:bg-slate-800 active:scale-95"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-400" />
                현재 결과 링크가 복사되었습니다
              </>
            ) : (
              <>
                <Share2 className="h-3.5 w-3.5" />
                내 시뮬레이션 링크 공유하기
              </>
            )}
          </button>

          <p className="text-[11px] leading-relaxed text-slate-500">
            본 시뮬레이터는 2026년 12월 3일 발의된 고령자고용법 일부개정법률안(의안번호 2223544 ·
            소병훈 의원 대표발의) 및 2026년 연금개혁·고용보험법 구직급여 상한액(일 68,100원·270일)·2027년
            확정 건강보험/장기요양 요율을 바탕으로 제작되었습니다. 현재 국회 심사 대기 중이므로 최종
            입법 내용과 사내 노사 합의에 따라 적용 시점 및 조건이 달라질 수 있습니다.
          </p>
        </footer>
      </main>
    </div>
  );
}
