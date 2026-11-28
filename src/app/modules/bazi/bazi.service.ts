import { Solar, LunarYear, I18n } from "lunar-typescript";
import { computeTrueSolarTime } from "../../../helpers/solarTime.helper";
import {
  calculateWuXingStats,
  calculateTenGodsDistribution,
  calculateGodsAndStars,
  calculateElementsBalance,
} from "../../../helpers/astrology.helper";
import {
  IBaziRequest,
  IBaziResponseData,
  ILuckPillar,
  TLanguage,
} from "./bazi.interface";

/**
 * Normalizes input language string into standard language codes.
 *
 * @param language Provided language string or dropdown code
 * @returns Standardized TLanguage ('en' | 'zh-CN' | 'zh-TW' | 'es' | 'fr')
 */
const normalizeLanguage = (language?: string): TLanguage => {
  if (!language) return "en";
  const trimmed = language.trim();
  const lower = trimmed.toLowerCase();

  if (trimmed === "zh-CN" || trimmed === "zh" || lower === "simplified chinese") {
    return "zh-CN";
  }
  if (trimmed === "zh-TW" || trimmed === "zh-HK" || lower === "traditional chinese") {
    return "zh-TW";
  }
  if (trimmed === "es" || lower === "spanish") {
    return "es";
  }
  if (trimmed === "fr" || lower === "french") {
    return "fr";
  }
  return "en";
};

/**
 * Calculates BaZi (Four Pillars of Destiny) with astronomical True Solar Time (TST)
 * and classical Zi-hour day boundary (早晚子时 sect 1).
 *
 * @param payload Validated request payload containing birth details
 * @returns Production-grade structured BaZi data
 */
