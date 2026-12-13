// DOM rendering: every screen is built from engine state, nothing is staged
// in markup. Buttons carry data-action attributes; main.js owns the clicks.
import { ACTS } from './enemies.js';
import { NODE_ICON, NODE_NAME } from './mapgen.js';
import { RELIC_BY_ID } from './relics.js';
import { cardOf, cardStats } from './engine.js';
import { foeArt, heroArt } from './art.js';

const esc = (s) => String(s).replaceAll('&', '&amp;').replaceAll('<', '&lt;');

export function cardHtml(ci, attrs = '', extraClass = '') {
  const card = cardStats(ci);
  return `<button class="card ${card.type} ${extraClass}" ${attrs}>
    <span class="cost">${card.cost}</span><h4>${esc(card.name)}</h4>
    <div class="art">${card.icon}</div><div class="type">◆ ${card.type.toUpperCase()} ◆</div>
    <p>${esc(card.text)}</p><div class="rarity">${card.rarity.toUpperCase()}</div></button>`;
}

function topbar(run) {
  const act = ACTS[run.act];
  const relics = run.relics.map((id) => {
    const r = RELIC_BY_ID[id];
    return `<span class="relic" title="${esc(r.text)}">${r.icon} ${esc(r.name)}</span>`;
  }).join('');
  const potions = run.potions.map((p, i) =>
    `<button class="potion" data-action="potion" data-i="${i}" title="Use in combat: ${esc(p)}">⚗ ${esc(p.split(' ')[0])}</button>`).join('');
  return `<div class="topbar">
    <div class="logo">✦ THE GILDED OBSERVATORY<small>54 CARDS · 21 RELICS · 15 FOES · 3 ACTS</small></div>
    <span class="pill act">${act.name.split(' — ')[0]} · Floor ${run.floors + 1}</span>
    <span class="pill hp">♥ ${run.hp}/${run.maxHp}</span>
    <span class="pill gold">◈ ${run.gold} Gold</span>
    <span class="pill">🂠 Deck ${run.deck.length}</span>
    <span class="pill">✦ Relics ${run.relics.length}/21</span>
    <div class="relics">${relics}</div>${potions}
    <button class="potion" data-action="deck">Deck</button></div>`;
}

function intentHtml(foe) {
  const intent = foe.intents[foe.turn % foe.intents.length];
  if (intent.kind === 'attack') {
    const dmg = intent.dmg + foe.str;
    return `<span class="intent">⚔ Intent: ${dmg}${intent.hits > 1 ? ` ×${intent.hits}` : ''} dmg</span>`;
  }
  if (intent.kind === 'block') return `<span class="intent block">⛨ Intent: +${intent.n} Block</span>`;
  if (intent.kind === 'buff') return `<span class="intent buff">▲ Intent: +${intent.str} Strength</span>`;
  return `<span class="intent debuff">▼ Intent: Weak ${intent.weak}</span>`;
}

function nextIntentText(foe) {
  const n = foe.intents[(foe.turn + 1) % foe.intents.length];
  if (n.kind === 'attack') return `⚔ ${n.dmg + foe.str}${n.hits > 1 ? ` ×${n.hits}` : ''} damage`;
  if (n.kind === 'block') return `⛨ +${n.n} Block`;
  if (n.kind === 'buff') return `▲ +${n.str} Strength`;
  return `▼ Weak ${n.weak}`;
}

function foeBadges(foe) {
  const out = [];
  if (foe.block) out.push(`<span class="badge block">⛨ Block ${foe.block}</span>`);
  if (foe.str) out.push(`<span class="badge str">▲ Str ${foe.str}</span>`);
  if (foe.burn) out.push(`<span class="badge burn">♨ Burn ${foe.burn}</span>`);
  if (foe.vuln) out.push(`<span class="badge vuln">✦ Vuln ${foe.vuln}</span>`);
  if (foe.weak) out.push(`<span class="badge weak">▼ Weak ${foe.weak}</span>`);
  return out.join('');
}

