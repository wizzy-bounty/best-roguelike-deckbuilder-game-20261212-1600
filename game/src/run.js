// Run state: the deck you are building, relics, gold, potions, and the
// between-fight machinery — rewards, the reliquary shop, rest sites and
// the small strange events of the cathedral.
import { starterDeck, rollCardChoices, rollCardReward, CARD_BY_ID } from './cards.js';
import { generateActMap } from './map.js';

export const RELICS = {
  'ember-locket': { name: 'Ember Locket', art: 'heart', text: 'Start each combat with 3 Heat.' },
  'wax-heart': { name: 'Wax Heart', art: 'wax', text: 'Gain 12 Max HP. Heal 12.' },
  'cracked-bell': { name: 'Cracked Bell', art: 'bell', text: 'Resonance needs 1 less Heat.' },
  'ashen-rosary': { name: 'Ashen Rosary', art: 'rosary', text: 'Heal 3 HP after each combat.' },
  'kiln-gloves': { name: 'Kiln Gloves', art: 'glove', text: 'Ember attacks deal 1 more damage.' },
  'rime-pendant': { name: 'Rime Pendant', art: 'shard', text: 'Venting Heat grants 1 Block per Heat.' },
  'choir-stole': { name: 'Choir Stole', art: 'choir', text: 'Draw 2 extra cards on turn 1.' },
  'greedy-censer': { name: 'Greedy Censer', art: 'coin', text: 'Gain 25% more gold.' },
  'iron-lectionary': { name: 'Iron Lectionary', art: 'book', text: 'Start each combat with 1 Strength.' },
  'frostbound-tome': { name: 'Frostbound Tome', art: 'book', text: 'Start each combat with 10 Block.' },
  'ember-seed': { name: 'Ember Seed', art: 'seed', text: 'First time Heat hits 10 each combat: +2 Energy, draw 2.' },
  'saints-fingerbone': { name: "Saint's Fingerbone", art: 'bone', text: 'Once, instead of dying, revive at half HP.' },
  'merchants-scale': { name: "Merchant's Scale", art: 'scale', text: 'Shop prices are 20% lower.' },
  'glass-rosary': { name: 'Glass Rosary', art: 'rosary', text: 'Card rewards offer 4 choices.' },
  'bell-founders-mark': { name: "Bellfounder's Mark", art: 'bell', text: 'Bell attacks deal 3 more damage.' },
  'bell-rope': { name: 'Bell Rope', art: 'rope', text: 'First Bell card each combat grants 1 Energy.' },
};

export function newRun(rng, seedText) {
  return {
    rng,
    seedText,
    hp: 80,
    maxHp: 80,
    gold: 99,
    deck: starterDeck(),
    relics: [],
    potions: ['ember-draught'],
    act: 0,
    map: generateActMap(rng, 0),
    floors: 0,
    elitesSlain: 0,
    bossesSlain: 0,
    fingerboneUsed: false,
    score: 0,
  };
}

export function gainRelic(run, relicId) {
  if (run.relics.includes(relicId)) return false;
  run.relics.push(relicId);
  if (relicId === 'wax-heart') {
    run.maxHp += 12;
    run.hp = Math.min(run.maxHp, run.hp + 12);
  }
  return true;
}

export function rollRelic(rng, run) {
  const pool = Object.keys(RELICS).filter((id) => !run.relics.includes(id));
  if (!pool.length) return null;
  return rng.pick(pool);
}

export function gainPotion(run, potionId) {
  if (run.potions.length >= 2) return false;
  run.potions.push(potionId);
  return true;
}

export function rollPotion(rng) {
  return rng.pick(['ember-draught', 'frost-tonic', 'bell-oil']);
}

export function combatRewards(rng, run, kind) {
  const goldBase = kind === 'boss' ? rng.int(80, 110) : kind === 'elite' ? rng.int(45, 65) : rng.int(14, 28);
  const gold = Math.round(goldBase * (run.relics.includes('greedy-censer') ? 1.25 : 1));
  const luck = kind === 'boss' ? 26 : kind === 'elite' ? 16 : 0;
  const choices = run.relics.includes('glass-rosary') ? 4 : 3;
  return {
    gold,
    cards: rollCardChoices(rng, choices, luck),
    relic: kind === 'elite' || kind === 'boss' ? rollRelic(rng, run) : null,
    potion: rng.chance(kind === 'fight' ? 0.35 : 0.6) ? rollPotion(rng) : null,
  };
}

export function shopStock(rng, run) {
  const discount = run.relics.includes('merchants-scale') ? 0.8 : 1;
  const price = (base) => Math.round(base * discount);
  const cards = rollCardChoices(rng, 5, 6).map((card) => ({
    card,
    price: price(CARD_BY_ID[card.id].rarity === 'rare' ? 150 : CARD_BY_ID[card.id].rarity === 'uncommon' ? 95 : 55),
    sold: false,
  }));
  const relic = rollRelic(rng, run);
  return {
    cards,
    relic: relic ? { id: relic, price: price(160), sold: false } : null,
    potion: { id: rollPotion(rng), price: price(50), sold: false },
    removePrice: price(75),
    removed: false,
  };
}

