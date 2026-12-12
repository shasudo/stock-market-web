/**
 * Dummy datasets for the three preview pages. Static mock rows only —
 * nothing here touches the API.
 */

export interface GroupCompany {
  readonly name: string;
  readonly type: "Listed" | "Unlisted";
  readonly companies: number;
  readonly mcapCr: number;
  readonly pe: number;
  readonly dividendYield: number;
  readonly sectors: string;
  readonly keyCompanies: string;
}

export interface SuperHolding {
  readonly company: string;
  readonly investorType: "DIIs" | "FIIs" | "Retail";
  readonly sharesCr: number;
  readonly holdingPct: number;
  readonly currentValueCr: number;
  readonly prevValueCr: number;
}

export interface CorporateAction {
  readonly date: string;
  readonly company: string;
  readonly action:
    | "Dividend"
    | "Bonus"
    | "Buyback"
    | "Stock Split"
    | "Rights Issue"
    | "Merger";
  readonly details: string;
  readonly recordDate: string;
  readonly exDate: string;
  readonly purpose: string;
  readonly status: "Upcoming" | "Announced" | "Ongoing" | "Completed";
}

export const GROUP_COMPANIES: readonly GroupCompany[] = [
  { name: "Tata Group", type: "Listed", companies: 29, mcapCr: 1485320, pe: 26.5, dividendYield: 1.8, sectors: "Auto, IT, FMCG", keyCompanies: "TCS, Tata Motors" },
  { name: "Reliance Group", type: "Listed", companies: 8, mcapCr: 1297860, pe: 32.1, dividendYield: 0.9, sectors: "Energy, Retail", keyCompanies: "Reliance Industries" },
  { name: "Adani Group", type: "Listed", companies: 14, mcapCr: 974250, pe: 28.7, dividendYield: 1.1, sectors: "Infra, Energy", keyCompanies: "Adani Enterprises" },
  { name: "Mahindra Group", type: "Listed", companies: 20, mcapCr: 478210, pe: 22.3, dividendYield: 1.6, sectors: "Auto, Finance", keyCompanies: "Mahindra & Mahindra" },
  { name: "L&T Group", type: "Listed", companies: 7, mcapCr: 452760, pe: 24.9, dividendYield: 1.2, sectors: "Infra, Engineering", keyCompanies: "L&T" },
  { name: "Infosys Group", type: "Listed", companies: 3, mcapCr: 379430, pe: 29.6, dividendYield: 2.1, sectors: "IT", keyCompanies: "Infosys" },
  { name: "HDFC Group", type: "Listed", companies: 5, mcapCr: 321560, pe: 27.1, dividendYield: 1.9, sectors: "Finance", keyCompanies: "HDFC Bank" },
  { name: "Bajaj Group", type: "Listed", companies: 6, mcapCr: 292780, pe: 25.4, dividendYield: 1.4, sectors: "Auto, Finance", keyCompanies: "Bajaj Auto" },
  { name: "JSW Group", type: "Listed", companies: 8, mcapCr: 250650, pe: 23.7, dividendYield: 1.7, sectors: "Steel, Energy", keyCompanies: "JSW Steel" },
  { name: "Bharti Group", type: "Listed", companies: 7, mcapCr: 213420, pe: 21.9, dividendYield: 1.5, sectors: "Telecom, Retail", keyCompanies: "Bharti Airtel" },
  { name: "Birla Group", type: "Listed", companies: 11, mcapCr: 198340, pe: 24.2, dividendYield: 1.3, sectors: "Cement, Metals", keyCompanies: "UltraTech Cement" },
  { name: "Godrej Group", type: "Listed", companies: 6, mcapCr: 142870, pe: 31.5, dividendYield: 1.0, sectors: "FMCG, Realty", keyCompanies: "Godrej Consumer" },
  { name: "Shapoorji Group", type: "Unlisted", companies: 9, mcapCr: 98540, pe: 19.8, dividendYield: 0.0, sectors: "Infra, Realty", keyCompanies: "Afcons Infra" },
  { name: "TVS Group", type: "Listed", companies: 12, mcapCr: 87610, pe: 27.9, dividendYield: 1.2, sectors: "Auto, Finance", keyCompanies: "TVS Motor" },
  { name: "Murugappa Group", type: "Listed", companies: 10, mcapCr: 74320, pe: 23.1, dividendYield: 1.6, sectors: "Engineering, Agri", keyCompanies: "Tube Investments" },
  { name: "Parle Group", type: "Unlisted", companies: 4, mcapCr: 41200, pe: 18.4, dividendYield: 0.0, sectors: "FMCG", keyCompanies: "Parle Products" },
];

