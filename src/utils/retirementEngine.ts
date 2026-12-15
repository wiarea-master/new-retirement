import {
  CascadeStep,
  CohortRule,
  MonthCell,
  PolicyProposalId,
  PolicyProposalMeta,
  RetirementSimulation,
  ScenarioId,
  ScenarioResult,
  SegmentType,
  TimelineSegment,
  UnemploymentConfig,
  YearGridRow,
  YearMonth,
} from '../types/retirement';

export const DEFAULT_UNEMPLOYMENT_CONFIG: UnemploymentConfig = {
  dailyBenefit: 68100, // 2026년 구직급여 1일 상한액 (원)
  totalDays: 270, // 만 50세 이상 · 고용보험 피보험기간 10년 이상 최장 소정급여일수
};

export const POLICY_PROPOSALS: PolicyProposalMeta[] = [
  {
    id: 'so_original',
    shortName: '소병훈안 (원안)',
    fullName: '민주당 특위 소병훈안 원안 (의안번호 2223544)',
    badge: '기본 · 2026.12.3 발의',
    summary:
      '2027년 준비기간 → 2028년 희망자 1년 의무재고용 → 2029~2037년 2년마다 법정 정년 1세씩 상향 (1973년생부터 순수 법정 65세)',
  },
  {
    id: 'delayed_1y',
    shortName: '1년 순연안 (수정 가정)',
    fullName: '국회 심사 과정 1년 순연 수정 시나리오',
    badge: '수정 가능성 대비',
    summary:
      '입법 지연으로 시행일이 1년 순연(2029 재고용 · 2030년 61세 시작)될 경우, 1968년생이 제외되고 수혜 구간이 1969~1974년생으로 1년씩 후퇴합니다.',
  },
  {
    id: 'eslc_rehire',
    shortName: '경사노위 계속고용안',
    fullName: '경사노위 공익위원안 (60세 정년 + 계속고용)',
    badge: '대안 비교',
    summary:
      '법정 정년 60세를 유지하되 2028~2033년 단계적으로 65세까지 계속고용(재고용)을 의무화하는 안입니다. 고용 기회는 넓지만 60세 이후 촉탁·임금 재조정 구조입니다.',
  },
];

export function toMonthIndex(year: number, month: number): number {
  return year * 12 + (month - 1);
}

export function fromMonthIndex(idx: number): YearMonth {
  const year = Math.floor(idx / 12);
  const month = ((idx % 12) + 12) % 12 + 1;
  return { year, month };
}

export function getLastDayOfMonth(year: number, month: number): number {
  return new Date(year, month, 0).getDate();
}

export function formatYM(ym: YearMonth): string {
  return `${ym.year}.${String(ym.month).padStart(2, '0')}`;
}

export function formatYMKorean(ym: YearMonth): string {
  return `${ym.year}년 ${ym.month}월`;
}

export function formatEndDate(ym: YearMonth): string {
  const lastDay = getLastDayOfMonth(ym.year, ym.month);
  return `${ym.year}.${String(ym.month).padStart(2, '0')}.${String(lastDay).padStart(2, '0')}`;
}

export function formatMonthsKorean(months: number): string {
  if (months <= 0) return '0개월';
  const y = Math.floor(months / 12);
  const m = months % 12;
  if (y === 0) return `${m}개월`;
  if (m === 0) return `${y}년 (${months}개월)`;
  return `${y}년 ${m}개월 (${months}개월)`;
}

export function formatMonthsCompact(months: number): string {
  if (months <= 0) return '0개월';
  const y = Math.floor(months / 12);
  const m = months % 12;
  if (y === 0) return `${m}개월`;
  if (m === 0) return `${y}년`;
  return `${y}년 ${m}개월`;
}

export function formatKRW(amount: number): string {
  return `${amount.toLocaleString('ko-KR')}원`;
}

export function formatKRWMan(amount: number): string {
  const man = Math.round(amount / 10000);
  return `약 ${man.toLocaleString('ko-KR')}만 원`;
}

function getPensionAge(birthYear: number): number {
  if (birthYear <= 1952) return 60;
  if (birthYear <= 1956) return 61;
  if (birthYear <= 1960) return 62;
  if (birthYear <= 1964) return 63;
  if (birthYear <= 1968) return 64;
  return 65;
}

/**
 * 연도별 법정 정년 상향표 (startYear = 61세 시작 연도: 원안 2029, 1년 순연 2030)
 */
function getLawStatutoryAgeInYear(year: number, start61Year: number): number {
  if (year < start61Year) return 60;
  const steps = Math.floor((year - start61Year) / 2) + 1;
  return Math.min(65, 60 + steps);
}