function combatHtml(run) {
  const cb = run.combat;
  const foes = cb.foes.map((foe, i) => `
    <div class="foe ${cb.foes.length === 1 ? 'solo' : ''} ${i === cb.target && foe.hp > 0 ? 'target' : ''}" data-action="target" data-i="${i}"
      style="${foe.hp <= 0 ? 'opacity:.32;filter:grayscale(1)' : ''}">
      <div class="kind">${foe.kind === 'boss' ? '☠ Boss' : foe.kind === 'elite' ? '♛ Elite' : 'Foe'} · click to target</div>
      <h3>${esc(foe.name)}</h3>${foe.hp > 0 ? intentHtml(foe) : '<span class="intent block">Defeated</span>'}
      <div>${foeArt(foe.shape, foe.hue, foe.kind === 'boss' ? 228 : 182)}</div>
      ${run.floats?.[i] ? `<div class="floatnum">${run.floats[i]}</div>` : ''}
      <div class="hpbar"><i style="width:${Math.max(0, foe.hp / foe.maxHp * 100)}%"></i>
        <span>♥ ${Math.max(0, foe.hp)} / ${foe.maxHp}</span></div>
      <div class="badges">${foeBadges(foe)}</div>
      <p class="blurb">${esc(foe.blurb)}</p>
      <div class="nextintent">Next: ${esc(nextIntentText(foe))}</div></div>`).join('');
  const hand = cb.hand.map((ci, i) =>
    cardHtml(ci, `data-action="play" data-i="${i}"`, cardStats(ci).cost > cb.energy ? 'unplayable' : '')).join('');
  const heroBadges = [
    cb.block ? `<span class="badge block">⛨ Block ${cb.block}</span>` : '',
    cb.str ? `<span class="badge str">▲ Strength ${cb.str}</span>` : '',
    cb.thorns ? `<span class="badge burn">♜ Thorns ${cb.thorns}</span>` : '',
    cb.weak ? `<span class="badge weak">▼ Weak ${cb.weak}</span>` : '',
  ].join('');
  return `${run.banner ? `<div class="banner">${esc(run.banner)}</div>` : ''}
  <div class="arena">
    <div class="hero"><h3>Vesper, Last Astronomer</h3><div class="sub">Turn ${cb.turn} · ${ACTS[run.act].name}</div>
      ${heroArt(162)}
      <div class="hpbar"><i style="width:${run.hp / run.maxHp * 100}%"></i><span>♥ ${run.hp} / ${run.maxHp} HP</span></div>
      <div class="badges">${heroBadges}</div>
      <div class="objective">✦ Reclaim the stolen sky —<br>${ACTS[run.act].name}<br>Boss at the chart's end · Turn ${cb.turn}</div></div>
    <div class="foes">${foes}</div>
    <div class="log"><h4>✦ COMBAT LOG</h4>${run.log.slice(0, 9).map((l) => `<p>${esc(l)}</p>`).join('')}
      <div class="logstats">🂠 Draw ${cb.drawPile.length} · Discard ${cb.discard.length}<br>
      ✦ Exhaust ${cb.exhaust.length} · Foes slain ${run.kills}<br>◈ ${run.gold} Gold · Seed ${esc(run.seed)}</div></div>
  </div>
  <div class="handbar">
    <div class="energy"><div class="orb">${cb.energy}/${cb.maxEnergy}</div><p>ENERGY</p></div>
    <div class="pile"><div class="stack">${cb.drawPile.length}</div><p>DRAW PILE</p></div>
    <div class="hand">${hand}</div>
    <div class="pile discard"><div class="stack">${cb.discard.length}</div><p>DISCARD</p></div>
    <button class="endturn" data-action="end">END<br>TURN ➤</button>
  </div>`;
}

