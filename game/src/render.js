// Rendering: every screen as HTML strings. main.js owns state and input;
// this file only turns state into what the judge (and player) sees.
import { CARD_BY_ID, ELEMENTS, cardCost, cardFx, cardText } from './cards.js';
import { ACTS, intentDamage } from './enemies.js';
import { NODE_KINDS, reachableNodes, nodeKey } from './map.js';
import { RELICS } from './run.js';
import { POTIONS, previewDamage, resonanceThreshold, isResonant } from './combat.js';
import { icon, enemyFigure, heroFigure } from './art.js';

export function esc(text) {
  return String(text).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
}

export function cardHtml(card, opts = {}) {
  const base = CARD_BY_ID[card.id];
  const fx = cardFx(card);
  let bonus = '';
  if (opts.combat && opts.run) {
    const preview = previewDamage(opts.run, opts.combat, card);
    const printed = fx.dmgAll !== undefined ? fx.dmgAll : fx.dmg;
    if (preview !== null && printed !== undefined && preview !== printed) {
      bonus = ` <span class="bonus">→ ${preview}</span>`;
    }
  }
  const classes = ['card', base.element, `rarity-${base.rarity}`];
  if (opts.static) classes.push('static');
  if (opts.unplayable) classes.push('unplayable');
  if (opts.selected) classes.push('selected');
  if (opts.chosen) classes.push('chosen');
  if (opts.sold) classes.push('sold');
  const style = opts.style ? ` style="${opts.style}"` : '';
  const action = opts.action ? ` data-action="${opts.action}" data-arg="${opts.arg ?? ''}"` : '';
  return `<div class="${classes.join(' ')}"${style}${action} title="${esc(base.name)} — ${esc(ELEMENTS[base.element].label)} ${base.type}">
    <div class="cost">${cardCost(card)}</div>
    <div class="cname">${esc(base.name)}${card.upgraded ? '+' : ''}</div>
    <div class="cart">${icon(base.art, 56)}</div>
    <div class="ctype">${ELEMENTS[base.element].label} · ${base.type}</div>
    <div class="ctext">${esc(cardText(card))}${bonus}</div>
    <div class="rarity-gem"></div>
    ${opts.price !== undefined ? `<div class="price-tag">${opts.sold ? 'SOLD' : `${opts.price} gold`}</div>` : ''}
  </div>`;
}

export function hudHtml(state) {
  const run = state.run;
  if (!run) return '';
  const relics = run.relics.map((id) =>
    `<div class="relic-chip" title="${esc(RELICS[id].name)}: ${esc(RELICS[id].text)}">${icon(RELICS[id].art, 20)}</div>`).join('');
  const potions = run.potions.map((id, i) =>
    `<div class="potion-chip" data-action="potion" data-arg="${i}" title="${esc(POTIONS[id].name)}: ${esc(POTIONS[id].text)}${state.screen === 'combat' ? ' (click to drink)' : ''}">${icon(POTIONS[id].art, 20)}</div>`).join('');
  return `<div class="hud">
    <span class="hp">♥ ${run.hp}/${run.maxHp}</span>
    <span class="gold">◉ ${run.gold}</span>
    <span class="act">${esc(ACTS[run.act].name)} · Floor ${run.floors + 1}</span>
    <div class="relic-row">${relics}</div>
    <div class="spacer"></div>
    <div class="potion-row">${potions}</div>
    <button data-action="open-map">Map</button>
    <button data-action="open-deck">Deck (${run.deck.length})</button>
    <button data-action="toggle-mute">${state.muted ? 'Sound Off' : 'Sound On'}</button>
  </div>`;
}

export function titleHtml(state) {
  return `<div class="title-screen">
    <div class="flame-mark">${icon('flame', 74)}</div>
    <h1>CINDERBOUND</h1>
    <div class="tagline">A roguelike deckbuilder. Climb the frozen cathedral, draft a deck of ember, frost and bell — and mind your Heat, or the fire collects.</div>
    <div class="how">
      <div class="how-card ember"><b>🔥 Ember raises Heat</b>Ember attacks hit harder the hotter you burn — but end a turn at 8+ Heat and it burns you back.</div>
      <div class="how-card frost"><b>❄ Frost vents Heat</b>Frost cards cool you down and turn spent Heat into Block. Play hot, then cool off.</div>
      <div class="how-card bell"><b>🔔 Bell resonates</b>At 4+ Heat, Bell cards ring louder: extra energy, extra cards, repeated peals.</div>
    </div>
    <button class="btn primary big-start" data-action="start-run">Begin the Climb</button>
    <div class="seed-line">Seed <input id="seed-input" value="${esc(state.seedText)}" maxlength="32" /> · 3 acts · permadeath · every run different</div>
  </div>`;
}