/**
 * 재직자 누적 적용(계단식 상승) 메커니즘 시뮬레이션
 * - 근로자가 해당 연도에 도달하는 만 나이가 그해 법정 정년 미만이면 퇴직하지 않고 재직을 이어감
 */
function computeCascadingStatutoryAge(
  birthYear: number,
  start61Year: number
): { statutoryAge: number; cascadeSteps: CascadeStep[] } {
  let age = 60;
  const steps: CascadeStep[] = [];
  let prevLaw = 0;

  while (age < 65) {
    const year = birthYear + age;
    const lawAge = getLawStatutoryAgeInYear(year, start61Year);
    if (lawAge > age) {
      if (lawAge !== prevLaw) {
        steps.push({
          year,
          age,
          lawStatutoryAge: lawAge,
          label: `${year}년 만 ${age}세 [법정 ${lawAge}세]`,
        });
        prevLaw = lawAge;
      }
      age += 1;
    } else {
      steps.push({
        year,
        age,
        lawStatutoryAge: lawAge,
        label: `${year}년 만 ${age}세 법정 정년 도달`,
      });
      return { statutoryAge: age, cascadeSteps: steps };
    }
  }

  const finalYear = birthYear + 65;
  steps.push({
    year: finalYear,
    age: 65,
    lawStatutoryAge: 65,
    label: `${finalYear}년 만 65세 법정 정년 도달`,
  });
  return { statutoryAge: 65, cascadeSteps: steps };
}

/**
 * 출생연도 · 입법 시나리오별 법정 정년 · 의무재고용 · 국민연금 수급개시연령 규칙
 */
export function getCohortRule(
  birthYear: number,
  proposalId: PolicyProposalId = 'so_original'
): CohortRule {
  const pensionAge = getPensionAge(birthYear);

  if (proposalId === 'eslc_rehire') {
    // 경사노위 공익위원안(2025.5.8): 법정 정년 60세 유지, 2028~2029 62세, 2030~2031 63세, 2032 64세, 2033~ 65세 계속고용 의무화
    const statutoryAge = 60;
    let rehireYears = 0;
    let groupLabel = '유예 구간 (현행 60세)';
    let shortTag = '법정 60세';
    let isCoreTransition = false;

    if (birthYear <= 1967) {
      rehireYears = 0;
    } else if (birthYear === 1968) {
      // 보고서 주석: 2028년 기준 62세(재고용 2년) 적용 기준 (누적 적용 시 63세 해석 병존)
      rehireYears = 2;
      groupLabel = '계속고용 단계 전환 (경사노위안)';
      shortTag = '60세 + 계속고용 2~3년';
      isCoreTransition = true;
    } else {
      rehireYears = 5;
      groupLabel = '65세 계속고용 의무화 (경사노위안)';
      shortTag = '60세 + 계속고용 5년';
      isCoreTransition = birthYear <= 1973;
    }

    const finalRetireAge = statutoryAge + rehireYears;
    const legalGapYears = Math.max(0, pensionAge - finalRetireAge);

    return {
      birthYear,
      proposalId,
      statutoryAge,
      extensionYears: 0,
      rehireYears,
      finalRetireAge,
      pensionAge,
      legalGapYears,
      groupLabel,
      shortTag,
      isCoreTransition,
      cascadeSteps: [
        {
          year: birthYear + 60,
          age: 60,
          lawStatutoryAge: 60,
          label: `${birthYear + 60}년 만 60세 법정 정년 (정산)`,
        },
        ...(rehireYears > 0
          ? [
              {
                year: birthYear + finalRetireAge,
                age: finalRetireAge,
                lawStatutoryAge: finalRetireAge,
                label: `${birthYear + finalRetireAge}년 만 ${finalRetireAge}세 계속고용 종료`,
              },
            ]
          : []),
      ],
    };
  }

  // 소병훈안 원안 (rehire 2028, 61세 2029) vs 1년 순연안 (rehire 2029, 61세 2030)
  const shift = proposalId === 'delayed_1y' ? 1 : 0;
  const rehireStartYear = 2028 + shift;
  const start61Year = 2029 + shift;

  const { statutoryAge, cascadeSteps } = computeCascadingStatutoryAge(
    birthYear,
    start61Year
  );
  const statutoryRetireYear = birthYear + statutoryAge;
  const rehireYears =
    statutoryAge < 65 && statutoryRetireYear >= rehireStartYear ? 1 : 0;

  const extensionYears = Math.max(0, statutoryAge - 60);
  const finalRetireAge = statutoryAge + rehireYears;
  const legalGapYears = Math.max(0, pensionAge - finalRetireAge);

  const coreStart = 1968 + shift;
  const coreEnd = 1973 + shift;
  const isCoreTransition = birthYear >= coreStart && birthYear <= coreEnd;

  let groupLabel = `준비기간 (현행 60세)`;
  let shortTag = '법정 60세';

  if (birthYear < coreStart) {
    groupLabel = shift === 1 ? '1년 순연 시 적용 제외 (현행 60세)' : '준비기간 (현행 60세)';
    shortTag = '법정 60세';
  } else if (birthYear < coreEnd) {
    if (legalGapYears === 0) {
      groupLabel = '단계적 적용 · 연금 공백 첫 완전 해소';
    } else {
      groupLabel = `단계적 적용 핵심 구간 (${coreStart}~${coreEnd}년생)`;
    }
    shortTag =
      rehireYears > 0
        ? `법정 ${statutoryAge}세 + 재고용 ${rehireYears}년`
        : `법정 ${statutoryAge}세`;
  } else if (birthYear === coreEnd) {
    groupLabel = '순수 법정 65세 첫 세대';
    shortTag = '순수 법정 65세';
  } else {
    groupLabel = '법정 65세 완전 정착';
    shortTag = '법정 65세 정착';
  }

  return {
    birthYear,
    proposalId,
    statutoryAge,
    extensionYears,
    rehireYears,
    finalRetireAge,
    pensionAge,
    legalGapYears,
    groupLabel,
    shortTag,
    isCoreTransition,
    cascadeSteps,
  };
}