export const SUPER_HOLDINGS: readonly SuperHolding[] = [
  { company: "Reliance Industries", investorType: "DIIs", sharesCr: 28.5, holdingPct: 12.5, currentValueCr: 234750, prevValueCr: 221500 },
  { company: "TCS", investorType: "FIIs", sharesCr: 22.8, holdingPct: 9.8, currentValueCr: 184200, prevValueCr: 190100 },
  { company: "HDFC Bank", investorType: "DIIs", sharesCr: 18.2, holdingPct: 8.1, currentValueCr: 148300, prevValueCr: 142000 },
  { company: "Infosys", investorType: "FIIs", sharesCr: 16.7, holdingPct: 7.4, currentValueCr: 125750, prevValueCr: 128600 },
  { company: "ICICI Bank", investorType: "DIIs", sharesCr: 15.3, holdingPct: 6.7, currentValueCr: 112430, prevValueCr: 110200 },
  { company: "Bharti Airtel", investorType: "FIIs", sharesCr: 13.8, holdingPct: 6.1, currentValueCr: 105600, prevValueCr: 107900 },
  { company: "State Bank of India", investorType: "DIIs", sharesCr: 12.9, holdingPct: 5.7, currentValueCr: 98760, prevValueCr: 97100 },
  { company: "ITC", investorType: "Retail", sharesCr: 12.1, holdingPct: 5.3, currentValueCr: 92400, prevValueCr: 90800 },
  { company: "Axis Bank", investorType: "FIIs", sharesCr: 11.5, holdingPct: 5.1, currentValueCr: 87320, prevValueCr: 89100 },
  { company: "L&T", investorType: "DIIs", sharesCr: 10.9, holdingPct: 4.8, currentValueCr: 82650, prevValueCr: 81200 },
  { company: "Kotak Mahindra Bank", investorType: "FIIs", sharesCr: 9.6, holdingPct: 4.2, currentValueCr: 74180, prevValueCr: 75900 },
  { company: "HCL Technologies", investorType: "DIIs", sharesCr: 8.8, holdingPct: 3.9, currentValueCr: 68940, prevValueCr: 67200 },
  { company: "Sun Pharma", investorType: "Retail", sharesCr: 7.9, holdingPct: 3.5, currentValueCr: 61470, prevValueCr: 60100 },
  { company: "Maruti Suzuki", investorType: "FIIs", sharesCr: 7.2, holdingPct: 3.2, currentValueCr: 56890, prevValueCr: 58100 },
  { company: "Titan Company", investorType: "DIIs", sharesCr: 6.5, holdingPct: 2.9, currentValueCr: 51230, prevValueCr: 49800 },
];