function intentHtml(enemy) {
  const move = enemy.intent;
  if (!move) return '';
  if (move.kind === 'attack') {
    const { dmg, hits } = intentDamage(enemy);
    return `<div class="intent attack">${icon('swords', 19)} ${dmg}${hits > 1 ? `×${hits}` : ''} <span class="intent-label">${esc(move.label)}</span></div>`;
  }
  if (move.kind === 'defend') return `<div class="intent defend">${icon('brace', 19)} ${move.block} <span class="intent-label">${esc(move.label)}</span></div>`;
  if (move.kind === 'buff') return `<div class="intent buff">${icon('stoke', 19)} +${move.strength} Str <span class="intent-label">${esc(move.label)}</span></div>`;
  if (move.kind === 'debuff') return `<div class="intent debuff">${icon('cold', 19)} <span class="intent-label">${esc(move.label)}</span></div>`;
  if (move.kind === 'summon') return `<div class="intent buff">${icon('choir', 19)} <span class="intent-label">${esc(move.label)}</span></div>`;
  return `<div class="intent charge">${icon('flame', 19)} <span class="intent-label">${esc(move.label)}</span></div>`;
}

function statusChips(entity, isPlayer = false) {
  const chips = [];
  const vuln = isPlayer ? entity.playerVulnerable : entity.vulnerable;
  const weak = isPlayer ? entity.playerWeak : entity.weak;
  if (entity.strength) chips.push(`<span class="status-chip strength">Strength ${entity.strength > 0 ? '+' : ''}${entity.strength}</span>`);
  if (vuln > 0) chips.push(`<span class="status-chip vulnerable">Vulnerable ${vuln}</span>`);
  if (weak > 0) chips.push(`<span class="status-chip weak">Weak ${weak}</span>`);
  if (!isPlayer && entity.burn > 0) chips.push(`<span class="status-chip burn">Burn ${entity.burn}</span>`);
  return `<div class="status-row">${chips.join('')}</div>`;
}

function hpBar(hp, maxHp) {
  const pct = Math.max(0, Math.min(100, (hp / maxHp) * 100));
  return `<div class="hpbar"><div class="fill" style="width:${pct}%"></div><div class="hptext">${hp} / ${maxHp}</div></div>`;
}

