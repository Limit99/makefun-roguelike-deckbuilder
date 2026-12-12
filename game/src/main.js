// main.js — THORNVEIL game state and screen flow.
// Owns the run state G, routes every click/key through one action table,
// generates shops, rests, events and rewards, and exposes the ui hooks
// (render, floating numbers, shake, sound) that combat.js reports into.
// Screens: title → map → combat/reward/shop/rest/event/treasure →
// map … → boss → win, or defeat anywhere. ?seed=N pins the run.

import { makeRng, randomSeed } from './random.js';
import { CARDS, STARTER_DECK, rollRewardCard, cardDef } from './cards.js';
import { generateMap, nodeById, reachableNodes } from './map.js';
import { startCombat, playCard, endPlayerTurn, livingEnemies, healPlayer, describeIntent } from './combat.js';
import { RELICS, POTIONS, rollRelicChoices, rollPotion, relicFx } from './relics.js';
import { renderGame } from './render.js';
import { sfx, setMuted } from './audio.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(location.search);
const shotName = params.get('shot');
if (shotName) document.body.classList.add('shot');
// Some test harnesses import this module a second time from an isolated
// realm; the page's first instance owns the DOM, listeners and hook, so
// a second evaluation must not re-boot over it.
const alreadyBooted = Boolean(window.__thornveil);

export const G = {
  screen: 'title', seed: 0, rng: null, muted: false,
  hp: 75, maxHp: 75, gold: 60, deck: [], relics: [], potions: [], potionSlots: 2,
  map: null, currentNodeId: null, floor: 0,
  combat: null, reward: null, shop: null, event: null, treasure: null,
  selectedCard: null, overlay: null,
  stats: { kills: 0, cardsPlayed: 0, goldEarned: 0 },
  restBonus: 0,
};

// ---- ui hooks for combat.js: effects queue up and flush after render --
const floatQueue = [];
const shakeQueue = [];
const lungeQueue = [];
const ui = {
  sfx,
  render,
  float(anchor, text, cls) { floatQueue.push({ anchor, text, cls }); },
  shake(anchor) { shakeQueue.push(anchor); },
  lunge(anchor) { lungeQueue.push(anchor); },
  onVictory: handleVictory,
  onDefeat: handleDefeat,
};

function anchorEl(key) {
  return document.querySelector(`[data-anchor="${key}"]`);
}

function flushEffects() {
  const layer = document.getElementById('floats');
  const perAnchor = {};
  for (const f of floatQueue.splice(0)) {
    const el = anchorEl(f.anchor);
    if (!el || !layer) continue;
    const r = el.getBoundingClientRect();
    const n = (perAnchor[f.anchor] = (perAnchor[f.anchor] || 0) + 1);
    const div = document.createElement('div');
    div.className = `float float-${f.cls}`;
    div.textContent = f.text;
    div.style.left = `${r.left + r.width / 2 + (n - 1) * 26}px`;
    div.style.top = `${r.top + r.height * 0.32 - (n - 1) * 34}px`;
    layer.appendChild(div);
    setTimeout(() => div.remove(), document.body.classList.contains('shot') ? 9500 : 1250);
  }
  for (const key of shakeQueue.splice(0)) {
    const el = anchorEl(key);
    if (el) { el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); }
  }
  for (const key of lungeQueue.splice(0)) {
    const el = anchorEl(key);
    if (el) { el.classList.remove('lunge'); void el.offsetWidth; el.classList.add('lunge'); }
  }
}

function render() {
  const app = document.getElementById('app');
  app.innerHTML = renderGame(G);
  // Publish a JSON snapshot on the DOM so test harnesses in another
  // realm can read the true state without importing this module twice.
  try { app.dataset.state = JSON.stringify(snapshotState()); } catch { /* snapshot is best-effort */ }
  flushEffects();
}

