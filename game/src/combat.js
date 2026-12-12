// Combat engine: turns, Heat, intents and statuses. Pure state mutation —
// rendering and sound live elsewhere; every visual beat is pushed onto an
// events list the renderer replays as damage numbers and flashes.
import { CARD_BY_ID, cardCost, cardFx } from './cards.js';
import { rollIntent, intentDamage, makeEnemy } from './enemies.js';

export const MAX_HEAT = 10;
export const BASE_RESONANCE = 4;

export function resonanceThreshold(run, combat) {
  let t = BASE_RESONANCE;
  if (combat.powers.includes('bell-tower')) t -= 1;
  if (run.relics.includes('cracked-bell')) t -= 1;
  return Math.max(2, t);
}

export function isResonant(run, combat) {
  return combat.heat >= resonanceThreshold(run, combat);
}

export function emberBonus(run, combat) {
  let bonus = Math.floor(combat.heat / 2);
  if (combat.powers.includes('kindled-heart')) bonus *= 2;
  if (run.relics.includes('kiln-gloves')) bonus += 1;
  return bonus;
}

export function createCombat(rng, run, enemies) {
  const combat = {
    rng,
    enemies,
    drawPile: rng.shuffle(run.deck.map((c) => ({ ...c }))),
    hand: [],
    discard: [],
    exhausted: [],
    energy: 3,
    heat: 0,
    turn: 0,
    powers: [],
    strength: 0,
    block: 0,
    playerWeak: 0,
    playerVulnerable: 0,
    bellPlayed: false,
    ventedThisTurn: false,
    bellRopeUsed: false,
    emberSeedUsed: false,
    over: false,
    victory: false,
    log: [],
  };
  if (run.relics.includes('ember-locket')) combat.heat = 3;
  if (run.relics.includes('frostbound-tome')) combat.block = 10;
  if (run.relics.includes('iron-lectionary')) combat.strength = 1;
  for (const enemy of enemies) rollIntent(rng, enemy);
  return combat;
}

function log(combat, text) {
  combat.log.push(text);
  if (combat.log.length > 40) combat.log.shift();
}

export function drawCards(combat, count, events) {
  for (let i = 0; i < count; i++) {
    if (combat.hand.length >= 10) return;
    if (combat.drawPile.length === 0) {
      if (combat.discard.length === 0) return;
      combat.drawPile = combat.rng.shuffle(combat.discard);
      combat.discard = [];
      events.push({ type: 'shuffle' });
    }
    combat.hand.push(combat.drawPile.pop());
  }
}

export function gainHeat(run, combat, amount, events) {
  const before = combat.heat;
  combat.heat = Math.min(MAX_HEAT, combat.heat + amount);
  if (combat.heat !== before) events.push({ type: 'heat', heat: combat.heat });
  if (combat.heat >= MAX_HEAT && !combat.emberSeedUsed && run.relics.includes('ember-seed')) {
    combat.emberSeedUsed = true;
    combat.energy += 2;
    drawCards(combat, 2, events);
    log(combat, 'The Ember Seed bursts: +2 Energy, draw 2.');
    events.push({ type: 'relic', text: 'Ember Seed!' });
  }
}

export function ventHeat(run, combat, amount, events) {
  const vented = Math.min(combat.heat, amount);
  if (vented <= 0) return 0;
  combat.heat -= vented;
  events.push({ type: 'heat', heat: combat.heat });
  if (run.relics.includes('rime-pendant')) gainBlock(combat, vented, events);
  if (combat.powers.includes('frost-veil') && !combat.ventedThisTurn) {
    drawCards(combat, 1, events);
    log(combat, 'Frost Veil draws a card.');
  }
  combat.ventedThisTurn = true;
  return vented;
}

export function gainBlock(combat, amount, events) {
  if (amount <= 0) return;
  combat.block += amount;
  events.push({ type: 'block', target: 'player', amount });
}

export function damageEnemy(run, combat, enemy, raw, events) {
  if (!enemy.alive) return 0;
  let dmg = raw;
  if (enemy.vulnerable > 0) dmg = Math.floor(dmg * 1.5);
  const blocked = Math.min(enemy.block, dmg);
  enemy.block -= blocked;
  const dealt = dmg - blocked;
  enemy.hp -= dealt;
  enemy.flash = 1;
  events.push({ type: 'dmg', target: combat.enemies.indexOf(enemy), amount: dealt, blocked });
  if (enemy.hp <= 0 && enemy.alive) {
    enemy.alive = false;
    enemy.hp = 0;
    events.push({ type: 'death', target: combat.enemies.indexOf(enemy) });
    log(combat, `${enemy.name} crumbles.`);
  }
  checkVictory(combat, events);
  return dealt;
}