export const EVENTS = [
  {
    id: 'frozen-font',
    title: 'The Frozen Font',
    body: 'A baptismal font, frozen mid-ripple. Something bright is trapped under the ice, and the water remembers being warm.',
    choices: [
      { label: 'Melt the ice with your hands', detail: 'Lose 6 HP. Gain a random relic.', apply(run, rng) { run.hp = Math.max(1, run.hp - 6); const r = rollRelic(rng, run); if (r) gainRelic(run, r); return r ? `You pull the ${RELICS[r].name} from the meltwater.` : 'Only cold water. The font keeps its secret.'; } },
      { label: 'Drink the meltwater', detail: 'Heal 14 HP.', apply(run) { run.hp = Math.min(run.maxHp, run.hp + 14); return 'It tastes of snow and old hymns. You feel steadier.'; } },
      { label: 'Leave it frozen', detail: 'Nothing happens.', apply() { return 'Some doors stay shut. You climb on.'; } },
    ],
  },
  {
    id: 'bell-ringers-ghost',
    title: "The Bell-Ringer's Ghost",
    body: 'A translucent ringer still hauls on a rope that is not there. "One more toll," he whispers. "Help me finish the peal."',
    choices: [
      { label: 'Haul the rope with him', detail: 'Upgrade a random card.', apply(run, rng) { const plain = run.deck.filter((c) => !c.upgraded); if (!plain.length) return 'The bell tolls for a deck already perfect.'; const c = rng.pick(plain); c.upgraded = true; return `The toll forges your ${CARD_BY_ID[c.id].name} into something sharper.`; } },
      { label: 'Ask for his wages', detail: 'Gain 70 gold.', apply(run) { run.gold += 70; return 'He pays in coins older than the cathedral.'; } },
      { label: 'Walk past', detail: 'Nothing happens.', apply() { return 'The rope creaks behind you for a long time.'; } },
    ],
  },
  {
    id: 'ashen-confessional',
    title: 'The Ashen Confessional',
    body: 'Behind the lattice, something breathes. "Confess a card," it says, "and I will absolve you of it. Or confess gold, and I will teach you."',
    choices: [
      { label: 'Confess a card', detail: 'Remove a random card from your deck.', apply(run, rng) { if (run.deck.length <= 5) return 'Your deck is too thin to confess.'; const i = rng.int(0, run.deck.length - 1); const [gone] = run.deck.splice(i, 1); return `The ${CARD_BY_ID[gone.id].name} is absolved. It is gone.`; } },
      { label: 'Confess 50 gold', detail: 'Pay 50 gold. Add a rare card.', apply(run, rng) { if (run.gold < 50) return 'You cannot pay. The lattice goes silent.'; run.gold -= 50; const id = rollCardReward(rng, 60); run.deck.push({ id, upgraded: false }); return `A voice teaches you ${CARD_BY_ID[id].name}.`; } },
      { label: 'Confess nothing', detail: 'Nothing happens.', apply() { return 'The breathing stops. Or waits.'; } },
    ],
  },
  {
    id: 'candle-shrine',
    title: 'Shrine of a Thousand Candles',
    body: 'Every candle is lit, though no one tends them. The flames lean toward you like a congregation turning in its seats.',
    choices: [
      { label: 'Light one more', detail: 'Gain 8 Max HP.', apply(run) { run.maxHp += 8; run.hp += 8; return 'Your flame joins the thousand. You burn brighter.'; } },
      { label: 'Snuff a row', detail: 'Gain a potion and 40 gold.', apply(run, rng) { run.gold += 40; const p = rollPotion(rng); const got = gainPotion(run, p); return got ? 'Wax, coin, and a stoppered draught.' : 'Wax and coin; your belt has no room for more.'; } },
      { label: 'Bow and pass', detail: 'Heal 8 HP.', apply(run) { run.hp = Math.min(run.maxHp, run.hp + 8); return 'The warmth follows you up the stairs.'; } },
    ],
  },
  {
    id: 'drowned-choir',
    title: 'The Drowned Choir Loft',
    body: 'Sheet music floats on black water. The notes are legible, and they are not written for human throats.',
    choices: [
      { label: 'Sing the first page', detail: 'Lose 8 HP. Add two random cards.', apply(run, rng) { run.hp = Math.max(1, run.hp - 8); const a = rollCardReward(rng, 10); const b = rollCardReward(rng, 10); run.deck.push({ id: a, upgraded: false }, { id: b, upgraded: false }); return `Your throat burns, but ${CARD_BY_ID[a].name} and ${CARD_BY_ID[b].name} are yours.`; } },
      { label: 'Fish out the offering bowl', detail: 'Gain 90 gold.', apply(run) { run.gold += 90; return 'Coins, a ring, and something that was once a tooth.'; } },
      { label: 'Close the loft door', detail: 'Nothing happens.', apply() { return 'The water settles. The notes wait for another singer.'; } },
    ],
  },
  {
    id: 'frost-garden',
    title: 'The Frost Garden',
    body: 'Ice roses grow from the flagstones, each with a heart of trapped firelight. The gardener is a statue, or was.',
    choices: [
      { label: 'Pick a fire-rose', detail: 'Heal 18 HP.', apply(run) { run.hp = Math.min(run.maxHp, run.hp + 18); return 'It melts on your tongue like a remembered summer.'; } },
      { label: 'Prune the thorns', detail: 'Upgrade a random card. Lose 4 HP.', apply(run, rng) { run.hp = Math.max(1, run.hp - 4); const plain = run.deck.filter((c) => !c.upgraded); if (!plain.length) return 'Thorns, blood, and nothing left to sharpen.'; const c = rng.pick(plain); c.upgraded = true; return `Blood on the ice; your ${CARD_BY_ID[c.id].name} blooms.`; } },
      { label: 'Smell, do not touch', detail: 'Gain a potion.', apply(run, rng) { const p = rollPotion(rng); return gainPotion(run, p) ? 'A vial of rosewater, still warm.' : 'Your belt is full; the scent alone must do.'; } },
    ],
  },
];

export function finalScore(run, victory) {
  let score = run.floors * 12 + run.elitesSlain * 45 + run.bossesSlain * 120;
  score += run.deck.length * 3 + run.relics.length * 25;
  if (victory) score += 400 + run.hp * 4;
  return score;
}
