const euro = new Intl.NumberFormat("en-GB", { style: "currency", currency: "EUR", maximumFractionDigits: 0 });
const date = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
const time = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit" });
const dateTime = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

export function formatEuro(amount: number): string {
  return euro.format(amount);
}

/** Formats an ISO date ("2026-12-09") as "9 Dec 2026". */
export function formatDate(isoDate: string): string {
  return date.format(new Date(`${isoDate}T00:00:00Z`));
}

export function formatTime(ts: number): string {
  return time.format(new Date(ts));
}

export function formatDateTime(ts: number): string {
  return dateTime.format(new Date(ts));
}