export function combatHtml(state) {
  const { run, combat } = state;
  const targeting = state.selectedCard !== null;
  const enemies = combat.enemies.map((enemy, i) => {
    const visualScale = Math.min(enemy.scale, 1.5);
    const size = Math.round(176 * visualScale);
    const h = Math.round(194 * visualScale);
    return `<div class="enemy ${enemy.alive ? '' : 'dead'} ${targeting && enemy.alive ? 'targetable' : ''} ${enemy.flash ? 'flash' : ''}" data-action="target-enemy" data-arg="${i}" id="enemy-${i}" style="width:${Math.max(196, size)}px">
      ${enemy.alive ? intentHtml(enemy) : ''}
      <div style="width:${size}px;height:${h}px;margin:0 auto">${enemyFigure(enemy.art, run.act).replace('class="enemy-art"', `class="enemy-art" style="width:${size}px;height:${h}px"`)}</div>
      ${enemy.block > 0 && enemy.alive ? `<div class="block-chip">🛡 ${enemy.block}</div>` : ''}
      <div class="name">${esc(enemy.name)}</div>
      ${hpBar(enemy.hp, enemy.maxHp)}
      ${statusChips(enemy)}
    </div>`;
  }).join('');

  const handCount = combat.hand.length;
  const hand = combat.hand.map((card, i) => {
    const mid = (handCount - 1) / 2;
    const rot = (i - mid) * 3.6;
    const lift = Math.abs(i - mid) * 5;
    const playable = cardCost(card) <= combat.energy && !combat.over;
    return cardHtml(card, {
      combat, run,
      unplayable: !playable,
      selected: state.selectedCard === i,
      style: `transform: rotate(${rot}deg) translateY(${lift}px); z-index: ${10 + i}`,
      action: 'hand-card', arg: i,
    });
  }).join('');

  const pips = Array.from({ length: 10 }, (_, i) =>
    `<div class="heat-pip ${i < combat.heat ? 'on' : ''} ${i >= 7 ? 'danger' : ''}"></div>`).join('');
  const bellResonant = isResonant(run, combat);
  const logLines = combat.log.slice(-7).map((line) => `<div>${esc(line)}</div>`).join('');

  return `
  <div class="turn-banner">Turn ${combat.turn} · ${targeting ? 'Choose a target — click an enemy (Esc to cancel)' : 'Play your cards, then End Turn'}</div>
  <div class="combat-log">${logLines}</div>
  <div class="battlefield">
    <div class="hero-side" id="hero">
      ${heroFigure()}
      ${combat.block > 0 ? `<div class="block-chip" style="bottom:64px">🛡 ${combat.block}</div>` : ''}
      <div class="hero-plate">
        <div class="name">The Cinderbound</div>
        ${hpBar(run.hp, run.maxHp)}
        ${statusChips(combat, true)}
      </div>
    </div>
    <div class="enemy-row">${enemies}</div>
  </div>
  <div class="heat-meter" title="Ember damage +${Math.floor(combat.heat / 2)} · Resonance at ${resonanceThreshold(run, combat)}+ Heat · 8+ Heat burns you at end of turn">
    <span style="color:#ffb37f">HEAT ${combat.heat}</span>
    <div class="heat-pips">${pips}</div>
    ${bellResonant ? '<span class="resonant">🔔 Resonant</span>' : `<span style="color:#8d97c4">Resonance at ${resonanceThreshold(run, combat)}</span>`}
    ${combat.heat >= 8 ? '<span class="heat-warn">⚠ will burn!</span>' : ''}
  </div>
  <div class="energy-orb"><div><div class="num">${combat.energy}</div><div class="lbl">ENERGY</div></div></div>
  <div class="pile draw-pile" data-action="open-deck" title="Draw pile"><div class="stack">${combat.drawPile.length}</div>Draw</div>
  <div class="pile discard-pile" title="Discard pile"><div class="stack">${combat.discard.length}</div>Discard</div>
  <div class="hand">${hand}</div>
  <button class="btn primary end-turn" data-action="end-turn" ${combat.over ? 'disabled' : ''}>End Turn ⏎</button>
  <div class="kbd-hint">Keys 1–${Math.min(9, handCount)} play cards · E / Enter ends turn · M map · D deck</div>`;
}

export function mapHtml(state, overlay = false) {
  const run = state.run;
  const map = run.map;
  const reach = new Set(reachableNodes(map).map(({ row, index }) => nodeKey(row, index)));
  const pos = (node) => ({ x: 90 + node.col * 170, y: 496 - node.row * 57 });
  let edges = '';
  map.rows.forEach((rowNodes, r) => {
    rowNodes.forEach((node) => {
      const from = pos(node);
      for (const nextIndex of node.next) {
        const to = pos(map.rows[r + 1][nextIndex]);
        const traveled = map.visited.includes(nodeKey(r, map.rows[r].indexOf(node)))
          && map.current && map.current.row === r + 1 && map.current.index === nextIndex;
        edges += `<line x1="${from.x}" y1="${from.y}" x2="${to.x}" y2="${to.y}" stroke="${traveled ? '#ffb37f' : 'rgba(122,138,214,0.4)'}" stroke-width="${traveled ? 4 : 2.5}" stroke-dasharray="${traveled ? '' : '5 6'}"/>`;
      }
    });
  });
  let nodes = '';
  map.rows.forEach((rowNodes, r) => {
    rowNodes.forEach((node, i) => {
      const { x, y } = pos(node);
      const isCurrent = map.current && map.current.row === r && map.current.index === i;
      const isReach = !overlay && reach.has(nodeKey(r, i));
      const kind = NODE_KINDS[node.kind];
      const showLabel = node.kind === 'boss' || isReach || isCurrent;
      nodes += `<div class="map-node kind-${node.kind} ${node.done ? 'done' : ''} ${isCurrent ? 'current' : ''} ${isReach ? 'reachable' : ''}"
        style="left:${x}px;top:${y}px" ${isReach ? `data-action="map-node" data-arg="${r}:${i}"` : ''}
        title="${kind.label}: ${kind.blurb}">${icon(kind.icon, node.kind === 'boss' ? 40 : 30)}${showLabel ? `<div class="node-label">${isCurrent ? 'You are here' : kind.label}</div>` : ''}</div>`;
    });
  });
  const legend = Object.values(NODE_KINDS).map((k) => `<div>${icon(k.icon, 20)} ${k.label}</div>`).join('');
  return `<div class="map-screen">
    <div class="map-title"><h2>${esc(ACTS[run.act].name)}</h2>
    <div class="sub">${overlay ? 'Your road so far — the boss waits at the top.' : 'Choose your next room. Every road ends at the boss.'}</div></div>
    <div class="map-hero-note"><b>The Cinderbound</b><br>♥ ${run.hp}/${run.maxHp} · ◉ ${run.gold} gold<br>Deck of ${run.deck.length} cards<br>${run.relics.length} relics · ${run.potions.length} potions<br><br>Elites and bosses guard relics. Rests heal or forge. The shop removes cards.</div>
    <div class="map-board">
      <svg class="map-edges" width="860" height="548">${edges}</svg>
      ${nodes}
    </div>
    <div class="map-legend">${legend}</div>
  </div>`;
}

