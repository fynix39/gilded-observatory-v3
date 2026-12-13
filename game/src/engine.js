// Pure run/combat engine — no DOM. The UI renders this state; the Node
// autopilot sim imports the same functions to prove runs can be won.
import { CARD_BY_ID, REWARD_POOL, STARTER_DECK } from './cards.js';
import { ENEMY_BY_ID, ACTS } from './enemies.js';
import { RELIC_BY_ID, RELICS } from './relics.js';
import { makeMap } from './mapgen.js';

let uid = 1;
export const inst = (id, upgraded = false) => ({ uid: uid++, id, upgraded });
export const cardOf = (ci) => CARD_BY_ID[ci.id];

export function upgradeCard(ci) { ci.upgraded = true; return ci; }
export function cardStats(ci) {
  const b = cardOf(ci);
  if (!ci.upgraded) return b;
  return {
    ...b,
    name: `${b.name}+`,
    text: b.text
      .replace(/Deal (\d+) damage/, `Deal ${b.dmg + 3} damage`)
      .replace(/Gain (\d+) Block/, `Gain ${b.block ? b.block + 3 : 0} Block`),
    dmg: b.dmg ? b.dmg + 3 : b.dmg,
    block: b.block ? b.block + 3 : b.block,
    draw: b.draw ? b.draw + 1 : b.draw,
    burn: b.burn ? b.burn + 2 : b.burn,
  };
}

export function newRun(rng, seed) {
  return {
    seed, rng, act: 0, row: -1, col: -1, screen: 'map',
    hp: 80, maxHp: 80, gold: 99, deck: STARTER_DECK.map((id) => inst(id)),
    relics: ['mothlamp'], potions: ['Starfire Draught', 'Iron Tonic'],
    map: makeMap(rng, 0), combat: null, reward: null, shop: null,
    event: null, log: ['The dome cracks. Chart a way up, astronomer.'],
    floors: 0, kills: 0, banner: '',
  };
}

export const relicFx = (run, key) =>
  run.relics.reduce((sum, id) => sum + (RELIC_BY_ID[id][key] || 0), 0);

export function gainRelic(run, id) {
  if (run.relics.includes(id)) return false;
  run.relics.push(id);
  const r = RELIC_BY_ID[id];
  if (r.maxHp) { run.maxHp += r.maxHp; if (r.maxHp > 0) run.hp += r.maxHp; }
  run.hp = Math.min(run.hp, run.maxHp);
  run.log.unshift(`Relic gained: ${r.name} — ${r.text}`);
  return true;
}

export function randomRelic(run) {
  const owned = new Set(run.relics);
  const pool = RELICS.filter((r) => !owned.has(r.id));
  return pool.length ? run.rng.pick(pool).id : null;
}

function spawnFoe(run, id, scale = 1) {
  const base = ENEMY_BY_ID[id];
  const hp = Math.round(base.hp * scale * run.rng.range(92, 108) / 100);
  return {
    id, name: base.name, kind: base.kind, hue: base.hue, shape: base.shape,
    blurb: base.blurb, hp, maxHp: hp, block: 0, str: 0, vuln: 0, weak: 0,
    burn: 0, turn: run.rng.int(base.intents.length), intents: base.intents,
  };
}

export function startCombat(run, nodeType) {
  const act = ACTS[run.act];
  const scale = 0.9 + run.act * 0.17 + run.row * 0.012;
  let foes;
  if (nodeType === 'boss') foes = [spawnFoe(run, act.boss, 1)];
  else if (nodeType === 'elite') foes = [spawnFoe(run, act.elite, scale)];
  else {
    const n = run.row < 2 ? run.rng.range(1, 2) : run.rng.range(2, 3);
    foes = Array.from({ length: n }, () => spawnFoe(run, run.rng.pick(act.foes), scale));
  }
  const drawPile = run.rng.shuffle(run.deck.slice());
  run.combat = {
    foes, nodeType, turn: 1,
    energy: 3 + relicFx(run, 'maxEnergy'),
    maxEnergy: 3 + relicFx(run, 'maxEnergy'),
    block: relicFx(run, 'combatBlock'), str: relicFx(run, 'combatStr'),
    thorns: relicFx(run, 'thorns'), weak: 0,
    hand: [], drawPile, discard: [], exhaust: [], target: 0,
  };
  drawCards(run, 5 + relicFx(run, 'combatDraw'));
  run.screen = 'combat';
  run.banner = nodeType === 'boss' ? act.name : '';
  run.log.unshift(`${foes.map((f) => f.name).join(' + ')} blocks the chart!`);
}

export function drawCards(run, n) {
  const cb = run.combat;
  for (let i = 0; i < n; i++) {
    if (!cb.drawPile.length) {
      if (!cb.discard.length) return;
      cb.drawPile = run.rng.shuffle(cb.discard);
      cb.discard = [];
    }
    if (cb.hand.length < 10) cb.hand.push(cb.drawPile.pop());
  }
}