export function damagePlayer(run, combat, raw, events) {
  let dmg = raw;
  if (combat.playerVulnerable > 0) dmg = Math.floor(dmg * 1.5);
  const blocked = Math.min(combat.block, dmg);
  combat.block -= blocked;
  const dealt = dmg - blocked;
  run.hp -= dealt;
  events.push({ type: 'dmg', target: 'player', amount: dealt, blocked });
  if (run.hp <= 0) {
    if (run.relics.includes('saints-fingerbone') && !run.fingerboneUsed) {
      run.fingerboneUsed = true;
      run.hp = Math.floor(run.maxHp / 2);
      events.push({ type: 'relic', text: "Saint's Fingerbone!" });
      log(combat, "The Saint's Fingerbone snaps — you rise at half health.");
    } else {
      run.hp = 0;
      combat.over = true;
      combat.victory = false;
      events.push({ type: 'defeat' });
    }
  }
  return dealt;
}

function checkVictory(combat, events) {
  if (!combat.over && combat.enemies.every((e) => !e.alive)) {
    combat.over = true;
    combat.victory = true;
    events.push({ type: 'victory' });
  }
}

export function startPlayerTurn(run, combat, events) {
  combat.turn += 1;
  combat.block = 0;
  combat.energy = 3;
  combat.bellPlayed = false;
  combat.ventedThisTurn = false;
  if (combat.powers.includes('ashen-shroud')) gainBlock(combat, 4, events);
  if (combat.powers.includes('ember-crown') && combat.heat >= 6) combat.energy += 1;
  let draw = 5;
  if (combat.powers.includes('choir-of-one')) draw += 1;
  if (combat.turn === 1 && run.relics.includes('choir-stole')) draw += 2;
  drawCards(combat, draw, events);
  log(combat, `— Turn ${combat.turn} —`);
}

function attackDamage(run, combat, card, fx) {
  const base = CARD_BY_ID[card.id];
  let dmg = fx.dmg || 0;
  if (fx.dmgPerHeat) dmg += fx.dmgPerHeat * combat.heat;
  if (fx.dmgCold !== undefined && combat.heat <= 2) dmg = fx.dmgCold;
  dmg += combat.strength;
  if (base.element === 'ember') dmg += emberBonus(run, combat);
  if (base.element === 'bell' && run.relics.includes('bell-founders-mark')) dmg += 3;
  if (combat.playerWeak > 0) dmg = Math.floor(dmg * 0.75);
  return Math.max(0, dmg);
}

export function previewDamage(run, combat, card) {
  const fx = cardFx(card);
  if (fx.dmgAll !== undefined) {
    const base = CARD_BY_ID[card.id];
    let dmg = fx.dmgAll + combat.strength;
    if (base.element === 'ember') dmg += emberBonus(run, combat);
    if (base.element === 'bell' && run.relics.includes('bell-founders-mark')) dmg += 3;
    if (combat.playerWeak > 0) dmg = Math.floor(dmg * 0.75);
    return Math.max(0, dmg);
  }
  if (fx.dmg !== undefined) return attackDamage(run, combat, card, fx);
  return null;
}

export function canPlay(run, combat, card) {
  return !combat.over && cardCost(card) <= combat.energy;
}

