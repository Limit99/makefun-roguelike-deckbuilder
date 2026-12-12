// enemies.js — the drowned orchard's inhabitants: stats, move sets and
// hand-drawn inline SVG portraits (no image files, no network).
// A move is data combat.js executes: kind attack/block/buff/debuff/mixed
// with dmg, hits, block, strength, weak, vuln, poison, heal, summon.
// The intent bubble shows the chosen move before the player commits.

export const ENEMIES = {
  'brine-husk': {
    name: 'Brine Husk', hp: 42, tier: 'normal',
    blurb: 'A gardener who never came in from the tide.',
    art: `<svg viewBox="0 0 200 200"><path d="M100 30 L86 78 L70 150 L84 152 L96 108 L104 108 L116 152 L130 150 L114 78 Z" fill="#2e7a66"/><path d="M92 52 Q60 30 38 38 M94 44 Q70 14 48 12 M108 44 Q132 14 154 14 M110 54 Q142 34 164 42" stroke="#1d5c4d" stroke-width="7" fill="none" stroke-linecap="round"/><circle cx="100" cy="40" r="17" fill="#3f9a80"/><circle cx="93" cy="38" r="3.4" fill="#ffd166"/><circle cx="107" cy="38" r="3.4" fill="#ffd166"/><path d="M88 84 Q100 92 112 84 L110 118 Q100 124 90 118 Z" fill="#256b58"/><path d="M70 150 Q60 168 44 170 M130 150 Q142 168 158 168" stroke="#1d5c4d" stroke-width="6" fill="none" stroke-linecap="round"/><circle cx="62" cy="66" r="4.5" fill="#ff8a66"/><circle cx="140" cy="60" r="4.5" fill="#ff8a66"/><circle cx="100" cy="100" r="5.5" fill="#ff8a66"/></svg>`,
    moves: [
      { kind: 'attack', dmg: 7, weight: 3 },
      { kind: 'attack', dmg: 5, hits: 2, weight: 2 },
      { kind: 'mixed', dmg: 4, weak: 1, weight: 2 },
      { kind: 'block', block: 8, weight: 1 },
    ],
  },
  'glass-eel': {
    name: 'Glass Eel', hp: 34, tier: 'normal',
    blurb: 'You can see the moon through it. It can see you.',
    art: `<svg viewBox="0 0 200 200"><path d="M30 150 Q70 90 105 118 Q140 146 128 92 Q120 52 158 38" stroke="#7fd4c9" stroke-width="17" fill="none" stroke-linecap="round" opacity=".55"/><path d="M30 150 Q70 90 105 118 Q140 146 128 92 Q120 52 158 38" stroke="#c9f2ec" stroke-width="5" fill="none" stroke-linecap="round" opacity=".8"/><path d="M158 38 L182 26 L176 48 L188 56 L162 58 Z" fill="#a8e6dd"/><circle cx="166" cy="42" r="4" fill="#ff6b5e"/><path d="M52 128 l-14 16 M84 106 l-8 20 M122 122 l-16 12" stroke="#7fd4c9" stroke-width="5" stroke-linecap="round" opacity=".7"/><circle cx="70" cy="112" r="3" fill="#eafffb"/><circle cx="108" cy="128" r="3" fill="#eafffb"/><circle cx="126" cy="84" r="3" fill="#eafffb"/></svg>`,
    moves: [
      { kind: 'attack', dmg: 6, hits: 2, weight: 3 },
      { kind: 'mixed', dmg: 5, vuln: 1, weight: 2 },
      { kind: 'buff', strength: 2, weight: 1 },
    ],
  },
  'pollen-wraith': {
    name: 'Pollen Wraith', hp: 38, tier: 'normal',
    blurb: 'It sneezes other people\'s memories.',
    art: `<svg viewBox="0 0 200 200"><path d="M100 22 Q142 30 146 84 L150 158 L128 138 L112 160 L98 140 L82 160 L68 138 L50 156 L54 84 Q58 30 100 22Z" fill="#3d4a6b" opacity=".92"/><path d="M100 22 Q142 30 146 84 L148 120 Q100 96 52 120 L54 84 Q58 30 100 22Z" fill="#54648c"/><ellipse cx="84" cy="66" rx="7" ry="10" fill="#ffe9a8"/><ellipse cx="116" cy="66" rx="7" ry="10" fill="#ffe9a8"/><ellipse cx="100" cy="94" rx="8" ry="12" fill="#141c30"/><g fill="#ffd166"><circle cx="40" cy="60" r="4"/><circle cx="162" cy="52" r="5"/><circle cx="170" cy="110" r="4"/><circle cx="30" cy="118" r="4"/><circle cx="58" cy="34" r="3"/><circle cx="146" cy="30" r="3"/></g></svg>`,
    moves: [
      { kind: 'debuff', weak: 2, weight: 2 },
      { kind: 'attack', dmg: 9, weight: 3 },
      { kind: 'mixed', dmg: 5, poison: 2, weight: 2 },
    ],
  },
  'silt-crab': {
    name: 'Silt Crab', hp: 52, tier: 'normal',
    blurb: 'It collects fallen fruit and fallen keepers.',
    art: `<svg viewBox="0 0 200 200"><ellipse cx="100" cy="118" rx="52" ry="36" fill="#7a4632"/><path d="M52 104 Q100 76 148 104 L142 128 Q100 108 58 128Z" fill="#96604a"/><circle cx="84" cy="86" r="5" fill="#ffd166"/><circle cx="116" cy="86" r="5" fill="#ffd166"/><path d="M84 92 L80 104 M116 92 L120 104" stroke="#5c3220" stroke-width="5"/><path d="M48 108 Q18 96 14 62 Q36 58 44 82 Q58 66 62 88 Q54 104 48 108Z" fill="#96604a"/><path d="M152 108 Q182 96 186 62 Q164 58 156 82 Q142 66 138 88 Q146 104 152 108Z" fill="#96604a"/><path d="M58 146 l-26 18 M76 152 l-16 22 M142 146 l26 18 M124 152 l16 22" stroke="#5c3220" stroke-width="7" stroke-linecap="round"/><circle cx="100" cy="112" r="7" fill="#ff8a66"/></svg>`,
    moves: [
      { kind: 'attack', dmg: 11, weight: 3 },
      { kind: 'block', block: 12, weight: 2 },
      { kind: 'mixed', dmg: 7, block: 6, weight: 2 },
    ],
  },
  'moth-herald': {
    name: 'Moth Herald', hp: 36, tier: 'normal',
    blurb: 'It announces the tide in a voice like dust.',
    art: `<svg viewBox="0 0 200 200"><path d="M96 84 Q40 30 16 62 Q8 108 62 116 Q88 118 96 104Z" fill="#6b5a8a"/><path d="M104 84 Q160 30 184 62 Q192 108 138 116 Q112 118 104 104Z" fill="#7d6ba0"/><circle cx="52" cy="80" r="13" fill="#ffd166" opacity=".85"/><circle cx="148" cy="80" r="13" fill="#ffd166" opacity=".85"/><circle cx="52" cy="80" r="6" fill="#3a2a52"/><circle cx="148" cy="80" r="6" fill="#3a2a52"/><ellipse cx="100" cy="112" rx="13" ry="42" fill="#4a3a66"/><circle cx="100" cy="66" r="13" fill="#5c4a7d"/><circle cx="94" cy="64" r="3.4" fill="#ffe9a8"/><circle cx="106" cy="64" r="3.4" fill="#ffe9a8"/><path d="M92 54 Q76 34 62 32 M108 54 Q124 34 138 32" stroke="#4a3a66" stroke-width="4" fill="none" stroke-linecap="round"/></svg>`,
    moves: [
      { kind: 'attack', dmg: 8, weight: 3 },
      { kind: 'debuff', vuln: 2, weight: 2 },
      { kind: 'buff', strength: 2, block: 5, weight: 1 },
    ],
  },
  'tide-scarecrow': {
    name: 'Tide Scarecrow', hp: 46, tier: 'normal',
    blurb: 'Stuffed with kelp. Still on duty.',
    art: `<svg viewBox="0 0 200 200"><path d="M100 60 L100 168" stroke="#4a3826" stroke-width="8"/><path d="M34 92 L166 78" stroke="#4a3826" stroke-width="7" stroke-linecap="round"/><path d="M72 78 L128 74 L138 138 L112 128 L100 142 L86 128 L62 138Z" fill="#5c6b3a"/><circle cx="100" cy="46" r="20" fill="#c9b48a"/><path d="M66 40 Q100 14 134 40 L142 48 L58 48Z" fill="#8a6b3a"/><circle cx="92" cy="46" r="3.6" fill="#221a10"/><circle cx="108" cy="46" r="3.6" fill="#221a10"/><path d="M88 58 Q100 64 112 58" stroke="#221a10" stroke-width="3" fill="none"/><path d="M34 92 l-12 22 M166 78 l14 20 M86 128 l-6 26 M112 128 l8 24" stroke="#7a9a4d" stroke-width="5" stroke-linecap="round"/><circle cx="100" cy="104" r="6" fill="#ff8a66"/></svg>`,
    moves: [
      { kind: 'attack', dmg: 8, weight: 3 },
      { kind: 'mixed', dmg: 6, weak: 1, weight: 2 },
      { kind: 'block', block: 10, weight: 1 },
      { kind: 'buff', strength: 2, weight: 1 },
    ],
  },
  'rootbound-knight': {
    name: 'Rootbound Knight', hp: 96, tier: 'elite',
    blurb: 'Sworn to the orchard. The orchard accepted, literally.',
    art: `<svg viewBox="0 0 200 200"><path d="M100 18 L124 34 L120 66 L80 66 L76 34Z" fill="#8a97a8"/><path d="M100 18 L100 66 M80 44 L120 44" stroke="#5c6878" stroke-width="4"/><rect x="88" y="48" width="24" height="6" rx="3" fill="#141c26"/><path d="M72 70 L128 70 L136 140 L64 140Z" fill="#6b7a8c"/><path d="M100 70 L100 140 M72 104 L132 104" stroke="#4a5566" stroke-width="4"/><path d="M64 140 Q50 168 34 172 M82 140 Q78 166 64 176 M118 140 Q124 166 140 174 M136 140 Q150 164 166 168" stroke="#2a5c3f" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M72 76 Q44 92 40 126 L62 132 Q66 104 78 92Z" fill="#7d8ca0"/><path d="M128 76 Q156 66 168 40 L178 46 Q166 82 136 94Z" fill="#7d8ca0"/><path d="M168 40 L186 8 L192 14 L178 46Z" fill="#c9d6e4"/><circle cx="100" cy="88" r="8" fill="#ff8a66"/><path d="M84 30 Q70 12 54 12 M116 30 Q130 10 148 12" stroke="#2a5c3f" stroke-width="5" fill="none" stroke-linecap="round"/></svg>`,
    moves: [
      { kind: 'attack', dmg: 13, weight: 3 },
      { kind: 'attack', dmg: 6, hits: 3, weight: 2 },
      { kind: 'mixed', dmg: 9, vuln: 1, weight: 2 },
      { kind: 'buff', strength: 3, weight: 1 },
      { kind: 'block', block: 14, weight: 1 },
    ],
  },
  'pruning-saint': {
    name: 'The Pruning Saint', hp: 88, tier: 'elite',
    blurb: 'Every branch she cuts, she keeps. She has so many.',
    art: `<svg viewBox="0 0 200 200"><circle cx="100" cy="34" r="26" fill="none" stroke="#ffd166" stroke-width="5" opacity=".9"/><path d="M100 44 Q130 52 134 96 L142 168 L58 168 L66 96 Q70 52 100 44Z" fill="#4a3a66"/><path d="M100 44 Q130 52 134 96 L136 124 Q100 104 64 124 L66 96 Q70 52 100 44Z" fill="#5f4c82"/><ellipse cx="100" cy="66" rx="15" ry="19" fill="#e8dcc4"/><circle cx="94" cy="64" r="2.8" fill="#221a30"/><circle cx="106" cy="64" r="2.8" fill="#221a30"/><path d="M94 78 Q100 82 106 78" stroke="#221a30" stroke-width="2.6" fill="none"/><path d="M132 96 Q162 88 172 60 M172 60 l14 -18 M172 60 l20 4" stroke="#c9d6e4" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M68 96 Q44 110 40 140" stroke="#4a3a66" stroke-width="11" fill="none" stroke-linecap="round"/><g fill="#ff8a66"><circle cx="84" cy="122" r="5"/><circle cx="112" cy="140" r="5"/><circle cx="96" cy="154" r="4"/></g></svg>`,
    moves: [
      { kind: 'attack', dmg: 12, weight: 3 },
      { kind: 'mixed', dmg: 8, weak: 2, weight: 2 },
      { kind: 'mixed', dmg: 7, poison: 3, weight: 2 },
      { kind: 'buff', strength: 2, heal: 8, weight: 1 },
    ],
  },
  'drowned-orchardist': {
    name: 'The Drowned Orchardist', hp: 168, tier: 'boss',
    blurb: 'He planted the moon in the water. It grew.',
    art: `<svg viewBox="0 0 220 220"><path d="M110 66 L92 128 L78 196 L96 198 L106 148 L114 148 L124 198 L142 196 L128 128Z" fill="#1d5c66"/><path d="M100 84 Q58 60 30 70 M102 74 Q72 34 40 28 M118 74 Q148 34 182 30 M120 86 Q164 64 192 76 M110 66 Q110 30 96 12 M110 66 Q124 34 140 16" stroke="#14424e" stroke-width="9" fill="none" stroke-linecap="round"/><circle cx="110" cy="58" r="21" fill="#2a7a86"/><circle cx="102" cy="56" r="4" fill="#ffd166"/><circle cx="118" cy="56" r="4" fill="#ffd166"/><path d="M98 72 Q110 79 122 72" stroke="#ffd166" stroke-width="3" fill="none"/><path d="M96 92 Q110 100 124 92 L120 140 Q110 146 100 140Z" fill="#174a54"/><circle cx="110" cy="112" r="10" fill="#ff8a66"/><circle cx="110" cy="112" r="17" fill="none" stroke="#ff8a66" stroke-width="2.4" opacity=".6"/><path d="M128 96 Q168 92 184 58 M184 58 l18 -24 M184 58 l24 2" stroke="#c9d6e4" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M92 98 Q56 112 48 148" stroke="#1d5c66" stroke-width="13" fill="none" stroke-linecap="round"/><g fill="#ffd166"><circle cx="44" cy="44" r="5"/><circle cx="178" cy="46" r="5"/><circle cx="66" cy="24" r="4"/><circle cx="156" cy="20" r="4"/><circle cx="110" cy="10" r="4"/></g><path d="M78 196 Q64 210 44 212 M142 196 Q158 210 178 210" stroke="#14424e" stroke-width="7" fill="none" stroke-linecap="round"/></svg>`,
    moves: [
      { kind: 'attack', dmg: 15, weight: 3 },
      { kind: 'attack', dmg: 7, hits: 3, weight: 2 },
      { kind: 'mixed', dmg: 10, weak: 2, weight: 2 },
      { kind: 'mixed', dmg: 9, poison: 3, weight: 2 },
      { kind: 'buff', strength: 3, block: 10, weight: 1 },
      { kind: 'summon', summon: 'brine-husk', weight: 1 },
    ],
  },
};

export const NORMAL_ENEMIES = Object.keys(ENEMIES).filter((id) => ENEMIES[id].tier === 'normal');
export const ELITE_ENEMIES = Object.keys(ENEMIES).filter((id) => ENEMIES[id].tier === 'elite');
export const BOSS_ID = 'drowned-orchardist';

// Encounter recipes by node type: lists of enemy ids, scaled by floor.
export function rollEncounter(rng, kind, floor) {
  if (kind === 'boss') return [BOSS_ID];
  if (kind === 'elite') return [rng.pick(ELITE_ENEMIES)];
  const two = floor >= 2 && rng.chance(0.55);
  const first = rng.pick(NORMAL_ENEMIES);
  if (!two) return [first];
  let second = rng.pick(NORMAL_ENEMIES);
  if (second === first) second = rng.pick(NORMAL_ENEMIES);
  return [first, second];
}
