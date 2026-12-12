// cards.js — the 33 cards of THORNVEIL, Cards of the Drowned Orchard.
// Cards are data: combat.js interprets the `fx` effect bundle, so a card
// is one readable line and combos come from stacking effects (poison +
// Harvest Moon, Weak + multi-hit, thorns + block, draw + energy).
// fx keys: dmg, hits, block, draw, energy, poison, weak, vuln, strength,
// dexterity, heal, thorns, regen, energyPerTurn, drawPerTurn, loseHp,
// exhaustSelf, dmgPerPoison (bonus damage per poison stack on target).
// `up` is the upgraded (+) version: cost and/or fx overrides plus new text.

export const CARDS = {
  // ---- starter deck ----
  'thorn-lash': { name: 'Thorn Lash', cost: 1, type: 'attack', rarity: 'starter', icon: '❧', art: ['#1d5c4d', '#0b2e2a'], target: 'enemy',
    text: 'Deal 6 damage.', fx: { dmg: 6 },
    up: { text: 'Deal 9 damage.', fx: { dmg: 9 } } },
  'moondew-guard': { name: 'Moondew Guard', cost: 1, type: 'skill', rarity: 'starter', icon: '☾', art: ['#2a5a7a', '#10283e'], target: 'self',
    text: 'Gain 5 Block.', fx: { block: 5 },
    up: { text: 'Gain 8 Block.', fx: { block: 8 } } },

  // ---- common attacks ----
  'kelp-whip': { name: 'Kelp Whip', cost: 0, type: 'attack', rarity: 'common', icon: '♆', art: ['#1f6b4a', '#0a2f22'], target: 'enemy',
    text: 'Deal 4 damage.', fx: { dmg: 4 },
    up: { text: 'Deal 6 damage.', fx: { dmg: 6 } } },
  'brine-snare': { name: 'Brine Snare', cost: 1, type: 'attack', rarity: 'common', icon: '⚓', art: ['#17556b', '#0a2436'], target: 'enemy',
    text: 'Deal 5 damage. Apply 1 Weak.', fx: { dmg: 5, weak: 1 },
    up: { text: 'Deal 7 damage. Apply 2 Weak.', fx: { dmg: 7, weak: 2 } } },
  'shell-crack': { name: 'Shell Crack', cost: 1, type: 'attack', rarity: 'common', icon: '✦', art: ['#7a5a2a', '#3a2a10'], target: 'enemy',
    text: 'Deal 7 damage. Apply 1 Vulnerable.', fx: { dmg: 7, vuln: 1 },
    up: { text: 'Deal 9 damage. Apply 2 Vulnerable.', fx: { dmg: 9, vuln: 2 } } },
  'pollen-dart': { name: 'Pollen Dart', cost: 0, type: 'attack', rarity: 'common', icon: '⚘', art: ['#8a7a1f', '#3d3408'], target: 'enemy',
    text: 'Deal 3 damage. Apply 2 Poison.', fx: { dmg: 3, poison: 2 },
    up: { text: 'Deal 4 damage. Apply 3 Poison.', fx: { dmg: 4, poison: 3 } } },
  'silt-spray': { name: 'Silt Spray', cost: 1, type: 'attack', rarity: 'common', icon: '≋', art: ['#4a6b5a', '#1c2f26'], target: 'all',
    text: 'Deal 4 damage to ALL enemies.', fx: { dmg: 4 },
    up: { text: 'Deal 6 damage to ALL enemies.', fx: { dmg: 6 } } },
  'fallen-bough': { name: 'Fallen Bough', cost: 2, type: 'attack', rarity: 'common', icon: '♜', art: ['#5a4632', '#241a10'], target: 'enemy',
    text: 'Deal 13 damage.', fx: { dmg: 13 },
    up: { text: 'Deal 17 damage.', fx: { dmg: 17 } } },

  // ---- common skills ----
  'mist-veil': { name: 'Mist Veil', cost: 0, type: 'skill', rarity: 'common', icon: '☁', art: ['#3a6b7a', '#162e36'], target: 'self',
    text: 'Gain 3 Block.', fx: { block: 3 },
    up: { text: 'Gain 5 Block.', fx: { block: 5 } } },
  'barkskin': { name: 'Barkskin', cost: 1, type: 'skill', rarity: 'common', icon: '❦', art: ['#4d5c2a', '#1e2610'], target: 'self',
    text: 'Gain 8 Block.', fx: { block: 8 },
    up: { text: 'Gain 11 Block.', fx: { block: 11 } } },
  'rootbind': { name: 'Rootbind', cost: 1, type: 'skill', rarity: 'common', icon: '✿', art: ['#2a6b3f', '#0e2f1a'], target: 'enemy',
    text: 'Apply 2 Weak. Gain 5 Block.', fx: { weak: 2, block: 5 },
    up: { text: 'Apply 3 Weak. Gain 7 Block.', fx: { weak: 3, block: 7 } } },
  'dewcatcher': { name: 'Dewcatcher', cost: 1, type: 'skill', rarity: 'common', icon: '❀', art: ['#2a7a8a', '#0e3238'], target: 'self',
    text: 'Gain 5 Block. Draw 1 card.', fx: { block: 5, draw: 1 },
    up: { text: 'Gain 7 Block. Draw 1 card.', fx: { block: 7, draw: 1 } } },
  'tidepool': { name: 'Tidepool', cost: 1, type: 'skill', rarity: 'common', icon: '🌊', art: ['#1f5a8a', '#0a243e'], target: 'self',
    text: 'Draw 2 cards.', fx: { draw: 2 },
    up: { cost: 0, text: 'Draw 2 cards.', fx: {} } },

  // ---- uncommon attacks ----
  'seedburst': { name: 'Seedburst', cost: 2, type: 'attack', rarity: 'uncommon', icon: '✺', art: ['#6b8a1f', '#2a3808'], target: 'all',
    text: 'Deal 7 damage to ALL enemies. Apply 2 Poison to ALL.', fx: { dmg: 7, poison: 2 },
    up: { text: 'Deal 9 damage to ALL enemies. Apply 3 Poison to ALL.', fx: { dmg: 9, poison: 3 } } },
  'night-harvest': { name: 'Night Harvest', cost: 2, type: 'attack', rarity: 'uncommon', icon: '☽', art: ['#4a2a6b', '#1c0e2e'], target: 'enemy',
    text: 'Deal 12 damage. Heal 3 HP.', fx: { dmg: 12, heal: 3 },
    up: { text: 'Deal 15 damage. Heal 4 HP.', fx: { dmg: 15, heal: 4 } } },
  'graft-blade': { name: 'Graft Blade', cost: 1, type: 'attack', rarity: 'uncommon', icon: '⚔', art: ['#7a3a2a', '#33150e'], target: 'enemy',
    text: 'Lose 2 HP. Deal 10 damage.', fx: { loseHp: 2, dmg: 10 },
    up: { text: 'Lose 2 HP. Deal 14 damage.', fx: { loseHp: 2, dmg: 14 } } },
  'glass-shard': { name: 'Glass Shard', cost: 1, type: 'attack', rarity: 'uncommon', icon: '◆', art: ['#5a8a9a', '#1e3238'], target: 'enemy',
    text: 'Deal 6 damage. Draw 1 card.', fx: { dmg: 6, draw: 1 },
    up: { text: 'Deal 8 damage. Draw 1 card.', fx: { dmg: 8, draw: 1 } } },
  'crabapple-burst': { name: 'Crabapple Burst', cost: 2, type: 'attack', rarity: 'uncommon', icon: '🍎', art: ['#8a2a2a', '#380e0e'], target: 'enemy',
    text: 'Deal 11 damage. Apply 3 Poison.', fx: { dmg: 11, poison: 3 },
    up: { text: 'Deal 14 damage. Apply 4 Poison.', fx: { dmg: 14, poison: 4 } } },
  'twin-thorns': { name: 'Twin Thorns', cost: 1, type: 'attack', rarity: 'uncommon', icon: '⚔', art: ['#1d5c4d', '#08241e'], target: 'enemy',
    text: 'Deal 4 damage twice.', fx: { dmg: 4, hits: 2 },
    up: { text: 'Deal 5 damage twice.', fx: { dmg: 5, hits: 2 } } },

  // ---- uncommon skills & powers ----
  'tidecall': { name: 'Tidecall', cost: 1, type: 'skill', rarity: 'uncommon', icon: '♆', art: ['#1f6b8a', '#0a2a38'], target: 'self',
    text: 'Draw 2 cards. Gain 1 Energy. Exhaust.', fx: { draw: 2, energy: 1, exhaustSelf: true },
    up: { cost: 0, text: 'Draw 2 cards. Gain 1 Energy. Exhaust.', fx: {} } },
  'pollen-veil': { name: 'Pollen Veil', cost: 1, type: 'skill', rarity: 'uncommon', icon: '⚘', art: ['#8a6b1f', '#382a08'], target: 'all',
    text: 'Apply 2 Weak to ALL enemies. Gain 4 Block.', fx: { weak: 2, block: 4 },
    up: { text: 'Apply 3 Weak to ALL enemies. Gain 6 Block.', fx: { weak: 3, block: 6 } } },
  'brine-ward': { name: 'Brine Ward', cost: 2, type: 'skill', rarity: 'uncommon', icon: '🛡', art: ['#17556b', '#08222e'], target: 'self',
    text: 'Gain 12 Block and 2 Thorns.', fx: { block: 12, thorns: 2 },
    up: { text: 'Gain 15 Block and 3 Thorns.', fx: { block: 15, thorns: 3 } } },
  'moonwell': { name: 'Moonwell', cost: 1, type: 'skill', rarity: 'uncommon', icon: '☾', art: ['#2a4a7a', '#0e1e38'], target: 'self',
    text: 'Heal 6 HP. Exhaust.', fx: { heal: 6, exhaustSelf: true },
    up: { text: 'Heal 9 HP. Exhaust.', fx: { heal: 9, exhaustSelf: true } } },
  'salt-cure': { name: 'Salt Cure', cost: 1, type: 'skill', rarity: 'uncommon', icon: '✚', art: ['#6b7a6b', '#262e26'], target: 'self',
    text: 'Heal 4 HP. Gain 4 Block.', fx: { heal: 4, block: 4 },
    up: { text: 'Heal 6 HP. Gain 6 Block.', fx: { heal: 6, block: 6 } } },
  'photosynth': { name: 'Photosynth', cost: 1, type: 'power', rarity: 'uncommon', icon: '☀', art: ['#7a8a1f', '#2e3808'], target: 'self',
    text: 'At the start of your turn, Heal 2 HP.', fx: { regen: 2 },
    up: { text: 'At the start of your turn, Heal 3 HP.', fx: { regen: 3 } } },
  'thornveil': { name: 'Thornveil', cost: 2, type: 'power', rarity: 'uncommon', icon: '❧', art: ['#14503f', '#062018'], target: 'self',
    text: 'Gain 3 Thorns. Attackers take damage back.', fx: { thorns: 3 },
    up: { cost: 1, text: 'Gain 3 Thorns. Attackers take damage back.', fx: {} } },
  'deep-roots': { name: 'Deep Roots', cost: 1, type: 'power', rarity: 'uncommon', icon: '♣', art: ['#3f5c2a', '#16220e'], target: 'self',
    text: 'Gain 2 Dexterity. Block cards give more.', fx: { dexterity: 2 },
    up: { text: 'Gain 3 Dexterity. Block cards give more.', fx: { dexterity: 3 } } },
  'graft-the-bough': { name: 'Graft the Bough', cost: 1, type: 'power', rarity: 'uncommon', icon: '✂', art: ['#6b4a2a', '#2a1c0e'], target: 'self',
    text: 'Lose 3 HP. Gain 2 Strength.', fx: { loseHp: 3, strength: 2 },
    up: { text: 'Lose 3 HP. Gain 3 Strength.', fx: { loseHp: 3, strength: 3 } } },

  // ---- rare ----
  'drowning-choir': { name: 'Drowning Choir', cost: 3, type: 'attack', rarity: 'rare', icon: '♫', art: ['#2a2a6b', '#0e0e2e'], target: 'all',
    text: 'Deal 10 damage to ALL enemies. Apply 2 Vulnerable to ALL.', fx: { dmg: 10, vuln: 2 },
    up: { text: 'Deal 13 damage to ALL enemies. Apply 3 Vulnerable to ALL.', fx: { dmg: 13, vuln: 3 } } },
  'widow-thorn': { name: 'Widow Thorn', cost: 2, type: 'attack', rarity: 'rare', icon: '🕷', art: ['#3a1f4d', '#160a20'], target: 'enemy',
    text: 'Deal 14 damage. Apply 4 Poison.', fx: { dmg: 14, poison: 4 },
    up: { text: 'Deal 18 damage. Apply 5 Poison.', fx: { dmg: 18, poison: 5 } } },
  'harvest-moon': { name: 'Harvest Moon', cost: 2, type: 'attack', rarity: 'rare', icon: '🌕', art: ['#8a5a1f', '#382208'], target: 'enemy',
    text: 'Deal 6 damage, plus 2 for each Poison on the target.', fx: { dmg: 6, dmgPerPoison: 2 },
    up: { text: 'Deal 8 damage, plus 3 for each Poison on the target.', fx: { dmg: 8, dmgPerPoison: 3 } } },
  'second-bloom': { name: 'Second Bloom', cost: 0, type: 'skill', rarity: 'rare', icon: '❀', art: ['#8a2a5c', '#380e26'], target: 'self',
    text: 'Draw 3 cards. Exhaust.', fx: { draw: 3, exhaustSelf: true },
    up: { text: 'Draw 4 cards. Exhaust.', fx: { draw: 4, exhaustSelf: true } } },
  'moonlit-canopy': { name: 'Moonlit Canopy', cost: 2, type: 'power', rarity: 'rare', icon: '☾', art: ['#1f3a6b', '#0a162e'], target: 'self',
    text: 'Gain 1 extra Energy every turn.', fx: { energyPerTurn: 1 },
    up: { cost: 1, text: 'Gain 1 extra Energy every turn.', fx: {} } },
  'orchard-heart': { name: 'Orchard Heart', cost: 3, type: 'power', rarity: 'rare', icon: '♥', art: ['#7a1f3a', '#2e0a16'], target: 'self',
    text: 'Gain 3 Strength. Heal 1 HP each turn.', fx: { strength: 3, regen: 1 },
    up: { text: 'Gain 4 Strength. Heal 2 HP each turn.', fx: { strength: 4, regen: 2 } } },
};