export const REFERENCE_COHORT_YEARS = [1967, 1968, 1969, 1970, 1971, 1972, 1973, 1974];

const SEGMENT_META: Record<
  SegmentType,
  { label: string; shortLabel: string; description: string }
> = {
  work_base: {
    label: '현행 재직 기간 (60세 전)',
    shortLabel: '현행 재직',
    description: '만 60세 도래 전까지의 정규 재직 기간입니다.',
  },
  sabbatical: {
    label: '안식년 (1년 유급휴직)',
    shortLabel: '안식년',
    description: '우리 회사 고유의 정년 전 1년 안식년 사용 기간입니다.',
  },
  work_extended: {
    label: '법정 정년연장 근무',
    shortLabel: '정년연장',
    description: '만 60세를 넘어 단계적 법정 정년까지 이어지는 정규 근무 기간입니다.',
  },
  rehire: {
    label: '의무 재고용 (촉탁·계속고용)',
    shortLabel: '의무재고용',
    description:
      '법정 정년 퇴직(퇴직금 정산) 후 신규 기간제 계약으로 이어지는 의무 재고용 기간입니다.',
  },
  unemployment: {
    label: '실업급여 수급 (구직급여)',
    shortLabel: '실업급여',
    description: '정년·계약만료 퇴직(비자발적 이직) 후 구직급여를 수령하는 기간입니다.',
  },
  unemployment_overlap: {
    label: '실업급여 + 국민연금 동시 수령',
    shortLabel: '실업급여+연금',
    description:
      '공백 0개월 세대로, 65세 정년퇴직 후 구직급여와 정상 노령연금을 동시 수령 가능한 기간입니다.',
  },
  gap: {
    label: '실질 소득공백 (순수 크레바스)',
    shortLabel: '실질 공백',
    description: '실업급여 종료 후 국민연금 수급 개시 전까지 근로·급여 소득이 비는 기간입니다.',
  },
  pension: {
    label: '국민연금 수급 개시',
    shortLabel: '국민연금',
    description: '수급개시연령 생월의 익월부터 국민연금(노령연금)이 지급됩니다.',
  },
};

interface ScenarioSpec {
  id: ScenarioId;
  code: string;
  title: string;
  shortTitle: string;
  subtitle: string;
  badge: string;
  sabbaticalStartIdx: number | null;
  sabbaticalEndIdx: number | null; // inclusive
}

