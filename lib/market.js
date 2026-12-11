// US equity market hours (regular session plus a small buffer), New York time. Holidays are not modelled.
const fmt = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false });

export function isMarketOpen(now = new Date()) {
  const p = Object.fromEntries(fmt.formatToParts(now).map((x) => [x.type, x.value]));
  if (p.weekday === 'Sat' || p.weekday === 'Sun') return false;
  const mins = (Number(p.hour) % 24) * 60 + Number(p.minute);
  return mins >= 9 * 60 + 25 && mins <= 16 * 60 + 20;
}
