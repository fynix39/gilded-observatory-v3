// Entry point: seed handling, click routing, and ?auto= staging used for
// screenshots (cover / map / reward / boss are real engine states).
import { makeRng } from './rng.js';
import {
  newRun, enterNode, playCard, endTurn, usePotion, takeReward,
  gainRelic, upgradeCard, inst, drawCards,
} from './engine.js';
import { render } from './render.js';
import { sfx, startMusic } from './audio.js';

const params = new URLSearchParams(location.search);
const seed = params.get('seed') || 'vesper-418';
const stage = document.getElementById('stage');
let run = newRun(makeRng(seed), seed);
let prevScreen = 'map';

function paint() { stage.innerHTML = render(run); }

// A dense, honest mid-run combat for the cover: Act II, three foes with
// intents up, a five-card hand, named relics, a live log and damage float.
function stageCover() {
  run.act = 1; run.row = 4; run.floors = 11; run.kills = 14; run.hp = 54; run.maxHp = 84; run.gold = 186;
  run.deck = ['strike', 'guard', 'chart', 'lens', 'twin', 'veil', 'eclipse', 'shards', 'aegis', 'ignite',
    'sickle', 'orbit', 'omen', 'flare', 'bastion', 'pierce', 'glare', 'orrery', 'kindle', 'ram',
    'needle', 'expose', 'parallax', 'nova'].map((id, i) => inst(id, i % 6 === 0));
  ['staratlas', 'ironquill', 'phial', 'thorncrown', 'coinpurse'].forEach((id) => gainRelic(run, id));
  run.map[4][0].type = 'fight';
  enterNode(run, 4, 0);
  // Force the staged encounter regardless of the map roll.
  run.screen = 'combat';
  const cb = run.combat;
  cb.foes = cb.foes.slice(0, 3);
  while (cb.foes.length < 3) cb.foes.push({ ...cb.foes[0] });
  const names = [['cultist', 'Eclipse Cultist', 31, 46, 320, 'cultist', 1, 3, 2],
    ['gargoyle', 'Dome Gargoyle', 44, 58, 150, 'gargoyle', 0, 0, 0],
    ['jelly', 'Nebula Jelly', 26, 49, 285, 'jelly', 2, 0, 4]];
  cb.foes = names.map(([id, name, hp, maxHp, hue, shape, turn, burn, vuln]) => ({
    id, name, kind: 'foe', hp, maxHp, hue, shape, turn, burn, vuln, weak: 0, str: 1, block: 0,
    blurb: '', intents: [{ kind: 'attack', dmg: 9, hits: 2 }, { kind: 'attack', dmg: 13, hits: 1 },
      { kind: 'buff', str: 3 }, { kind: 'block', n: 14 }],
  }));
  cb.foes[0].blurb = 'She chants the sun shut.';
  cb.foes[1].blurb = 'Stone by day, judge by night.';
  cb.foes[2].blurb = 'A drifting nebula with an appetite.';
  cb.foes[1].block = 10;
  cb.hand = [inst('flare', true), inst('twin'), inst('veil'), inst('eclipse'), inst('siphon')];
  cb.drawPile = run.deck.slice(0, 14);
  cb.discard = run.deck.slice(14, 23);
  cb.energy = 3; cb.maxEnergy = 3; cb.block = 14; cb.str = 2; cb.thorns = 3; cb.turn = 4; cb.target = 0;
  run.banner = '☄ COMET CHAIN! Burn 3 · Vulnerable 2 ☄';
  run.floats = ['−18', '', '−11'];
  run.log = [
    'Solar Flare+ scorches ALL foes — Burn spreads!',
    'Eclipse Cultist chants: +1 Strength.',
    'Twin Comets hits Dome Gargoyle for 7 + 7.',
    'Nebula Jelly dims your light: Weak 1.',
    'Relic: Star Atlas draws an extra card.',
    'Dome Gargoyle raises 10 Block.',
    'Ignite sets Eclipse Cultist ablaze (Burn 5).',
    'Vesper: “Name every star. Then take it back.”',
  ];
}

function stageBoss() {
  run.act = 2; run.row = 7; run.floors = 22; run.kills = 21; run.hp = 47; run.maxHp = 96; run.gold = 264;
  run.deck = Array.from({ length: 29 }, (_, i) =>
    inst(['strike', 'guard', 'flare', 'nova', 'aegis', 'eclipse', 'veil', 'orrery'][i % 8], i % 5 === 0));
  ['astrolabe', 'staratlas', 'cometshard', 'emberheart', 'spikedome', 'goldenlens'].forEach((id) => gainRelic(run, id));
  enterNode(run, 7, 0);
  const cb = run.combat;
  cb.foes[0].hp = 132; cb.foes[0].burn = 5; cb.foes[0].vuln = 2; cb.foes[0].str = 2;
  cb.hand = [inst('quasar'), inst('aegis', true), inst('shards'), inst('constellation'), inst('zenith')];
  cb.drawPile = run.deck.slice(0, 17); cb.discard = run.deck.slice(17, 24);
  cb.energy = 4; cb.maxEnergy = 4; cb.block = 17; cb.str = 3; cb.thorns = 5; cb.turn = 6;
  run.banner = '☠ ACT III BOSS — THE UNSTARRED ☠';
  run.floats = ['−24'];
  run.log = [
    'Quasar Lance tears the dark: Vulnerable 3!',
    'The Unstarred gathers a nameless storm…',
    'Burn ticks on The Unstarred for 5.',
    'Corona Mantle: Thorns 5 guard Vesper.',
    'Final floor. No chart beyond this page.',
  ];
}