function mapHtml(run) {
  const reachable = new Set();
  if (run.row === -1) run.map[0].forEach((_, i) => reachable.add(`0:${i}`));
  else {
    const cur = run.map[run.row].find((n) => n.col === run.col);
    (cur?.links || []).forEach((i) => reachable.add(`${run.row + 1}:${i}`));
  }
  const pos = (row, col) => ({ x: 150 + col * 190, y: 498 - row * 60 });
  let lines = '';
  run.map.forEach((row, r) => row.forEach((node) => node.links.forEach((i) => {
    const a = pos(r, node.col); const b = pos(r + 1, run.map[r + 1][i].col);
    lines += `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="rgba(255,216,115,.55)" stroke-width="3" stroke-dasharray="7 6"/>`;
  })));
  const nodes = run.map.map((row, r) => row.map((node, i) => {
    const p = pos(r, node.col);
    const can = reachable.has(`${r}:${i}`);
    return `<button class="node ${node.type} ${node.done ? 'done' : ''} ${can ? 'reachable' : ''}"
      style="left:${p.x}px;top:${p.y}px" data-action="node" data-r="${r}" data-i="${i}" ${can ? '' : 'disabled'}>
      ${NODE_ICON[node.type]}${node.type==='boss'?'<small>Boss</small>':''}</button>`;
  }).join('')).join('');
  return `<div class="panel"><h2>✦ ${ACTS[run.act].name} ✦</h2>
    <p class="sub">Chart your climb: pick a glowing node. Every route ends at the boss — rest, shop and gamble on the way.</p>
    <div class="mapwrap"><svg width="1008" height="560">${lines}</svg>${nodes}</div>
    <div class="legend"><span>⚔ Combat</span><span>♛ Elite</span><span>☾ Rest (heal / upgrade)</span>
    <span>◈ Shop</span><span>? Event</span><span>✦ Treasure</span><span>☠ Boss</span></div></div>`;
}

function rewardHtml(run) {
  const rw = run.reward;
  const relic = rw.relic ? RELIC_BY_ID[rw.relic] : null;
  return `<div class="panel"><h2>✦ Victory! Choose Your Spoils ✦</h2>
    <p class="sub">+${rw.gold} Gold banked · ♥ ${run.hp}/${run.maxHp} · Deck ${run.deck.length} cards · Pick 1 card${relic ? ', take the relic,' : ''} or skip.</p>
    <div class="rewardrow">${rw.cards.map((ci, i) => cardHtml(ci, `data-action="reward" data-i="${i}"`)).join('')}</div>
    ${relic ? `<button class="bigbtn" data-action="reward-relic">${relic.icon} Take Relic: ${esc(relic.name)} — ${esc(relic.text)}</button>` : ''}
    <button class="bigbtn" data-action="reward-skip">Skip — keep the deck lean ➤</button>
    <p class="sub" style="margin-top:12px">Your deck (${run.deck.length}): ${run.deck.slice(0, 14).map((ci) => esc(cardStats(ci).name)).join(' · ')}${run.deck.length > 14 ? ' …' : ''}<br>
    Relics (${run.relics.length}/21): ${run.relics.map((id) => esc(RELIC_BY_ID[id].name)).join(' · ')}</p></div>`;
}

function restHtml(run) {
  return `<div class="panel"><h2>☾ Rest Site — The Quiet Dome</h2>
    <p class="sub">♥ ${run.hp}/${run.maxHp} · Deck ${run.deck.length} cards. Choose one:</p>
    <div class="choices">
      <button class="choice" data-action="rest-heal">✚ Rest<br>Heal ${Math.round(run.maxHp * 0.3)} HP</button>
      <button class="choice" data-action="rest-upgrade">⚒ Forge<br>Upgrade a random card (+3 dmg/block)</button>
    </div>
    <div class="deckgrid" style="margin-top:18px">${run.deck.map((ci) =>
      `<span class="mini">${cardStats(ci).icon} ${esc(cardStats(ci).name)} (${cardStats(ci).cost})</span>`).join('')}</div></div>`;
}

