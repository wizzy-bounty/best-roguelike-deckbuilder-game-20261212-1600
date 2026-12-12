// CINDERBOUND — boot, state machine and input. Screens: title, map,
// combat, reward, shop, rest, event, treasure, victory, defeat.
import { Rng, dailySeed, randomSeedWord } from './rng.js';
import { CARD_BY_ID } from './cards.js';
import { encounterFor, makeEnemy, rollIntent } from './enemies.js';
import { generateActMap, reachableNodes } from './map.js';
import {
  createCombat, startPlayerTurn, playCard, endPlayerTurn, usePotion, POTIONS,
} from './combat.js';
import {
  newRun, combatRewards, shopStock, gainRelic, rollRelic, gainPotion,
  EVENTS, finalScore,
} from './run.js';
import {
  hudHtml, titleHtml, combatHtml, mapHtml, rewardHtml, shopHtml, restHtml,
  eventHtml, treasureHtml, endHtml, overlayHtml, archesSvg,
} from './render.js';
import { Atmosphere, sfx, setMuted } from './fx.js';

const screenEl = document.getElementById('screen');
const stageEl = document.getElementById('stage');
const atmosphere = new Atmosphere(document.getElementById('atmosphere'));
document.getElementById('backdrop').innerHTML = archesSvg() + '<div class="floor"></div>';

const state = {
  screen: 'title',
  seedText: dailySeed(),
  run: null,
  combat: null,
  combatKind: 'fight',
  selectedCard: null,
  reward: null,
  potionFull: false,
  shop: null,
  event: null,
  eventResult: null,
  treasureRelic: null,
  overlay: null,
  muted: false,
  finalScore: 0,
  busy: false,
};

function fitStage() {
  const scale = Math.min(window.innerWidth / 1280, window.innerHeight / 720);
  stageEl.style.transform = `scale(${scale})`;
  atmosphere.resize();
}
window.addEventListener('resize', fitStage);
fitStage();

function render() {
  let html = '';
  if (state.screen !== 'title') html += hudHtml(state);
  if (state.screen === 'title') html += titleHtml(state);
  else if (state.screen === 'map') html += mapHtml(state);
  else if (state.screen === 'combat') html += combatHtml(state);
  else if (state.screen === 'reward') html += rewardHtml(state);
  else if (state.screen === 'shop') html += shopHtml(state);
  else if (state.screen === 'rest') html += restHtml(state);
  else if (state.screen === 'event') html += eventHtml(state);
  else if (state.screen === 'treasure') html += treasureHtml(state);
  else if (state.screen === 'victory' || state.screen === 'defeat') html += endHtml(state);
  html += overlayHtml(state);
  screenEl.innerHTML = html;
  atmosphere.heat = state.combat && state.screen === 'combat' ? state.combat.heat : 0;
}

function toast(text) {
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = text;
  stageEl.appendChild(el);
  setTimeout(() => el.remove(), 2100);
}

function floater(target, text, cls = '', delay = 0) {
  setTimeout(() => {
    const anchor = target === 'player'
      ? document.getElementById('hero')
      : document.getElementById(`enemy-${target}`);
    if (!anchor) return;
    const stageRect = stageEl.getBoundingClientRect();
    const rect = anchor.getBoundingClientRect();
    const scale = stageRect.width / 1280;
    const el = document.createElement('div');
    el.className = `floater ${cls}`;
    el.textContent = text;
    el.style.left = `${(rect.left - stageRect.left) / scale + rect.width / scale / 2 + (Math.random() * 36 - 18)}px`;
    el.style.top = `${(rect.top - stageRect.top) / scale + 66}px`;
    stageEl.appendChild(el);
    setTimeout(() => el.remove(), 1100);
  }, delay);
}

