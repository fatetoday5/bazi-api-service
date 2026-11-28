export type TLanguage = 'en' | 'zh-CN' | 'zh-TW' | 'es' | 'fr';

export interface IBaziRequest {
  birthDate: string;
  birthTime?: string;
  gender: "male" | "female";
  timezone?: string;
  longitude?: number;
  language?: string;
}

export interface ILuckPillar {
  age: number;
  pillar: string;
}

export interface IBaziResponseData {
  input: {
    birthDate: string;
    birthTime: string;
    gender: "male" | "female";
    timezone: string;
    longitude?: number;
    language: string;
  };
  solar: {
    solarYear: number;
    solarMonth: number;
    solarDay: number;
    solarHour: number;
    solarMinute: number;
    solarDateTime: string;
    weekDay: string;
    civilDateTime?: string;
    trueSolarDateTime?: string;
    adjustmentMinutes?: number;
  } | null;
  lunar: {
    lunarYear: number;
    lunarMonth: number;
    lunarDay: number;
    leapMonth: number;
    chineseDate: string;
  } | null;
  pillars: {
    yearPillar: string;
    monthPillar: string;
    dayPillar: string;
    hourPillar: string;
  } | null;
  heavenlyStems: {
    yearStem: string;
    monthStem: string;
    dayStem: string;
    hourStem: string;
  } | null;
  earthlyBranches: {
    yearBranch: string;
    monthBranch: string;
    dayBranch: string;
    hourBranch: string;
  } | null;
  fiveElements: {
    yearElement: string;
    monthElement: string;
    dayElement: string;
    hourElement: string;
    statistics: Record<string, string>;
  } | null;
  hiddenStems: {
    yearHiddenStems: string[];
    monthHiddenStems: string[];
    dayHiddenStems: string[];
    hourHiddenStems: string[];
  } | null;
  tenGods: {
    yearTenGod: string;
    monthTenGod: string;
    dayTenGod: string;
    hourTenGod: string;
    distribution?: Record<string, string>;
  } | null;
  naYin: {
    yearNaYin: string;
    monthNaYin: string;
    dayNaYin: string;
    hourNaYin: string;
  } | null;
  zodiac: {
    chineseZodiac: string;
    animal: string;
  } | null;
  constellation: {
    westernConstellation: string;
  } | null;
  solarTerms: {
    currentSolarTerm: string | null;
    previousSolarTerm: string | null;
    nextSolarTerm: string | null;
  } | null;
  luckPillars: {
    direction: string;
    forward: boolean;
    startingAge: number;
    startingDate: string;
    pillars: ILuckPillar[];
  } | null;
  analysis: {
    strongestElement: string;
    weakestElement: string;
    missingElements: string[];
    balanced: boolean;
    voidBranch: string;
    twelveGrowthPhases: string[];
    godsAndStars: {
      nobleman: string;
      peachBlossom: string;
      academicStar: string;
      travelHorse: string;
      generalStar: string;
    };
  } | null;
}
