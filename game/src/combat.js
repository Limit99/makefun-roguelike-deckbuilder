// combat.js — turn-based card combat for THORNVEIL.
// The player draws 5, spends 3 Energy, reads enemy intents and plans:
// Weak blunts the incoming hit, Vulnerable multiplies yours, Poison
// ticks at the start of the victim's turn, Block absorbs then expires.
// All functions mutate the shared game state G and report through the
// ui hooks (render / float / shake / sfx) main.js passes in, so this
// file stays pure rules with no DOM of its own.

import { cardDef } from './cards.js';
import { ENEMIES, rollEncounter } from './enemies.js';
import { relicFx } from './relics.js';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let uidCounter = 1;

function freshStatus() {
  return { poison: 0, weak: 0, vuln: 0, strength: 0, dexterity: 0, thorns: 0, regen: 0, energyPerTurn: 0, drawPerTurn: 0 };
}

export function spawnEnemy(G, id, floor) {
  const def = ENEMIES[id];
  const hpMul = def.tier === 'boss' ? 1 : 1 + floor * 0.07;
  const hp = Math.round(def.hp * hpMul);
  const enemy = {
    uid: 'e' + (uidCounter++), id, name: def.name, art: def.art, tier: def.tier,
    hp, maxHp: hp, block: 0, status: freshStatus(), intent: null, dead: false, summons: 0,
  };
  chooseIntent(G, enemy);
  return enemy;
}

export function startCombat(G, kind, ui) {
  const floor = G.floor;
  const ids = rollEncounter(G.rng, kind, floor);
  const C = {
    kind, floor, turn: 0, busy: false, over: false,
    enemies: ids.map((id) => spawnEnemy(G, id, floor)),
    drawPile: G.rng.shuffle(G.deck.map((c) => ({ ...c }))),
    hand: [], discard: [], exhaust: [],
    energy: 0, maxEnergy: 3, playerBlock: 0,
    pStatus: freshStatus(), firstCardPlayed: false,
    log: kind === 'boss' ? 'The Drowned Orchardist rises from the black water…'
      : kind === 'elite' ? 'An elite guardian bars the path!'
      : 'Something stirs between the drowned trees…',
  };
  G.combat = C;
  G.selectedCard = null;
  // relic opening effects
  C.playerBlock += relicFx(G.relics, 'startBlock');
  C.pStatus.thorns += relicFx(G.relics, 'startThorns');
  C.pStatus.strength += relicFx(G.relics, 'startStrength');
  const startPoison = relicFx(G.relics, 'startPoisonAll');
  if (startPoison) for (const e of C.enemies) e.status.poison += startPoison;
  startPlayerTurn(G, ui);
  return C;
}

export function drawCards(G, n, ui) {
  const C = G.combat;
  for (let i = 0; i < n; i++) {
    if (C.hand.length >= 10) break;
    if (C.drawPile.length === 0) {
      if (C.discard.length === 0) break;
      C.drawPile = G.rng.shuffle(C.discard);
      C.discard = [];
      C.log = 'The discard pile is shuffled back into the deck.';
    }
    C.hand.push(C.drawPile.pop());
  }
}

export function startPlayerTurn(G, ui) {
  const C = G.combat;
  C.turn += 1;
  C.playerBlock = C.turn === 1 ? C.playerBlock : 0; // opening relic block survives turn 1
  // poison ticks on the player, regen heals
  if (C.pStatus.poison > 0) {
    damagePlayer(G, C.pStatus.poison, ui, { piercing: true, label: '☠' });
    C.pStatus.poison -= 1;
    if (checkDefeat(G, ui)) return;
  }
  if (C.pStatus.regen > 0) healPlayer(G, C.pStatus.regen, ui);
  C.energy = C.maxEnergy + C.pStatus.energyPerTurn
    + (C.turn === 1 ? relicFx(G.relics, 'firstTurnEnergy') : 0);
  const draw = 5 + C.pStatus.drawPerTurn
    + (C.turn === 1 ? relicFx(G.relics, 'firstTurnDraw') : 0);
  drawCards(G, draw, ui);
  ui.render();
}