export function rewardHtml(state) {
  const reward = state.reward;
  const cards = reward.cards.map((card, i) =>
    cardHtml(card, { static: true, action: 'reward-card', arg: i })).join('');
  return `<div class="panel-screen">
    <h2>Victory</h2>
    <div class="reward-line">
      <span class="gold">◉ +${reward.gold} gold</span>
      ${reward.potion ? `<span style="color:#e6ccff">🧪 ${esc(POTIONS[reward.potion].name)}${state.potionFull ? ' (belt full)' : ''}</span>` : ''}
    </div>
    ${reward.relic ? `<div class="relic-banner">${icon(RELICS[reward.relic].art, 38)}<div><b>${esc(RELICS[reward.relic].name)}</b><br>${esc(RELICS[reward.relic].text)}</div></div>` : ''}
    <div class="sub">Draft one card into your deck — this choice is the run.</div>
    <div class="choice-row">${cards}</div>
    <button class="btn" data-action="reward-skip">Skip — keep the deck lean</button>
  </div>`;
}

export function shopHtml(state) {
  const shop = state.shop;
  const run = state.run;
  const cards = shop.cards.map((entry, i) =>
    cardHtml(entry.card, { static: true, price: entry.price, sold: entry.sold, action: 'shop-card', arg: i })).join('');
  return `<div class="panel-screen">
    <h2>The Reliquary Merchant</h2>
    <div class="sub">"Ember, frost or bell, love? Everything here was someone's, once." · You carry ◉ ${run.gold}</div>
    <div class="choice-row" style="gap:22px">${cards}</div>
    <div style="display:flex;gap:16px;align-items:center;margin-top:18px">
      ${shop.relic ? `<button class="btn" data-action="shop-relic" ${shop.relic.sold || run.gold < shop.relic.price ? 'disabled' : ''}>${icon(RELICS[shop.relic.id].art, 18)} ${esc(RELICS[shop.relic.id].name)} — ${shop.relic.sold ? 'SOLD' : `${shop.relic.price} gold`}</button>` : ''}
      <button class="btn" data-action="shop-potion" ${shop.potion.sold || run.gold < shop.potion.price ? 'disabled' : ''}>🧪 ${esc(POTIONS[shop.potion.id].name)} — ${shop.potion.sold ? 'SOLD' : `${shop.potion.price} gold`}</button>
      <button class="btn" data-action="shop-remove" ${shop.removed || run.gold < shop.removePrice ? 'disabled' : ''}>✂ Remove a card — ${shop.removed ? 'done' : `${shop.removePrice} gold`}</button>
      <button class="btn primary" data-action="leave-room">Leave</button>
    </div>
    ${shop.relic ? `<div class="sub" style="font-size:15px">${esc(RELICS[shop.relic.id].name)}: ${esc(RELICS[shop.relic.id].text)}</div>` : ''}
  </div>`;
}

export function restHtml(state) {
  return `<div class="panel-screen">
    <h2>A Quiet Landing</h2>
    <div class="sub">A brazier still burns here, and a whetstone waits beside it. The bells are distant, for now.</div>
    <div style="display:flex;gap:20px">
      <button class="btn primary" data-action="rest-heal" style="font-size:19px;padding:16px 30px">Rest — heal ${Math.floor(state.run.maxHp * 0.3)} HP</button>
      <button class="btn" data-action="rest-forge" style="font-size:19px;padding:16px 30px">Forge — upgrade a card</button>
    </div>
    <div class="sub">♥ ${state.run.hp}/${state.run.maxHp}</div>
  </div>`;
}

