export interface YearMonth {
  year: number;
  month: number; // 1 ~ 12
}

export type SegmentType =
  | 'work_base'
  | 'sabbatical'
  | 'work_extended'
  | 'rehire'
  | 'unemployment'
  | 'unemployment_overlap'
  | 'gap'
  | 'pension';

export type ScenarioId = 'sabbatical_59' | 'sabbatical_last' | 'no_sabbatical';

export type PolicyProposalId = 'so_original' | 'delayed_1y' | 'eslc_rehire';

export interface PolicyProposalMeta {
  id: PolicyProposalId;
  shortName: string;
  fullName: string;
  badge: string;
  summary: string;
}

export interface UnemploymentConfig {
  dailyBenefit: number; // 기본 68,100원 (2026년 상한액)
  totalDays: number; // 기본 270일 (만 50세 이상 · 피보험기간 10년 이상)
}

export interface CascadeStep {
  year: number;
  age: number;
  lawStatutoryAge: number;
  label: string;
}

export interface CohortRule {
  birthYear: number;
  proposalId: PolicyProposalId;
  statutoryAge: number;
  extensionYears: number;
  rehireYears: number;
  finalRetireAge: number;
  pensionAge: number;
  legalGapYears: number;
  groupLabel: string;
  shortTag: string;
  isCoreTransition: boolean;
  cascadeSteps: CascadeStep[];
}

export interface TimelineSegment {
  id: string;
  type: SegmentType;
  label: string;
  shortLabel: string;
  startIdx: number;
  endIdx: number; // inclusive
  startYM: YearMonth;
  endYM: YearMonth;
  months: number;
  remainingMonthsFromNow: number;
  monthsUntilStartFromNow: number;
  isPast: boolean;
  isActiveNow: boolean;
  description: string;
}

export interface MonthCell {
  idx: number;
  year: number;
  month: number;
  type: SegmentType | 'past_before_now' | 'after_end';
  isCurrentMonth: boolean;
  isPensionStart: boolean;
  isStatutoryRetireMonth: boolean;
  isFinalRetireMonth: boolean;
}

export interface YearGridRow {
  year: number;
  ageAtBirthMonth: number;
  months: MonthCell[];
}

export interface ScenarioResult {
  id: ScenarioId;
  code: string;
  title: string;
  shortTitle: string;
  subtitle: string;
  badge: string;
  segments: TimelineSegment[];
  yearGrid: YearGridRow[];
  sabbaticalPeriod: { startYM: YearMonth; endYM: YearMonth; months: number } | null;
  remainingWorkMonths: number; // 현재 기준 실근무 개월 (안식년 제외, 의무재고용 포함)
  remainingTotalEmploymentMonths: number; // 현재 기준 재직+안식년+의무재고용 총 개월
  totalActiveWorkFrom59ToFinal: number; // 59세 이후 실근무 개월
  summaryPoints: string[];
  pros: string[];
  considerations: string[];
  isSameAsScenario1?: boolean;
}

export interface RetirementSimulation {
  birthYear: number;
  birthMonth: number;
  proposalId: PolicyProposalId;
  currentYM: YearMonth;
  currentIdx: number;
  currentFullAge: number;
  rule: CohortRule;
  unemploymentConfig: UnemploymentConfig;

  // 주요 날짜 (생월 말일 원칙)
  age60EndYM: YearMonth;
  age60EndDateStr: string;
  statutoryEndYM: YearMonth;
  statutoryEndDateStr: string;
  rehirePeriod: { startYM: YearMonth; endYM: YearMonth; endDateStr: string; months: number } | null;
  finalRetireYM: YearMonth;
  finalRetireDateStr: string;
  unemploymentPeriod: {
    startYM: YearMonth;
    endYM: YearMonth;
    months: number;
    days: number;
    dailyBenefit: number;
    monthlyEstimate: number;
    totalEstimate: number;
    overlapWithPensionMonths: number;
  };
  pensionStartYM: YearMonth;

  // 현재 기준 남은 개월 수
  monthsToStatutory: number;
  monthsToFinalRetire: number;
  monthsToPension: number;
  legalGapMonths: number;
  netGapMonths: number; // 실업급여 반영 후 실질 소득공백 개월 수

  // 시각화 범위
  focusStartIdx: number;
  fullStartIdx: number;
  timelineEndIdx: number;
  pensionStartIdx: number;

  // 3가지 시나리오 결과
  scenarios: ScenarioResult[];
}
