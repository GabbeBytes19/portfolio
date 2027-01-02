import test from 'node:test';
import assert from 'node:assert/strict';
import { drive, FIELD, ROUTE } from '../src/lib/robot.ts';

const { poses, covered } = drive();
const area = Math.abs(FIELD.slice(1).reduce((s, [x, y], i) => s + FIELD[i][0] * y - x * FIELD[i][1], 0)) / 2;

test('the robot drives the whole route and stays on the field', () => {
  const end = poses.at(-1)!, goal = ROUTE.at(-1)!;
  assert.ok(Math.hypot(end.x - goal[0], end.y - goal[1]) < 50);
  for (const p of poses) assert.ok(Math.hypot(p.x, p.y) < 4300);
});

test('all lights are on during the lap, and they go off over ground that is done', () => {
  const lap = poses.slice(10, 900);
  assert.ok(lap.filter((p) => p.on.every(Boolean)).length > 0.97 * lap.length);
  assert.ok(poses.slice(1300).some((p) => !p.on.some(Boolean)));
});

test('most of the field is covered', () => {
  const part = covered / area;
  console.log(`covered ${(100 * part).toFixed(1)}%, ${poses.length} steps`);
  assert.ok(part > 0.85 && part < 1);
});