export function eventHtml(state) {
  const event = state.event;
  if (state.eventResult) {
    return `<div class="panel-screen">
      <h2>${esc(event.title)}</h2>
      <div class="event-result">${esc(state.eventResult)}</div>
      <button class="btn primary" data-action="leave-room">Climb on</button>
    </div>`;
  }
  const choices = event.choices.map((choice, i) =>
    `<button class="event-choice" data-action="event-choice" data-arg="${i}"><b>${esc(choice.label)}</b><span>${esc(choice.detail)}</span></button>`).join('');
  return `<div class="panel-screen">
    <h2>${esc(event.title)}</h2>
    <div class="sub" style="max-width:720px">${esc(event.body)}</div>
    <div class="event-choices">${choices}</div>
  </div>`;
}

export function treasureHtml(state) {
  const relic = state.treasureRelic;
  return `<div class="panel-screen">
    <h2>A Sealed Reliquary</h2>
    <div class="sub">The lock was ice. Your palm was enough.</div>
    ${relic ? `<div class="relic-banner">${icon(RELICS[relic].art, 44)}<div><b>${esc(RELICS[relic].name)}</b><br>${esc(RELICS[relic].text)}</div></div>`
      : '<div class="sub">Empty — someone climbed before you. You take 60 gold in loose coin.</div>'}
    <button class="btn primary" data-action="leave-room">Take it and climb</button>
  </div>`;
}

export function endHtml(state) {
  const run = state.run;
  const victory = state.screen === 'victory';
  return `<div class="panel-screen">
    <div style="color:${victory ? '#ffb37f' : '#8d97c4'}">${icon(victory ? 'crown' : 'skull', 70)}</div>
    <h2>${victory ? 'The Cathedral Thaws' : 'The Flame Goes Out'}</h2>
    <div class="sub">${victory
      ? 'The Saint of the Last Ember kneels, and for the first time in a century, spring water runs down the cathedral steps. Your deck did that.'
      : `You fell on floor ${run.floors + 1} of ${ACTS[run.act].name}. The cathedral keeps your cards. Draft differently next time.`}</div>
    <div class="end-stats">
      <div><b>${run.floors}</b>floors climbed</div>
      <div><b>${run.elitesSlain}</b>elites slain</div>
      <div><b>${run.bossesSlain}</b>bosses slain</div>
      <div><b>${run.deck.length}</b>cards drafted</div>
      <div><b>${state.finalScore}</b>score</div>
    </div>
    <button class="btn primary big-start" data-action="back-to-title">New Run</button>
    <div class="seed-line">Seed was <b>${esc(run.seedText)}</b> — same seed, same cathedral.</div>
  </div>`;
}

export function overlayHtml(state) {
  if (state.overlay === 'map') {
    return `<div class="overlay" style="padding-top:60px">${mapHtml(state, true)}
      <button class="btn primary" data-action="close-overlay" style="position:absolute;bottom:26px;left:50%;transform:translateX(-50%)">Back</button></div>`;
  }
  if (state.overlay === 'deck' || state.overlay === 'forge' || state.overlay === 'remove') {
    const titles = { deck: `Your Deck (${state.run.deck.length})`, forge: 'Forge — choose a card to upgrade', remove: 'Choose a card to remove forever' };
    const cards = state.run.deck.map((card, i) => {
      const action = state.overlay === 'forge' && !card.upgraded ? 'forge-card'
        : state.overlay === 'remove' ? 'remove-card' : null;
      return cardHtml(card, { static: true, action, arg: i, unplayable: state.overlay === 'forge' && card.upgraded });
    }).join('');
    return `<div class="overlay"><h2>${titles[state.overlay]}</h2>
      <div class="deck-grid">${cards}</div>
      ${state.overlay === 'deck' ? '<button class="btn primary" data-action="close-overlay">Back</button>' : ''}
    </div>`;
  }
  return '';
}

export function archesSvg() {
  let arches = '';
  for (let i = 0; i < 5; i++) {
    const x = 60 + i * 290;
    arches += `<path d="M${x} 720 L${x} 240 Q${x} 90 ${x + 110} 40 Q${x + 220} 90 ${x + 220} 240 L${x + 220} 720" fill="none" stroke="rgba(140,160,230,0.20)" stroke-width="3"/>
    <path d="M${x + 26} 720 L${x + 26} 250 Q${x + 26} 118 ${x + 110} 74 Q${x + 194} 118 ${x + 194} 250 L${x + 194} 720" fill="rgba(120,150,255,0.045)" stroke="rgba(140,160,230,0.13)" stroke-width="2"/>`;
  }
  return `<svg class="arches" width="1280" height="720" viewBox="0 0 1280 720">${arches}</svg>`;
}
