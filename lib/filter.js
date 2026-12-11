// Saeed's contract criteria. Pure functions, no I/O.
// Defaults: US company stocks only (no ETFs), Call and Put, premium up to $3,
// out of the money only, 7-14 days to expiry, liquid with a tight spread,
// and no extremely inflated implied volatility. All thresholds are tunable
// through environment variables in server.js.

export const EXCLUDED_SYMBOLS = new Set([
  'SPY', 'QQQ', 'IWM', 'DIA', 'GLD', 'SLV', 'TLT', 'HYG', 'LQD',
  'XLF', 'XLK', 'XLE', 'XLV', 'XLI', 'XLY', 'XLP', 'XLU', 'XLB', 'XLRE', 'XLC',
  'SMH', 'SOXX', 'ARKK', 'EEM', 'EFA', 'VTI', 'VOO', 'IVV', 'AGG', 'USO', 'UNG',
]);

export const DEFAULT_FILTER = {
  maxPremium: 3,      // dollars, judged on the ask (what the buyer pays)
  minDte: 7,
  maxDte: 14,
  otmOnly: true,
  maxSpreadPct: 15,   // (ask-bid)/mid, percent
  minVolume: 100,
  minOi: 100,
  maxIvPct: 80,       // implied volatility percent; 0 disables the IV cap
};

export function isExcludedSymbol(sym) {
  return EXCLUDED_SYMBOLS.has(String(sym || '').toUpperCase());
}

/** row is a finished contract from lib/score.js finish(). */
export function matchesCriteria(row, f = DEFAULT_FILTER) {
  if (!row || isExcludedSymbol(row.sym)) return false;
  if (row.type !== 'C' && row.type !== 'P') return false;
  if (row.dte < f.minDte || row.dte > f.maxDte) return false;
  if (f.otmOnly && row.mny !== 'OTM') return false;
  const premium = row.ask > 0 ? row.ask : row.mid;
  if (!(premium > 0) || premium > f.maxPremium) return false;
  // Yahoo often returns bid/ask = 0 outside market hours. In that case the
  // last traded price (row.mid) is used for screening and the spread check
  // is skipped; when a two-sided quote exists the spread cap is enforced.
  if (row.bid > 0 && row.ask > 0 && row.spread * 100 > f.maxSpreadPct) return false;
  if (row.vol < f.minVolume || row.oi < f.minOi) return false;
  if (f.maxIvPct > 0 && row.iv > 0 && row.iv * 100 > f.maxIvPct) return false;
  return true;
}