// ---- run setup ----------------------------------------------------------
export function newRun(seed) {
  G.seed = seed;
  G.rng = makeRng(seed);
  G.hp = G.maxHp = 75;
  G.gold = 60;
  G.deck = STARTER_DECK.map((id) => ({ id, up: false }));
  G.relics = [];
  G.potions = ['moondew-flask'];
  G.potionSlots = 2;
  G.map = generateMap(G.rng);
  G.currentNodeId = null;
  G.floor = 0;
  G.combat = null; G.reward = null; G.shop = null; G.event = null; G.treasure = null;
  G.selectedCard = null; G.overlay = null;
  G.stats = { kills: 0, cardsPlayed: 0, goldEarned: 0 };
  G.restBonus = 0;
  G.screen = 'title';
}

export function gainRelic(id) {
  if (!id || G.relics.includes(id)) return;
  G.relics.push(id);
  const fx = RELICS[id].fx;
  if (fx.maxHp) { G.maxHp += fx.maxHp; G.hp += fx.maxHp; }
  G.potionSlots = 2 + relicFx(G.relics, 'potionSlots');
  G.restBonus = relicFx(G.relics, 'restBonus');
  sfx.gold();
}

function gainGold(amount) {
  G.gold += amount;
  G.stats.goldEarned += amount;
}

// ---- map / node entry ---------------------------------------------------
export function enterNode(nodeId) {
  const node = nodeById(G.map, nodeId);
  if (!node) return;
  node.visited = true;
  G.currentNodeId = nodeId;
  G.floor = node.floor;
  sfx.click();
  if (node.type === 'battle' || node.type === 'elite' || node.type === 'boss') {
    G.screen = 'combat';
    startCombat(G, node.type, ui);
  } else if (node.type === 'shop') {
    G.shop = rollShop();
    G.screen = 'shop';
  } else if (node.type === 'rest') {
    G.screen = 'rest';
  } else if (node.type === 'treasure') {
    G.treasure = { choices: rollRelicChoices(G.rng, G.relics, 3) };
    G.screen = 'treasure';
  } else if (node.type === 'event') {
    G.event = rollEvent();
    G.screen = 'event';
  }
  render();
}

function backToMap() {
  G.combat = null; G.reward = null; G.shop = null; G.event = null; G.treasure = null;
  G.selectedCard = null; G.overlay = null;
  G.screen = 'map';
  render();
}

// ---- combat outcomes ------------------------------------------------------
function handleVictory() {
  const kind = G.combat.kind;
  const heal = relicFx(G.relics, 'healAfterBattle');
  if (kind === 'boss') {
    G.screen = 'win';
    sfx.win();
    render();
    return;
  }
  let healed = 0;
  if (heal && G.hp < G.maxHp) { healed = Math.min(heal, G.maxHp - G.hp); G.hp += healed; }
  const baseGold = kind === 'elite' ? G.rng.int(35, 52) : G.rng.int(17, 30);
  const gold = Math.round(baseGold * (1 + relicFx(G.relics, 'goldBonus')));
  gainGold(gold);
  let potion = null;
  if (G.potions.length < G.potionSlots && G.rng.chance(0.4)) {
    potion = rollPotion(G.rng);
    G.potions.push(potion);
  }
  const cards = [];
  while (cards.length < 3) {
    const id = rollRewardCard(G.rng, kind === 'elite');
    if (!cards.includes(id)) cards.push(id);
  }
  G.reward = {
    title: kind === 'elite' ? '♞ Elite Felled!' : '⚔ Victory',
    gold, potion, healed, cards,
    relicChoices: kind === 'elite' ? rollRelicChoices(G.rng, G.relics, 3) : null,
  };
  G.screen = 'reward';
  sfx.gold();
  render();
}

function handleDefeat() {
  G.screen = 'lose';
  sfx.lose();
  render();
}