const alive = (cb) => cb.foes.filter((f) => f.hp > 0);

function damageFoe(run, foe, amount) {
  let dmg = amount;
  if (foe.vuln > 0) dmg = Math.floor(dmg * 1.5);
  const blocked = Math.min(foe.block, dmg);
  foe.block -= blocked;
  foe.hp -= dmg - blocked;
  if (foe.hp <= 0 && !foe.counted) { foe.counted = true; run.kills++; }
  return dmg - blocked;
}

export function playCard(run, handIndex) {
  const cb = run.combat;
  const ci = cb.hand[handIndex];
  if (!ci) return false;
  const card = cardStats(ci);
  if (card.cost > cb.energy) return false;
  cb.energy -= card.cost;
  cb.hand.splice(handIndex, 1);
  const targets = card.aoe ? alive(cb) : [cb.foes[cb.target]?.hp > 0 ? cb.foes[cb.target] : alive(cb)[0]].filter(Boolean);
  const hits = card.hits || 1;
  for (const foe of targets) {
    for (let h = 0; h < hits && card.dmg; h++) {
      const dealt = damageFoe(run, foe, card.dmg + cb.str);
      run.log.unshift(`${card.name} hits ${foe.name} for ${dealt}.`);
    }
    if (card.vuln) foe.vuln += card.vuln;
    if (card.weak) foe.weak += card.weak;
    if (card.burn) foe.burn += card.burn;
  }
  if (card.block) cb.block += card.block;
  if (card.str) cb.str += card.str;
  if (card.thorns) cb.thorns += card.thorns;
  if (card.energy) cb.energy += card.energy;
  if (card.heal) run.hp = Math.min(run.maxHp, run.hp + card.heal);
  if (card.gold) run.gold += card.gold;
  if (card.self) run.hp -= card.self;
  if (card.draw) drawCards(run, card.draw);
  (card.exhaust || card.type === 'Power' ? cb.exhaust : cb.discard).push(ci);
  if (alive(cb).length && cb.foes[cb.target]?.hp <= 0) cb.target = cb.foes.indexOf(alive(cb)[0]);
  checkCombatEnd(run);
  return true;
}

export function usePotion(run, i) {
  const cb = run.combat;
  const name = run.potions[i];
  if (!name || !cb) return false;
  run.potions.splice(i, 1);
  if (name === 'Starfire Draught') alive(cb).forEach((f) => { f.burn += 6; damageFoe(run, f, 8); });
  else { cb.block += 14; run.hp = Math.min(run.maxHp, run.hp + 6); }
  run.log.unshift(`Potion used: ${name}.`);
  checkCombatEnd(run);
  return true;
}

export function endTurn(run) {
  const cb = run.combat;
  cb.discard.push(...cb.hand);
  cb.hand = [];
  for (const foe of alive(cb)) {
    if (foe.burn > 0) {
      const dealt = damageFoe(run, foe, foe.burn);
      run.log.unshift(`Burn ticks on ${foe.name} for ${dealt}.`);
      foe.burn = Math.max(0, foe.burn - 1);
      if (foe.hp <= 0) continue;
    }
    foe.block = 0;
    const intent = foe.intents[foe.turn % foe.intents.length];
    foe.turn++;
    if (intent.kind === 'attack') {
      for (let h = 0; h < (intent.hits || 1); h++) {
        let dmg = intent.dmg + foe.str;
        if (foe.weak > 0) dmg = Math.floor(dmg * 0.75);
        const blocked = Math.min(cb.block, dmg);
        cb.block -= blocked;
        run.hp -= dmg - blocked;
        if (cb.thorns) damageFoe(run, foe, cb.thorns);
        run.log.unshift(`${foe.name} strikes for ${dmg - blocked}${blocked ? ` (${blocked} blocked)` : ''}.`);
      }
    } else if (intent.kind === 'block') { foe.block += intent.n; run.log.unshift(`${foe.name} raises ${intent.n} Block.`); }
    else if (intent.kind === 'buff') { foe.str += intent.str; run.log.unshift(`${foe.name} gains ${intent.str} Strength!`); }
    else if (intent.kind === 'debuff') { cb.weak += intent.weak; run.log.unshift(`${foe.name} dims your light: Weak ${intent.weak}.`); }
    if (foe.vuln > 0) foe.vuln--;
    if (foe.weak > 0) foe.weak--;
  }
  if (run.hp <= 0) { run.screen = 'defeat'; return; }
  if (checkCombatEnd(run)) return;
  cb.turn++;
  cb.block = 0;
  cb.energy = cb.maxEnergy;
  drawCards(run, 5);
}

