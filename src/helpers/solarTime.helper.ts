import { calculateTrueSolarTime } from "@openfate/true-solar-time";
import moment from "moment-timezone";
import { AppError } from "../errors/AppError";

/**
 * Common timezone aliases mapping to official IANA timezone identifiers.
 */
const TIMEZONE_ALIASES: Record<string, string> = {
  "Asia/Bangladesh": "Asia/Dhaka",
  "Asia/Calcutta": "Asia/Kolkata",
  "Asia/Saigon": "Asia/Ho_Chi_Minh",
  "Asia/Ulan_Bator": "Asia/Ulaanbaatar",
  "US/Pacific": "America/Los_Angeles",
  "US/Eastern": "America/New_York",
  "US/Central": "America/Chicago",
  "US/Mountain": "America/Denver",
  "US/Hawaii": "Pacific/Honolulu",
  "US/Alaska": "America/Anchorage",
};

/**
 * Default longitude values for major global timezones/cities.
 */
const TIMEZONE_LONGITUDE_MAP: Record<string, number> = {
  // Asia
  "Asia/Manila": 120.9842,
  "Asia/Dhaka": 90.4125,
  "Asia/Shanghai": 121.4737,
  "Asia/Beijing": 116.4074,
  "Asia/Chongqing": 106.5516,
  "Asia/Urumqi": 87.6168,
  "Asia/Taipei": 121.5654,
  "Asia/Hong_Kong": 114.1694,
  "Asia/Macau": 113.5439,
  "Asia/Tokyo": 139.6917,
  "Asia/Seoul": 126.978,
  "Asia/Singapore": 103.8198,
  "Asia/Kuala_Lumpur": 101.6869,
  "Asia/Bangkok": 100.5018,
  "Asia/Jakarta": 106.8456,
  "Asia/Ho_Chi_Minh": 106.6297,
  "Asia/Kolkata": 88.3639,
  "Asia/Colombo": 79.8612,
  "Asia/Kathmandu": 85.324,
  "Asia/Yangon": 96.1951,
  "Asia/Dubai": 55.2708,
  "Asia/Riyadh": 46.6753,
  "Asia/Tehran": 51.389,
  "Asia/Baghdad": 44.3661,
  "Asia/Jerusalem": 35.2137,
  "Asia/Beirut": 35.5018,
  "Asia/Amman": 35.9284,
  "Asia/Damascus": 36.2765,
  "Asia/Kuwait": 47.9774,
  "Asia/Qatar": 51.531,
  "Asia/Bahrain": 50.586,
  "Asia/Muscat": 58.4059,
  "Asia/Almaty": 76.8512,
  "Asia/Tashkent": 69.2401,
  "Asia/Baku": 49.8671,
  "Asia/Tbilisi": 44.8271,
  "Asia/Yerevan": 44.5152,
  "Asia/Ulaanbaatar": 106.9057,
  // Europe
  "Europe/London": -0.1278,
  "Europe/Paris": 2.3522,
  "Europe/Berlin": 13.405,
  "Europe/Rome": 12.4964,
  "Europe/Madrid": -3.7038,
  "Europe/Amsterdam": 4.9041,
  "Europe/Brussels": 4.3517,
  "Europe/Vienna": 16.3738,
  "Europe/Zurich": 8.5417,
  "Europe/Athens": 23.7275,
  "Europe/Moscow": 37.6173,
  "Europe/Kiev": 30.5234,
  "Europe/Warsaw": 21.0122,
  "Europe/Prague": 14.4378,
  "Europe/Budapest": 19.0402,
  "Europe/Stockholm": 18.0686,
  "Europe/Oslo": 10.7522,
  "Europe/Copenhagen": 12.5683,
  "Europe/Helsinki": 24.9384,
  "Europe/Dublin": -6.2603,
  "Europe/Lisbon": -9.1393,
  "Europe/Istanbul": 28.9784,
  // America
  "America/New_York": -74.006,
  "America/Los_Angeles": -118.2437,
  "America/Chicago": -87.6298,
  "America/Denver": -104.9903,
  "America/Phoenix": -112.074,
  "America/Detroit": -83.0458,
  "America/Indiana/Indianapolis": -86.1581,
  "America/Toronto": -79.3832,
  "America/Vancouver": -123.1207,
  "America/Montreal": -73.5673,
  "America/Mexico_City": -99.1332,
  "America/Bogota": -74.0721,
  "America/Lima": -77.0428,
  "America/Santiago": -70.6693,
  "America/Buenos_Aires": -58.3816,
  "America/Sao_Paulo": -46.6333,
  "America/Rio_de_Janeiro": -43.1729,
  // Australia & Pacific
  "Australia/Sydney": 151.2093,
  "Australia/Melbourne": 144.9631,
  "Australia/Brisbane": 153.0251,
  "Australia/Adelaide": 138.6007,
  "Australia/Perth": 115.8605,
  "Pacific/Auckland": 174.7633,
  "Pacific/Honolulu": -157.8583,
  "Pacific/Fiji": 178.4419,
  // Africa
  "Africa/Cairo": 31.2357,
  "Africa/Johannesburg": 28.0473,
  "Africa/Lagos": 3.3792,
  "Africa/Nairobi": 36.8219,
  "Africa/Casablanca": -7.5898,
};

