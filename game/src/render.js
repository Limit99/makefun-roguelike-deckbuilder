// render.js — every screen of THORNVEIL as DOM: title, branching map,
// combat stage (fan of cards, energy orb, intent bubbles), reward,
// shop, rest, event, victory and defeat. Pure string building from the
// game state G; clicks carry data-act/data-arg for main.js to route.

import { cardDef, CARDS } from './cards.js';
import { NODE_TYPES, reachableNodes } from './map.js';
import { describeIntent, cardCost, livingEnemies } from './combat.js';
import { RELICS, POTIONS } from './relics.js';

export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// ---- shared scenery: moon, drowned trees, black water ----------------
export function sceneHtml(variant = '') {
  const trees = [60, 170, 300, 980, 1090, 1200].map((x, i) => {
    const h = 190 + (i % 3) * 46;
    return `<g stroke="#04181d" stroke-width="9" fill="none" stroke-linecap="round">
      <path d="M${x} 560 L${x + 6} ${560 - h}"/>
      <path d="M${x + 4} ${560 - h + 60} Q${x - 44} ${560 - h + 22} ${x - 70} ${560 - h + 34}"/>
      <path d="M${x + 5} ${560 - h + 40} Q${x + 52} ${560 - h} ${x + 78} ${560 - h + 16}"/>
      <path d="M${x + 6} ${560 - h} Q${x - 18} ${560 - h - 38} ${x - 40} ${560 - h - 44}"/>
      <path d="M${x + 6} ${560 - h} Q${x + 30} ${560 - h - 34} ${x + 54} ${560 - h - 38}"/></g>
      <circle cx="${x - 52}" cy="${560 - h + 26}" r="5" fill="#ff8a66" opacity=".8"/>
      <circle cx="${x + 62}" cy="${560 - h + 6}" r="5" fill="#ffd166" opacity=".85"/>`;
  }).join('');
  const pollen = Array.from({ length: 26 }, (_, i) =>
    `<circle class="pollen" cx="${(i * 173) % 1280}" cy="${90 + (i * 97) % 420}" r="${2 + (i % 3)}" fill="#ffe9a8" style="animation-delay:${(i % 7) * 0.9}s"/>`).join('');
  return `<svg class="scene ${variant}" viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs>
      <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#06222e"/><stop offset=".55" stop-color="#0a3640"/><stop offset="1" stop-color="#0d4548"/>
      </linearGradient>
      <radialGradient id="moonglow"><stop offset="0" stop-color="#fff6d8" stop-opacity=".95"/><stop offset=".35" stop-color="#ffeeb8" stop-opacity=".45"/><stop offset="1" stop-color="#ffeeb8" stop-opacity="0"/></radialGradient>
    </defs>
    <rect width="1280" height="720" fill="url(#sky)"/>
    <circle cx="1052" cy="128" r="190" fill="url(#moonglow)"/>
    <circle cx="1052" cy="128" r="74" fill="#fdf3d0"/>
    <circle cx="1024" cy="106" r="13" fill="#e8d9ae"/><circle cx="1078" cy="150" r="9" fill="#e8d9ae"/><circle cx="1046" cy="164" r="7" fill="#e8d9ae"/>
    ${pollen}
    <rect y="548" width="1280" height="172" fill="#052830"/>
    <ellipse cx="1052" cy="600" rx="150" ry="16" fill="#ffeeb8" opacity=".16"/>
    <path d="M0 560 Q160 548 320 560 T640 560 T960 560 T1280 560" stroke="#2a7a8a" stroke-width="3" fill="none" opacity=".55"/>
    <path d="M0 606 Q200 594 400 606 T800 606 T1280 606" stroke="#1d5c6b" stroke-width="3" fill="none" opacity=".45"/>
    <path d="M0 656 Q240 644 480 656 T960 656 T1280 656" stroke="#14424e" stroke-width="3" fill="none" opacity=".5"/>
    ${trees}
    <rect y="470" width="1280" height="60" fill="#cfe8e2" opacity=".05"/>
  </svg>`;
}

