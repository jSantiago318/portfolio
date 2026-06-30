// Small date helper shared by the dated sections (Experience, Education).
const MONTHS: Record<string, string> = {
  Jan: "01", Feb: "02", Mar: "03", Apr: "04", May: "05", Jun: "06",
  Jul: "07", Aug: "08", Sep: "09", Oct: "10", Nov: "11", Dec: "12",
};

/** Machine-readable start date (YYYY-MM or YYYY) from a period like "Jan 2020 – Jul 2024". */
export function periodStart(period: string): string {
  const m = period.match(/([A-Z][a-z]{2})\s+(\d{4})/);
  if (m && MONTHS[m[1]]) return `${m[2]}-${MONTHS[m[1]]}`;
  const y = period.match(/\d{4}/);
  return y ? y[0] : "";
}
