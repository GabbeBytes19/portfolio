// The same maths as github.com/GabbeBytes19/Quant-Summer-Project, ported to TypeScript.

/** Fitted values from the project: summer climatology and 1-day forecast error, Hong Kong, °C. */
export const PRIOR = { mean: 29.44, sd: 1.58 };
export const FORECAST = { bias: 0.38, sd: 1.18 };

/** config/settings.py */
export const SETTINGS = { kelly: 0.25, spread: 0.05, fee: 0.02, minEdge: 0.05, minEffectiveEdge: 0.02 };

export interface Normal { mean: number; sd: number }

export const pdf = (x: number, { mean, sd }: Normal) =>
  Math.exp(-0.5 * ((x - mean) / sd) ** 2) / (sd * Math.sqrt(2 * Math.PI));

/** Standard normal CDF, Abramowitz & Stegun 26.2.17 (error below 7.5e-8). */
export function phi(z: number): number {
  const t = 1 / (1 + 0.2316419 * Math.abs(z));
  const poly = t * (0.31938153 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429))));
  const tail = (Math.exp(-0.5 * z * z) / Math.sqrt(2 * Math.PI)) * poly;
  return z >= 0 ? 1 - tail : tail;
}

export const between = (a: number, b: number, n: Normal) => phi((b - n.mean) / n.sd) - phi((a - n.mean) / n.sd);

/** models/bayesian_model.py: precision-weighted normal update with bias-corrected forecast. */
export function update(forecast: number, prior: Normal = PRIOR) {
  const likelihood = { mean: forecast - FORECAST.bias, sd: FORECAST.sd };
  const pPrior = 1 / prior.sd ** 2;
  const pLike = 1 / likelihood.sd ** 2;
  const posterior = {
    mean: (prior.mean * pPrior + likelihood.mean * pLike) / (pPrior + pLike),
    sd: Math.sqrt(1 / (pPrior + pLike)),
  };
  return { likelihood, posterior };
}

/** Most likely 1 °C bucket [t, t+1). */
export function topBucket(n: Normal) {
  let best = { from: 0, p: 0 };
  for (let t = 15; t < 45; t++) {
    const p = between(t, t + 1, n);
    if (p > best.p) best = { from: t, p };
  }
  return best;
}

/** risk/kelly.py */
export function kelly(p: number, price: number): number {
  const b = (1 - price) / price;
  return ((b * p - (1 - p)) / b) * SETTINGS.kelly;
}

/** pricing/edge.py and backtest/engine.py: pick a side, subtract costs, size the bet. */
export function decide(pModel: number, pMarket: number) {
  const edge = pModel - pMarket;
  const effective = Math.abs(edge) - SETTINGS.spread / 2 - SETTINGS.fee;
  const side: 'Yes' | 'No' = edge > 0 ? 'Yes' : 'No';
  const trade = Math.abs(edge) >= SETTINGS.minEdge - 1e-9 && effective >= SETTINGS.minEffectiveEdge - 1e-9;
  const stake = side === 'Yes' ? kelly(pModel, pMarket) : kelly(1 - pModel, 1 - pMarket);
  return { edge, effective, side, trade, stake: trade ? stake : 0 };
}
