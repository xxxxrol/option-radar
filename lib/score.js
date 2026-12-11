// Momentum scoring for one option contract. Pure functions, no I/O.
const clamp = (x) => Math.max(0, Math.min(1, x));
const r = (x, d = 4) => Math.round(x * 10 ** d) / 10 ** d;

export const WEIGHTS = { voloi: 0.30, value: 0.25, volume: 0.15, proximity: 0.12, spread: 0.10, time: 0.08 };

/** Adds derived fields and the 0-100 momentum score to a normalized contract. */
export function finish(c, spot) {
  const mid = c.bid > 0 && c.ask > 0 ? (c.bid + c.ask) / 2 : (c.last || 0);
  const dist = (c.strike / spot - 1) * 100;
  const voloi = c.vol / Math.max(1, c.oi);
  const value = c.vol * mid * 100;
  const spread = mid > 0 && c.ask > 0 && c.bid >= 0 ? (c.ask - c.bid) / mid : 1;
  const itm = c.type === 'C' ? c.strike < spot : c.strike > spot;
  const mny = Math.abs(dist) < 0.5 ? 'ATM' : itm ? 'ITM' : 'OTM';
  const s =
    WEIGHTS.voloi * clamp((Math.log10(Math.max(voloi, 0.01)) + 1) / (Math.log10(5) + 1)) +
    WEIGHTS.value * clamp((Math.log10(Math.max(value, 1)) - 4.5) / 2.5) +
    WEIGHTS.volume * clamp((Math.log10(Math.max(c.vol, 1)) - 2) / 2.5) +
    WEIGHTS.proximity * clamp(1 - Math.abs(dist) / 10) +
    WEIGHTS.spread * clamp(1 - spread / 0.15) +
    WEIGHTS.time * clamp(1 - c.dte / 60);
  return {
    sym: c.sym, type: c.type, strike: c.strike, exp: c.exp, dte: c.dte,
    vol: c.vol, oi: c.oi, bid: r(c.bid || 0), ask: r(c.ask || 0), mid: r(mid),
    spot: r(spot, 2), dist: r(dist, 2), voloi: r(voloi, 3), value: Math.round(value),
    spread: r(spread, 4), iv: r(c.iv || 0, 4), mny, score: Math.round(s * 100),
    key: `${c.sym}|${c.exp}|${c.strike}|${c.type}`,
  };
}
