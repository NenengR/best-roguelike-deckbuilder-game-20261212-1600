// The route: eight rows of stops from Fogmarket to the Terminus.
// Each node links to one or two nodes in the next row; the run ends at the boss.
export const ROWS = 8;
export const STOP_NAMES = [
  'Fogmarket', 'Lamplight Row', 'Canal Bridge', 'Old Depot',
  'Widow’s Arch', 'Clocktower', 'Soot Yards', 'The Terminus',
];
export const NODE_META = {
  battle: { icon: '⚔️', label: 'Battle' },
  elite: { icon: '👑', label: 'Elite' },
  shop: { icon: '🛒', label: 'Kiosk' },
  rest: { icon: '🛏️', label: 'Depot rest' },
  event: { icon: '❓', label: 'Mystery passenger' },
  boss: { icon: '🕰️', label: 'Terminus boss' },
};

function nodeType(rng, row) {
  if (row === 0) return 'battle';
  if (row === ROWS - 1) return 'boss';
  if (row === ROWS - 2) return rng.weighted([['rest', 55], ['shop', 25], ['event', 20]]);
  if (row === 3) return rng.weighted([['elite', 30], ['battle', 40], ['shop', 15], ['event', 15]]);
  return rng.weighted([['battle', 52], ['elite', 13], ['shop', 12], ['rest', 10], ['event', 13]]);
}

export function generateRoute(rng) {
  const rows = [];
  for (let row = 0; row < ROWS; row++) {
    const count = row === ROWS - 1 ? 1 : rng.int(3, 4);
    const nodes = [];
    for (let col = 0; col < count; col++) {
      nodes.push({
        id: `${row}-${col}`, row, col,
        // The route runs left to right: one column per stop, lanes per choice.
        x: 0.07 + (0.86 * row) / (ROWS - 1),
        y: count === 1 ? 0.5 : 0.16 + (0.68 * col) / (count - 1) + rng.int(-2, 2) / 100,
        type: nodeType(rng, row), next: [], done: false,
      });
    }
    rows.push(nodes);
  }
  // Guarantee at least one elite and one kiosk on the way.
  const flat = rows.flat();
  if (!flat.some((n) => n.type === 'elite')) rows[4][0].type = 'elite';
  if (!flat.some((n) => n.type === 'shop')) rows[2][rows[2].length - 1].type = 'shop';
  for (let row = 0; row < ROWS - 1; row++) {
    const here = rows[row], ahead = rows[row + 1];
    for (const node of here) {
      const sorted = ahead.slice().sort((a, b) => Math.abs(a.y - node.y) - Math.abs(b.y - node.y));
      node.next.push(sorted[0].id);
      if (sorted[1] && rng.chance(0.55)) node.next.push(sorted[1].id);
    }
    // No orphan stops: every node ahead needs a way in.
    for (const target of ahead) {
      if (!here.some((n) => n.next.includes(target.id))) {
        const nearest = here.slice().sort((a, b) => Math.abs(a.y - target.y) - Math.abs(b.y - target.y))[0];
        nearest.next.push(target.id);
      }
    }
  }
  return rows;
}

export const nodeById = (route, id) => route.flat().find((n) => n.id === id);