// ---- shop / event generation ---------------------------------------------
function rollShop() {
  const priceFor = (id) => {
    const base = { common: 48, uncommon: 78, rare: 155 }[CARDS[id].rarity] || 60;
    return Math.round(base * (0.9 + G.rng.next() * 0.25));
  };
  const cardIds = [];
  while (cardIds.length < 5) {
    const id = rollRewardCard(G.rng, true);
    if (!cardIds.includes(id)) cardIds.push(id);
  }
  return {
    cards: cardIds.map((id) => ({ id, price: priceFor(id), sold: false })),
    relics: rollRelicChoices(G.rng, G.relics, 2).map((id) => ({ id, price: G.rng.int(145, 185), sold: false })),
    potion: { id: rollPotion(G.rng), price: 52, sold: false },
    removalPrice: relicFx(G.relics, 'freeRemoval') ? 0 : 75,
    removed: false,
  };
}

const EVENTS = [
  {
    title: '? The Moonlit Well',
    text: 'A stone well rises from the flood, its water perfectly still and full of moon. Something glints at the bottom. Your reflection is smiling, which is new.',
    choices: [
      { label: 'Drink deeply', hint: 'Heal 14 HP — probably.',
        apply: (G) => { if (G.rng.chance(0.75)) { G.hp = Math.min(G.maxHp, G.hp + 14); return 'Sweet, cold, faintly floral. You feel mended. (+14 HP)'; } G.hp = Math.max(1, G.hp - 7); return 'It tastes of pennies and old rain. Your stomach files a complaint. (-7 HP)'; } },
      { label: 'Reach for the glint', hint: 'Risky. Shiny, though.',
        apply: (G) => { if (G.rng.chance(0.6)) { gainGold(65); return 'A drowned purse, heavy with orchard coin. (+65 gold)'; } G.hp = Math.max(1, G.hp - 9); return 'The glint was teeth. The well keeps a toll. (-9 HP)'; } },
      { label: 'Leave it be', hint: 'The reflection stops smiling.',
        apply: () => 'You walk on. Behind you, something splashes, disappointed.' },
    ],
  },
  {
    title: '? The Talking Eel',
    text: 'A glass eel coils around a branch at eye level. “Keeper,” it says, in your own voice, “a wager. Double or drown. Metaphorically.”',
    choices: [
      { label: 'Wager 50 gold', hint: 'Double it, or lose it.',
        apply: (G) => { if (G.gold < 50) return 'The eel checks your purse and sighs. “Come back richer.”'; if (G.rng.chance(0.55)) { gainGold(50); return '“Luck,” says the eel, “is just tide you can spend.” (+50 gold)'; } G.gold -= 50; return 'The eel is gone. So is the gold. The branch is still warm. (-50 gold)'; } },
      { label: 'Ask about the Orchardist', hint: 'Knowledge has a price.',
        apply: (G) => { const id = rollRewardCard(G.rng, true); G.deck.push({ id, up: false }); return `“He prunes what he loves.” The eel sheds a scale that becomes a card: ${CARDS[id].name} added to your deck.`; } },
      { label: 'Politely decline', hint: 'It nods, as if it knew.',
        apply: () => '“Another tide,” says the eel, and is only water again.' },
    ],
  },
  {
    title: '? Shears in the Stump',
    text: 'Golden pruning shears stand buried in a stump, humming faintly. The stump is carved with a single word: CHOOSE.',
    choices: [
      { label: 'Prune a weak card', hint: 'Remove a random starter card.',
        apply: (G) => { const i = G.deck.findIndex((c) => CARDS[c.id].rarity === 'starter'); if (i < 0) return 'The shears find nothing weak left to cut. They approve.'; const [gone] = G.deck.splice(i, 1); return `Snip. ${CARDS[gone.id].name} drifts away on the water. Your deck is leaner.`; } },
      { label: 'Sharpen a card', hint: 'Upgrade a random card.',
        apply: (G) => { const pool = G.deck.filter((c) => !c.up); if (!pool.length) return 'Every card already gleams. The shears bow.'; const c = G.rng.pick(pool); c.up = true; return `The shears sing. ${CARDS[c.id].name} is now ${CARDS[c.id].name}+.`; } },
      { label: 'Take the shears', hint: 'They are very sharp. And very golden.',
        apply: (G) => { gainGold(80); G.hp = Math.max(1, G.hp - 5); return 'They cut you once, on principle, then settle into your pack as treasure. (+80 gold, -5 HP)'; } },
    ],
  },
  {
    title: '? The Drowned Shrine',
    text: 'A shrine to the First Keeper stands waist-deep in black water. Offerings of fruit float in a perfect circle, untouched by the current.',
    choices: [
      { label: 'Offer 60 gold', hint: 'The shrine provides.',
        apply: (G) => { if (G.gold < 60) return 'Your offering is too light. The fruit circle does not move.'; G.gold -= 60; const [id] = rollRelicChoices(G.rng, G.relics, 1); if (id) { gainRelic(id); return `The water parts around a gift: ${RELICS[id].name}. (-60 gold)`; } G.hp = Math.min(G.maxHp, G.hp + 20); return 'No relic remains to give, so the shrine gives warmth instead. (+20 HP, -60 gold)'; } },
      { label: 'Pray', hint: 'Heal 10 HP.',
        apply: (G) => { G.hp = Math.min(G.maxHp, G.hp + 10); return 'Somewhere above the flood, a bell you cannot see rings once. (+10 HP)'; } },
      { label: 'Eat an offering', hint: 'Forbidden fruit is still fruit.',
        apply: (G) => { G.maxHp += 5; G.hp += 5; return 'It tastes like the last day of summer. You feel larger inside. (+5 max HP)'; } },
    ],
  },
];

