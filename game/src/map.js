// Run maps: three acts of branching rooms. Each act is nine rows of nodes;
// you climb from the bottom row to the boss at the top, choosing your road
// through fights, elites, rests, shops, events and treasure.

export const NODE_KINDS = {
  fight: { label: 'Fight', icon: 'swords', blurb: 'The congregation stirs.' },
  elite: { label: 'Elite', icon: 'skull', blurb: 'A named horror. Rich rewards.' },
  rest: { label: 'Rest', icon: 'camp', blurb: 'Heal, or forge a card stronger.' },
  shop: { label: 'Shop', icon: 'coin', blurb: 'The reliquary merchant waits.' },
  event: { label: 'Event', icon: 'question', blurb: 'Something glitters in the dark.' },
  treasure: { label: 'Treasure', icon: 'chest', blurb: 'A sealed reliquary.' },
  boss: { label: 'Boss', icon: 'crown', blurb: 'The act ends here, one way or another.' },
};

const ROWS = 9;

export function generateActMap(rng, actIndex) {
  const rows = [];
  for (let r = 0; r < ROWS; r++) {
    if (r === ROWS - 1) {
      rows.push([{ row: r, col: 2, kind: 'boss', next: [], done: false }]);
      continue;
    }
    const count = r === 0 ? 3 : rng.int(3, 5);
    const cols = rng.shuffle([0, 1, 2, 3, 4]).slice(0, count).sort((a, b) => a - b);
    rows.push(cols.map((col) => ({ row: r, col, kind: 'fight', next: [], done: false })));
  }
  // Wire edges upward: every node reaches 1-2 nodes in the next row, and
  // every node above is reachable from at least one node below.
  for (let r = 0; r < ROWS - 1; r++) {
    const here = rows[r];
    const above = rows[r + 1];
    for (const node of here) {
      const sorted = above.slice().sort((a, b) => Math.abs(a.col - node.col) - Math.abs(b.col - node.col));
      node.next.push(above.indexOf(sorted[0]));
      if (sorted[1] && rng.chance(0.55)) node.next.push(above.indexOf(sorted[1]));
      node.next = [...new Set(node.next)].sort((a, b) => a - b);
    }
    for (let i = 0; i < above.length; i++) {
      if (!here.some((n) => n.next.includes(i))) {
        const nearest = here.slice().sort((a, b) => Math.abs(a.col - above[i].col) - Math.abs(b.col - above[i].col))[0];
        nearest.next.push(i);
        nearest.next.sort((a, b) => a - b);
      }
    }
  }
  // Paint room kinds. Row 0 is always a fight, the row under the boss a rest.
  for (let r = 1; r < ROWS - 1; r++) {
    for (const node of rows[r]) {
      if (r === ROWS - 2) { node.kind = 'rest'; continue; }
      node.kind = rng.weighted([
        ['fight', 52],
        ['elite', r >= 3 ? 13 : 0],
        ['event', 16],
        ['shop', 8],
        ['rest', 8],
        ['treasure', 5],
      ]);
    }
  }
  // Guarantee a shop and a treasure somewhere in the middle rows.
  const middle = rows.slice(2, ROWS - 2).flat();
  for (const kind of ['shop', 'treasure']) {
    if (!middle.some((n) => n.kind === kind)) {
      const candidates = middle.filter((n) => n.kind === 'fight');
      if (candidates.length) rng.pick(candidates).kind = kind;
    }
  }
  return { act: actIndex, rows, current: null, visited: [] };
}

export function reachableNodes(map) {
  if (!map.current) return map.rows[0].map((node, i) => ({ row: 0, index: i, node }));
  const { row, index } = map.current;
  if (row >= ROWS - 1) return [];
  const node = map.rows[row][index];
  return node.next.map((i) => ({ row: row + 1, index: i, node: map.rows[row + 1][i] }));
}

export function nodeKey(row, index) {
  return `${row}:${index}`;
}