export const KEEPER_SVG = `<svg viewBox="0 0 200 220" class="keeper-art">
  <path d="M100 26 Q136 34 140 84 L150 196 L50 196 L60 84 Q64 34 100 26Z" fill="#14503f"/>
  <path d="M100 26 Q136 34 140 84 L142 120 Q100 98 58 120 L60 84 Q64 34 100 26Z" fill="#1d6b54"/>
  <ellipse cx="100" cy="70" rx="24" ry="29" fill="#0b2e2a"/>
  <circle cx="91" cy="68" r="3.6" fill="#ffe9a8"/><circle cx="109" cy="68" r="3.6" fill="#ffe9a8"/>
  <path d="M64 40 Q46 16 28 14 M136 40 Q154 16 172 14" stroke="#0d3a2e" stroke-width="6" fill="none" stroke-linecap="round"/>
  <circle cx="28" cy="14" r="5" fill="#ff8a66"/><circle cx="172" cy="14" r="5" fill="#ffd166"/>
  <path d="M138 110 Q168 118 172 146" stroke="#14503f" stroke-width="13" fill="none" stroke-linecap="round"/>
  <g><rect x="158" y="142" width="28" height="36" rx="5" fill="#3a2a10"/><rect x="163" y="148" width="18" height="24" rx="3" fill="#ffd166"/><circle cx="172" cy="160" r="17" fill="#ffd166" opacity=".35"/></g>
  <path d="M62 112 Q40 132 42 160" stroke="#14503f" stroke-width="13" fill="none" stroke-linecap="round"/>
  <path d="M78 150 Q100 162 122 150 L118 196 L82 196Z" fill="#0f3d30"/>
  <circle cx="100" cy="128" r="7" fill="#ff8a66"/>
</svg>`;

// ---- cards -------------------------------------------------------------
const KEYWORDS = [
  [/Poison/g, 'kw-poison'], [/Weak/g, 'kw-weak'], [/Vulnerable/g, 'kw-vuln'],
  [/Block/g, 'kw-block'], [/Exhaust/g, 'kw-exhaust'], [/Strength/g, 'kw-buff'],
  [/Dexterity/g, 'kw-buff'], [/Thorns/g, 'kw-buff'], [/Energy/g, 'kw-energy'],
  [/Heal/g, 'kw-heal'], [/ALL/g, 'kw-all'],
];
export function richText(text) {
  let out = esc(text);
  for (const [re, cls] of KEYWORDS) out = out.replace(re, `<b class="${cls}">$&</b>`);
  out = out.replace(/\b(\d+)\b/g, '<b class="kw-num">$1</b>');
  return out;
}

export function cardHtml(inst, opts = {}) {
  const def = cardDef(inst);
  const cost = opts.cost ?? def.cost;
  const cls = ['card', `rarity-${def.rarity}`, `type-${def.type}`, opts.cls || ''].join(' ');
  const style = opts.style ? ` style="${opts.style}"` : '';
  const act = opts.act ? ` data-act="${opts.act}" data-arg="${opts.arg ?? ''}"` : '';
  return `<div class="${cls}"${style}${act} title="${esc(def.name)} — ${esc(def.text)}">
    <div class="card-cost ${opts.unaffordable ? 'cost-red' : ''}">${cost}</div>
    <div class="card-name">${esc(def.name)}</div>
    <div class="card-art" style="background:radial-gradient(circle at 50% 38%, ${def.art[0]}, ${def.art[1]} 78%)">
      <span class="card-icon">${def.icon}</span>
    </div>
    <div class="card-type">${def.type} · ${def.rarity}${def.target === 'all' ? ' · all enemies' : ''}</div>
    <div class="card-text">${richText(def.text)}</div>
    <div class="card-gem"></div>
  </div>`;
}