export function playCard(run, combat, handIndex, targetIndex, events) {
  const card = combat.hand[handIndex];
  if (!card || !canPlay(run, combat, card)) return false;
  const base = CARD_BY_ID[card.id];
  const fx = cardFx(card);
  const target = targetIndex !== null && targetIndex !== undefined ? combat.enemies[targetIndex] : null;
  if (base.target === 'enemy' && (!target || !target.alive)) return false;

  combat.energy -= cardCost(card);
  combat.hand.splice(handIndex, 1);
  const bellResonant = isResonant(run, combat);
  log(combat, `You play ${base.name}${card.upgraded ? '+' : ''}.`);
  events.push({ type: 'play', element: base.element, target: targetIndex });

  if (base.element === 'bell') {
    if (!combat.bellPlayed && run.relics.includes('bell-rope') && !combat.bellRopeUsed) {
      combat.bellRopeUsed = true;
      combat.energy += 1;
      log(combat, 'The Bell Rope hums: +1 Energy.');
    }
    combat.bellPlayed = true;
    if (combat.powers.includes('bell-tower')) drawCards(combat, 1, events);
  }

  // Damage first, so Heat gained by the card does not boost itself.
  const hits = fx.hits || 1;
  if (fx.dmg !== undefined && target) {
    if (fx.stripBlock) target.block = 0;
    const dmg = attackDamage(run, combat, card, fx);
    for (let h = 0; h < hits && target.alive; h++) damageEnemy(run, combat, target, dmg, events);
    if (fx.echoDmg && combat.bellPlayed && target.alive) {
      damageEnemy(run, combat, target, fx.echoDmg + combat.strength, events);
    }
  }
  if (fx.dmgAll !== undefined) {
    const dmg = previewDamage(run, combat, card);
    const times = fx.resonanceRepeat && bellResonant ? 2 : 1;
    for (let t = 0; t < times; t++) {
      for (const enemy of combat.enemies) {
        if (enemy.alive) damageEnemy(run, combat, enemy, dmg, events);
      }
    }
  }
  if (target && target.alive) {
    if (fx.vulnerable) target.vulnerable += fx.vulnerable;
    if (fx.weak) target.weak += fx.weak;
    if (fx.burn) target.burn += fx.burn;
    if (fx.strengthDown) target.strength -= fx.strengthDown;
  }
  for (const enemy of combat.enemies) {
    if (!enemy.alive) continue;
    if (fx.vulnerableAll) enemy.vulnerable += fx.vulnerableAll;
    if (fx.weakAll) enemy.weak += fx.weakAll;
    if (fx.burnAll) enemy.burn += fx.burnAll;
  }
  if (fx.block) gainBlock(combat, fx.block, events);
  if (fx.blockPerHeat) gainBlock(combat, fx.blockPerHeat * combat.heat, events);
  if (fx.ventAllBlock) {
    const vented = ventHeat(run, combat, combat.heat, events);
    gainBlock(combat, vented * fx.ventAllBlock, events);
  }
  if (fx.vent) ventHeat(run, combat, fx.vent, events);
  if (fx.heat) gainHeat(run, combat, fx.heat, events);
  if (fx.energy) combat.energy += fx.energy;
  if (fx.resonanceEnergy && bellResonant) combat.energy += fx.resonanceEnergy;
  if (fx.draw) drawCards(combat, fx.draw, events);
  if (fx.resonanceDraw && bellResonant) drawCards(combat, fx.resonanceDraw, events);
  if (fx.heal) {
    const healed = Math.min(run.maxHp - run.hp, fx.heal);
    run.hp += healed;
    events.push({ type: 'heal', amount: healed });
  }
  if (fx.loseHp) {
    run.hp -= fx.loseHp;
    events.push({ type: 'dmg', target: 'player', amount: fx.loseHp, blocked: 0, self: true });
    if (run.hp <= 0) { run.hp = 0; combat.over = true; combat.victory = false; events.push({ type: 'defeat' }); }
  }
  if (fx.power) {
    combat.powers.push(fx.power);
    if (fx.power === 'strength') combat.strength += fx.strength || 0;
    events.push({ type: 'power', name: base.name });
  }

  if (base.type === 'power') {
    // Powers stay in play; they leave the deck for this fight.
  } else if (base.exhaust) {
    combat.exhausted.push(card);
  } else {
    combat.discard.push(card);
  }
  checkVictory(combat, events);
  return true;
}

export const POTIONS = {
  'ember-draught': { name: 'Ember Draught', art: 'flame', text: 'Deal 12 damage to ALL enemies. Gain 2 Heat.' },
  'frost-tonic': { name: 'Frost Tonic', art: 'shard', text: 'Gain 12 Block. Vent 3 Heat.' },
  'bell-oil': { name: 'Bell Oil', art: 'bell', text: 'Gain 2 Energy. Draw 2.' },
};