function rollEvent() {
  const def = G.rng.pick(EVENTS);
  return { title: def.title, text: def.text, choices: def.choices, result: null };
}

// ---- potions ---------------------------------------------------------------
function usePotion(index) {
  const id = G.potions[index];
  if (!id) return;
  const def = POTIONS[id];
  const inCombat = G.screen === 'combat' && G.combat && !G.combat.over;
  if (!inCombat && !def.anytime) { G.combat && (G.combat.log = 'That potion is for combat.'); render(); return; }
  G.potions.splice(index, 1);
  const fx = def.fx;
  if (fx.heal) { G.hp = Math.min(G.maxHp, G.hp + fx.heal); sfx.heal(); if (inCombat) ui.float('player', `+${fx.heal}`, 'heal'); }
  if (inCombat) {
    const C = G.combat;
    if (fx.strength) { C.pStatus.strength += fx.strength; ui.float('player', `+${fx.strength} Strength`, 'buff'); }
    if (fx.block) { C.playerBlock += fx.block; ui.float('player', `🛡 ${fx.block}`, 'block'); sfx.block(); }
    if (fx.energy) { C.energy += fx.energy; ui.float('player', `+${fx.energy} Energy`, 'buff'); }
    if (fx.poisonAll) for (const e of livingEnemies(G)) { e.status.poison += fx.poisonAll; ui.float(e.uid, `☠ ${fx.poisonAll}`, 'poison'); }
    C.log = `You drink the ${def.name}.`;
  }
  render();
}

// ---- overlays (deck / piles / pickers) --------------------------------------
function showCards(title, cards, note, onPick) {
  G.overlay = { title, cards, note, pick: !!onPick, onPick };
  render();
}

