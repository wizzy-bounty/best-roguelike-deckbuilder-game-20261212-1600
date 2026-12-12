// The card pool of CINDERBOUND. Three elements share one deck:
//   Ember cards raise your Heat and hit harder the hotter you burn.
//   Frost cards vent Heat away and turn it into Block.
//   Bell cards resonate: stronger while your Heat is 4 or more.
// fx is a small effect vocabulary that combat.js interprets; `up` holds the
// upgraded numbers a rest site can forge into the card.

export const ELEMENTS = {
  ember: { label: 'Ember', color: '#ff7a3c' },
  frost: { label: 'Frost', color: '#6fd8ff' },
  bell: { label: 'Bell', color: '#ffd166' },
  neutral: { label: 'Ash', color: '#c9c2d8' },
};

export const CARDS = [
  // ---- starter ----
  { id: 'spark-strike', name: 'Spark Strike', cost: 1, type: 'attack', element: 'ember', rarity: 'starter', target: 'enemy', art: 'flame',
    fx: { dmg: 7, heat: 1 }, up: { dmg: 10 }, text: 'Deal {dmg} damage. Gain 1 Heat.' },
  { id: 'frost-guard', name: 'Frost Guard', cost: 1, type: 'skill', element: 'frost', rarity: 'starter', target: 'none', art: 'shard',
    fx: { block: 6, vent: 1 }, up: { block: 9 }, text: 'Gain {block} Block. Vent 1 Heat.' },
  { id: 'toll', name: 'Toll', cost: 1, type: 'skill', element: 'bell', rarity: 'starter', target: 'none', art: 'bell',
    fx: { draw: 2, resonanceEnergy: 1 }, up: { draw: 3 }, text: 'Draw {draw}. Resonance: gain 1 Energy.' },

  // ---- ember ----
  { id: 'ash-dart', name: 'Ash Dart', cost: 0, type: 'attack', element: 'ember', rarity: 'common', target: 'enemy', art: 'dart',
    fx: { dmg: 3, heat: 1 }, up: { dmg: 5 }, text: 'Deal {dmg} damage. Gain 1 Heat.' },
  { id: 'cinder-lash', name: 'Cinder Lash', cost: 1, type: 'attack', element: 'ember', rarity: 'common', target: 'enemy', art: 'lash',
    fx: { dmg: 5, hits: 2, heat: 1 }, up: { dmg: 7 }, text: 'Deal {dmg} damage twice. Gain 1 Heat.' },
  { id: 'kiln-swing', name: 'Kiln Swing', cost: 2, type: 'attack', element: 'ember', rarity: 'common', target: 'enemy', art: 'hammer',
    fx: { dmg: 15, heat: 2 }, up: { dmg: 19 }, text: 'Deal {dmg} damage. Gain 2 Heat.' },
  { id: 'brand-of-dawn', name: 'Brand of Dawn', cost: 1, type: 'attack', element: 'ember', rarity: 'common', target: 'enemy', art: 'brand',
    fx: { dmg: 7, vulnerable: 1, heat: 1 }, up: { dmg: 9, vulnerable: 2 }, text: 'Deal {dmg} damage. Apply {vulnerable} Vulnerable. Gain 1 Heat.' },
  { id: 'stoke', name: 'Stoke', cost: 0, type: 'skill', element: 'ember', rarity: 'common', target: 'none', art: 'stoke',
    fx: { heat: 3, draw: 1 }, up: { heat: 4, draw: 2 }, text: 'Gain {heat} Heat. Draw {draw}.' },
  { id: 'pyre-dance', name: 'Pyre Dance', cost: 1, type: 'attack', element: 'ember', rarity: 'uncommon', target: 'all', art: 'pyre',
    fx: { dmgAll: 5, heat: 1 }, up: { dmgAll: 8 }, text: 'Deal {dmgAll} damage to ALL enemies. Gain 1 Heat.' },
  { id: 'slag-hammer', name: 'Slag Hammer', cost: 2, type: 'attack', element: 'ember', rarity: 'uncommon', target: 'enemy', art: 'hammer',
    fx: { dmg: 10, burn: 3, heat: 1 }, up: { dmg: 13, burn: 4 }, text: 'Deal {dmg} damage. Apply {burn} Burn. Gain 1 Heat.' },
  { id: 'heart-of-coals', name: 'Heart of Coals', cost: 1, type: 'attack', element: 'ember', rarity: 'uncommon', target: 'enemy', art: 'heart',
    fx: { dmgPerHeat: 2, dmg: 4, heat: 1 }, up: { dmgPerHeat: 3 }, text: 'Deal {dmg} damage plus {dmgPerHeat} per Heat. Gain 1 Heat.' },
  { id: 'molten-arc', name: 'Molten Arc', cost: 2, type: 'attack', element: 'ember', rarity: 'uncommon', target: 'enemy', art: 'arc',
    fx: { dmg: 8, draw: 1, heat: 2 }, up: { dmg: 11, draw: 2 }, text: 'Deal {dmg} damage. Draw {draw}. Gain 2 Heat.' },
  { id: 'second-skin', name: 'Second Skin of Ash', cost: 1, type: 'skill', element: 'ember', rarity: 'uncommon', target: 'none', art: 'skin',
    fx: { blockPerHeat: 1, block: 4 }, up: { block: 7 }, text: 'Gain {block} Block plus 1 per Heat.' },
  { id: 'kindled-heart', name: 'Kindled Heart', cost: 1, type: 'power', element: 'ember', rarity: 'uncommon', target: 'none', art: 'heart',
    fx: { power: 'kindled-heart' }, up: { cost: 0 }, text: 'Power. Your Ember damage bonus from Heat is doubled.' },
  { id: 'wildfire', name: 'Wildfire', cost: 3, type: 'attack', element: 'ember', rarity: 'rare', target: 'all', art: 'wildfire',
    fx: { dmgAll: 18, heat: 3 }, up: { dmgAll: 24 }, text: 'Deal {dmgAll} damage to ALL enemies. Gain 3 Heat.' },
  { id: 'ember-crown', name: 'Ember Crown', cost: 2, type: 'power', element: 'ember', rarity: 'rare', target: 'none', art: 'crown',
    fx: { power: 'ember-crown' }, up: { cost: 1 }, text: 'Power. Heat never burns you. At 6+ Heat, gain 1 Energy each turn.' },
  { id: 'cinderstorm', name: 'Cinderstorm', cost: 2, type: 'attack', element: 'ember', rarity: 'rare', target: 'all', art: 'storm',
    fx: { dmgAll: 7, burnAll: 2, heat: 2 }, up: { dmgAll: 10 }, text: 'Deal {dmgAll} damage and apply 2 Burn to ALL enemies. Gain 2 Heat.' },

  // ---- frost ----
  { id: 'rime-wall', name: 'Rime Wall', cost: 2, type: 'skill', element: 'frost', rarity: 'common', target: 'none', art: 'wall',
    fx: { block: 13, vent: 2 }, up: { block: 17 }, text: 'Gain {block} Block. Vent 2 Heat.' },
  { id: 'sleet-step', name: 'Sleet Step', cost: 1, type: 'skill', element: 'frost', rarity: 'common', target: 'none', art: 'step',
    fx: { block: 6, draw: 1, vent: 1 }, up: { block: 9 }, text: 'Gain {block} Block. Draw 1. Vent 1 Heat.' },
  { id: 'glacier-palm', name: 'Glacier Palm', cost: 1, type: 'attack', element: 'frost', rarity: 'common', target: 'enemy', art: 'palm',
    fx: { dmg: 5, weak: 1, vent: 1 }, up: { dmg: 7, weak: 2 }, text: 'Deal {dmg} damage. Apply {weak} Weak. Vent 1 Heat.' },
  { id: 'ice-lance', name: 'Ice Lance', cost: 1, type: 'attack', element: 'frost', rarity: 'uncommon', target: 'enemy', art: 'lance',
    fx: { dmg: 5, dmgCold: 9, vent: 1 }, up: { dmgCold: 13 }, text: 'Deal {dmgCold} damage if your Heat is 2 or less, else {dmg}. Vent 1 Heat.' },
  { id: 'deep-freeze', name: 'Deep Freeze', cost: 2, type: 'skill', element: 'frost', rarity: 'uncommon', target: 'none', art: 'freeze',
    fx: { ventAllBlock: 3 }, up: { ventAllBlock: 4 }, text: 'Vent ALL Heat. Gain {ventAllBlock} Block per Heat vented.' },
  { id: 'numbing-cold', name: 'Numbing Cold', cost: 1, type: 'skill', element: 'frost', rarity: 'uncommon', target: 'enemy', art: 'cold',
    fx: { strengthDown: 2, vent: 1 }, up: { strengthDown: 3 }, text: 'Enemy loses {strengthDown} Strength. Vent 1 Heat.' },
  { id: 'frost-veil', name: 'Frost Veil', cost: 1, type: 'power', element: 'frost', rarity: 'uncommon', target: 'none', art: 'veil',
    fx: { power: 'frost-veil' }, up: { cost: 0 }, text: 'Power. The first time you vent Heat each turn, draw 1.' },
  { id: 'winter-choir', name: 'Winter Choir', cost: 2, type: 'skill', element: 'frost', rarity: 'rare', target: 'all', art: 'choir',
    fx: { block: 10, weakAll: 1, vent: 2 }, up: { block: 14, weakAll: 2 }, text: 'Gain {block} Block. Apply {weakAll} Weak to ALL enemies. Vent 2 Heat.' },
  { id: 'absolute-zero', name: 'Absolute Zero', cost: 3, type: 'attack', element: 'frost', rarity: 'rare', target: 'all', art: 'zero',
    fx: { dmgAll: 12, weakAll: 2, vent: 3 }, up: { dmgAll: 16 }, text: 'Deal {dmgAll} damage and apply 2 Weak to ALL enemies. Vent 3 Heat.' },

  // ---- bell ----
  { id: 'peal', name: 'Peal', cost: 0, type: 'skill', element: 'bell', rarity: 'uncommon', target: 'none', art: 'peal',
    fx: { energy: 1, resonanceDraw: 1 }, up: { resonanceDraw: 2 }, text: 'Gain 1 Energy. Resonance: draw {resonanceDraw}.' },
  { id: 'dirge', name: 'Dirge', cost: 1, type: 'skill', element: 'bell', rarity: 'uncommon', target: 'all', art: 'dirge', exhaust: true,
    fx: { vulnerableAll: 2 }, up: { vulnerableAll: 3 }, text: 'Apply {vulnerableAll} Vulnerable to ALL enemies. Exhaust.' },
  { id: 'echo-strike', name: 'Echo Strike', cost: 1, type: 'attack', element: 'bell', rarity: 'uncommon', target: 'enemy', art: 'echo',
    fx: { dmg: 6, echoDmg: 6 }, up: { dmg: 8, echoDmg: 8 }, text: 'Deal {dmg} damage. If you played a Bell card this turn, deal {echoDmg} more.' },
  { id: 'vespers', name: 'Vespers', cost: 1, type: 'skill', element: 'bell', rarity: 'common', target: 'none', art: 'vesper', exhaust: true,
    fx: { heal: 5 }, up: { heal: 8 }, text: 'Heal {heal} HP. Exhaust.' },
  { id: 'carillon', name: 'Carillon', cost: 2, type: 'attack', element: 'bell', rarity: 'rare', target: 'all', art: 'carillon',
    fx: { dmgAll: 6, resonanceRepeat: true }, up: { dmgAll: 8 }, text: 'Deal {dmgAll} damage to ALL enemies. Resonance: do it again.' },
  { id: 'bell-tower', name: 'Bell Tower', cost: 2, type: 'power', element: 'bell', rarity: 'rare', target: 'none', art: 'tower',
    fx: { power: 'bell-tower' }, up: { cost: 1 }, text: 'Power. Bell cards draw 1 extra card. Resonance needs only 3 Heat.' },
  { id: 'choir-of-one', name: 'Choir of One', cost: 2, type: 'power', element: 'bell', rarity: 'rare', target: 'none', art: 'choir',
    fx: { power: 'choir-of-one' }, up: { cost: 1 }, text: 'Power. Draw 1 extra card each turn.' },
  { id: 'funeral-toll', name: 'Funeral Toll', cost: 2, type: 'attack', element: 'bell', rarity: 'uncommon', target: 'enemy', art: 'toll2',
    fx: { dmg: 11, resonanceDraw: 2 }, up: { dmg: 15 }, text: 'Deal {dmg} damage. Resonance: draw 2.' },

  // ---- ash (neutral) ----
  { id: 'brace', name: 'Brace', cost: 1, type: 'skill', element: 'neutral', rarity: 'common', target: 'none', art: 'brace',
    fx: { block: 8 }, up: { block: 11 }, text: 'Gain {block} Block.' },
  { id: 'quickstep', name: 'Quickstep', cost: 0, type: 'skill', element: 'neutral', rarity: 'common', target: 'none', art: 'step', exhaust: true,
    fx: { draw: 1 }, up: { draw: 2 }, text: 'Draw {draw}. Exhaust.' },
  { id: 'shatter', name: 'Shatter', cost: 1, type: 'attack', element: 'neutral', rarity: 'uncommon', target: 'enemy', art: 'shatter',
    fx: { dmg: 8, stripBlock: true }, up: { dmg: 12 }, text: 'Remove enemy Block. Deal {dmg} damage.' },
  { id: 'whetstone-prayer', name: 'Whetstone Prayer', cost: 1, type: 'power', element: 'neutral', rarity: 'uncommon', target: 'none', art: 'whet',
    fx: { power: 'strength', strength: 2 }, up: { strength: 3 }, text: 'Power. Gain {strength} Strength.' },
  { id: 'ashen-shroud', name: 'Ashen Shroud', cost: 1, type: 'power', element: 'neutral', rarity: 'uncommon', target: 'none', art: 'shroud',
    fx: { power: 'ashen-shroud' }, up: { cost: 0 }, text: 'Power. Gain 4 Block at the start of your turn.' },
  { id: 'second-wind', name: 'Second Wind', cost: 1, type: 'skill', element: 'neutral', rarity: 'uncommon', target: 'none', art: 'wind', exhaust: true,
    fx: { energy: 2 }, up: { energy: 3 }, text: 'Gain {energy} Energy. Exhaust.' },
  { id: 'desperate-measure', name: 'Desperate Measure', cost: 0, type: 'skill', element: 'neutral', rarity: 'rare', target: 'none', art: 'measure', exhaust: true,
    fx: { loseHp: 3, energy: 2, draw: 2 }, up: { draw: 3 }, text: 'Lose 3 HP. Gain 2 Energy. Draw {draw}. Exhaust.' },
  { id: 'saints-mercy', name: "Saint's Mercy", cost: 2, type: 'skill', element: 'neutral', rarity: 'rare', target: 'none', art: 'mercy', exhaust: true,
    fx: { heal: 14 }, up: { heal: 20 }, text: 'Heal {heal} HP. Exhaust.' },
];