export function statusChips(status, extra = {}) {
  const chips = [];
  const add = (icon, label, n, cls) => { if (n > 0) chips.push(`<span class="chip ${cls}" title="${label}">${icon} ${n}</span>`); };
  add('☠', 'Poison: takes damage at turn start', status.poison, 'chip-poison');
  add('↓', 'Weak: deals 25% less damage', status.weak, 'chip-weak');
  add('◎', 'Vulnerable: takes 50% more damage', status.vuln, 'chip-vuln');
  add('↑', 'Strength: bonus attack damage', status.strength, 'chip-buff');
  add('❧', 'Thorns: attackers take damage', status.thorns, 'chip-buff');
  add('✚', 'Regen: heals each turn', status.regen, 'chip-heal');
  add('🛡+', 'Dexterity: bonus Block', status.dexterity, 'chip-block');
  if (extra.energyPerTurn) chips.push(`<span class="chip chip-energy" title="Extra energy each turn">⚡ +${extra.energyPerTurn}/turn</span>`);
  return chips.length ? `<div class="chips">${chips.join('')}</div>` : '';
}

function hpBar(hp, maxHp, cls = '') {
  const pct = Math.max(0, Math.min(100, (hp / maxHp) * 100));
  const tone = pct > 50 ? 'hp-good' : pct > 25 ? 'hp-mid' : 'hp-low';
  return `<div class="hpbar ${cls}"><div class="hpfill ${tone}" style="width:${pct}%"></div><span class="hptext">♥ ${hp} / ${maxHp}</span></div>`;
}

// ---- top bar -----------------------------------------------------------
function topBar(G) {
  const relics = G.relics.map((id) =>
    `<span class="relic" title="${esc(RELICS[id].name)} — ${esc(RELICS[id].text)}">${RELICS[id].icon}</span>`).join('');
  const potions = G.potions.map((id, i) =>
    `<button class="potion" data-act="potion" data-arg="${i}" title="${esc(POTIONS[id].name)} — ${esc(POTIONS[id].text)}">${POTIONS[id].icon}</button>`).join('');
  const emptySlots = Math.max(0, G.potionSlots - G.potions.length);
  return `<header class="topbar">
    <div class="tb-left">
      <span class="tb-title">THORNVEIL</span>
      ${hpBar(G.hp, G.maxHp, 'tb-hp')}
      <span class="tb-gold" title="Gold">◉ ${G.gold}</span>
      <span class="tb-floor">Floor ${Math.min(G.floor + 1, 10)} / 10</span>
      <span class="tb-seed" title="Run seed">seed ${G.seed}</span>
    </div>
    <div class="tb-right">
      <span class="relic-bar">${relics || '<span class="relic-none">no relics yet</span>'}</span>
      <span class="potion-bar">${potions}${'<span class="potion-empty"></span>'.repeat(emptySlots)}</span>
      <button class="tb-btn" data-act="deck" title="View your deck">🂠 Deck ${G.deck.length}</button>
      <button class="tb-btn" data-act="mute" title="Toggle sound">${G.muted ? '🔇' : '🔊'}</button>
    </div>
  </header>`;
}

// ---- screens -----------------------------------------------------------
function titleScreen(G) {
  const sample = ['seedburst', 'harvest-moon', 'moonlit-canopy'].map((id, i) =>
    cardHtml({ id, up: i === 1 }, { cls: 'title-card', style: `transform:rotate(${(i - 1) * 9}deg) translateY(${Math.abs(i - 1) * 14}px)` })).join('');
  return `${sceneHtml('scene-title')}
  <main class="screen title-screen">
    <div class="title-keeper">${KEEPER_SVG}</div>
    <h1 class="game-title">THORNVEIL</h1>
    <p class="game-subtitle">Cards of the Drowned Orchard</p>
    <p class="title-lore">The tide took the orchard, the moon grew in the black water,
      and something old is pruning in the dark. You are the Keeper. Climb ten floors,
      build your deck, and face the Drowned Orchardist.</p>
    <button class="big-btn" data-act="begin">🌙 Begin the Run</button>
    <div class="title-cards">${sample}</div>
    <section class="howto">
      <div><h3>⚔ Fight</h3><p>Draw 5 cards, spend 3 Energy. Click a card, then its target. Enemy <b>intents</b> show exactly what happens next — plan around them.</p></div>
      <div><h3>♞ Climb</h3><p>Pick your path up the branching map: elites drop relics, shops sell power, rests heal or upgrade, events gamble.</p></div>
      <div><h3>✦ Combo</h3><p>Stack <b class="kw-poison">Poison</b> then cash it in, blunt hits with <b class="kw-weak">Weak</b>, crack shells with <b class="kw-vuln">Vulnerable</b>. Keys 1–5 play cards, E ends the turn.</p></div>
    </section>
    <p class="title-seed">Seed ${G.seed} · same seed, same orchard · add ?seed=12345 to share a run</p>
  </main>`;
}

