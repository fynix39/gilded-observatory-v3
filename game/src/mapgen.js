// Branching star-chart map: 8 rows per act, boss alone on the last row.
// Node types: fight, elite, rest, shop, event, treasure, boss.
export const NODE_ICON = { fight: '⚔', elite: '♛', rest: '☾', shop: '◈', event: '?', treasure: '✦', boss: '☠' };
export const NODE_NAME = { fight: 'Combat', elite: 'Elite', rest: 'Rest Site', shop: 'Shop', event: 'Event', treasure: 'Treasure', boss: 'Boss' };

export function makeMap(rng, actIndex) {
  const rows = [];
  const rowCount = 8;
  for (let r = 0; r < rowCount; r++) {
    if (r === rowCount - 1) { rows.push([{ type: 'boss', col: 2, links: [] }]); continue; }
    const count = r === 0 ? 3 : rng.range(2, 4);
    const cols = rng.sample([0, 1, 2, 3, 4], count).sort((a, b) => a - b);
    const row = cols.map((col) => ({ type: pickType(rng, r, actIndex), col, links: [] }));
    rows.push(row);
  }
  // Guarantee one rest and one shop before the boss, like a fair chart.
  rows[5][0].type = 'rest';
  rows[3][rows[3].length - 1].type = 'shop';
  rows[6][rows[6].length - 1].type = 'elite';
  // Link each node to the nearest nodes in the next row.
  for (let r = 0; r < rowCount - 1; r++) {
    for (const node of rows[r]) {
      const next = rows[r + 1]
        .map((n, i) => ({ i, d: Math.abs(n.col - node.col) }))
        .sort((a, b) => a.d - b.d);
      node.links = [...new Set(next.slice(0, rng.range(1, 2)).map((x) => x.i))].sort();
    }
    // No orphan nodes: every next-row node gets at least one incoming link.
    rows[r + 1].forEach((n, i) => {
      if (!rows[r].some((m) => m.links.includes(i))) {
        const nearest = rows[r].slice().sort((a, b) => Math.abs(a.col - n.col) - Math.abs(b.col - n.col))[0];
        nearest.links = [...new Set([...nearest.links, i])].sort();
      }
    });
  }
  return rows;
}

function pickType(rng, row, actIndex) {
  if (row === 0) return 'fight';
  const roll = rng.next();
  if (roll < 0.46) return 'fight';
  if (roll < 0.58) return 'event';
  if (roll < 0.68) return 'elite';
  if (roll < 0.78) return 'rest';
  if (roll < 0.88) return 'shop';
  return actIndex === 2 && roll > 0.96 ? 'elite' : 'treasure';
}
