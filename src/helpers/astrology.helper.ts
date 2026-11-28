import { EightChar } from "lunar-typescript";

export interface IWuXingResult {
  statistics: Record<string, string>;
  rawWuXingStats: Record<string, number>;
}

export interface IGodsAndStars {
  nobleman: string;
  peachBlossom: string;
  academicStar: string;
  travelHorse: string;
  generalStar: string;
}

export interface IElementsBalance {
  strongestElement: string;
  weakestElement: string;
  missingElements: string[];
  balanced: boolean;
}

/**
 * Calculates Five Elements (Wu Xing) statistics and percentages.
 *
 * @param eightChar Initialized EightChar object
 * @returns Wu Xing distribution statistics
 */
export const calculateWuXingStats = (eightChar: EightChar): IWuXingResult => {
  const rawWuXingStats: Record<string, number> = {
    木: 0,
    火: 0,
    土: 0,
    金: 0,
    水: 0,
  };

  const mapWuXing = (wx: string): void => {
    if (wx.includes("木")) rawWuXingStats["木"] += wx.split("木").length - 1;
    if (wx.includes("火")) rawWuXingStats["火"] += wx.split("火").length - 1;
    if (wx.includes("土")) rawWuXingStats["土"] += wx.split("土").length - 1;
    if (wx.includes("金")) rawWuXingStats["金"] += wx.split("金").length - 1;
    if (wx.includes("水")) rawWuXingStats["水"] += wx.split("水").length - 1;
  };

  [
    eightChar.getYearWuXing(),
    eightChar.getMonthWuXing(),
    eightChar.getDayWuXing(),
    eightChar.getTimeWuXing(),
  ].forEach(mapWuXing);

  const totalElements = Object.values(rawWuXingStats).reduce(
    (sum, val) => sum + val,
    0,
  );

  const statistics: Record<string, string> = {};
  for (const key in rawWuXingStats) {
    statistics[key] =
      totalElements > 0
        ? Math.round((rawWuXingStats[key] / totalElements) * 100) + "%"
        : "0%";
  }

  return { statistics, rawWuXingStats };
};

/**
 * Calculates Ten Gods (Shi Shen) distribution percentages.
 *
 * @param eightChar Initialized EightChar object
 * @returns Ten Gods distribution map
 */
export const calculateTenGodsDistribution = (
  eightChar: EightChar,
): Record<string, string> => {
  const allTenGods = [
    eightChar.getYearShiShenGan(),
    eightChar.getMonthShiShenGan(),
    eightChar.getDayShiShenGan(),
    eightChar.getTimeShiShenGan(),
    ...eightChar.getYearShiShenZhi(),
    ...eightChar.getMonthShiShenZhi(),
    ...eightChar.getDayShiShenZhi(),
    ...eightChar.getTimeShiShenZhi(),
  ].filter((g) => g && g !== "日主" && g !== "同类" && g !== "异类");

  const tenGodsCount: Record<string, number> = {};
  allTenGods.forEach((god) => {
    tenGodsCount[god] = (tenGodsCount[god] || 0) + 1;
  });

  const totalTenGods = allTenGods.length;
  const distribution: Record<string, string> = {};
  for (const god in tenGodsCount) {
    distribution[god] =
      totalTenGods > 0
        ? Math.round((tenGodsCount[god] / totalTenGods) * 100) + "%"
        : "0%";
  }

  return distribution;
};

/**
 * Calculates Shen Sha (Gods and Stars) for Nobleman, Peach Blossom, Horse, General, and Academic.
 *
 * @param eightChar Initialized EightChar object
 * @returns Gods and Stars object
 */