function mapScreen(G) {
  const W = 920, H = 560;
  const pos = (n) => ({ x: n.x * W, y: H - 44 - (n.floor / 9) * (H - 96) });
  const reachable = new Set(reachableNodes(G.map, G.currentNodeId));
  let lines = '';
  for (const n of G.map.nodes) {
    for (const nextId of n.next) {
      const m = G.map.nodes.find((x) => x.id === nextId);
      const a = pos(n), b = pos(m);
      const traveled = n.visited && m.visited;
      const open = (G.currentNodeId === n.id || (!G.currentNodeId && n.floor === 0)) && reachable.has(m.id);
      lines += `<path d="M${a.x} ${a.y} Q${(a.x + b.x) / 2} ${(a.y + b.y) / 2 - 14} ${b.x} ${b.y}"
        class="map-line ${traveled ? 'line-done' : open ? 'line-open' : ''}"/>`;
    }
  }
  const nodes = G.map.nodes.map((n) => {
    const p = pos(n);
    const t = NODE_TYPES[n.type];
    const state = n.id === G.currentNodeId ? 'node-current'
      : reachable.has(n.id) ? 'node-open'
      : n.visited ? 'node-done' : 'node-locked';
    const act = reachable.has(n.id) ? ` data-act="node" data-arg="${n.id}"` : '';
    return `<button class="map-node node-${n.type} ${state}"${act}
      style="left:${(p.x / W) * 100}%;top:${(p.y / H) * 100}%"
      title="Floor ${n.floor + 1}: ${t.label}"><span>${t.icon}</span></button>`;
  }).join('');
  const legend = Object.entries(NODE_TYPES).map(([k, t]) =>
    `<div class="legend-row"><span class="legend-icon node-${k}">${t.icon}</span> ${t.label}</div>`).join('');
  return `${sceneHtml()}${topBar(G)}
  <main class="screen map-screen">
    <div class="map-wrap">
      <h2 class="screen-head">The Drowned Orchard <span>— choose your path to the crown</span></h2>
      <div class="map-board">
        <svg class="map-lines" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none">${lines}</svg>
        ${nodes}
      </div>
    </div>
    <aside class="map-legend">
      <h3>Legend</h3>${legend}
      <p class="legend-note">Glowing nodes are reachable. The ♛ at the crown ends the run — one way or the other.</p>
      <p class="legend-note">Deck: ${G.deck.length} cards · Relics: ${G.relics.length} · Gold: ◉ ${G.gold}</p>
    </aside>
  </main>`;
}

function enemyHtml(G, e) {
  const intent = describeIntent(e);
  const targetable = G.selectedCard != null && !e.dead ? 'enemy-targetable' : '';
  return `<div class="enemy ${e.dead ? 'enemy-dead' : ''} ${targetable}" data-act="enemy" data-arg="${e.uid}" data-anchor="${e.uid}">
    <div class="intent intent-${intent.cls}" title="Next move"><span class="intent-icon">${intent.icon}</span><span class="intent-text">${intent.text}</span></div>
    <div class="enemy-art enemy-${e.tier}">${e.art}</div>
    <div class="enemy-name">${esc(e.name)}${e.tier !== 'normal' ? ` <em>${e.tier}</em>` : ''}</div>
    <div class="enemy-hp">${e.block > 0 ? `<span class="block-badge" title="Block">🛡 ${e.block}</span>` : ''}${hpBar(e.hp, e.maxHp)}</div>
    ${statusChips(e.status)}
  </div>`;
}