export const CORPORATE_ACTIONS: readonly CorporateAction[] = [
  { date: "15-11-2026", company: "TCS", action: "Dividend", details: "₹12.00 per share", recordDate: "20-11-2026", exDate: "19-11-2026", purpose: "Final Dividend", status: "Upcoming" },
  { date: "14-11-2026", company: "Reliance Industries", action: "Bonus", details: "1:1", recordDate: "18-11-2026", exDate: "17-11-2026", purpose: "Bonus Issue", status: "Upcoming" },
  { date: "13-11-2026", company: "Infosys", action: "Buyback", details: "₹1000 Cr", recordDate: "–", exDate: "13-11-2026", purpose: "Share Buyback", status: "Announced" },
  { date: "10-11-2026", company: "HDFC Bank", action: "Stock Split", details: "1:2", recordDate: "12-11-2026", exDate: "11-11-2026", purpose: "Stock Split", status: "Completed" },
  { date: "08-11-2026", company: "ICICI Bank", action: "Rights Issue", details: "1:5 @ ₹350", recordDate: "15-11-2026", exDate: "14-11-2026", purpose: "Rights Issue", status: "Ongoing" },
  { date: "05-11-2026", company: "Bharti Airtel", action: "Merger", details: "With Airtel Payments Bank", recordDate: "–", exDate: "05-11-2026", purpose: "Merger", status: "Completed" },
  { date: "03-11-2026", company: "Axis Bank", action: "Dividend", details: "₹8.50 per share", recordDate: "07-11-2026", exDate: "06-11-2026", purpose: "Interim Dividend", status: "Completed" },
  { date: "01-11-2026", company: "Maruti Suzuki", action: "Bonus", details: "1:1", recordDate: "04-11-2026", exDate: "03-11-2026", purpose: "Bonus Issue", status: "Completed" },
  { date: "28-10-2026", company: "L&T", action: "Dividend", details: "₹15.00 per share", recordDate: "02-11-2026", exDate: "31-10-2026", purpose: "Interim Dividend", status: "Completed" },
  { date: "25-10-2026", company: "Sun Pharma", action: "Buyback", details: "₹750 Cr", recordDate: "–", exDate: "25-10-2026", purpose: "Share Buyback", status: "Completed" },
  { date: "21-10-2026", company: "Titan Company", action: "Stock Split", details: "1:5", recordDate: "24-10-2026", exDate: "23-10-2026", purpose: "Stock Split", status: "Completed" },
  { date: "18-10-2026", company: "JSW Steel", action: "Rights Issue", details: "3:20 @ ₹410", recordDate: "22-10-2026", exDate: "21-10-2026", purpose: "Rights Issue", status: "Completed" },
];

export type FallRecoveryBand = "5-10%" | "10-20%" | ">20%";

export interface FallRecoveryRow {
  readonly band: FallRecoveryBand;
  readonly peak: string;
  readonly bottom: string;
  readonly recovery: string | null;
  readonly peakLevel: number;
  readonly bottomLevel: number;
  readonly recoveryLevel: number | null;
  /** Negative percent, e.g. -5.1. */
  readonly fallPct: number;
  readonly daysToFall: number;
  readonly recoveryDays: number | null;
  readonly totalDays: number | null;
  readonly returnOnRecovery: number | null;
}

export const FALL_RECOVERY_BANDS: readonly {
  readonly band: FallRecoveryBand;
  readonly occurrences: number;
  readonly perYear: number;
}[] = [
  { band: "5-10%", occurrences: 27, perYear: 1.3 },
  { band: "10-20%", occurrences: 12, perYear: 2.8 },
  { band: ">20%", occurrences: 9, perYear: 3.8 },
];

const fr = (
  band: FallRecoveryBand,
  peak: string,
  bottom: string,
  recovery: string | null,
  peakLevel: number,
  bottomLevel: number,
  recoveryLevel: number | null,
  fallPct: number,
  daysToFall: number,
  recoveryDays: number | null,
  totalDays: number | null,
  returnOnRecovery: number | null,
): FallRecoveryRow => ({
  band,
  peak,
  bottom,
  recovery,
  peakLevel,
  bottomLevel,
  recoveryLevel,
  fallPct,
  daysToFall,
  recoveryDays,
  totalDays,
  returnOnRecovery,
});

