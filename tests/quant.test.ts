import { test } from 'node:test';
import assert from 'node:assert/strict';
import { between, decide, kelly, pdf, phi, PRIOR, topBucket, update } from '../src/lib/quant.ts';

const near = (a: number, b: number, tol = 1e-6) => assert.ok(Math.abs(a - b) < tol, `${a} is not close to ${b}`);

test('normal CDF matches known values', () => {
  near(phi(0), 0.5); near(phi(1.959964), 0.975); near(phi(-1), 0.1586553);
});

test('prior reproduces the project notebooks', () => {
  near(phi((30 - PRIOR.mean) / PRIOR.sd), 0.63877, 0.002); // notebook 02
  near(pdf(PRIOR.mean, PRIOR), 0.252, 0.001); // peak in notebook 04's figure
});

test('posterior is narrower than both inputs and lies between them', () => {
  for (const f of [25, 29.6, 33, 35]) {
    const { likelihood, posterior } = update(f);
    assert.ok(posterior.sd < PRIOR.sd && posterior.sd < likelihood.sd);
    assert.ok(posterior.mean >= Math.min(PRIOR.mean, likelihood.mean) && posterior.mean <= Math.max(PRIOR.mean, likelihood.mean));
  }
  near(pdf(0, { mean: 0, sd: update(30).posterior.sd }), 0.4215, 0.002); // peak in notebook 04's figure
});

test('bucket probabilities sum to one', () => {
  const { posterior } = update(31);
  let sum = 0;
  for (let t = 10; t < 50; t++) sum += between(t, t + 1, posterior);
  near(sum, 1); assert.ok(topBucket(posterior).p > 0.3);
});

test('Kelly matches tests/test_kelly.py', () => {
  near(kelly(0.8, 0.5), 0.6 * 0.25); near(kelly(0.5, 0.5), 0); assert.ok(kelly(0.2, 0.5) < 0);
});

test('No side mirrors Yes side, and small edges are not traded', () => {
  const yes = decide(0.7, 0.5), no = decide(0.3, 0.5);
  assert.equal(yes.side, 'Yes'); assert.equal(no.side, 'No'); near(yes.stake, no.stake); near(yes.stake, 0.1);
  assert.equal(decide(0.55, 0.5).trade, false); // 5 points of edge, 4.5 points of cost
  assert.equal(decide(0.55, 0.5).stake, 0);
});
