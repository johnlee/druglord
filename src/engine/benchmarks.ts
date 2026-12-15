// Frozen inputs for deterministic offline play. See docs/ECONOMIC_SOURCES.md.
export const reviewed = "14 Dec 2026";
export const sources = {
  city: "https://www.numbeo.com/cost-of-living/rankings.jsp",
  budget: "https://livingwage.mit.edu/counties/36061",
  yield: "https://s2.q4cdn.com/181345880/files/doc_downloads/annual/2026/DAL-12-31-2025-10K.pdf#page=42",
  speed:
    "https://www.lufthansa.com/content/dam/lh/documents/discover-lufthansa/lufthansa-fleet/35a/A350-900_48-21-224.pdf#page=1",
  loan: "https://www.federalreserve.gov/releases/g19/20261207/",
  hospital: "https://hcup-ts.ahrq.gov/reports/statbriefs/sb268-ED-Costs-2017.jsp",
  returns: "https://pages.stern.nyu.edu/~adamodar/New_Home_Page/datafile/roc.html",
};
export const annualBudget = 61844;
export const livingIndex = {
  "New York": 100,
  Singapore: 80.5,
  London: 78.3,
  Miami: 77.1,
  "Los Angeles": 75.9,
  Amsterdam: 69.1,
  Sydney: 68.6,
  Paris: 61,
  Melbourne: 60.8,
  "Hong Kong": 68.5,
  Chicago: 66.2,
  Perth: 57.6,
  Berlin: 55.2,
  "Las Vegas": 55.6,
  Vancouver: 57.9,
  Toronto: 52.8,
  Seoul: 45.3,
  Auckland: 48.6,
  Dubai: 58.7,
  Rome: 46.6,
  Madrid: 48.4,
  Tokyo: 41.4,
  "Buenos Aires": 37.1,
  Moscow: 43.2,
  "Mexico City": 39.2,
  Istanbul: 35.7,
  Johannesburg: 30.4,
  Bangkok: 32.2,
  "São Paulo": 29.8,
  Shanghai: 33,
  Medellín: 30,
  Bogotá: 27.5,
  "Rio de Janeiro": 26.4,
  Lima: 25.7,
  Casablanca: 24.7,
  Manila: 26.2,
  Nairobi: 22.6,
  Lagos: 25.9,
  Mumbai: 22.4,
  Cairo: 15.9,
} as const;
export const payByRank = [44630, 55700, 72700, 103800, 114110].map((annual) =>
  Math.round((annual / 2080) * 2),
);
export const workPay = Math.round(38.21 * 8);
export const careCost = Math.round(530);
export const aprBasisPoints = 1190;
export const interestDivisor = 365 * 10000;

// Normalized ten-year sector ROIC (%), January 2026 US sector data.
export const returns = {
  Transportation: 16.94,
  Dining: 22.92,
  Property: 10.53,
  Investment: 5.18,
  Specialty: 24.98,
  Grocery: 12.29,
  Services: 30.96,
  Recreation: 15.73,
  RetailProperty: 4.56,
  Housing: 3.85,
  Hotel: 10.14,
  Entertainment: 14.69,
  Software: 22.95,
  Computing: 37.44,
  Power: 6.45,
  Telecom: 17.38,
  Market: 7.72,
} as const;
export type Sector = keyof typeof returns;
export const investmentCycle = 15;

export const fare = { speed: 910, rate: 0.2074, hours: 12 };
export function passage(a: { lat: number; lon: number }, c: { lat: number; lon: number }) {
  const radians = Math.PI / 180;
  const haversine =
    Math.sin(((a.lat - c.lat) * radians) / 2) ** 2 +
    Math.cos(a.lat * radians) *
      Math.cos(c.lat * radians) *
      Math.sin(((a.lon - c.lon) * radians) / 2) ** 2;
  const km = 2 * 6371.0084 * Math.asin(Math.sqrt(Math.min(1, haversine)));
  const hours = km / fare.speed;
  const cost = Math.round((km / 1.609344) * fare.rate);
  return { km: Math.round(km), hours, cost, days: km === 0 ? 0 : Math.ceil(hours / fare.hours) };
}