const calculateBazi = async (
  payload: IBaziRequest,
): Promise<IBaziResponseData> => {
  const {
    birthDate,
    birthTime,
    gender,
    timezone = "Asia/Shanghai",
    longitude,
    language = "en",
  } = payload;

  const normalizedLanguage = normalizeLanguage(language);

  // Preserve '00:00' midnight while defaulting truly empty time to solar noon '12:00'
  const rawTime = (birthTime ?? "").trim();
  const processedBirthTime = rawTime !== "" ? rawTime : "12:00";

  // 1. Calculate Astronomical True Solar Time (TST) with Longitude Correction & Equation of Time (EoT)
  const tst = computeTrueSolarTime(
    birthDate,
    processedBirthTime,
    timezone,
    longitude,
  );

  // 2. Initialize Solar object from calculated True Solar Time
  const solar = Solar.fromYmdHms(
    tst.sYear,
    tst.sMonth,
    tst.sDay,
    tst.sHour,
    tst.sMinute,
    tst.sSecond,
  );

  // 3. Initialize Lunar and EightChar objects
  const lunar = solar.getLunar();
  const eightChar = lunar.getEightChar();

  // 4. Zi-Hour Day Boundary (早晚子时):
  // In classical Zi Ping BaZi, day boundary shifts at 23:00 (sect 1)
  eightChar.setSect(1);

  // Ensure internal calculations remain in Chinese to preserve accurate astrological mappings
  I18n.setLanguage("chs");

  // 5. Five Elements (Wu Xing) statistics
  const { statistics: wuXingStats, rawWuXingStats } =
    calculateWuXingStats(eightChar);

  // 6. Ten Gods (Shi Shen) distribution
  const tenGodsDistribution = calculateTenGodsDistribution(eightChar);

  // 7. Shen Sha (Gods & Stars)
  const godsAndStars = calculateGodsAndStars(eightChar);

  // 8. Luck Pillars (Da Yun): gender 1 for male, 0 for female; sect 2 for minute precision
  const yun = eightChar.getYun(gender === "male" ? 1 : 0, 2);
  const daYunArr = yun.getDaYun();
  const luckPillars: ILuckPillar[] = daYunArr
    .filter((daYun) => daYun.getGanZhi() !== "")
    .map((daYun) => ({
      age: daYun.getStartAge(),
      pillar: daYun.getGanZhi(),
    }));

  const lunarYearObj = LunarYear.fromYear(lunar.getYear());

  // 9. Element Balance Analysis
  const { strongestElement, weakestElement, missingElements, balanced } =
    calculateElementsBalance(rawWuXingStats);

  const response: IBaziResponseData = {
    input: {
      birthDate,
      birthTime: processedBirthTime,
      gender,
      timezone: tst.resolvedTimezone,
      longitude: tst.resolvedLongitude,
      language: normalizedLanguage,
    },
    solar: {
      solarYear: solar.getYear(),
      solarMonth: solar.getMonth(),
      solarDay: solar.getDay(),
      solarHour: solar.getHour(),
      solarMinute: solar.getMinute(),
      solarDateTime: solar.toYmdHms(),
      weekDay: "星期" + solar.getWeekInChinese(),
      civilDateTime: tst.civilDateTime,
      trueSolarDateTime: tst.trueSolarDateTime,
      adjustmentMinutes:
        Math.round(tst.totalCorrectionMinutes * 100) / 100,
    },
    lunar: {
      lunarYear: lunar.getYear(),
      lunarMonth: lunar.getMonth(),
      lunarDay: lunar.getDay(),
      leapMonth: lunarYearObj.getLeapMonth(),
      chineseDate: lunar.toString(),
    },
    pillars: {
      yearPillar: eightChar.getYear(),
      monthPillar: eightChar.getMonth(),
      dayPillar: eightChar.getDay(),
      hourPillar: eightChar.getTime(),
    },
    heavenlyStems: {
      yearStem: eightChar.getYearGan(),
      monthStem: eightChar.getMonthGan(),
      dayStem: eightChar.getDayGan(),
      hourStem: eightChar.getTimeGan(),
    },
    earthlyBranches: {
      yearBranch: eightChar.getYearZhi(),
      monthBranch: eightChar.getMonthZhi(),
      dayBranch: eightChar.getDayZhi(),
      hourBranch: eightChar.getTimeZhi(),
    },
    fiveElements: {
      yearElement: eightChar.getYearWuXing(),
      monthElement: eightChar.getMonthWuXing(),
      dayElement: eightChar.getDayWuXing(),
      hourElement: eightChar.getTimeWuXing(),
      statistics: wuXingStats,
    },
    hiddenStems: {
      yearHiddenStems: eightChar.getYearHideGan(),
      monthHiddenStems: eightChar.getMonthHideGan(),
      dayHiddenStems: eightChar.getDayHideGan(),
      hourHiddenStems: eightChar.getTimeHideGan(),
    },
    tenGods: {
      yearTenGod: eightChar.getYearShiShenGan(),
      monthTenGod: eightChar.getMonthShiShenGan(),
      dayTenGod: eightChar.getDayShiShenGan(),
      hourTenGod: eightChar.getTimeShiShenGan(),
      distribution: tenGodsDistribution,
    },
    naYin: {
      yearNaYin: eightChar.getYearNaYin(),
      monthNaYin: eightChar.getMonthNaYin(),
      dayNaYin: eightChar.getDayNaYin(),
      hourNaYin: eightChar.getTimeNaYin(),
    },
    zodiac: {
      chineseZodiac: lunar.getYearShengXiao(),
      animal: lunar.getYearShengXiao(),
    },
    constellation: {
      westernConstellation: solar.getXingZuo(),
    },
    solarTerms: {
      currentSolarTerm: lunar.getJieQi() || lunar.getPrevJieQi().getName(),
      previousSolarTerm: lunar.getPrevJieQi().getName(),
      nextSolarTerm: lunar.getNextJieQi().getName(),
    },
    luckPillars: {
      direction: yun.isForward() ? "顺" : "逆",
      forward: yun.isForward(),
      startingAge:
        luckPillars.length > 0 ? luckPillars[0].age : yun.getStartYear(),
      startingDate: yun.getStartSolar().toYmd(),
      pillars: luckPillars,
    },
    analysis: {
      strongestElement,
      weakestElement,
      missingElements,
      balanced,
      voidBranch: eightChar.getDayXunKong(),
      twelveGrowthPhases: [
        eightChar.getYearDiShi(),
        eightChar.getMonthDiShi(),
        eightChar.getDayDiShi(),
        eightChar.getTimeDiShi(),
      ],
      godsAndStars,
    },
  };

  return response;
};

export const BaziService = {
  calculateBazi,
};
