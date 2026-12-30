// Cover every marked square with as few stops as possible, then find the shortest round trip.
// Written for this page. Both steps are exact, which works because the map is small.

export type Point = [row: number, col: number];
export interface Grid { rows: number; cols: number; view: number }

/** Fewest view × view windows that cover all marked squares. Returns the top-left corner of each. */
export function cover(marked: Point[], { rows, cols, view }: Grid): Point[] {
  if (!marked.length) return [];
  const n = marked.length;
  // For each window position: which marked squares it sees.
  const seen = new Map<string, { at: Point; sees: number[] }>();
  for (let r = 0; r <= rows - view; r++)
    for (let c = 0; c <= cols - view; c++) {
      const sees: number[] = [];
      marked.forEach(([mr, mc], i) => { if (mr >= r && mr < r + view && mc >= c && mc < c + view) sees.push(i); });
      if (sees.length && !seen.has(sees.join())) seen.set(sees.join(), { at: [r, c], sees });
    }
  // A window that sees only part of what another one sees is never needed.
  const all = [...seen.values()];
  const windows = all.filter((a) => !all.some((b) => b !== a && b.sees.length > a.sees.length && a.sees.every((i) => b.sees.includes(i))));
  const by: number[][] = marked.map((_, i) => windows.flatMap((w, k) => (w.sees.includes(i) ? [k] : [])));
  const hits = new Array<number>(n).fill(0);

  // Squares too far apart to share a window each need their own stop.
  const atLeast = () => {
    const picked: Point[] = [];
    marked.forEach((p, i) => {
      if (!hits[i] && picked.every((q) => Math.abs(p[0] - q[0]) >= view || Math.abs(p[1] - q[1]) >= view)) picked.push(p);
    });
    return picked.length;
  };
  const chosen: number[] = [];
  const search = (left: number): boolean => {
    let next = -1;
    for (let i = 0; i < n; i++) if (!hits[i] && (next < 0 || by[i].length < by[next].length)) next = i;
    if (next < 0) return true;
    if (atLeast() > left) return false;
    const gain = (k: number) => windows[k].sees.reduce((s, i) => s + (hits[i] ? 0 : 1), 0);
    for (const k of [...by[next]].sort((a, b) => gain(b) - gain(a))) {
      chosen.push(k);
      windows[k].sees.forEach((i) => hits[i]++);
      if (search(left - 1)) return true;
      windows[k].sees.forEach((i) => hits[i]--);
      chosen.pop();
    }
    return false;
  };
  for (let size = atLeast(); !search(size); size++);
  return chosen.map((k) => windows[k].at).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
}

const distance = (a: Point, b: Point) => Math.hypot(a[0] - b[0], a[1] - b[1]);

/** Length of the round trip that visits the stops in the given order. */
export const tripLength = (stops: Point[]) => stops.reduce((s, p, i) => s + distance(p, stops[(i + 1) % stops.length]), 0);

/** Shortest round trip through all stops (Held–Karp). */
export function shortest(stops: Point[]): Point[] {
  const n = stops.length;
  if (n < 4) return stops;
  const m = n - 1; // the trip starts and ends in the last stop
  const best = new Float64Array((1 << m) * m).fill(Infinity);
  const from = new Int8Array((1 << m) * m).fill(-1);
  for (let i = 0; i < m; i++) best[(1 << i) * m + i] = distance(stops[m], stops[i]);
  for (let set = 1; set < 1 << m; set++)
    for (let i = 0; i < m; i++) {
      const soFar = best[set * m + i];
      if (soFar === Infinity) continue;
      for (let j = 0; j < m; j++) {
        if ((set >> j) & 1) continue;
        const to = (set | (1 << j)) * m + j, length = soFar + distance(stops[i], stops[j]);
        if (length < best[to]) { best[to] = length; from[to] = i; }
      }
    }
  let set = (1 << m) - 1, at = 0;
  for (let i = 1; i < m; i++) if (best[set * m + i] + distance(stops[i], stops[m]) < best[set * m + at] + distance(stops[at], stops[m])) at = i;
  const trip = [stops[m]];
  while (at >= 0) { trip.push(stops[at]); const prev = from[set * m + at]; set ^= 1 << at; at = prev; }
  return trip;
}

/** The second map in the course project, and the 14 stops the Julia model chose on it. */
export const COURSE_MAP = {
  grid: { rows: 15, cols: 15, view: 2 },
  marked: `000110111011000
000111111111000
000000100000100
000000100000100
000000011000000
000011111111000
000010010010000
000010010000000
000011100000000
000000000000010`.split('\n').flatMap((line, r) => [...line].flatMap((x, c) => (x === '1' ? [[r, c] as Point] : []))),
  stops: [[0, 3], [0, 6], [0, 8], [0, 10], [1, 5], [2, 12], [3, 6], [4, 8], [5, 4], [5, 6], [5, 10], [7, 4], [7, 6], [9, 13]] as Point[],
};