function combatScreen(G) {
  const C = G.combat;
  const hand = C.hand.map((inst, i) => {
    const mid = (C.hand.length - 1) / 2;
    const rot = (i - mid) * 4.5;
    const lift = Math.abs(i - mid) * 9;
    const cost = cardCost(G, inst);
    const unaffordable = cost > C.energy;
    return cardHtml(inst, {
      cls: `hand-card ${G.selectedCard === i ? 'card-selected' : ''} ${unaffordable ? 'card-unaffordable' : ''}`,
      style: `--rot:${rot}deg;--lift:${lift}px;z-index:${10 + i}`,
      act: 'card', arg: i, cost, unaffordable,
    });
  }).join('');
  const selectedDef = G.selectedCard != null && C.hand[G.selectedCard] ? cardDef(C.hand[G.selectedCard]) : null;
  const hint = C.busy ? 'The orchard moves…'
    : selectedDef ? `Choose a target for ${selectedDef.name} — Esc to cancel`
    : C.log;
  return `${sceneHtml(C.kind === 'boss' ? 'scene-boss' : '')}${topBar(G)}
  <main class="screen combat-screen">
    <div class="combat-log">${esc(hint)}</div>
    <section class="stage">
      <div class="player-side" data-anchor="player">
        <div class="player-art">${KEEPER_SVG}</div>
        <div class="enemy-name">The Keeper <em>you</em></div>
        <div class="enemy-hp">${C.playerBlock > 0 ? `<span class="block-badge" title="Block">🛡 ${C.playerBlock}</span>` : ''}${hpBar(G.hp, G.maxHp)}</div>
        ${statusChips(C.pStatus, C.pStatus)}
      </div>
      <div class="enemies">${C.enemies.map((e) => enemyHtml(G, e)).join('')}</div>
    </section>
    <section class="combat-bottom">
      <div class="pile-cluster">
        <div class="energy-orb" title="Energy"><span class="energy-num">${C.energy}/${C.maxEnergy + C.pStatus.energyPerTurn}</span><span class="energy-label">ENERGY</span></div>
        <button class="pile" data-act="pile" data-arg="draw" title="Draw pile — click to view">🂠<span>${C.drawPile.length}</span><em>Draw</em></button>
      </div>
      <div class="hand">${hand || '<div class="hand-empty">No cards in hand — end your turn.</div>'}</div>
      <div class="pile-cluster pile-right">
        <button class="end-turn" data-act="endturn" ${C.busy ? 'disabled' : ''}>End Turn<span>E</span></button>
        <button class="pile" data-act="pile" data-arg="discard" title="Discard pile — click to view">🂠<span>${C.discard.length}</span><em>Discard</em></button>
        <button class="pile pile-exhaust" data-act="pile" data-arg="exhaust" title="Exhausted cards">✦<span>${C.exhaust.length}</span><em>Exhaust</em></button>
      </div>
    </section>
  </main>`;
}

function relicChoiceHtml(choices, act) {
  return `<div class="relic-choices">${choices.map((id) => `
    <button class="relic-card" data-act="${act}" data-arg="${id}">
      <span class="relic-icon">${RELICS[id].icon}</span>
      <span class="relic-name">${esc(RELICS[id].name)}</span>
      <span class="relic-text">${esc(RELICS[id].text)}</span>
    </button>`).join('')}</div>`;
}

function rewardScreen(G) {
  const R = G.reward;
  let body = '';
  if (R.relicChoices && R.relicChoices.length) {
    body = `<h3 class="panel-sub">Claim a relic</h3>${relicChoiceHtml(R.relicChoices, 'reward-relic')}`;
  } else if (R.cards && R.cards.length) {
    body = `<h3 class="panel-sub">Add a card to your deck</h3>
      <div class="reward-cards">${R.cards.map((id) => cardHtml({ id, up: false }, { cls: 'reward-card', act: 'reward-card', arg: id })).join('')}</div>
      <button class="ghost-btn" data-act="reward-skip">Skip — keep the deck lean</button>`;
  }
  return `${sceneHtml()}${topBar(G)}
  <main class="screen panel-screen"><section class="panel">
    <h2 class="panel-title">${R.title}</h2>
    <p class="panel-loot">◉ +${R.gold} gold${R.potion ? ` · found ${POTIONS[R.potion].icon} ${esc(POTIONS[R.potion].name)}` : ''}${R.healed ? ` · ♥ +${R.healed} HP (Brine Heart)` : ''}</p>
    ${body}
  </section></main>`;
}