// ---- damage plumbing -------------------------------------------------

export function healPlayer(G, amount, ui) {
  const before = G.hp;
  G.hp = Math.min(G.maxHp, G.hp + amount);
  if (G.hp > before) { ui.float('player', `+${G.hp - before}`, 'heal'); ui.sfx.heal(); }
}

export function damagePlayer(G, amount, ui, opts = {}) {
  const C = G.combat;
  let dmg = amount;
  if (!opts.piercing && C.pStatus.vuln > 0) dmg = Math.floor(dmg * 1.5);
  let blocked = 0;
  if (!opts.piercing && C.playerBlock > 0) {
    blocked = Math.min(C.playerBlock, dmg);
    C.playerBlock -= blocked;
    dmg -= blocked;
  }
  G.hp -= dmg;
  if (blocked > 0 && dmg === 0) { ui.float('player', 'Blocked', 'block'); ui.sfx.block(); }
  else if (dmg > 0) { ui.float('player', `${opts.label || ''}-${dmg}`, 'hurt'); ui.shake('player'); ui.sfx.hurt(); }
  return dmg;
}

export function damageEnemy(G, enemy, amount, ui, opts = {}) {
  if (enemy.dead) return 0;
  let dmg = amount;
  if (!opts.piercing && enemy.status.vuln > 0) dmg = Math.floor(dmg * 1.5);
  let blocked = 0;
  if (!opts.piercing && enemy.block > 0) {
    blocked = Math.min(enemy.block, dmg);
    enemy.block -= blocked;
    dmg -= blocked;
  }
  enemy.hp -= dmg;
  if (blocked > 0 && dmg === 0) { ui.float(enemy.uid, 'Blocked', 'block'); ui.sfx.block(); }
  else if (dmg > 0) { ui.float(enemy.uid, `${opts.label || ''}-${dmg}`, opts.cls || 'dmg'); ui.shake(enemy.uid); ui.sfx.hit(); }
  if (enemy.hp <= 0 && !enemy.dead) {
    enemy.hp = 0;
    enemy.dead = true;
    G.stats.kills += 1;
    ui.sfx.death();
    G.combat.log = `${enemy.name} sinks beneath the orchard water.`;
  }
  return dmg;
}

function checkDefeat(G, ui) {
  if (G.hp > 0) return false;
  G.hp = 0;
  G.combat.over = true;
  ui.onDefeat();
  return true;
}

function checkVictory(G, ui) {
  const C = G.combat;
  if (C.over || !C.enemies.every((e) => e.dead)) return false;
  C.over = true;
  ui.onVictory();
  return true;
}

// ---- playing cards ---------------------------------------------------

export function cardCost(G, inst) {
  const def = cardDef(inst);
  let cost = def.cost;
  if (G.combat && !G.combat.firstCardPlayed) {
    cost = Math.max(0, cost - relicFx(G.relics, 'firstCardDiscount'));
  }
  return cost;
}

export function livingEnemies(G) {
  return G.combat.enemies.filter((e) => !e.dead);
}