export function usePotion(run, combat, potionId, events) {
  if (combat.over) return false;
  log(combat, `You drink ${POTIONS[potionId].name}.`);
  events.push({ type: 'potion', id: potionId });
  if (potionId === 'ember-draught') {
    for (const enemy of combat.enemies) {
      if (enemy.alive) damageEnemy(run, combat, enemy, 12, events);
    }
    gainHeat(run, combat, 2, events);
  } else if (potionId === 'frost-tonic') {
    gainBlock(combat, 12, events);
    ventHeat(run, combat, 3, events);
  } else if (potionId === 'bell-oil') {
    combat.energy += 2;
    drawCards(combat, 2, events);
  }
  checkVictory(combat, events);
  return true;
}

export function endPlayerTurn(run, combat, events) {
  if (combat.over) return;
  // Heat debt: end the turn too hot and the fire collects.
  if (combat.heat >= 8 && !combat.powers.includes('ember-crown')) {
    const burn = combat.heat - 5;
    log(combat, `Your Heat (${combat.heat}) burns you for ${burn}.`);
    run.hp -= burn;
    events.push({ type: 'heatburn', amount: burn });
    if (run.hp <= 0) {
      run.hp = 0;
      combat.over = true;
      combat.victory = false;
      events.push({ type: 'defeat' });
      return;
    }
  }
  combat.discard.push(...combat.hand);
  combat.hand = [];
  if (combat.playerWeak > 0) combat.playerWeak -= 1;
  if (combat.playerVulnerable > 0) combat.playerVulnerable -= 1;

  // Enemy phase.
  for (const enemy of combat.enemies) {
    if (combat.over) return;
    if (!enemy.alive) continue;
    if (enemy.burn > 0) {
      const burnDmg = enemy.burn;
      enemy.burn -= 1;
      log(combat, `${enemy.name} burns for ${burnDmg}.`);
      enemy.hp -= burnDmg;
      enemy.flash = 1;
      events.push({ type: 'dmg', target: combat.enemies.indexOf(enemy), amount: burnDmg, blocked: 0, burn: true });
      if (enemy.hp <= 0) {
        enemy.alive = false;
        enemy.hp = 0;
        events.push({ type: 'death', target: combat.enemies.indexOf(enemy) });
        log(combat, `${enemy.name} crumbles.`);
        checkVictory(combat, events);
        continue;
      }
    }
    enemy.block = 0;
    const move = enemy.intent;
    events.push({ type: 'enemyAct', target: combat.enemies.indexOf(enemy), kind: move.kind });
    if (move.kind === 'attack') {
      const { dmg, hits } = intentDamage(enemy);
      log(combat, `${enemy.name} uses ${move.label} (${dmg}${hits > 1 ? `×${hits}` : ''}).`);
      for (let h = 0; h < hits && !combat.over; h++) damagePlayer(run, combat, dmg, events);
    } else if (move.kind === 'defend') {
      enemy.block += move.block;
      log(combat, `${enemy.name} gains ${move.block} Block.`);
      events.push({ type: 'block', target: combat.enemies.indexOf(enemy), amount: move.block });
    } else if (move.kind === 'buff') {
      enemy.strength += move.strength;
      log(combat, `${enemy.name} gains ${move.strength} Strength.`);
      events.push({ type: 'buff', target: combat.enemies.indexOf(enemy) });
    } else if (move.kind === 'debuff') {
      if (move.weak) combat.playerWeak += move.weak;
      if (move.vulnerable) combat.playerVulnerable += move.vulnerable;
      log(combat, `${enemy.name} uses ${move.label}.`);
      events.push({ type: 'debuff', target: 'player' });
    } else if (move.kind === 'summon') {
      const alive = combat.enemies.filter((e) => e.alive).length;
      if (alive < 3) {
        const add = makeEnemy(combat.rng, move.summon, run.act);
        rollIntent(combat.rng, add);
        combat.enemies.push(add);
        log(combat, `${enemy.name} calls a ${add.name}!`);
        events.push({ type: 'summon', target: combat.enemies.length - 1 });
      } else {
        enemy.block += 12;
        log(combat, `${enemy.name} shelters behind its choir.`);
      }
    } else if (move.kind === 'charge') {
      log(combat, `${enemy.name}: ${move.label}`);
      events.push({ type: 'charge', target: combat.enemies.indexOf(enemy) });
    }
    if (enemy.vulnerable > 0) enemy.vulnerable -= 1;
    if (enemy.weak > 0) enemy.weak -= 1;
    rollIntent(combat.rng, enemy);
  }
  if (!combat.over) startPlayerTurn(run, combat, events);
}
