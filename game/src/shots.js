// shots.js — deterministic screenshot scenes (?shot=combat|map|reward|boss).
// Each scene stages a rich mid-run state through the game's own systems
// (real map, real combat, real reward), so screenshots are honest renders
// of play, just dealt a photogenic hand. Seed pins every roll.

import { startCombat, spawnEnemy } from './combat.js';
import { ENEMIES } from './enemies.js';

// A believable mid-run: upgraded cards, relics, gold, a walked path.
function enrichRun(G, helpers, floor) {
  G.deck.push(
    { id: 'seedburst', up: false }, { id: 'widow-thorn', up: false },
    { id: 'pollen-veil', up: true }, { id: 'tidecall', up: false },
    { id: 'photosynth', up: false }, { id: 'barkskin', up: true },
    { id: 'harvest-moon', up: false }, { id: 'twin-thorns', up: false },
  );
  G.deck[0].up = true; // Thorn Lash+
  for (const id of ['thorn-crown', 'orchard-bell', 'gilded-prune', 'widows-seed']) helpers.gainRelic(id);
  G.gold = 214;
  G.potions = ['moondew-flask', 'pollen-bomb'];
  G.hp = 58;
  // walk a visible path up the map to the given floor
  let current = null;
  for (let f = 0; f <= floor; f++) {
    const row = G.map.byFloor[f];
    const node = current
      ? row.find((n) => G.map.nodes.find((m) => m.id === current).next.includes(n.id)) || row[0]
      : row[1] || row[0];
    node.visited = true;
    current = node.id;
  }
  G.currentNodeId = current;
  G.floor = floor;
}

function stageCombat(G, helpers) {
  enrichRun(G, helpers, 4);
  G.screen = 'combat';
  startCombat(G, 'battle', helpers.ui);
  const C = G.combat;
  // two readable enemies mid-fight, intents up, statuses stacked
  const husk = spawnEnemy(G, 'brine-husk', 4);
  husk.hp = 27; husk.status.poison = 4; husk.status.vuln = 2;
  husk.intent = ENEMIES['brine-husk'].moves[0]; // ⚔ 7
  const wraith = spawnEnemy(G, 'pollen-wraith', 4);
  wraith.hp = 31; wraith.status.weak = 1;
  wraith.intent = ENEMIES['pollen-wraith'].moves[1]; // ⚔ 9
  C.enemies = [husk, wraith];
  C.turn = 3;
  C.hand = [
    { id: 'seedburst', up: false }, { id: 'thorn-lash', up: true },
    { id: 'moondew-guard', up: false }, { id: 'pollen-veil', up: true },
    { id: 'harvest-moon', up: false },
  ];
  C.energy = 2; // one card already played this turn
  C.drawPile = C.drawPile.slice(0, 7);
  C.discard = [{ id: 'brine-snare', up: false }, { id: 'kelp-whip', up: false },
    { id: 'mist-veil', up: false }, { id: 'tidepool', up: false }];
  C.playerBlock = 9;
  C.pStatus.strength = 1;
  C.log = 'The husk is rotting with poison. Harvest Moon would finish it…';
  helpers.ui.float(husk.uid, '-13', 'dmg');
  helpers.ui.float(husk.uid, '☠ 4', 'poison');
  helpers.ui.float('player', '🛡 9', 'block');
}

function stageMap(G, helpers) {
  enrichRun(G, helpers, 4);
  G.screen = 'map';
}

function stageReward(G, helpers) {
  enrichRun(G, helpers, 5);
  G.screen = 'reward';
  G.reward = {
    title: '♞ Elite Felled!',
    gold: 47, potion: 'ember-cider', healed: 0,
    cards: ['drowning-choir', 'second-bloom', 'moonlit-canopy'],
    relicChoices: null,
  };
}

function stageBoss(G, helpers) {
  enrichRun(G, helpers, 8);
  helpers.gainRelic('moonseed-lantern');
  G.floor = 9;
  G.hp = 44;
  G.screen = 'combat';
  startCombat(G, 'boss', helpers.ui);
  const C = G.combat;
  const boss = C.enemies[0];
  boss.hp = 121; boss.status.poison = 6; boss.status.vuln = 1; boss.status.strength = 2;
  boss.intent = ENEMIES['drowned-orchardist'].moves[0]; // ⚔ 15 (+2 str)
  const husk = spawnEnemy(G, 'brine-husk', 9);
  husk.hp = 33;
  husk.intent = ENEMIES['brine-husk'].moves[2]; // ⚔ 4 +Weak
  C.enemies = [boss, husk];
  C.turn = 4;
  C.hand = [
    { id: 'widow-thorn', up: false }, { id: 'brine-ward', up: false },
    { id: 'thorn-lash', up: true }, { id: 'tidecall', up: false },
    { id: 'seedburst', up: false },
  ];
  C.energy = 3;
  C.drawPile = C.drawPile.slice(0, 9);
  C.discard = C.discard.concat([{ id: 'barkskin', up: true }, { id: 'pollen-veil', up: true }, { id: 'mist-veil', up: false }]);
  C.playerBlock = 12;
  C.pStatus.regen = 2;
  C.log = 'The Drowned Orchardist raises his shears. The whole orchard holds its breath.';
  helpers.ui.float(boss.uid, '☠ 6', 'poison');
  helpers.ui.float('player', '🛡 12', 'block');
}

export function stageShot(G, name, helpers) {
  if (name === 'combat') stageCombat(G, helpers);
  else if (name === 'map') stageMap(G, helpers);
  else if (name === 'reward') stageReward(G, helpers);
  else if (name === 'boss') stageBoss(G, helpers);
}