// Play hand[handIndex] at targetUid (null for self/all cards).
// Returns true if the card was played.
export function playCard(G, handIndex, targetUid, ui) {
  const C = G.combat;
  if (!C || C.busy || C.over) return false;
  const inst = C.hand[handIndex];
  if (!inst) return false;
  const def = cardDef(inst);
  const cost = cardCost(G, inst);
  if (cost > C.energy) { ui.sfx.click(); return false; }
  const target = targetUid ? C.enemies.find((e) => e.uid === targetUid && !e.dead) : null;
  if (def.target === 'enemy' && !target) return false;

  C.energy -= cost;
  C.firstCardPlayed = true;
  C.hand.splice(handIndex, 1);
  G.selectedCard = null;
  G.stats.cardsPlayed += 1;
  ui.sfx.card();
  C.log = `You play ${def.name}.`;

  const fx = def.fx;
  if (fx.loseHp) { G.hp -= fx.loseHp; ui.float('player', `-${fx.loseHp}`, 'hurt'); }
  const targets = def.target === 'all' ? livingEnemies(G) : target ? [target] : [];
  for (const e of targets) {
    if (fx.dmg) {
      const hits = fx.hits || 1;
      for (let h = 0; h < hits; h++) {
        let dmg = fx.dmg + C.pStatus.strength;
        if (fx.dmgPerPoison) dmg += fx.dmgPerPoison * e.status.poison;
        if (C.pStatus.weak > 0) dmg = Math.floor(dmg * 0.75);
        damageEnemy(G, e, dmg, ui);
        if (e.dead) break;
      }
    }
    if (fx.poison && !e.dead) { e.status.poison += fx.poison; ui.float(e.uid, `☠ ${fx.poison}`, 'poison'); ui.sfx.poison(); }
    if (fx.weak && !e.dead) { e.status.weak += fx.weak; ui.float(e.uid, 'Weak', 'debuff'); }
    if (fx.vuln && !e.dead) { e.status.vuln += fx.vuln; ui.float(e.uid, 'Vulnerable', 'debuff'); }
  }
  if (fx.block) {
    const gained = fx.block + C.pStatus.dexterity;
    C.playerBlock += gained;
    ui.float('player', `🛡 ${gained}`, 'block');
    ui.sfx.block();
  }
  if (fx.heal) healPlayer(G, fx.heal, ui);
  if (fx.strength) { C.pStatus.strength += fx.strength; ui.float('player', `+${fx.strength} Strength`, 'buff'); }
  if (fx.dexterity) { C.pStatus.dexterity += fx.dexterity; ui.float('player', `+${fx.dexterity} Dexterity`, 'buff'); }
  if (fx.thorns) { C.pStatus.thorns += fx.thorns; ui.float('player', `+${fx.thorns} Thorns`, 'buff'); }
  if (fx.regen) { C.pStatus.regen += fx.regen; ui.float('player', `+${fx.regen} Regen`, 'buff'); }
  if (fx.energyPerTurn) { C.pStatus.energyPerTurn += fx.energyPerTurn; ui.float('player', '+1 Energy/turn', 'buff'); }
  if (fx.drawPerTurn) { C.pStatus.drawPerTurn += fx.drawPerTurn; }
  if (fx.energy) { C.energy += fx.energy; ui.float('player', `+${fx.energy} Energy`, 'buff'); }
  if (fx.draw) drawCards(G, fx.draw, ui);

  if (def.type === 'power' || fx.exhaustSelf) C.exhaust.push(inst);
  else C.discard.push(inst);

  ui.render();
  if (checkDefeat(G, ui)) return true;
  checkVictory(G, ui);
  return true;
}

// ---- enemy intents & turns ------------------------------------------

export function chooseIntent(G, enemy) {
  const def = ENEMIES[enemy.id];
  const C = G.combat;
  const options = def.moves.filter((m) => {
    if (m.kind === 'summon' && (enemy.summons >= 2 || (C && livingEnemies(G).length >= 3))) return false;
    return true;
  });
  enemy.intent = G.rng.weighted(options.map((m) => [m, m.weight || 1]));
  return enemy.intent;
}

// What the intent bubble shows: icon, number text, colour class.
export function describeIntent(enemy) {
  const m = enemy.intent;
  if (!m) return { icon: '…', text: '', cls: 'buff' };
  const dmgOf = (base) => {
    let d = base + enemy.status.strength;
    if (enemy.status.weak > 0) d = Math.floor(d * 0.75);
    return d;
  };
  if (m.kind === 'summon') return { icon: '✦', text: 'Summon', cls: 'buff' };
  if (m.kind === 'block') return { icon: '🛡', text: `${m.block}`, cls: 'block' };
  if (m.kind === 'buff') return { icon: '↑', text: m.strength ? `+${m.strength} Str` : 'Buff', cls: 'buff' };
  if (m.kind === 'debuff') {
    const parts = [];
    if (m.weak) parts.push(`Weak ${m.weak}`);
    if (m.vuln) parts.push(`Vuln ${m.vuln}`);
    if (m.poison) parts.push(`☠ ${m.poison}`);
    return { icon: '☠', text: parts.join(' '), cls: 'debuff' };
  }
  // attack / mixed
  const hits = m.hits || 1;
  let text = hits > 1 ? `${dmgOf(m.dmg)}×${hits}` : `${dmgOf(m.dmg)}`;
  if (m.weak) text += ` +Weak`;
  if (m.vuln) text += ` +Vuln`;
  if (m.poison) text += ` +☠${m.poison}`;
  if (m.block) text += ` 🛡${m.block}`;
  return { icon: '⚔', text, cls: 'attack' };
}

