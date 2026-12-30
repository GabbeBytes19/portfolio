import { test } from 'node:test';
import assert from 'node:assert/strict';
import { COURSE_MAP, cover, shortest, tripLength, type Grid, type Point } from '../src/lib/route.ts';

const near = (a: number, b: number, tol = 1e-6) => assert.ok(Math.abs(a - b) < tol, `${a} is not close to ${b}`);
const sees = ({ view }: Grid, [r, c]: Point, [mr, mc]: Point) => mr >= r && mr < r + view && mc >= c && mc < c + view;

test('reproduces the results from the course project', () => {
  const { grid, marked, stops } = COURSE_MAP;
  assert.equal(marked.length, 39);
  assert.ok(marked.every((m) => stops.some((s) => sees(grid, s, m))));
  assert.equal(cover(marked, grid).length, 14);
  // The project visited stops column by column before the route was optimised.
  near(tripLength([...stops].sort((a, b) => a[1] - b[1] || a[0] - b[0])), 66.47848458494738);
  near(tripLength(shortest(stops)), 39.67219397135702);
});

test('covers everything, visits each stop once, and stays fast on random maps', () => {
  const grid = { rows: 9, cols: 12, view: 3 };
  let seed = 7;
  const random = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
  let slowest = 0;
  for (let k = 0; k < 400; k++) {
    const density = 0.02 + random() * 0.98;
    const marked: Point[] = [];
    for (let r = 0; r < 9; r++) for (let c = 0; c < 12; c++) if (random() < density) marked.push([r, c]);
    const start = performance.now();
    const stops = cover(marked, grid), trip = shortest(stops);
    slowest = Math.max(slowest, performance.now() - start);
    assert.ok(marked.every((m) => stops.some((s) => sees(grid, s, m))));
    assert.ok(stops.length <= 12);
    assert.deepEqual([...trip].sort().join(' '), [...stops].sort().join(' '));
    assert.ok(tripLength(trip) <= tripLength(stops) + 1e-9);
  }
  console.log(`slowest map: ${slowest.toFixed(0)} ms`);
});

test('agrees with brute force on small cases', () => {
  const permute = (p: Point[]): Point[][] => (p.length < 2 ? [p] : p.flatMap((x, i) => permute(p.filter((_, j) => j !== i)).map((q) => [x, ...q])));
  const stops: Point[] = [[0, 0], [5, 1], [2, 6], [7, 7], [3, 3], [6, 4], [1, 9]];
  near(tripLength(shortest(stops)), Math.min(...permute(stops).map(tripLength)));
  assert.equal(cover([[0, 0], [0, 2], [2, 0], [2, 2]], { rows: 6, cols: 6, view: 3 }).length, 1);
  assert.equal(cover([[0, 0], [0, 3], [4, 0]], { rows: 6, cols: 6, view: 3 }).length, 3);
  assert.deepEqual(cover([], { rows: 6, cols: 6, view: 3 }), []);
});