function treasureScreen(G) {
  return `${sceneHtml()}${topBar(G)}
  <main class="screen panel-screen"><section class="panel">
    <h2 class="panel-title">✦ A Drowned Strongbox</h2>
    <p class="panel-loot">Inside, wrapped in kelp silk: a relic of the old orchard. Choose one.</p>
    ${relicChoiceHtml(G.treasure.choices, 'treasure-relic')}
  </section></main>`;
}

function shopScreen(G) {
  const S = G.shop;
  const cardSlots = S.cards.map((slot, i) => `
    <div class="shop-slot ${slot.sold ? 'sold' : ''}">
      ${cardHtml({ id: slot.id, up: false }, { cls: 'shop-card' })}
      <button class="price-btn" data-act="shop-card" data-arg="${i}" ${slot.sold || G.gold < slot.price ? 'disabled' : ''}>${slot.sold ? 'Sold' : `◉ ${slot.price}`}</button>
    </div>`).join('');
  const relicSlots = S.relics.map((slot, i) => `
    <div class="shop-slot shop-relic ${slot.sold ? 'sold' : ''}">
      <span class="relic-icon">${RELICS[slot.id].icon}</span>
      <span class="relic-name">${esc(RELICS[slot.id].name)}</span>
      <span class="relic-text">${esc(RELICS[slot.id].text)}</span>
      <button class="price-btn" data-act="shop-relic" data-arg="${i}" ${slot.sold || G.gold < slot.price ? 'disabled' : ''}>${slot.sold ? 'Sold' : `◉ ${slot.price}`}</button>
    </div>`).join('');
  return `${sceneHtml()}${topBar(G)}
  <main class="screen panel-screen"><section class="panel panel-wide">
    <h2 class="panel-title">⚖ The Tide-Merchant</h2>
    <p class="panel-loot">“Everything washed up is for sale, Keeper.” You carry ◉ ${G.gold}.</p>
    <div class="shop-cards">${cardSlots}</div>
    <div class="shop-row">${relicSlots}
      <div class="shop-slot shop-relic ${S.potion.sold ? 'sold' : ''}">
        <span class="relic-icon">${POTIONS[S.potion.id].icon}</span>
        <span class="relic-name">${esc(POTIONS[S.potion.id].name)}</span>
        <span class="relic-text">${esc(POTIONS[S.potion.id].text)}</span>
        <button class="price-btn" data-act="shop-potion" ${S.potion.sold || G.gold < S.potion.price || G.potions.length >= G.potionSlots ? 'disabled' : ''}>${S.potion.sold ? 'Sold' : `◉ ${S.potion.price}`}</button>
      </div>
      <div class="shop-slot shop-relic ${S.removed ? 'sold' : ''}">
        <span class="relic-icon">✂</span>
        <span class="relic-name">Prune a Card</span>
        <span class="relic-text">Remove one card from your deck, forever.</span>
        <button class="price-btn" data-act="shop-remove" ${S.removed || G.gold < S.removalPrice ? 'disabled' : ''}>${S.removed ? 'Done' : S.removalPrice === 0 ? 'Free' : `◉ ${S.removalPrice}`}</button>
      </div>
    </div>
    <button class="big-btn" data-act="leave">Leave the shop →</button>
  </section></main>`;
}

function restScreen(G) {
  const heal = Math.round(G.maxHp * 0.3 * (1 + (G.restBonus || 0)));
  return `${sceneHtml()}${topBar(G)}
  <main class="screen panel-screen"><section class="panel">
    <h2 class="panel-title">☾ A Moonlit Clearing</h2>
    <p class="panel-loot">The water is still here. The branches hum a slow song. Rest, Keeper — but only once.</p>
    <div class="rest-choices">
      <button class="rest-card" data-act="rest-heal"><span class="rest-icon">♥</span><span class="relic-name">Rest</span><span class="relic-text">Heal ${heal} HP (${G.hp} → ${Math.min(G.maxHp, G.hp + heal)}).</span></button>
      <button class="rest-card" data-act="rest-upgrade"><span class="rest-icon">✦</span><span class="relic-name">Tend the Deck</span><span class="relic-text">Upgrade one card to its + version, permanently.</span></button>
    </div>
  </section></main>`;
}