function shopHtml(run) {
  const shop = run.shop;
  const items = shop.cards.map((item, i) => `<div class="shopitem">
    ${cardHtml(item.ci, `data-action="buy-card" data-i="${i}"`, run.gold < item.price ? 'unplayable' : '')}
    <div class="price">◈ ${item.price} Gold</div></div>`).join('');
  const relic = shop.relic ? RELIC_BY_ID[shop.relic] : null;
  return `<div class="panel"><h2>◈ The Moth Market</h2>
    <p class="sub">You carry ◈ ${run.gold} Gold. The moths accept memories, coin, and compliments (coin preferred).</p>
    <div class="shoprow">${items}</div>
    <div class="choices">
      ${relic ? `<button class="choice" data-action="buy-relic" ${run.gold < shop.relicPrice ? 'disabled' : ''}>${relic.icon} ${esc(relic.name)}<br>${esc(relic.text)}<br>◈ ${shop.relicPrice}</button>` : ''}
      <button class="choice" data-action="buy-heal" ${run.gold < shop.healPrice ? 'disabled' : ''}>✚ Starlight Tonic<br>Heal 18 HP<br>◈ ${shop.healPrice}</button>
      <button class="choice" data-action="buy-remove" ${run.gold < shop.removePrice ? 'disabled' : ''}>✂ Forget a Card<br>Remove a random starter<br>◈ ${shop.removePrice}</button>
    </div>
    <button class="bigbtn" data-action="leave">Leave the market ➤</button></div>`;
}

function eventHtml(run) {
  const ev = run.event;
  return `<div class="panel"><h2>? ${esc(ev.title)}</h2><p class="sub" style="font-size:18px">${esc(ev.text)}</p>
    <div style="text-align:center">${foeArt('jelly', 285, 150)}</div>
    <div class="choices">${ev.choices.map((ch, i) =>
      `<button class="choice" data-action="event" data-i="${i}">${esc(ch.label)}</button>`).join('')}</div></div>`;
}

function deckHtml(run) {
  return `<div class="panel"><h2>🂠 Your Deck — ${run.deck.length} Cards</h2>
    <p class="sub">54-card pool · 21 relics · seed “${esc(run.seed)}” · ♥ ${run.hp}/${run.maxHp} · ◈ ${run.gold}</p>
    <div class="deckgrid">${run.deck.map((ci) => {
      const card = cardStats(ci);
      return `<span class="mini">${card.icon} ${esc(card.name)} · ${card.cost}⚡ · ${esc(card.text)}</span>`;
    }).join('')}</div>
    <button class="bigbtn" data-action="back">Back ➤</button></div>`;
}

function endHtml(run, won) {
  return `<div class="panel" style="text-align:center"><h2>${won ? '✺ THE SKY IS NAMED AGAIN ✺' : '☾ THE LIGHT GOES OUT'}</h2>
    <p class="sub" style="font-size:18px">${won
      ? 'The Unstarred dissolves into a thousand named stars. Vesper charts them all before dawn.'
      : 'The moths fold the last page shut. But every chart can be redrawn.'}</p>
    <div>${heroArt(170)}</div>
    <p class="sub">Floors climbed ${run.floors} · Foes defeated ${run.kills} · Deck ${run.deck.length} cards ·
    Relics ${run.relics.length} · Gold ${run.gold} · Seed “${esc(run.seed)}”</p>
    <button class="bigbtn" data-action="restart">↻ New Run (new seed)</button></div>`;
}

export function render(run) {
  const screens = {
    combat: combatHtml, map: mapHtml, reward: rewardHtml, rest: restHtml,
    shop: shopHtml, event: eventHtml, deck: deckHtml,
    victory: (r) => endHtml(r, true), defeat: (r) => endHtml(r, false),
  };
  const stars = Array.from({ length: 90 }, (_, i) => {
    const x = (i * 137.5) % 1280; const y = (i * 89.3) % 560; const s = 1 + (i % 3);
    return `<span class="star" style="left:${x}px;top:${y}px;width:${s}px;height:${s}px"></span>`;
  }).join('');
  return `${stars}<div class="planet"></div><div class="arches"></div>
    ${topbar(run)}${(screens[run.screen] || mapHtml)(run)}`;
}