function buildScenario(
  spec: ScenarioSpec,
  params: {
    birthYear: number;
    birthMonth: number;
    currentIdx: number;
    rule: CohortRule;
    age60EndIdx: number;
    statutoryEndIdx: number;
    rehireStartIdx: number;
    rehireEndIdx: number;
    finalRetireEndIdx: number;
    uiStartIdx: number;
    uiEndIdx: number;
    pensionStartIdx: number;
    timelineStartIdx: number;
    timelineEndIdx: number;
    gridStartYear: number;
    gridEndYear: number;
    uiMonths: number;
    netGapMonths: number;
  }
): ScenarioResult {
  const {
    birthYear,
    birthMonth,
    currentIdx,
    rule,
    age60EndIdx,
    statutoryEndIdx,
    rehireStartIdx,
    rehireEndIdx,
    finalRetireEndIdx,
    uiStartIdx,
    uiEndIdx,
    pensionStartIdx,
    timelineStartIdx,
    timelineEndIdx,
    gridStartYear,
    gridEndYear,
    uiMonths,
    netGapMonths,
  } = params;

  const classifyMonth = (m: number): SegmentType => {
    if (
      spec.sabbaticalStartIdx !== null &&
      spec.sabbaticalEndIdx !== null &&
      m >= spec.sabbaticalStartIdx &&
      m <= spec.sabbaticalEndIdx
    ) {
      return 'sabbatical';
    }
    if (m <= age60EndIdx) {
      return 'work_base';
    }
    if (m <= statutoryEndIdx) {
      return 'work_extended';
    }
    if (rule.rehireYears > 0 && m >= rehireStartIdx && m <= rehireEndIdx) {
      return 'rehire';
    }
    if (m >= uiStartIdx && m <= uiEndIdx) {
      if (m >= pensionStartIdx) {
        return 'unemployment_overlap';
      }
      return 'unemployment';
    }
    if (m < pensionStartIdx) {
      return 'gap';
    }
    return 'pension';
  };

  // 1) 연속 구간 병합
  const segments: TimelineSegment[] = [];
  let segStart = timelineStartIdx;
  let segType = classifyMonth(timelineStartIdx);

  const pushSegment = (start: number, end: number, type: SegmentType, order: number) => {
    const months = end - start + 1;
    const isPast = end < currentIdx;
    const isActiveNow = start <= currentIdx && end >= currentIdx;
    const remainingMonthsFromNow = isPast ? 0 : end - Math.max(start, currentIdx) + 1;
    const monthsUntilStartFromNow = Math.max(0, start - currentIdx);

    const meta = SEGMENT_META[type];
    let label = meta.label;
    let shortLabel = meta.shortLabel;

    if (type === 'sabbatical') {
      if (spec.id === 'sabbatical_59') {
        label = '59세 안식년 (1년)';
        shortLabel = '59세 안식년';
      } else if (spec.id === 'sabbatical_last') {
        label = `정년 마지막 해 안식년 (${rule.statutoryAge - 1}세)`;
        shortLabel = '마지막해 안식년';
      }
    } else if (type === 'work_extended' && spec.id === 'sabbatical_59') {
      label = '안식년 복귀 후 정년연장 근무';
      shortLabel = '복귀·연장근무';
    } else if (type === 'rehire') {
      label =
        spec.id === 'sabbatical_last'
          ? `안식년 복귀 후 의무재고용 (${rule.rehireYears}년)`
          : `의무 재고용 (${rule.rehireYears}년)`;
      shortLabel = rule.rehireYears > 1 ? `계속고용 ${rule.rehireYears}년` : '의무재고용';
    }

    segments.push({
      id: `${spec.id}-${order}-${type}`,
      type,
      label,
      shortLabel,
      startIdx: start,
      endIdx: end,
      startYM: fromMonthIndex(start),
      endYM: fromMonthIndex(end),
      months,
      remainingMonthsFromNow,
      monthsUntilStartFromNow,
      isPast,
      isActiveNow,
      description: meta.description,
    });
  };

  for (let m = timelineStartIdx + 1; m <= timelineEndIdx; m++) {
    const t = classifyMonth(m);
    if (t !== segType) {
      pushSegment(segStart, m - 1, segType, segments.length);
      segStart = m;
      segType = t;
    }
  }
  pushSegment(segStart, timelineEndIdx, segType, segments.length);

  // 2) 연도 x 12개월 정밀 그리드 생성
  const yearGrid: YearGridRow[] = [];
  for (let year = gridStartYear; year <= gridEndYear; year++) {
    const months: MonthCell[] = [];
    for (let month = 1; month <= 12; month++) {
      const idx = toMonthIndex(year, month);
      let cellType: MonthCell['type'];
      if (idx < currentIdx) {
        cellType = 'past_before_now';
      } else if (idx > timelineEndIdx) {
        cellType = 'after_end';
      } else {
        cellType = classifyMonth(idx);
      }
      months.push({
        idx,
        year,
        month,
        type: cellType,
        isCurrentMonth: idx === currentIdx,
        isPensionStart: idx === pensionStartIdx,
        isStatutoryRetireMonth: idx === statutoryEndIdx,
        isFinalRetireMonth: idx === finalRetireEndIdx,
      });
    }
    yearGrid.push({
      year,
      ageAtBirthMonth: year - birthYear,
      months,
    });
  }

  // 3) 현재 기준 남은 실근무 개월 수 / 총 재직 개월 수 집계
  let remainingWorkMonths = 0;
  let remainingTotalEmploymentMonths = 0;
  if (currentIdx <= finalRetireEndIdx) {
    for (let m = currentIdx; m <= finalRetireEndIdx; m++) {
      const t = classifyMonth(m);
      if (t === 'work_base' || t === 'work_extended' || t === 'rehire') {
        remainingWorkMonths++;
        remainingTotalEmploymentMonths++;
      } else if (t === 'sabbatical') {
        remainingTotalEmploymentMonths++;
      }
    }
  }

  const age59StartIdx = toMonthIndex(birthYear + 59, birthMonth) + 1;
  let totalActiveWorkFrom59ToFinal = 0;
  for (let m = age59StartIdx; m <= finalRetireEndIdx; m++) {
    const t = classifyMonth(m);
    if (t === 'work_base' || t === 'work_extended' || t === 'rehire') {
      totalActiveWorkFrom59ToFinal++;
    }
  }

  const sabbaticalPeriod =
    spec.sabbaticalStartIdx !== null && spec.sabbaticalEndIdx !== null
      ? {
          startYM: fromMonthIndex(spec.sabbaticalStartIdx),
          endYM: fromMonthIndex(spec.sabbaticalEndIdx),
          months: spec.sabbaticalEndIdx - spec.sabbaticalStartIdx + 1,
        }
      : null;

  const { summaryPoints, pros, considerations, isSameAsScenario1 } = buildCommentary({
    spec,
    rule,
    sabbaticalPeriod,
    rehireStartIdx,
    rehireEndIdx,
    statutoryEndIdx,
    finalRetireEndIdx,
    uiStartIdx,
    uiEndIdx,
    pensionStartIdx,
    uiMonths,
    netGapMonths,
  });

  return {
    id: spec.id,
    code: spec.code,
    title: spec.title,
    shortTitle: spec.shortTitle,
    subtitle: spec.subtitle,
    badge: spec.badge,
    segments,
    yearGrid,
    sabbaticalPeriod,
    remainingWorkMonths,
    remainingTotalEmploymentMonths,
    totalActiveWorkFrom59ToFinal,
    summaryPoints,
    pros,
    considerations,
    isSameAsScenario1,
  };
}