function replayEvents(events) {
  let delay = 0;
  for (const event of events) {
    if (event.type === 'dmg') {
      const label = event.amount > 0 ? `-${event.amount}` : 'Blocked';
      floater(event.target, label, event.target === 'player' ? 'hurt' : event.burn ? 'burn' : '', delay);
      if (event.target === 'player' && event.amount > 0) {
        const v = document.createElement('div');
        v.className = 'vignette-hurt';
        stageEl.appendChild(v);
        setTimeout(() => v.remove(), 650);
        sfx.hurt();
      } else if (event.amount > 0) sfx.hit();
      else sfx.block();
      delay += 150;
    } else if (event.type === 'block') {
      floater(event.target, `🛡 +${event.amount}`, 'block', delay);
      delay += 110;
    } else if (event.type === 'heal' && event.amount > 0) {
      floater('player', `+${event.amount} HP`, 'heal', delay);
      delay += 110;
    } else if (event.type === 'heatburn') {
      floater('player', `🔥 -${event.amount}`, 'burn', delay);
      sfx.hurt();
      delay += 200;
    } else if (event.type === 'play') {
      sfx.play(event.element);
    } else if (event.type === 'death') {
      sfx.death();
      delay += 160;
    } else if (event.type === 'relic') {
      toast(event.text);
    } else if (event.type === 'power') {
      toast(`Power: ${event.name}`);
    }
  }
  return delay;
}

function afterCombatEvents(events) {
  render();
  const wait = replayEvents(events);
  setTimeout(() => {
    if (state.combat) for (const e of state.combat.enemies) e.flash = 0;
    if (state.screen === 'combat') render();
  }, Math.max(240, wait));
  if (state.combat && state.combat.over) {
    state.busy = true;
    setTimeout(() => {
      state.busy = false;
      if (state.combat.victory) onCombatVictory();
      else onDefeat();
    }, wait + 750);
  }
}

function startRun(seedText) {
  const rng = new Rng(seedText);
  state.run = newRun(rng, seedText);
  state.combat = null;
  state.overlay = null;
  state.screen = 'map';
  sfx.click();
  render();
}

function enterRoom(kind) {
  const run = state.run;
  run.floors += 1;
  state.combatKind = kind;
  if (kind === 'fight' || kind === 'elite' || kind === 'boss') {
    const enemies = encounterFor(run.rng, run.act, kind);
    state.combat = createCombat(run.rng, run, enemies);
    state.selectedCard = null;
    state.screen = 'combat';
    const events = [];
    startPlayerTurn(run, state.combat, events);
    render();
    replayEvents(events);
  } else if (kind === 'rest') {
    state.screen = 'rest';
    render();
  } else if (kind === 'shop') {
    state.shop = shopStock(run.rng, run);
    state.screen = 'shop';
    render();
  } else if (kind === 'event') {
    state.event = run.rng.pick(EVENTS);
    state.eventResult = null;
    state.screen = 'event';
    render();
  } else if (kind === 'treasure') {
    state.treasureRelic = rollRelic(run.rng, run);
    if (state.treasureRelic) gainRelic(run, state.treasureRelic);
    else run.gold += 60;
    state.screen = 'treasure';
    sfx.coin();
    render();
  }
}

function leaveRoom() {
  const run = state.run;
  state.combat = null;
  state.overlay = null;
  if (state.combatKind === 'boss') {
    run.bossesSlain += 1;
    if (run.act >= 2) {
      state.finalScore = finalScore(run, true);
      state.screen = 'victory';
      sfx.victory();
      render();
      return;
    }
    run.act += 1;
    run.map = generateActMap(run.rng, run.act);
    run.hp = Math.min(run.maxHp, run.hp + Math.floor(run.maxHp * 0.25));
    toast(`Act ${run.act + 1} — you recover some strength.`);
  }
  state.screen = 'map';
  render();
}

function onCombatVictory() {
  const run = state.run;
  if (state.combatKind === 'elite') run.elitesSlain += 1;
  if (run.relics.includes('ashen-rosary')) run.hp = Math.min(run.maxHp, run.hp + 3);
  const reward = combatRewards(run.rng, run, state.combatKind);
  run.gold += reward.gold;
  state.potionFull = false;
  if (reward.potion) state.potionFull = !gainPotion(run, reward.potion);
  if (reward.relic) gainRelic(run, reward.relic);
  state.reward = reward;
  state.screen = 'reward';
  sfx.victory();
  render();
}