function stageReward() {
  stageCover();
  run.banner = ''; run.floats = [];
  run.reward = { cards: [inst('nova'), inst('stasis'), inst('constellation')], relic: 'northstar', gold: 58, afterBoss: false };
  run.screen = 'reward';
}

const auto = params.get('auto');
if (auto === 'cover') stageCover();
else if (auto === 'boss') stageBoss();
else if (auto === 'reward') stageReward();
else if (auto === 'map') {
  run.act = 1; run.row = 2; run.floors = 9; run.hp = 61; run.maxHp = 84; run.gold = 173;
  run.deck = Array.from({ length: 21 }, (_, i) => inst(['strike', 'guard', 'lens', 'veil', 'twin'][i % 5], i % 7 === 0));
  ['staratlas', 'phial', 'thorncrown'].forEach((id) => gainRelic(run, id));
  run.map[0].forEach((n) => { n.done = true; });
  run.map[1].forEach((n) => { n.done = true; });
  const cur = run.map[2][0]; cur.done = true; run.col = cur.col;
  run.log = ['Act II — The Orrery Deep. The chart branches.'];
}
paint();

stage.addEventListener('click', (ev) => {
  const el = ev.target.closest('[data-action]');
  if (!el || el.disabled) return;
  startMusic();
  const action = el.dataset.action;
  const i = Number(el.dataset.i);
  run.floats = [];
  if (action === 'play') { if (playCard(run, i)) sfx.card(); }
  else if (action === 'target') { if (run.combat) run.combat.target = i; }
  else if (action === 'end') { sfx.hit(); endTurn(run); if (run.screen === 'defeat') sfx.lose(); }
  else if (action === 'potion') { if (usePotion(run, i)) sfx.coin(); }
  else if (action === 'node') { sfx.card(); enterNode(run, Number(el.dataset.r), i); }
  else if (action === 'reward') { sfx.coin(); takeReward(run, i); }
  else if (action === 'reward-relic') { sfx.win(); takeReward(run, 'relic'); }
  else if (action === 'reward-skip') takeReward(run, 'skip');
  else if (action === 'rest-heal') { run.hp = Math.min(run.maxHp, run.hp + Math.round(run.maxHp * 0.3)); run.screen = 'map'; sfx.coin(); }
  else if (action === 'rest-upgrade') {
    const pool = run.deck.filter((ci) => !ci.upgraded);
    if (pool.length) upgradeCard(run.rng.pick(pool));
    run.screen = 'map'; sfx.win();
  } else if (action === 'buy-card') {
    const item = run.shop.cards[i];
    if (item && run.gold >= item.price) { run.gold -= item.price; run.deck.push(item.ci); run.shop.cards.splice(i, 1); sfx.coin(); }
  } else if (action === 'buy-relic') {
    if (run.shop.relic && run.gold >= run.shop.relicPrice) {
      run.gold -= run.shop.relicPrice; gainRelic(run, run.shop.relic); run.shop.relic = null; sfx.win();
    }
  } else if (action === 'buy-heal') {
    if (run.gold >= run.shop.healPrice) { run.gold -= run.shop.healPrice; run.hp = Math.min(run.maxHp, run.hp + 18); sfx.coin(); }
  } else if (action === 'buy-remove') {
    if (run.gold >= run.shop.removePrice) {
      run.gold -= run.shop.removePrice;
      const idx = run.deck.findIndex((ci) => ['strike', 'guard'].includes(ci.id));
      if (idx >= 0) run.deck.splice(idx, 1);
      sfx.card();
    }
  } else if (action === 'leave') run.screen = 'map';
  else if (action === 'event') {
    run.event.choices[i].apply(run);
    run.event = null;
    run.screen = run.hp <= 0 ? 'defeat' : 'map';
    sfx.coin();
  } else if (action === 'deck') { prevScreen = run.screen; run.screen = 'deck'; }
  else if (action === 'back') run.screen = prevScreen;
  else if (action === 'restart') location.search = `?seed=vesper-${Math.floor(Math.random() * 99999)}`;
  if (run.screen === 'victory') sfx.win();
  paint();
});