export const CARD_BY_ID = Object.fromEntries(CARDS.map((c) => [c.id, c]));

export function starterDeck() {
  return [
    'spark-strike', 'spark-strike', 'spark-strike', 'spark-strike', 'spark-strike',
    'frost-guard', 'frost-guard', 'frost-guard', 'frost-guard',
    'toll',
  ].map((id) => ({ id, upgraded: false }));
}

export function cardFx(card) {
  const base = CARD_BY_ID[card.id];
  if (!card.upgraded || !base.up) return { ...base.fx };
  return { ...base.fx, ...base.up };
}

export function cardCost(card) {
  const base = CARD_BY_ID[card.id];
  if (card.upgraded && base.up && base.up.cost !== undefined) return base.up.cost;
  return base.cost;
}

export function cardText(card) {
  const base = CARD_BY_ID[card.id];
  const fx = cardFx(card);
  return base.text.replace(/\{(\w+)\}/g, (_, key) => String(fx[key] ?? ''));
}

export function draftPool(rarity) {
  return CARDS.filter((c) => c.rarity === rarity).map((c) => c.id);
}

export function rollCardReward(rng, luck = 0) {
  const rarity = rng.weighted([
    ['common', 62 - luck],
    ['uncommon', 30 + luck * 0.7],
    ['rare', 8 + luck * 0.3],
  ]);
  return rng.pick(draftPool(rarity));
}

export function rollCardChoices(rng, count, luck = 0) {
  const chosen = new Set();
  const out = [];
  let guard = 0;
  while (out.length < count && guard++ < 60) {
    const id = rollCardReward(rng, luck);
    if (chosen.has(id)) continue;
    chosen.add(id);
    out.push({ id, upgraded: false });
  }
  return out;
}