function buildCommentary(ctx: {
  spec: ScenarioSpec;
  rule: CohortRule;
  sabbaticalPeriod: { startYM: YearMonth; endYM: YearMonth; months: number } | null;
  rehireStartIdx: number;
  rehireEndIdx: number;
  statutoryEndIdx: number;
  finalRetireEndIdx: number;
  uiStartIdx: number;
  uiEndIdx: number;
  pensionStartIdx: number;
  uiMonths: number;
  netGapMonths: number;
}): {
  summaryPoints: string[];
  pros: string[];
  considerations: string[];
  isSameAsScenario1: boolean;
} {
  const {
    spec,
    rule,
    sabbaticalPeriod,
    rehireStartIdx,
    rehireEndIdx,
    statutoryEndIdx,
    finalRetireEndIdx,
    uiStartIdx,
    uiEndIdx,
    pensionStartIdx,
    uiMonths,
    netGapMonths,
  } = ctx;

  const sabStr = sabbaticalPeriod
    ? `${formatYM(sabbaticalPeriod.startYM)} ~ ${formatYM(sabbaticalPeriod.endYM)}`
    : '';
  const uiStr = `${formatYM(fromMonthIndex(uiStartIdx))} ~ ${formatYM(fromMonthIndex(uiEndIdx))}`;
  const pensionStr = formatYM(fromMonthIndex(pensionStartIdx));
  const statutoryStr = formatYM(fromMonthIndex(statutoryEndIdx));
  const finalStr = formatYM(fromMonthIndex(finalRetireEndIdx));
  const rehireStr = `${formatYM(fromMonthIndex(rehireStartIdx))} ~ ${formatYM(fromMonthIndex(rehireEndIdx))}`;

  const isOverlap = uiStartIdx >= pensionStartIdx;
  const isSameAsScenario1 = spec.id === 'sabbatical_last' && rule.statutoryAge === 60;

  if (spec.id === 'sabbatical_59') {
    const summaryPoints: string[] = [
      `현행 규정대로 만 59세(${sabStr}, 12개월)에 안식년을 먼저 사용합니다.`,
    ];
    if (rule.extensionYears > 0) {
      summaryPoints.push(
        `안식년 종료 후 복귀하여 만 ${rule.statutoryAge}세(${statutoryStr})까지 ${rule.extensionYears * 12}개월간 정규직 연장근무를 이어갑니다.`
      );
    } else if (rule.rehireYears > 0) {
      summaryPoints.push(
        `법정 정년이 만 60세(${statutoryStr})이므로, 59세 안식년 종료 시점에 기존 퇴직금을 정산한 뒤 의무재고용 ${rule.rehireYears}년(${rehireStr}) 촉탁 계약으로 복귀하게 됩니다.`
      );
    } else {
      summaryPoints.push(
        `법정 정년이 만 60세(${statutoryStr})로 유지되어 안식년 종료와 동시에 퇴직하게 됩니다.`
      );
    }

    if (rule.rehireYears > 0 && rule.extensionYears > 0) {
      summaryPoints.push(
        `법정 정년(${statutoryStr})에서 퇴직금 정산 후 의무재고용 ${rule.rehireYears}년(${rehireStr})을 마치고 최종 퇴직(${finalStr})합니다.`
      );
    }

    summaryPoints.push(
      isOverlap
        ? `최종 퇴직 직후 실업급여 ${uiMonths}개월(${uiStr})과 국민연금(${pensionStr}~)을 공백 없이 동시에 수령할 수 있습니다.`
        : `최종 퇴직 직후 실업급여 ${uiMonths}개월(${uiStr})이 이어져, 국민연금 개시(${pensionStr}) 전 실질 무소득 공백이 ${formatMonthsKorean(netGapMonths)}로 줄어듭니다.`
    );

    const pros = [
      '기존 만 59세 안식년 시점이 유지되어 체력·건강을 재충전한 뒤 연장 근무 구간에 투입될 수 있습니다.',
      '안식년이 60세 임금피크·재고용 전환 직전에 위치하므로, DB형 퇴직연금의 DC형 전환 시점과 재무 설계를 점검하기에 좋은 분기점이 됩니다.',
    ];
    const considerations = [
      rule.extensionYears > 0
        ? `1년 휴직 후 다시 현업에 복귀해 ${rule.extensionYears}년(+재고용 ${rule.rehireYears}년)간 근무해야 하므로 복귀 보직·인사배치 기준 마련이 중요합니다.`
        : '만 60세 법정 정년 세대는 정년연장 구간이 없어 기존 안식년 직후 정년퇴직(또는 재고용 계약 전환)으로 이어집니다.',
      '만 60세 도달 시 국민연금 의무가입 상한(현행 만 60세 미만)으로 회사 50% 분담이 중단될 수 있으므로, 개정안(의안번호 2223672) 통과 여부 확인이 필요합니다.',
    ];

    return { summaryPoints, pros, considerations, isSameAsScenario1: false };
  }

  if (spec.id === 'sabbatical_last') {
    const summaryPoints: string[] = [];
    if (isSameAsScenario1) {
      summaryPoints.push(
        `${rule.birthYear}년생은 법정 정년이 만 60세이므로 '59세 안식년'과 '정년 마지막 해 안식년' 시점이 동일합니다(${sabStr}).`
      );
    } else {
      summaryPoints.push(
        `안식년이 연장된 법정 정년(만 ${rule.statutoryAge}세) 직전 1년(${sabStr})으로 뒤로 이동합니다.`
      );
    }

    if (rule.rehireYears > 0) {
      summaryPoints.push(
        `안식년 종료 후 법정 정년(${statutoryStr})에서 퇴직금을 정산받은 뒤, 의무재고용 ${rule.rehireYears}년(${rehireStr})을 위해 새로운 기간제(촉탁) 계약으로 복귀합니다.`
      );
    } else {
      summaryPoints.push(
        `의무재고용이 없는 세대이므로 마지막 1년 안식년(${sabStr})을 마치고 곧바로 만 ${rule.statutoryAge}세 정년퇴직(${finalStr})합니다.`
      );
    }

    summaryPoints.push(
      isOverlap
        ? `최종 퇴직 직후 국민연금(${pensionStr}~)과 실업급여 ${uiMonths}개월(${uiStr})이 공백 없이 연결됩니다.`
        : `최종 퇴직 직후 실업급여 ${uiMonths}개월(${uiStr})을 수령하며, 실질 무소득 공백은 ${formatMonthsKorean(netGapMonths)}입니다.`
    );

    const pros = [
      '기존 "정년 직전 1년 안식년"이라는 제도 본래의 취지를 연장된 법정 정년에 맞춰 일관되게 유지합니다.',
      rule.rehireYears === 0
        ? '의무재고용 없이 안식년 직후 바로 65세 퇴직·국민연금으로 연결되는 가장 매끄러운 은퇴 경로입니다.'
        : '만 60세 이후에도 중단 없이 정규직 커리어를 이어가다가 법정 정년 직전에 휴식을 취할 수 있습니다.',
    ];
    const considerations = [
      rule.rehireYears > 0
        ? `법정 정년 마지막 해에 1년 안식년을 쓴 뒤 의무재고용(${rule.rehireYears}년)을 위해 다시 복귀해야 하는 구조가 생깁니다. 재고용 계약서는 반드시 '1년 이상'으로 명시되어야 별도 퇴직금이 발생합니다.`
        : '안식년 사용 시점이 만 64세로 늦춰지므로 중년기(59세) 휴식 기회는 뒤로 미뤄집니다.',
      'DB형 퇴직연금 가입자는 정년 직전 안식년(또는 임금피크) 기간의 감액 급여가 퇴직 직전 3개월 평균임금을 깎아먹지 않도록 사규 보호 조항 또는 선제적 DC형 전환을 반드시 확인해야 합니다.',
    ];

    return { summaryPoints, pros, considerations, isSameAsScenario1 };
  }

  // Scenario 3: no_sabbatical
  const summaryPoints: string[] = [
    `정년연장 도입과 맞물려 안식년(1년 유급휴직) 제도가 폐지되고, 법정 정년(만 ${rule.statutoryAge}세, ${statutoryStr})까지 공백 없이 계속 근무합니다.`,
  ];
  if (rule.rehireYears > 0) {
    summaryPoints.push(
      `법정 정년(${statutoryStr})에서 퇴직금 정산 후 의무재고용 ${rule.rehireYears}년(${rehireStr})까지 근무한 뒤 최종 퇴직(${finalStr})합니다.`
    );
  }
  summaryPoints.push(
    `앞선 두 시나리오와 최종 퇴직 시점·국민연금 공백은 동일하지만, 실제 출근 근무 기간이 12개월 늘어납니다.`
  );
  summaryPoints.push(
    isOverlap
      ? `퇴직 직후 국민연금(${pensionStr}~)과 실업급여 ${uiMonths}개월(${uiStr})을 동시 수령할 수 있습니다.`
      : `최종 퇴직 후 실업급여 ${uiMonths}개월(${uiStr})을 반영한 실질 소득공백은 ${formatMonthsKorean(netGapMonths)}입니다.`
  );

  const pros = [
    '휴직·복귀로 인한 보직 공백이나 인사 이동 리스크 없이 퇴직 시점까지 직무를 연속적으로 수행할 수 있습니다.',
    '안식년 감액 급여 우려 없이 정상 근로소득을 유지하며, 직장가입자 건강보험(재산보험료 0원) 혜택을 전 기간 누립니다.',
  ];
  const considerations = [
    '우리 회사 고유의 1년 유급 안식년 복지 혜택이 사라져 실질 출근 근무 기간이 12개월 증가합니다.',
    '개정안의 취업규칙 변경 한시 특례(2036년 말까지, 직무·근로시간 조정 연계 임금개편)와 맞물려 안식년 축소·임금피크제 도입 협상이 함께 진행될 가능성이 높습니다.',
  ];

  return { summaryPoints, pros, considerations, isSameAsScenario1: false };
}