async function enemyActs(G, enemy, ui) {
  const C = G.combat;
  const m = enemy.intent;
  enemy.block = 0; // block expires at the start of its own turn
  if (m.kind === 'summon') {
    enemy.summons += 1;
    const add = spawnEnemy(G, m.summon, C.floor);
    C.enemies.push(add);
    C.log = `${enemy.name} calls a ${add.name} from the water!`;
    ui.sfx.poison();
  } else if (m.kind === 'block' || m.block) {
    enemy.block += m.block;
    ui.float(enemy.uid, `🛡 ${m.block}`, 'block');
    ui.sfx.block();
  }
  if (m.strength) { enemy.status.strength += m.strength; ui.float(enemy.uid, `+${m.strength} Strength`, 'buff'); }
  if (m.heal) {
    enemy.hp = Math.min(enemy.maxHp, enemy.hp + m.heal);
    ui.float(enemy.uid, `+${m.heal}`, 'heal');
  }
  if (m.dmg) {
    const hits = m.hits || 1;
    for (let h = 0; h < hits; h++) {
      let dmg = m.dmg + enemy.status.strength;
      if (enemy.status.weak > 0) dmg = Math.floor(dmg * 0.75);
      ui.lunge(enemy.uid);
      damagePlayer(G, dmg, ui);
      if (C.pStatus.thorns > 0 && !enemy.dead) {
        damageEnemy(G, enemy, C.pStatus.thorns, ui, { piercing: true, label: '❧', cls: 'poison' });
      }
      ui.render();
      if (checkDefeat(G, ui)) return;
      if (h < hits - 1) await sleep(320);
    }
  }
  if (m.weak) { C.pStatus.weak += m.weak; ui.float('player', 'Weak', 'debuff'); }
  if (m.vuln) { C.pStatus.vuln += m.vuln; ui.float('player', 'Vulnerable', 'debuff'); }
  if (m.poison) { C.pStatus.poison += m.poison; ui.float('player', `☠ ${m.poison}`, 'poison'); ui.sfx.poison(); }
  if (enemy.status.weak > 0) enemy.status.weak -= 1;
  if (enemy.status.vuln > 0) enemy.status.vuln -= 1;
  ui.render();
}

// End the player's turn: discard hand, enemies act one by one with
// readable pacing, then a fresh player turn (or defeat / victory).
export async function endPlayerTurn(G, ui) {
  const C = G.combat;
  if (!C || C.busy || C.over) return;
  C.busy = true;
  G.selectedCard = null;
  C.discard.push(...C.hand);
  C.hand = [];
  if (C.pStatus.weak > 0) C.pStatus.weak -= 1;
  if (C.pStatus.vuln > 0) C.pStatus.vuln -= 1;
  C.log = 'The orchard moves…';
  ui.render();
  await sleep(420);

  for (const enemy of C.enemies.slice()) {
    if (enemy.dead || C.over) continue;
    // poison ticks before it acts
    if (enemy.status.poison > 0) {
      damageEnemy(G, enemy, enemy.status.poison, ui, { piercing: true, label: '☠', cls: 'poison' });
      enemy.status.poison -= 1;
      ui.render();
      await sleep(420);
      if (checkVictory(G, ui)) { C.busy = false; return; }
      if (enemy.dead) continue;
    }
    await enemyActs(G, enemy, ui);
    if (C.over) { C.busy = false; return; }
    chooseIntent(G, enemy);
    ui.render();
    await sleep(380);
  }
  C.busy = false;
  if (!checkVictory(G, ui)) startPlayerTurn(G, ui);
}
