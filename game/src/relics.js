// relics.js — relics (permanent run upgrades) and potions (one-shot).
// Relic effects are flags combat.js / main.js check at the moment they
// matter: first-turn energy, post-battle healing, thorns, starting block,
// extra draw, gold bonus, max HP, potion slots, cheaper shop removal.

export const RELICS = {
  'moonseed-lantern': { name: 'Moonseed Lantern', icon: '🏮', text: 'Gain 1 extra Energy on the first turn of each combat.', fx: { firstTurnEnergy: 1 } },
  'tideglass': { name: 'Tideglass', icon: '🔮', text: 'Draw 1 extra card on the first turn of each combat.', fx: { firstTurnDraw: 1 } },
  'brine-heart': { name: 'Brine Heart', icon: '♥', text: 'Heal 6 HP after every battle.', fx: { healAfterBattle: 6 } },
  'thorn-crown': { name: 'Thorn Crown', icon: '♛', text: 'Gain 2 Thorns at the start of each combat.', fx: { startThorns: 2 } },
  'orchard-bell': { name: 'Orchard Bell', icon: '🔔', text: 'Gain 8 Block at the start of each combat.', fx: { startBlock: 8 } },
  'gilded-prune': { name: 'Gilded Prune', icon: '🍑', text: 'Enemies drop 40% more gold.', fx: { goldBonus: 0.4 } },
  'root-charm': { name: 'Root Charm', icon: '♣', text: 'Raise max HP by 12 and heal 12.', fx: { maxHp: 12 } },
  'eel-skin-gloves': { name: 'Eel-Skin Gloves', icon: '🧤', text: 'The first card you play each combat costs 1 less.', fx: { firstCardDiscount: 1 } },
  'pollen-pouch': { name: 'Pollen Pouch', icon: '⚘', text: 'At the start of each combat, apply 3 Poison to ALL enemies.', fx: { startPoisonAll: 3 } },
  'second-lantern': { name: 'Second Lantern', icon: '✦', text: 'Gain 1 extra potion slot.', fx: { potionSlots: 1 } },
  'widows-seed': { name: 'Widow\'s Seed', icon: '🕷', text: 'Gain 1 Strength at the start of each combat.', fx: { startStrength: 1 } },
  'drowned-compass': { name: 'Drowned Compass', icon: '🧭', text: 'Shop card removal is free. Rest sites heal 50% more.', fx: { freeRemoval: true, restBonus: 0.5 } },
};

export function relicFx(relicIds, key) {
  let total = 0;
  for (const id of relicIds) {
    const v = RELICS[id]?.fx?.[key];
    if (typeof v === 'number') total += v;
    else if (v === true) total = 1;
  }
  return total;
}

// Offer n relics the player does not own yet.
export function rollRelicChoices(rng, owned, n = 3) {
  const pool = Object.keys(RELICS).filter((id) => !owned.includes(id));
  return rng.sample(pool, Math.min(n, pool.length));
}

export const POTIONS = {
  'moondew-flask': { name: 'Moondew Flask', icon: '🧪', text: 'Heal 20 HP.', fx: { heal: 20 }, anytime: true },
  'ember-cider': { name: 'Ember Cider', icon: '🍎', text: 'Gain 2 Strength this combat.', fx: { strength: 2 } },
  'bark-tonic': { name: 'Bark Tonic', icon: '🌿', text: 'Gain 14 Block.', fx: { block: 14 } },
  'tide-draught': { name: 'Tide Draught', icon: '🌊', text: 'Gain 2 Energy.', fx: { energy: 2 } },
  'pollen-bomb': { name: 'Pollen Bomb', icon: '💣', text: 'Apply 6 Poison to ALL enemies.', fx: { poisonAll: 6 } },
};

export function rollPotion(rng) {
  return rng.pick(Object.keys(POTIONS));
}