function checkCombatEnd(run) {
  const cb = run.combat;
  if (!cb || alive(cb).length) return false;
  const heal = relicFx(run, 'healAfter');
  if (heal) run.hp = Math.min(run.maxHp, run.hp + heal);
  const goldGain = Math.round((cb.nodeType === 'boss' ? 90 : cb.nodeType === 'elite' ? 55 : 26)
    * (1 + relicFx(run, 'goldBonus')));
  run.gold += goldGain;
  run.log.unshift(`Victory! +${goldGain} Gold.`);
  if (cb.nodeType === 'boss' && run.act === 2) { run.screen = 'victory'; return true; }
  const pool = REWARD_POOL.filter((card) =>
    card.rarity === 'common' || run.rng.next() < (card.rarity === 'rare' ? 0.45 : 0.8));
  run.reward = {
    cards: run.rng.sample(pool, 3).map((card) => inst(card.id)),
    relic: cb.nodeType === 'fight' && run.rng.next() < 0.35 ? null : randomRelic(run),
    gold: goldGain, afterBoss: cb.nodeType === 'boss',
  };
  run.screen = 'reward';
  return true;
}

export function takeReward(run, choice) {
  if (choice === 'relic' && run.reward.relic) gainRelic(run, run.reward.relic);
  else if (choice >= 0 && run.reward.cards[choice]) {
    run.deck.push(run.reward.cards[choice]);
    run.log.unshift(`Card added: ${cardOf(run.reward.cards[choice]).name}.`);
  }
  if (run.reward.afterBoss) {
    run.act++;
    run.row = -1; run.col = -1;
    run.map = makeMap(run.rng, run.act);
    run.hp = Math.min(run.maxHp, run.hp + Math.round(run.maxHp * 0.35));
    run.log.unshift(`${ACTS[run.act].name} — the chart deepens.`);
  }
  run.reward = null;
  run.screen = 'map';
}

export function enterNode(run, row, index) {
  const node = run.map[row][index];
  run.row = row; run.col = node.col; run.floors++;
  node.done = true;
  if (['fight', 'elite', 'boss'].includes(node.type)) startCombat(run, node.type);
  else if (node.type === 'rest') run.screen = 'rest';
  else if (node.type === 'shop') {
    const discount = 1 - relicFx(run, 'shopDiscount');
    run.shop = {
      cards: run.rng.sample(REWARD_POOL, 4).map((card) => ({
        ci: inst(card.id), price: Math.round((card.rarity === 'rare' ? 150 : card.rarity === 'uncommon' ? 95 : 55) * discount),
      })),
      relic: randomRelic(run), relicPrice: Math.round(160 * discount),
      healPrice: Math.round(45 * discount), removePrice: Math.round(70 * discount),
    };
    run.screen = 'shop';
  } else if (node.type === 'treasure') {
    const id = randomRelic(run);
    if (id) gainRelic(run, id);
    run.gold += 40;
    run.screen = 'map';
  } else {
    run.event = run.rng.pick(EVENTS);
    run.screen = 'event';
  }
}

export const EVENTS = [
  { title: 'The Sleeping Telescope', text: 'Its lens dreams of a star that has not been born. Wake it, or let it dream?',
    choices: [
      { label: 'Wake it — gain a relic, lose 6 HP', apply(run) { run.hp -= 6; const id = randomRelic(run); if (id) gainRelic(run, id); } },
      { label: 'Let it dream — heal 12 HP', apply(run) { run.hp = Math.min(run.maxHp, run.hp + 12); } },
    ] },
  { title: 'Moth Market', text: 'Void moths trade memories for gold under a paper moon.',
    choices: [
      { label: 'Sell a memory — gain 90 Gold', apply(run) { run.gold += 90; } },
      { label: 'Buy a star-chart — add a rare card, pay 50 Gold', apply(run) { if (run.gold >= 50) { run.gold -= 50; run.deck.push(inst(run.rng.pick(REWARD_POOL.filter((x) => x.rarity === 'rare')).id)); } } },
    ] },
  { title: 'The Cracked Orrery', text: 'Planets hang still. One brass arm points at your heart.',
    choices: [
      { label: 'Rewind it — upgrade a random card', apply(run) { const pool = run.deck.filter((x) => !x.upgraded); if (pool.length) upgradeCard(run.rng.pick(pool)); } },
      { label: 'Strip it for parts — gain 70 Gold', apply(run) { run.gold += 70; } },
    ] },
  { title: 'Shrine of the First Astronomer', text: 'Her statue holds an empty bowl and a full sky.',
    choices: [
      { label: 'Offer blood — lose 8 HP, +10 Max HP', apply(run) { run.hp -= 8; run.maxHp += 10; run.hp += 10; } },
      { label: 'Offer gold — pay 60, heal to full', apply(run) { if (run.gold >= 60) { run.gold -= 60; run.hp = run.maxHp; } } },
    ] },
];