function eventScreen(G) {
  const E = G.event;
  const body = E.result
    ? `<p class="event-result">${esc(E.result)}</p><button class="big-btn" data-act="leave">Continue →</button>`
    : `<div class="event-choices">${E.choices.map((c, i) =>
        `<button class="event-choice" data-act="event" data-arg="${i}"><b>${esc(c.label)}</b><span>${esc(c.hint)}</span></button>`).join('')}</div>`;
  return `${sceneHtml()}${topBar(G)}
  <main class="screen panel-screen"><section class="panel">
    <h2 class="panel-title">${esc(E.title)}</h2>
    <p class="event-text">${esc(E.text)}</p>
    ${body}
  </section></main>`;
}

function endScreen(G, won) {
  const s = G.stats;
  const deck = G.deck.map((inst) => cardHtml(inst, { cls: 'mini-card' })).join('');
  return `${sceneHtml(won ? 'scene-title' : 'scene-boss')}
  <main class="screen panel-screen"><section class="panel panel-wide">
    <h2 class="panel-title ${won ? 'win-title' : 'lose-title'}">${won ? '🌕 The Orchard Blooms Again' : '🌑 The Tide Takes Another Keeper'}</h2>
    <p class="panel-loot">${won
      ? 'The Drowned Orchardist bows, and lets go of the shears. Above the black water, ten thousand pale blossoms open at once.'
      : `You fell on floor ${Math.min(G.floor + 1, 10)}. The orchard keeps your lantern lit, in case you return.`}</p>
    <div class="run-stats">
      <span>Floors climbed <b>${Math.min(G.floor + (won ? 1 : 0), 10)}/10</b></span>
      <span>Enemies felled <b>${s.kills}</b></span>
      <span>Cards played <b>${s.cardsPlayed}</b></span>
      <span>Gold gathered <b>◉ ${s.goldEarned}</b></span>
      <span>Relics <b>${G.relics.length}</b></span>
      <span>Seed <b>${G.seed}</b></span>
    </div>
    <h3 class="panel-sub">Your final deck (${G.deck.length} cards)</h3>
    <div class="deck-grid">${deck}</div>
    <button class="big-btn" data-act="restart">🌙 Begin a New Run</button>
  </section></main>`;
}

function overlayHtml(G) {
  const O = G.overlay;
  if (!O) return '';
  const cards = O.cards.map((inst, i) => cardHtml(inst, {
    cls: 'mini-card' + (O.pick ? ' pickable' : ''),
    act: O.pick ? 'overlay-pick' : null, arg: i,
  })).join('');
  return `<div class="overlay" data-act="overlay-bg">
    <section class="overlay-panel">
      <h3>${esc(O.title)} <span>(${O.cards.length})</span></h3>
      ${O.note ? `<p class="overlay-note">${esc(O.note)}</p>` : ''}
      <div class="deck-grid">${cards || '<p class="overlay-note">Empty.</p>'}</div>
      <button class="ghost-btn" data-act="overlay-close">Close</button>
    </section>
  </div>`;
}

export function renderGame(G) {
  let html;
  switch (G.screen) {
    case 'title': html = titleScreen(G); break;
    case 'map': html = mapScreen(G); break;
    case 'combat': html = combatScreen(G); break;
    case 'reward': html = rewardScreen(G); break;
    case 'treasure': html = treasureScreen(G); break;
    case 'shop': html = shopScreen(G); break;
    case 'rest': html = restScreen(G); break;
    case 'event': html = eventScreen(G); break;
    case 'win': html = endScreen(G, true); break;
    case 'lose': html = endScreen(G, false); break;
    default: html = titleScreen(G);
  }
  return html + overlayHtml(G);
}