// A card instance in a deck/hand: { id, up } — definition plus upgrade flag.
export function cardDef(inst) {
  const base = CARDS[inst.id];
  if (!inst.up) return { ...base, id: inst.id, up: false };
  return {
    ...base, id: inst.id, up: true,
    name: base.name + '+',
    cost: base.up.cost ?? base.cost,
    text: base.up.text ?? base.text,
    fx: { ...base.fx, ...(base.up.fx || {}) },
  };
}

export const STARTER_DECK = [
  'thorn-lash', 'thorn-lash', 'thorn-lash', 'thorn-lash', 'thorn-lash',
  'moondew-guard', 'moondew-guard', 'moondew-guard', 'moondew-guard',
  'brine-snare',
];

// Reward/shop pool by rarity (starter cards never drop).
export function poolByRarity(rarity) {
  return Object.keys(CARDS).filter((id) => CARDS[id].rarity === rarity);
}

// Roll one reward card id with the usual rarity weights.
export function rollRewardCard(rng, eliteBonus = false) {
  const rarity = rng.weighted(eliteBonus
    ? [['common', 45], ['uncommon', 40], ['rare', 15]]
    : [['common', 60], ['uncommon', 32], ['rare', 8]]);
  return rng.pick(poolByRarity(rarity));
}
