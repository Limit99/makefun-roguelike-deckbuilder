// map.js — the branching orchard map: 9 floors of nodes plus the boss
// at the crown. Each node links upward to one or two nodes on the next
// floor; the player picks a path, so every run routes differently
// (greedy elites for relics, safe rests, a shop detour, a risky event).

export const NODE_TYPES = {
  battle: { icon: '⚔', label: 'Battle' },
  elite: { icon: '♞', label: 'Elite — relic reward' },
  shop: { icon: '⚖', label: 'Shop' },
  rest: { icon: '☾', label: 'Rest — heal or upgrade' },
  event: { icon: '?', label: 'Strange event' },
  treasure: { icon: '✦', label: 'Treasure — free relic' },
  boss: { icon: '♛', label: 'The Drowned Orchardist' },
};

export const FLOORS = 9; // floors 0..8, then the boss floor

function rollNodeType(rng, floor) {
  if (floor === 0) return 'battle';
  if (floor === FLOORS - 1) return rng.weighted([['rest', 55], ['shop', 25], ['battle', 20]]);
  const table = [['battle', 46], ['event', 16]];
  if (floor >= 2) table.push(['elite', 13], ['shop', 11], ['rest', 12]);
  if (floor >= 3) table.push(['treasure', 5]);
  return rng.weighted(table);
}

export function generateMap(rng) {
  const nodes = [];
  const byFloor = [];
  for (let floor = 0; floor < FLOORS; floor++) {
    const count = floor === 0 ? 3 : rng.int(2, 4);
    const row = [];
    for (let i = 0; i < count; i++) {
      const node = {
        id: `n${floor}-${i}`,
        floor,
        // centred spread: narrow rows stay near the middle so paths
        // weave instead of hugging the edges, plus a little jitter
        x: 0.5 + (i - (count - 1) / 2) * 0.25 + rng.next() * 0.05 - 0.025,
        type: rollNodeType(rng, floor),
        next: [],
        visited: false,
      };
      row.push(node);
      nodes.push(node);
    }
    byFloor.push(row);
  }
  const boss = { id: 'boss', floor: FLOORS, x: 0.5, type: 'boss', next: [], visited: false };
  nodes.push(boss);
  byFloor.push([boss]);

  // Link each node to the nearest one or two nodes above it, then make
  // sure no node above is orphaned (every route stays reachable).
  for (let floor = 0; floor < FLOORS; floor++) {
    const row = byFloor[floor];
    const above = byFloor[floor + 1];
    for (const node of row) {
      const sorted = above.slice().sort((a, b) => Math.abs(a.x - node.x) - Math.abs(b.x - node.x));
      node.next.push(sorted[0].id);
      if (sorted[1] && rng.chance(0.45)) node.next.push(sorted[1].id);
    }
    for (const target of above) {
      if (!row.some((n) => n.next.includes(target.id))) {
        const nearest = row.slice().sort((a, b) => Math.abs(a.x - target.x) - Math.abs(b.x - target.x))[0];
        nearest.next.push(target.id);
      }
    }
  }
  return { nodes, byFloor };
}

export function nodeById(map, id) {
  return map.nodes.find((n) => n.id === id);
}

// Nodes the player may enter now: floor 0 at the start, otherwise the
// outgoing edges of the current node.
export function reachableNodes(map, currentId) {
  if (!currentId) return map.byFloor[0].map((n) => n.id);
  const cur = nodeById(map, currentId);
  return cur ? cur.next.slice() : [];
}