function onDefeat() {
  state.finalScore = finalScore(state.run, false);
  state.screen = 'defeat';
  sfx.defeat();
  render();
}

function tryPlayCard(handIndex) {
  if (state.busy || state.screen !== 'combat' || !state.combat || state.combat.over) return;
  const card = state.combat.hand[handIndex];
  if (!card) return;
  const base = CARD_BY_ID[card.id];
  if (base.target === 'enemy') {
    const alive = state.combat.enemies.filter((e) => e.alive);
    if (alive.length === 1) {
      doPlay(handIndex, state.combat.enemies.indexOf(alive[0]));
    } else {
      state.selectedCard = state.selectedCard === handIndex ? null : handIndex;
      sfx.click();
      render();
    }
  } else {
    doPlay(handIndex, null);
  }
}

function doPlay(handIndex, targetIndex) {
  const events = [];
  const ok = playCard(state.run, state.combat, handIndex, targetIndex, events);
  state.selectedCard = null;
  if (ok) afterCombatEvents(events);
  else render();
}

const actions = {
  'start-run': () => {
    const input = document.getElementById('seed-input');
    const seed = (input && input.value.trim()) || randomSeedWord(new Rng(Date.now()));
    state.seedText = seed;
    startRun(seed);
  },
  'back-to-title': () => {
    state.screen = 'title';
    state.run = null;
    state.combat = null;
    state.seedText = randomSeedWord(new Rng(Date.now()));
    render();
  },
  'toggle-mute': () => {
    state.muted = !state.muted;
    setMuted(state.muted);
    render();
  },
  'open-deck': () => { if (state.run) { state.overlay = 'deck'; sfx.click(); render(); } },
  'open-map': () => { if (state.run && state.screen !== 'map') { state.overlay = 'map'; sfx.click(); render(); } },
  'close-overlay': () => { state.overlay = null; render(); },
  'map-node': (arg) => {
    const [row, index] = arg.split(':').map(Number);
    const map = state.run.map;
    const reach = reachableNodes(map).some((n) => n.row === row && n.index === index);
    if (!reach) return;
    map.current = { row, index };
    map.visited.push(`${row}:${index}`);
    map.rows[row][index].done = true;
    sfx.click();
    enterRoom(map.rows[row][index].kind);
  },
  'hand-card': (arg) => tryPlayCard(Number(arg)),
  'target-enemy': (arg) => {
    if (state.selectedCard === null) return;
    doPlay(state.selectedCard, Number(arg));
  },
  'end-turn': () => {
    if (state.busy || !state.combat || state.combat.over) return;
    state.selectedCard = null;
    const events = [];
    endPlayerTurn(state.run, state.combat, events);
    afterCombatEvents(events);
  },
  'potion': (arg) => {
    if (state.screen !== 'combat' || !state.combat || state.busy) return;
    const potionId = state.run.potions[Number(arg)];
    if (!potionId) return;
    state.run.potions.splice(Number(arg), 1);
    const events = [];
    usePotion(state.run, state.combat, potionId, events);
    afterCombatEvents(events);
  },
  'reward-card': (arg) => {
    const card = state.reward.cards[Number(arg)];
    if (card) state.run.deck.push({ ...card });
    sfx.coin();
    leaveRoom();
  },
  'reward-skip': () => leaveRoom(),
  'leave-room': () => leaveRoom(),
  'rest-heal': () => {
    const run = state.run;
    run.hp = Math.min(run.maxHp, run.hp + Math.floor(run.maxHp * 0.3));
    sfx.coin();
    leaveRoom();
  },
  'rest-forge': () => { state.overlay = 'forge'; render(); },
  'forge-card': (arg) => {
    const card = state.run.deck[Number(arg)];
    if (card && !card.upgraded) card.upgraded = true;
    state.overlay = null;
    sfx.coin();
    leaveRoom();
  },
  'shop-card': (arg) => {
    const entry = state.shop.cards[Number(arg)];
    if (!entry || entry.sold || state.run.gold < entry.price) return;
    state.run.gold -= entry.price;
    entry.sold = true;
    state.run.deck.push({ ...entry.card });
    sfx.coin();
    render();
  },
  'shop-relic': () => {
    const entry = state.shop.relic;
    if (!entry || entry.sold || state.run.gold < entry.price) return;
    state.run.gold -= entry.price;
    entry.sold = true;
    gainRelic(state.run, entry.id);
    sfx.coin();
    render();
  },
  'shop-potion': () => {
    const entry = state.shop.potion;
    if (!entry || entry.sold || state.run.gold < entry.price) return;
    if (!gainPotion(state.run, entry.id)) { toast('Potion belt full'); return; }
    state.run.gold -= entry.price;
    entry.sold = true;
    sfx.coin();
    render();
  },
  'shop-remove': () => {
    if (state.shop.removed || state.run.gold < state.shop.removePrice) return;
    state.overlay = 'remove';
    render();
  },
  'remove-card': (arg) => {
    state.run.deck.splice(Number(arg), 1);
    state.run.gold -= state.shop.removePrice;
    state.shop.removed = true;
    state.overlay = null;
    sfx.coin();
    render();
  },
  'event-choice': (arg) => {
    const choice = state.event.choices[Number(arg)];
    state.eventResult = choice.apply(state.run, state.run.rng);
    sfx.click();
    render();
  },
};