/** Mock rows transcribed from the Fall and Recovery Analysis table (Jan 1991 – Jan 2025). */
export const FALL_RECOVERY_ROWS: readonly FallRecoveryRow[] = [
  fr("5-10%", "Aug-99", "Sep-99", "Oct-99", 1423, 1351, 1470, -5.1, 22, 16, 38, 8.8),
  fr("5-10%", "Nov-13", "Nov-13", "Dec-13", 6317, 5990, 6364, -5.2, 10, 26, 36, 6.2),
  fr("5-10%", "Sep-14", "Oct-14", "Oct-14", 8174, 7748, 8322, -5.2, 38, 15, 53, 7.4),
  fr("5-10%", "Feb-91", "Feb-91", "Feb-91", 340, 322, 362, -5.2, 8, 6, 14, 12.2),
  fr("5-10%", "Nov-07", "Nov-07", "Nov-07", 5932, 5617, 5938, -5.3, 10, 2, 12, 5.7),
  fr("5-10%", "Apr-19", "May-19", "May-19", 11787, 11148, 11828, -5.4, 27, 7, 34, 6.1),
  fr("5-10%", "Jan-00", "Jan-00", "Feb-00", 1639, 1546, 1663, -5.6, 27, 8, 35, 7.5),
  fr("5-10%", "Dec-13", "Feb-14", "Mar-14", 6364, 6001, 6401, -5.7, 57, 30, 87, 6.7),
  fr("5-10%", "Jun-91", "Jun-91", "Jul-91", 416, 392, 416, -5.7, 7, 10, 17, 6.2),
  fr("5-10%", "Jun-24", "Jun-24", "Jun-24", 23264, 21885, 23290, -5.9, 1, 3, 4, 6.4),
  fr("5-10%", "May-91", "Jun-91", "Jun-91", 412, 387, 416, -6.1, 8, 14, 22, 7.5),
  fr("5-10%", "Jan-91", "Jan-91", "Feb-91", 326, 306, 335, -6.2, 14, 10, 24, 9.3),
  fr("5-10%", "Mar-91", "Mar-91", "Apr-91", 386, 361, 387, -6.3, 2, 32, 34, 7.1),
  fr("5-10%", "Nov-14", "Dec-14", "Jan-15", 8588, 8030, 8696, -6.5, 19, 34, 53, 8.3),
  fr("5-10%", "Sep-23", "Oct-23", "Dec-23", 20192, 18857, 20268, -6.6, 41, 36, 77, 7.5),
  fr("5-10%", "Feb-21", "Apr-21", "May-21", 15315, 14296, 15338, -6.6, 64, 37, 101, 7.3),
  fr("5-10%", "Nov-91", "Dec-91", "Jan-92", 572, 534, 573, -6.8, 28, 15, 43, 7.4),
  fr("5-10%", "Dec-07", "Dec-07", "Jan-08", 6159, 5742, 6179, -6.8, 6, 15, 21, 7.6),
  fr("5-10%", "Jan-21", "Jan-21", "Feb-21", 14645, 13635, 14648, -6.9, 9, 4, 13, 7.4),
  fr("5-10%", "Nov-07", "Nov-07", "Dec-07", 5938, 5519, 5940, -7.0, 8, 13, 21, 7.6),
  fr("5-10%", "Feb-94", "Feb-94", "Feb-94", 1286, 1195, 1301, -7.1, 8, 5, 13, 8.8),
  fr("5-10%", "Dec-06", "Dec-06", "Jan-07", 4016, 3717, 4024, -7.4, 6, 22, 28, 8.3),
  fr("5-10%", "Oct-07", "Oct-07", "Oct-07", 5670, 5184, 5702, -8.6, 7, 4, 11, 10.0),
  fr("5-10%", "Apr-92", "Apr-92", "Apr-92", 1276, 1160, 1278, -9.1, 5, 15, 20, 10.2),
  fr("5-10%", "Sep-91", "Oct-91", "Nov-91", 563, 511, 564, -9.3, 23, 27, 50, 10.4),
  fr("5-10%", "Jan-05", "Jan-05", "Mar-05", 2115, 1909, 2129, -9.7, 21, 38, 59, 11.5),
  fr("5-10%", "Dec-22", "Mar-23", "Jun-23", 18813, 16945, 18826, -9.9, 113, 84, 197, 11.1),
  fr("10-20%", "Jan-18", "Mar-18", "Jul-18", 11130, 9998, 11134, -10.2, 53, 123, 176, 11.4),
  fr("10-20%", "Mar-92", "Mar-92", "Mar-92", 1017, 907, 1061, -10.8, 9, 6, 15, 17.0),
  fr("10-20%", "Jun-19", "Sep-19", "Nov-19", 12089, 10705, 12101, -11.4, 108, 69, 177, 13.0),
  fr("10-20%", "Jul-07", "Aug-07", "Sep-07", 4621, 4075, 4732, -11.8, 28, 29, 57, 16.1),
  fr("10-20%", "Mar-05", "Apr-05", "Jun-05", 2169, 1903, 2170, -12.3, 52, 53, 105, 14.1),
  fr("10-20%", "Oct-05", "Oct-05", "Nov-05", 2663, 2316, 2664, -13.0, 24, 28, 52, 15.0),
  fr("10-20%", "Sep-24", "Jan-25", null, 26216, 22829.2, null, -12.9, 123, null, null, null),
  fr("10-20%", "Aug-18", "Oct-18", "Apr-19", 11739, 10030, 11787, -14.6, 59, 172, 231, 17.5),
  fr("10-20%", "Feb-07", "Mar-07", "May-07", 4224, 3577, 4261, -15.3, 26, 77, 103, 19.1),
  fr("10-20%", "Oct-99", "Nov-99", "Jan-00", 1505, 1270, 1592, -15.6, 18, 63, 81, 25.4),
  fr("10-20%", "Feb-94", "May-94", "Aug-94", 1349, 1122, 1361, -16.9, 65, 100, 165, 21.3),
  fr("10-20%", "Oct-21", "Jun-22", "Nov-22", 18477, 15294, 18484, -17.2, 242, 160, 402, 20.9),
  fr(">20%", "Mar-15", "Feb-16", "Mar-17", 8996, 6971, 9087, -22.5, 359, 383, 742, 30.4),
  fr(">20%", "Nov-10", "Dec-11", "Nov-13", 6312, 4544, 6317, -28.0, 410, 684, 1094, 39.0),
  fr(">20%", "May-06", "Jun-06", "Oct-06", 3754, 2633, 3769, -29.9, 35, 138, 173, 43.2),
  fr(">20%", "Jan-04", "May-04", "Dec-04", 1982, 1389, 1999, -29.9, 124, 199, 323, 43.9),
  fr(">20%", "Jan-20", "Mar-20", "Nov-20", 12362, 7610, 12461, -38.4, 69, 231, 300, 63.7),
  fr(">20%", "Sep-94", "Dec-96", "Aug-99", 1385, 788, 1403, -43.1, 814, 995, 1809, 77.9),
  fr(">20%", "Feb-00", "Sep-01", "Dec-03", 1756, 854, 1756, -51.4, 588, 818, 1406, 105.6),
  fr(">20%", "Apr-92", "Apr-94", "Feb-94", 1281, 600, 1284, -53.2, 368, 287, 655, 114.2),
  fr(">20%", "Jan-08", "Oct-08", "Nov-10", 6288, 2524, 6312, -59.9, 293, 739, 1032, 150.1),
];

export function formatInrCr(valueCr: number): string {
  if (valueCr >= 100000) return `₹ ${(valueCr / 100000).toFixed(2)} Lakh Cr`;
  if (valueCr >= 100) return `₹ ${valueCr.toLocaleString("en-IN", { maximumFractionDigits: 0 })} Cr`;
  return `₹ ${valueCr.toFixed(2)} Cr`;
}