export const calculateGodsAndStars = (eightChar: EightChar): IGodsAndStars => {
  const dayGan = eightChar.getDayGan();
  const yearGan = eightChar.getYearGan();
  const dayZhi = eightChar.getDayZhi();
  const yearZhi = eightChar.getYearZhi();
  const allZhi = [
    eightChar.getYearZhi(),
    eightChar.getMonthZhi(),
    eightChar.getDayZhi(),
    eightChar.getTimeZhi(),
  ];

  // Nobleman (天乙贵人)
  const noblemanMap: Record<string, string[]> = {
    甲: ["丑", "未"],
    戊: ["丑", "未"],
    庚: ["丑", "未"],
    乙: ["子", "申"],
    己: ["子", "申"],
    丙: ["亥", "酉"],
    丁: ["亥", "酉"],
    壬: ["卯", "巳"],
    癸: ["卯", "巳"],
    辛: ["寅", "午"],
  };
  const noblemanTargets = [
    ...(noblemanMap[dayGan] || []),
    ...(noblemanMap[yearGan] || []),
  ];
  const noblemanMatches = [
    ...new Set(allZhi.filter((zhi) => noblemanTargets.includes(zhi))),
  ];
  const nobleman =
    noblemanMatches.length > 0 ? noblemanMatches.join(", ") : "无";

  // Peach Blossom (桃花)
  const peachMap: Record<string, string> = {
    申: "酉",
    子: "酉",
    辰: "酉",
    亥: "子",
    卯: "子",
    未: "子",
    寅: "卯",
    午: "卯",
    戌: "卯",
    巳: "午",
    酉: "午",
    丑: "午",
  };
  const peachTargets = [peachMap[dayZhi], peachMap[yearZhi]].filter(Boolean);
  const peachMatches = [
    ...new Set(allZhi.filter((zhi) => peachTargets.includes(zhi))),
  ];
  const peachBlossom =
    peachMatches.length > 0 ? peachMatches.join(", ") : "无";

  // Travel Horse (驿马)
  const horseMap: Record<string, string> = {
    申: "寅",
    子: "寅",
    辰: "寅",
    亥: "巳",
    卯: "巳",
    未: "巳",
    寅: "申",
    午: "申",
    戌: "申",
    巳: "亥",
    酉: "亥",
    丑: "亥",
  };
  const horseTargets = [horseMap[dayZhi], horseMap[yearZhi]].filter(Boolean);
  const horseMatches = [
    ...new Set(allZhi.filter((zhi) => horseTargets.includes(zhi))),
  ];
  const travelHorse =
    horseMatches.length > 0 ? horseMatches.join(", ") : "无";

  // General Star (将星)
  const generalMap: Record<string, string> = {
    申: "子",
    子: "子",
    辰: "子",
    亥: "卯",
    卯: "卯",
    未: "卯",
    寅: "午",
    午: "午",
    戌: "午",
    巳: "酉",
    酉: "酉",
    丑: "酉",
  };
  const generalTargets = [generalMap[dayZhi], generalMap[yearZhi]].filter(
    Boolean,
  );
  const generalMatches = [
    ...new Set(allZhi.filter((zhi) => generalTargets.includes(zhi))),
  ];
  const generalStar =
    generalMatches.length > 0 ? generalMatches.join(", ") : "无";

  // Academic Star (文昌)
  const academicMap: Record<string, string> = {
    甲: "巳",
    乙: "午",
    丙: "申",
    戊: "申",
    丁: "酉",
    己: "酉",
    庚: "亥",
    辛: "子",
    壬: "寅",
    癸: "卯",
  };
  const academicTargets = [academicMap[dayGan], academicMap[yearGan]].filter(
    Boolean,
  );
  const academicMatches = [
    ...new Set(allZhi.filter((zhi) => academicTargets.includes(zhi))),
  ];
  const academicStar =
    academicMatches.length > 0 ? academicMatches.join(", ") : "无";

  return {
    nobleman,
    peachBlossom,
    academicStar,
    travelHorse,
    generalStar,
  };
};

/**
 * Calculates element balance, identifying strongest, weakest, and missing elements.
 *
 * @param rawWuXingStats Raw element counts map
 * @returns Element balance breakdown
 */
export const calculateElementsBalance = (
  rawWuXingStats: Record<string, number>,
): IElementsBalance => {
  const elements = Object.keys(rawWuXingStats);
  const maxVal = Math.max(...Object.values(rawWuXingStats));
  const minVal = Math.min(...Object.values(rawWuXingStats));

  const strongestElements = elements.filter(
    (e) => rawWuXingStats[e] === maxVal,
  );
  const weakestElements = elements.filter(
    (e) => rawWuXingStats[e] === minVal,
  );

  const strongestElement =
    strongestElements.length > 0 ? strongestElements.join(", ") : "无";
  const weakestElement =
    weakestElements.length > 0 ? weakestElements.join(", ") : "无";
  const missingElements = elements.filter((e) => rawWuXingStats[e] === 0);
  const balanced = missingElements.length === 0;

  return {
    strongestElement,
    weakestElement,
    missingElements,
    balanced,
  };
};