export function calculateRetirementSimulation(
  birthYear: number,
  birthMonth: number,
  unemploymentConfig: UnemploymentConfig = DEFAULT_UNEMPLOYMENT_CONFIG,
  proposalId: PolicyProposalId = 'so_original',
  referenceDate: Date = new Date()
): RetirementSimulation {
  const currentYM: YearMonth = {
    year: referenceDate.getFullYear(),
    month: referenceDate.getMonth() + 1,
  };
  const currentIdx = toMonthIndex(currentYM.year, currentYM.month);
  const birthIdx = toMonthIndex(birthYear, birthMonth);
  const currentFullAge = Math.floor((currentIdx - birthIdx) / 12);

  const rule = getCohortRule(birthYear, proposalId);

  // 주요 시점 (원칙: 정년퇴직은 생월 말일까지가 근무기간)
  const age60EndIdx = birthIdx + 60 * 12;
  const age59SabStartIdx = birthIdx + 59 * 12 + 1;
  const statutoryEndIdx = birthIdx + rule.statutoryAge * 12;
  const lastYearSabStartIdx = statutoryEndIdx - 11;

  const rehireStartIdx = statutoryEndIdx + 1;
  const rehireEndIdx = statutoryEndIdx + rule.rehireYears * 12;
  const finalRetireEndIdx = rule.rehireYears > 0 ? rehireEndIdx : statutoryEndIdx;

  const uiMonths = Math.max(1, Math.round(unemploymentConfig.totalDays / 30));
  const uiStartIdx = finalRetireEndIdx + 1;
  const uiEndIdx = finalRetireEndIdx + uiMonths;

  // 국민연금 수급개시월: 수급개시연령 도달 생월의 다음 달
  const pensionStartIdx = birthIdx + rule.pensionAge * 12 + 1;

  // 법정 소득공백(개월) 및 실업급여 반영 실질 소득공백(개월)
  const legalGapMonths = Math.max(0, pensionStartIdx - (finalRetireEndIdx + 1));
  const overlapWithPensionMonths = Math.max(
    0,
    uiEndIdx - Math.max(uiStartIdx, pensionStartIdx) + 1
  );
  const netGapMonths = Math.max(0, legalGapMonths - uiMonths);

  const monthsToStatutory = Math.max(0, statutoryEndIdx - currentIdx + 1);
  const monthsToFinalRetire = Math.max(0, finalRetireEndIdx - currentIdx + 1);
  const monthsToPension = Math.max(0, pensionStartIdx - currentIdx);

  const age58StartIdx = birthIdx + 58 * 12 + 1;
  const focusStartIdx = age58StartIdx;
  const fullStartIdx = Math.min(currentIdx, age58StartIdx);
  const timelineEndIdx = Math.max(pensionStartIdx + 5, uiEndIdx + 3);

  const gridStartYear = currentYM.year >= birthYear + 56 ? currentYM.year : birthYear + 57;
  const gridEndYear = fromMonthIndex(Math.max(pensionStartIdx, uiEndIdx)).year;

  const sharedParams = {
    birthYear,
    birthMonth,
    currentIdx,
    rule,
    age60EndIdx,
    statutoryEndIdx,
    rehireStartIdx,
    rehireEndIdx,
    finalRetireEndIdx,
    uiStartIdx,
    uiEndIdx,
    pensionStartIdx,
    timelineStartIdx: fullStartIdx,
    timelineEndIdx,
    gridStartYear,
    gridEndYear,
    uiMonths,
    netGapMonths,
  };

  const scenarioSpecs: ScenarioSpec[] = [
    {
      id: 'sabbatical_59',
      code: '안 A',
      title: '현행 유지형 · 59세 안식년 후 복귀',
      shortTitle: '59세 안식년',
      subtitle: '만 59세에 안식년 1년 사용 → 복귀 후 연장 정년·의무재고용 근무',
      badge: '현행 시점 유지',
      sabbaticalStartIdx: age59SabStartIdx,
      sabbaticalEndIdx: age60EndIdx,
    },
    {
      id: 'sabbatical_last',
      code: '안 B',
      title:
        rule.rehireYears > 0
          ? `정년 연동형 · 마지막 해 안식년 후 재고용`
          : '정년 연동형 · 정년 마지막 해 안식년',
      shortTitle: '마지막해 안식년',
      subtitle:
        rule.rehireYears > 0
          ? `법정 정년(만 ${rule.statutoryAge}세) 직전 1년 안식년 → 복귀 후 의무재고용 ${rule.rehireYears}년`
          : `법정 정년(만 ${rule.statutoryAge}세) 직전 1년 안식년 → 바로 정년퇴직`,
      badge: '정년 직전 이동',
      sabbaticalStartIdx: lastYearSabStartIdx,
      sabbaticalEndIdx: statutoryEndIdx,
    },
    {
      id: 'no_sabbatical',
      code: '안 C',
      title: '안식년 폐지형 · 전 구간 계속 근무',
      shortTitle: '안식년 폐지',
      subtitle: '안식년 없이 법정 정년 및 의무재고용까지 연속 근무',
      badge: '실근무 +12개월',
      sabbaticalStartIdx: null,
      sabbaticalEndIdx: null,
    },
  ];

  const scenarios = scenarioSpecs.map((spec) => buildScenario(spec, sharedParams));

  const age60EndYM = fromMonthIndex(age60EndIdx);
  const statutoryEndYM = fromMonthIndex(statutoryEndIdx);
  const finalRetireYM = fromMonthIndex(finalRetireEndIdx);
  const pensionStartYM = fromMonthIndex(pensionStartIdx);

  const rehirePeriod =
    rule.rehireYears > 0
      ? {
          startYM: fromMonthIndex(rehireStartIdx),
          endYM: fromMonthIndex(rehireEndIdx),
          endDateStr: formatEndDate(fromMonthIndex(rehireEndIdx)),
          months: rule.rehireYears * 12,
        }
      : null;

  const monthlyEstimate = unemploymentConfig.dailyBenefit * 30;
  const totalEstimate = unemploymentConfig.dailyBenefit * unemploymentConfig.totalDays;

  return {
    birthYear,
    birthMonth,
    proposalId,
    currentYM,
    currentIdx,
    currentFullAge,
    rule,
    unemploymentConfig,
    age60EndYM,
    age60EndDateStr: formatEndDate(age60EndYM),
    statutoryEndYM,
    statutoryEndDateStr: formatEndDate(statutoryEndYM),
    rehirePeriod,
    finalRetireYM,
    finalRetireDateStr: formatEndDate(finalRetireYM),
    unemploymentPeriod: {
      startYM: fromMonthIndex(uiStartIdx),
      endYM: fromMonthIndex(uiEndIdx),
      months: uiMonths,
      days: unemploymentConfig.totalDays,
      dailyBenefit: unemploymentConfig.dailyBenefit,
      monthlyEstimate,
      totalEstimate,
      overlapWithPensionMonths,
    },
    pensionStartYM,
    monthsToStatutory,
    monthsToFinalRetire,
    monthsToPension,
    legalGapMonths,
    netGapMonths,
    focusStartIdx,
    fullStartIdx,
    timelineEndIdx,
    pensionStartIdx,
    scenarios,
  };
}
