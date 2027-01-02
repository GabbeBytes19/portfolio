// Simulates the farm robot on the round field from the group's control screen. Lengths in mm.
// lap and passes are the route Reglering/cpp.py makes for that field.
export type Point = [number, number];
export const FIELD: Point[] = [[4177,0],[3852,1556],[3042,2938],[2140,3616],[1095,4000],[0,4162],[-717,4066],[-1800,3691],[-2551,3265],[-3297,2576],[-3860,1718],[-4255,0],[-3230,-2347],[-2485,-3181],[-1657,-3722],[-855,-4021],[0,-4181],[969,-3888],[1848,-3476],[2804,-2904],[3506,-2024],[3895,-1117],[4177,0]];
const lap: Point[] = [[3920,5],[3657,-1037],[3290,-1894],[2637,-2713],[1730,-3255],[879,-3654],[-14,-3924],[-788,-3779],[-1544,-3497],[-2321,-2990],[-3017,-2210],[-3993,24],[-3626,1618],[-3105,2413],[-2403,3062],[-1697,3462],[-659,3822],[-2,3910],[1033,3756],[2019,3394],[2852,2768],[3616,1465],[3920,5]];
const passes: Point[] = [[-1578,2955],[1765,2955],[2370,2505],[-2269,2505],[-2742,2055],[2690,2055],[2954,1605],[-3037,1605],[-3220,1155],[3170,1155],[3264,705],[-3323,705],[-3427,255],[3358,255],[3354,-195],[-3351,-195],[-3155,-645],[3241,-645],[3088,-1095],[-2958,-1095],[-2762,-1545],[2895,-1545],[2569,-1995],[-2538,-1995],[-2136,-2445],[2110,-2445],[1320,-2895],[-1551,-2895],[-388,-3345],[172,-3345]];
export const ROUTE: Point[] = [...lap, ...passes];

export const BOOM = 440; // the boom is 440 mm wide, in three sections
const LOOKAHEAD = 350, STEP = 20, CELL = 20;

/** One moment of the drive: where the middle of the boom is, the heading, and which sections are lit. */
export interface Pose { x: number; y: number; a: number; on: [boolean, boolean, boolean] }

const inside = ([x, y]: Point, poly: Point[]) => {
  let hit = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [ax, ay] = poly[i], [bx, by] = poly[j];
    if (ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) hit = !hit;
  }
  return hit;
};
const key = (x: number, y: number) => Math.floor(x / CELL) * 1000 + Math.floor(y / CELL);
/** A point on the boom: along it (-220 to 220, left is positive) and ahead of it. */
export const onBoom = ({ x, y, a }: Pick<Pose, 'x' | 'y' | 'a'>, side: number, ahead = 0): Point =>
  [x + ahead * Math.cos(a) - side * Math.sin(a), y + ahead * Math.sin(a) + side * Math.cos(a)];

/** Drives the whole route: steer towards a point a little ahead, and light only sections over new ground. */
export function drive() {
  const path: Point[] = [];
  ROUTE.slice(1).forEach(([x, y], i) => {
    const [px, py] = ROUTE[i], n = Math.ceil(Math.hypot(x - px, y - py) / 40);
    for (let k = 0; k < n; k++) path.push([px + ((x - px) * k) / n, py + ((y - py) * k) / n]);
  });
  path.push(ROUTE.at(-1)!);

  const done = new Map<number, number>(), poses: Pose[] = [];
  let [x, y] = path[0], a = Math.atan2(path[9][1] - y, path[9][0] - x), target = 0, was = [false, false, false];
  for (let guard = 0; guard < 20000; guard++) {
    while (target < path.length - 1 && Math.hypot(path[target][0] - x, path[target][1] - y) < LOOKAHEAD) target++;
    const [tx, ty] = path[target], left = Math.hypot(tx - x, ty - y);
    if (target === path.length - 1 && left < STEP) break;
    const turn = Math.atan2(Math.sin(Math.atan2(ty - y, tx - x) - a), Math.cos(Math.atan2(ty - y, tx - x) - a));
    // Sharp turns are made almost on the spot, gentle ones along an arc.
    const go = STEP * (Math.abs(turn) > 0.9 ? 0.25 : 1);
    a += Math.max(-0.09, Math.min(0.09, Math.abs(turn) > 0.9 ? turn : (2 * Math.sin(turn) * go) / Math.max(left, 200)));
    x += go * Math.cos(a); y += go * Math.sin(a);

    const on = [0, 1, 2].map((s) => {
      // Five points just ahead of the section: lit while most of them are new ground on the field.
      const fresh = [-60, -30, 0, 30, 60].filter((d) => {
        const p = onBoom({ x, y, a }, (1 - s) * (BOOM / 3) + d, 30);
        return !done.has(key(...p)) && inside(p, FIELD);
      }).length;
      return fresh >= (was[s] ? 2 : 3);
    }) as Pose['on'];
    was = on;
    on.forEach((lit, s) => {
      if (!lit) return;
      for (let d = -73; d <= 73; d += 9) for (const back of [0, -10]) {
        const k = key(...onBoom({ x, y, a }, (1 - s) * (BOOM / 3) + d, back)), last = done.get(k);
        if (last === undefined) done.set(k, poses.length);
      }
    });
    poses.push({ x, y, a, on });
  }
  return { poses, covered: done.size * CELL * CELL };
}