// ---- action table -------------------------------------------------------------
const actions = {
  begin() { sfx.click(); G.screen = 'map'; render(); },
  restart() { newRun(randomSeed()); G.screen = 'map'; sfx.click(); render(); },
  mute() { G.muted = !G.muted; setMuted(G.muted); render(); },
  node(id) { if (reachableNodes(G.map, G.currentNodeId).includes(id)) enterNode(id); },
  leave() { sfx.click(); backToMap(); },
  deck() { showCards('Your Deck', G.deck.slice(), 'Every card you own. Drawn 5 at a time in combat.'); },
  pile(which) {
    const C = G.combat;
    if (!C) return;
    const piles = { draw: ['Draw Pile', C.drawPile], discard: ['Discard Pile', C.discard], exhaust: ['Exhausted', C.exhaust] };
    const [title, cards] = piles[which];
    showCards(title, cards.slice(), which === 'draw' ? 'Shown unordered — the orchard keeps its secrets.' : '');
  },
  'overlay-close'() { G.overlay = null; render(); },
  'overlay-bg'() { G.overlay = null; render(); },
  'overlay-pick'(index) {
    const onPick = G.overlay?.onPick;
    G.overlay = null;
    if (onPick) onPick(Number(index));
    render();
  },
  card(index) {
    const C = G.combat;
    if (!C || C.busy || C.over) return;
    index = Number(index);
    const inst = C.hand[index];
    if (!inst) return;
    if (G.selectedCard === index) { G.selectedCard = null; render(); return; }
    const def = cardDef(inst);
    if (def.target === 'enemy' && livingEnemies(G).length > 1) {
      G.selectedCard = index;
      sfx.click();
      render();
    } else {
      const target = def.target === 'enemy' ? livingEnemies(G)[0]?.uid : null;
      playCard(G, index, target, ui);
    }
  },
  enemy(uid) {
    if (G.selectedCard == null) return;
    playCard(G, G.selectedCard, uid, ui);
  },
  endturn() { endPlayerTurn(G, ui); },
  potion(index) { usePotion(Number(index)); },
  'reward-card'(id) { G.deck.push({ id, up: false }); sfx.card(); backToMap(); },
  'reward-skip'() { sfx.click(); backToMap(); },
  'reward-relic'(id) { gainRelic(id); G.reward.relicChoices = null; render(); },
  'treasure-relic'(id) { gainRelic(id); backToMap(); },
  'shop-card'(index) {
    const slot = G.shop.cards[Number(index)];
    if (!slot || slot.sold || G.gold < slot.price) return;
    G.gold -= slot.price; slot.sold = true;
    G.deck.push({ id: slot.id, up: false });
    sfx.gold(); render();
  },
  'shop-relic'(index) {
    const slot = G.shop.relics[Number(index)];
    if (!slot || slot.sold || G.gold < slot.price) return;
    G.gold -= slot.price; slot.sold = true;
    gainRelic(slot.id); render();
  },
  'shop-potion'() {
    const slot = G.shop.potion;
    if (slot.sold || G.gold < slot.price || G.potions.length >= G.potionSlots) return;
    G.gold -= slot.price; slot.sold = true;
    G.potions.push(slot.id);
    sfx.gold(); render();
  },
  'shop-remove'() {
    if (G.shop.removed || G.gold < G.shop.removalPrice) return;
    showCards('Prune a Card', G.deck.slice(), 'Choose a card to remove forever.', (i) => {
      G.gold -= G.shop.removalPrice;
      G.shop.removed = true;
      G.deck.splice(i, 1);
      sfx.card();
    });
  },
  'rest-heal'() {
    const heal = Math.round(G.maxHp * 0.3 * (1 + G.restBonus));
    G.hp = Math.min(G.maxHp, G.hp + heal);
    sfx.heal();
    backToMap();
  },
  'rest-upgrade'() {
    const pool = G.deck.map((inst, i) => ({ inst, i })).filter(({ inst }) => !inst.up);
    if (!pool.length) { backToMap(); return; }
    showCards('Tend the Deck', pool.map(({ inst }) => inst), 'Choose a card to upgrade to its + version.', (pick) => {
      G.deck[pool[pick].i].up = true;
      sfx.heal();
      backToMap();
    });
  },
  event(index) {
    const choice = G.event.choices[Number(index)];
    if (!choice || G.event.result) return;
    G.event.result = choice.apply(G);
    sfx.click();
    render();
  },
};

if (!alreadyBooted) document.getElementById('app').addEventListener('click', (ev) => {
  const el = ev.target.closest('[data-act]');
  if (!el) return;
  const act = el.dataset.act;
  if (act === 'overlay-bg' && ev.target !== el) return;
  if (actions[act]) actions[act](el.dataset.arg);
});