export interface ITrueSolarTimeResult {
  sYear: number;
  sMonth: number;
  sDay: number;
  sHour: number;
  sMinute: number;
  sSecond: number;
  civilDateTime: string;
  trueSolarDateTime: string;
  totalCorrectionMinutes: number;
  resolvedLongitude: number;
  resolvedTimezone: string;
}

/**
 * Resolves timezone identifier and canonical/explicit longitude.
 *
 * @param timezone Timezone string provided in request
 * @param explicitLongitude Optional user-specified longitude
 * @returns Object with resolved timezone and longitude
 */
export const resolveTimezoneAndLongitude = (
  timezone: string,
  explicitLongitude?: number,
): { resolvedTimezone: string; resolvedLongitude: number } => {
  const trimmed = (timezone || "Asia/Shanghai").trim();
  const resolvedTimezone = TIMEZONE_ALIASES[trimmed] || trimmed;

  if (!moment.tz.zone(resolvedTimezone)) {
    throw new AppError(400, `Invalid timezone specified: ${timezone}`);
  }

  if (explicitLongitude !== undefined && explicitLongitude !== null) {
    return { resolvedTimezone, resolvedLongitude: explicitLongitude };
  }

  if (TIMEZONE_LONGITUDE_MAP[resolvedTimezone] !== undefined) {
    return {
      resolvedTimezone,
      resolvedLongitude: TIMEZONE_LONGITUDE_MAP[resolvedTimezone],
    };
  }

  // Fallback to timezone standard meridian (15 degrees per hour of UTC offset)
  const utcOffsetMinutes = moment.tz(resolvedTimezone).utcOffset();
  const standardMeridian = (utcOffsetMinutes / 60) * 15;

  return {
    resolvedTimezone,
    resolvedLongitude: standardMeridian,
  };
};

/**
 * Calculates True Solar Time (TST) with Longitude Correction and Equation of Time (EoT).
 *
 * Formula:
 * 1 degree of longitude = 4 minutes of time deviation.
 * TST = Local Clock Time + 4 * (Local Longitude - Standard Timezone Meridian) + Equation of Time.
 *
 * @param birthDate Birth date in YYYY-MM-DD
 * @param birthTime Birth time in HH:mm
 * @param timezone IANA Timezone string
 * @param explicitLongitude Optional explicit longitude
 * @returns ITrueSolarTimeResult with astronomical calculation breakdown
 */
export const computeTrueSolarTime = (
  birthDate: string,
  birthTime: string,
  timezone: string,
  explicitLongitude?: number,
): ITrueSolarTimeResult => {
  const { resolvedTimezone, resolvedLongitude } = resolveTimezoneAndLongitude(
    timezone,
    explicitLongitude,
  );

  const cleanTime = birthTime && birthTime.trim() !== "" ? birthTime.trim() : "12:00";
  const userTime = moment.tz(
    `${birthDate} ${cleanTime}`,
    "YYYY-MM-DD HH:mm",
    resolvedTimezone,
  );

  if (!userTime.isValid()) {
    throw new AppError(400, "Invalid birth date or time format");
  }

  const tstDetail = calculateTrueSolarTime(
    {
      year: userTime.year(),
      month: userTime.month() + 1,
      day: userTime.date(),
      hour: userTime.hour(),
      minute: userTime.minute(),
      second: 0,
      timeZoneId: resolvedTimezone,
    },
    {
      longitude: resolvedLongitude,
      algorithm: "meeus",
    },
  );

  const [datePart, timePart] = tstDetail.trueSolarDateTime.split(" ");
  const [sYear, sMonth, sDay] = datePart.split("-").map(Number);
  const [sHour, sMinute, sSecond] = timePart.split(":").map(Number);

  return {
    sYear,
    sMonth,
    sDay,
    sHour,
    sMinute,
    sSecond,
    civilDateTime: tstDetail.civilTime,
    trueSolarDateTime: tstDetail.trueSolarDateTime,
    totalCorrectionMinutes: tstDetail.totalCorrectionMinutes,
    resolvedLongitude,
    resolvedTimezone,
  };
};