screenEl.addEventListener('click', (event) => {
  const el = event.target.closest('[data-action]');
  if (!el) {
    if (state.selectedCard !== null) { state.selectedCard = null; render(); }
    return;
  }
  const handler = actions[el.dataset.action];
  if (handler) handler(el.dataset.arg);
});

window.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    if (state.overlay) { state.overlay = null; render(); }
    else if (state.selectedCard !== null) { state.selectedCard = null; render(); }
    return;
  }
  if (state.screen === 'title' && event.key === 'Enter') { actions['start-run'](); return; }
  if (!state.run) return;
  const key = event.key.toLowerCase();
  if (key === 'm' && state.screen !== 'map') { state.overlay = state.overlay === 'map' ? null : 'map'; render(); return; }
  if (key === 'd') { state.overlay = state.overlay === 'deck' ? null : 'deck'; render(); return; }
  if (state.screen !== 'combat' || state.overlay) return;
  if (key === 'e' || event.key === 'Enter' || event.key === ' ') {
    event.preventDefault();
    actions['end-turn']();
  } else if (/^[1-9]$/.test(key)) {
    tryPlayCard(Number(key) - 1);
  }
});

// ---- Screenshot staging: ?shot=1..4 renders real game states for the dossier.
function stageShot(shot) {
  const rng = new Rng('cinderbound-cover');
  state.run = newRun(rng, 'cinderbound-cover');
  const run = state.run;
  if (shot === 1) {
    run.act = 1; run.floors = 11; run.hp = 54; run.gold = 173;
    run.deck.push(
      { id: 'heart-of-coals', upgraded: false }, { id: 'pyre-dance', upgraded: false },
      { id: 'carillon', upgraded: false }, { id: 'rime-wall', upgraded: true },
      { id: 'echo-strike', upgraded: false }, { id: 'stoke', upgraded: false },
    );
    run.relics = ['ember-locket', 'cracked-bell', 'kiln-gloves'];
    run.potions = ['frost-tonic', 'bell-oil'];
    const knight = makeEnemy(rng, 'bell-knight', 1);
    const ghost = makeEnemy(rng, 'choir-ghost', 1);
    knight.hp = 34;
    ghost.hp = 19; ghost.vulnerable = 2; ghost.burn = 3;
    state.combat = createCombat(rng, run, [knight, ghost]);
    knight.intent = { kind: 'attack', dmg: 17, label: 'Grand Peal' };
    ghost.intent = { kind: 'attack', dmg: 3, hits: 3, label: 'Arpeggio' };
    const combat = state.combat;
    combat.turn = 4; combat.heat = 6; combat.energy = 3; combat.block = 9; combat.strength = 1;
    combat.hand = [
      { id: 'heart-of-coals', upgraded: false },
      { id: 'toll', upgraded: false },
      { id: 'frost-guard', upgraded: true },
      { id: 'pyre-dance', upgraded: false },
      { id: 'carillon', upgraded: false },
    ];
    combat.discard = run.deck.slice(0, 4);
    combat.drawPile = run.deck.slice(0, 7);
    combat.log = ['— Turn 4 —', 'You play Stoke.', 'Bell Knight gains 14 Block.', 'Choir Ghost uses Discordant Note.'];
    state.screen = 'combat';
  } else if (shot === 2) {
    run.act = 1; run.floors = 13; run.hp = 47; run.gold = 142;
    run.deck.push(
      { id: 'kiln-swing', upgraded: true }, { id: 'pyre-dance', upgraded: false },
      { id: 'rime-wall', upgraded: false }, { id: 'echo-strike', upgraded: false },
      { id: 'stoke', upgraded: false }, { id: 'brace', upgraded: true },
    );
    run.map = generateActMap(rng, 1);
    run.relics = ['ember-locket', 'ashen-rosary', 'glass-rosary'];
    // Walk a plausible road to row 4 so the map shows progress.
    let index = 0;
    for (let row = 0; row <= 4; row++) {
      const node = run.map.rows[row][index];
      node.done = true;
      run.map.visited.push(`${row}:${index}`);
      run.map.current = { row, index };
      if (row < 4) index = node.next[0];
    }
    state.screen = 'map';
  } else if (shot === 3) {
    run.act = 0; run.floors = 5; run.hp = 61; run.gold = 214;
    run.relics = ['ember-locket'];
    gainRelic(run, 'ember-seed');
    state.reward = {
      gold: 57,
      cards: [
        { id: 'wildfire', upgraded: false },
        { id: 'bell-tower', upgraded: false },
        { id: 'absolute-zero', upgraded: false },
      ],
      relic: 'ember-seed',
      potion: 'ember-draught',
    };
    state.screen = 'reward';
  } else if (shot === 4) {
    run.act = 2; run.floors = 26; run.hp = 38; run.maxHp = 84; run.gold = 96;
    run.deck.push(
      { id: 'wildfire', upgraded: true }, { id: 'ember-crown', upgraded: false },
      { id: 'deep-freeze', upgraded: false }, { id: 'carillon', upgraded: false },
    );
    run.relics = ['ember-locket', 'cracked-bell', 'kiln-gloves', 'ember-seed', 'choir-stole', 'saints-fingerbone'];
    run.potions = ['ember-draught'];
    const saint = makeEnemy(rng, 'saint-of-the-last-ember', 2);
    saint.hp = 164; saint.vulnerable = 1; saint.burn = 5; saint.strength = 2;
    state.combat = createCombat(rng, run, [saint]);
    saint.intent = { kind: 'attack', dmg: 30, label: 'Final Conflagration' };
    const combat = state.combat;
    combat.turn = 7; combat.heat = 9; combat.energy = 4; combat.block = 12; combat.strength = 2;
    combat.powers = ['kindled-heart'];
    combat.hand = [
      { id: 'wildfire', upgraded: true },
      { id: 'deep-freeze', upgraded: false },
      { id: 'heart-of-coals', upgraded: true },
      { id: 'peal', upgraded: false },
      { id: 'carillon', upgraded: false },
    ];
    combat.discard = run.deck.slice(0, 6);
    combat.drawPile = run.deck.slice(0, 5);
    combat.log = ['— Turn 7 —', 'Saint of the Last Ember: The Last Ember Flares…', 'Your Heat is 9. Vent it, or burn.'];
    state.screen = 'combat';
    state.combatKind = 'boss';
  }
  render();
}

const params = new URLSearchParams(window.location.search);
const shot = Number(params.get('shot') || 0);
if (shot >= 1 && shot <= 4) stageShot(shot);
else render();

window.__cinderbound = state;