if (!alreadyBooted) document.addEventListener('keydown', (ev) => {
  if (ev.key === 'Escape') {
    if (G.overlay) { G.overlay = null; render(); }
    else if (G.selectedCard != null) { G.selectedCard = null; render(); }
    return;
  }
  if (G.screen === 'title' && (ev.key === 'Enter' || ev.key === ' ')) { actions.begin(); return; }
  if ((G.screen === 'win' || G.screen === 'lose') && ev.key === 'Enter') { actions.restart(); return; }
  if (G.screen !== 'combat' || G.overlay) return;
  if (ev.key >= '1' && ev.key <= '9') actions.card(Number(ev.key) - 1);
  else if (ev.key === 'e' || ev.key === 'E' || ev.key === ' ') { ev.preventDefault(); actions.endturn(); }
});

// ---- boot + playtest hook ------------------------------------------------------
if (!alreadyBooted) {
  const seedParam = params.get('seed');
  newRun(seedParam ? Number(seedParam) : randomSeed());
  if (shotName) stageShot(G, shotName, { enterNode, gainRelic, render, ui });
  render();
}

function snapshotState() {
  const C = G.combat;
  return {
    screen: G.screen, seed: G.seed, hp: G.hp, maxHp: G.maxHp, gold: G.gold,
    floor: G.floor, deckSize: G.deck.length, relics: G.relics.slice(),
    potions: G.potions.slice(), selectedCard: G.selectedCard,
    nodes: G.map ? G.map.nodes.map((n) => ({ id: n.id, type: n.type, floor: n.floor, visited: n.visited, next: n.next })) : [],
    currentNodeId: G.currentNodeId,
    reachable: G.map ? reachableNodes(G.map, G.currentNodeId).map((id) => {
      const n = nodeById(G.map, id);
      return { id, type: n.type, floor: n.floor };
    }) : [],
    combat: C ? {
      kind: C.kind, turn: C.turn, energy: C.energy, busy: C.busy, over: C.over,
      hand: C.hand.map((c) => cardDef(c).name),
      draw: C.drawPile.length, discard: C.discard.length, exhaust: C.exhaust.length,
      playerBlock: C.playerBlock,
      enemies: C.enemies.map((e) => ({
        uid: e.uid, name: e.name, hp: e.hp, maxHp: e.maxHp, dead: e.dead,
        intent: describeIntent(e),
      })),
    } : null,
    reward: G.reward ? { gold: G.reward.gold, cards: G.reward.cards, relicChoices: G.reward.relicChoices } : null,
  };
}

// Test-harness command channel over DOM events (crosses realm borders,
// unlike a second module import). Only accelerates state; play is clicks.
if (!alreadyBooted) document.addEventListener('thornveil-cmd', (ev) => {
  let cmd = ev.detail || {};
  if (typeof cmd === 'string') { try { cmd = JSON.parse(cmd); } catch { cmd = {}; } }
  if (cmd.op === 'addCards') for (const id of cmd.ids) G.deck.push({ id, up: false });
  else if (cmd.op === 'set') {
    if (cmd.hp != null) G.hp = cmd.hp;
    if (cmd.gold != null) G.gold = cmd.gold;
    if (cmd.block != null && G.combat) G.combat.playerBlock = cmd.block;
  } else if (cmd.op === 'routeToType') {
    const target = G.map.nodes.find((n) => n.type === cmd.type);
    if (target) {
      const pred = G.map.nodes.find((n) => n.next.includes(target.id));
      G.currentNodeId = pred ? pred.id : null;
      if (pred) pred.visited = true;
      G.screen = 'map';
    }
  } else if (cmd.op === 'weakenBoss' && G.combat) {
    G.combat.enemies[0].hp = 8;
    G.combat.hand = [{ id: 'thorn-lash', up: true }, { id: 'moondew-guard', up: false }];
    G.combat.energy = 3;
  }
  render();
});

if (!alreadyBooted) window.__thornveil = { G, actions, ui, snapshot: snapshotState };
