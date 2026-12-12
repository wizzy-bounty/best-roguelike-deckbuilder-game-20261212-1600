// The congregation of the frozen cathedral: every enemy telegraphs its
// next move as an intent, so a turn is a puzzle you can read before it hits.
// Moves cycle through a pattern with a little seeded variation.

export const ENEMIES = {
  'candle-wraith': {
    name: 'Candle Wraith', art: 'wraith', hp: [20, 26], scale: 1,
    moves: [
      { kind: 'attack', dmg: 6, label: 'Wax Lash' },
      { kind: 'attack', dmg: 4, hits: 2, label: 'Twin Flames' },
      { kind: 'debuff', weak: 1, label: 'Guttering Light' },
    ],
  },
  'frost-hound': {
    name: 'Frost Hound', art: 'hound', hp: [22, 28], scale: 1,
    moves: [
      { kind: 'attack', dmg: 8, label: 'Rime Bite' },
      { kind: 'attack', dmg: 5, hits: 2, label: 'Double Snap' },
      { kind: 'buff', strength: 2, label: 'Hackles Rise' },
    ],
  },
  'pew-ghoul': {
    name: 'Pew Ghoul', art: 'ghoul', hp: [26, 32], scale: 1,
    moves: [
      { kind: 'attack', dmg: 9, label: 'Splinter Claw' },
      { kind: 'defend', block: 9, label: 'Huddle' },
      { kind: 'attack', dmg: 12, label: 'Lunge' },
    ],
  },
  'choir-ghost': {
    name: 'Choir Ghost', art: 'ghost', hp: [18, 24], scale: 1,
    moves: [
      { kind: 'debuff', vulnerable: 2, label: 'Discordant Note' },
      { kind: 'attack', dmg: 7, label: 'Spectral Hymn' },
      { kind: 'attack', dmg: 3, hits: 3, label: 'Arpeggio' },
    ],
  },
  'bell-knight': {
    name: 'Bell Knight', art: 'knight', hp: [38, 46], scale: 1.15,
    moves: [
      { kind: 'attack', dmg: 11, label: 'Clapper Blow' },
      { kind: 'defend', block: 14, label: 'Bronze Guard' },
      { kind: 'charge', label: 'Winding Up…' },
      { kind: 'attack', dmg: 17, label: 'Grand Peal' },
    ],
  },
  'organ-golem': {
    name: 'Organ Golem', art: 'golem', hp: [44, 54], scale: 1.2,
    moves: [
      { kind: 'attack', dmg: 6, hits: 3, label: 'Pipe Barrage' },
      { kind: 'buff', strength: 3, label: 'Bellows Swell' },
      { kind: 'attack', dmg: 16, label: 'Bass Note' },
    ],
  },
  'gargoyle': {
    name: 'Gargoyle', art: 'gargoyle', hp: [32, 40], scale: 1.1,
    moves: [
      { kind: 'defend', block: 12, label: 'Stone Skin' },
      { kind: 'attack', dmg: 13, label: 'Dive' },
      { kind: 'attack', dmg: 8, label: 'Talons' },
      { kind: 'debuff', weak: 2, label: 'Screech' },
    ],
  },
  'ash-priest': {
    name: 'Ash Priest', art: 'priest', hp: [34, 42], scale: 1.1,
    moves: [
      { kind: 'debuff', vulnerable: 2, label: 'Mark of Ash' },
      { kind: 'attack', dmg: 10, label: 'Censer Swing' },
      { kind: 'buff', strength: 3, label: 'Sermon' },
      { kind: 'attack', dmg: 7, hits: 2, label: 'Ember Rain' },
    ],
  },
  'rime-seraph': {
    name: 'Rime Seraph', art: 'seraph', hp: [48, 58], scale: 1.25,
    moves: [
      { kind: 'attack', dmg: 9, hits: 2, label: 'Wing Blades' },
      { kind: 'debuff', weak: 2, label: 'Cold Radiance' },
      { kind: 'charge', label: 'Gathering Frost…' },
      { kind: 'attack', dmg: 20, label: 'Avalanche Hymn' },
    ],
  },
  'tallow-brute': {
    name: 'Tallow Brute', art: 'brute', hp: [56, 66], scale: 1.3,
    moves: [
      { kind: 'attack', dmg: 15, label: 'Wax Slam' },
      { kind: 'attack', dmg: 18, label: 'Body Press' },
      { kind: 'defend', block: 16, label: 'Cooling Crust' },
    ],
  },
  // ---- elites ----
  'the-verger': {
    name: 'The Verger', art: 'verger', hp: [76, 88], scale: 1.45, elite: true,
    moves: [
      { kind: 'attack', dmg: 12, label: 'Processional Staff' },
      { kind: 'buff', strength: 3, label: 'Light the Candles' },
      { kind: 'attack', dmg: 6, hits: 3, label: 'Candle Flurry' },
      { kind: 'defend', block: 18, label: 'Vestment Wall' },
    ],
  },
  'mother-of-bells': {
    name: 'Mother of Bells', art: 'mother', hp: [92, 104], scale: 1.5, elite: true,
    moves: [
      { kind: 'attack', dmg: 8, hits: 3, label: 'Three Bells' },
      { kind: 'debuff', vulnerable: 2, label: 'Funeral Note' },
      { kind: 'charge', label: 'The Great Bell Swings…' },
      { kind: 'attack', dmg: 24, label: 'Death Knell' },
    ],
  },
  'frost-abbot': {
    name: 'Frost Abbot', art: 'abbot', hp: [94, 106], scale: 1.55, elite: true,
    moves: [
      { kind: 'attack', dmg: 15, label: 'Crook of Ice' },
      { kind: 'defend', block: 20, label: 'Glacial Aegis' },
      { kind: 'buff', strength: 3, label: 'Winter Blessing' },
      { kind: 'attack', dmg: 9, hits: 3, label: 'Hail Psalm' },
    ],
  },
  // ---- bosses, one per act ----
  'keeper-of-the-first-bell': {
    name: 'Keeper of the First Bell', art: 'keeper', hp: [118, 128], scale: 1.8, boss: true,
    moves: [
      { kind: 'attack', dmg: 13, label: 'Bronze Fist' },
      { kind: 'summon', summon: 'candle-wraith', label: 'Call the Candles' },
      { kind: 'charge', label: 'The Bell Draws Back…' },
      { kind: 'attack', dmg: 24, label: 'First Toll' },
      { kind: 'defend', block: 20, label: 'Bell Shelter' },
    ],
  },
  'the-drowned-organist': {
    name: 'The Drowned Organist', art: 'organist', hp: [132, 145], scale: 1.9, boss: true,
    moves: [
      { kind: 'attack', dmg: 6, hits: 4, label: 'Fugue of Pipes' },
      { kind: 'debuff', weak: 2, label: 'Waterlogged Hymn' },
      { kind: 'buff', strength: 3, label: 'Crescendo' },
      { kind: 'attack', dmg: 20, label: 'Pedal Thunder' },
    ],
  },
  'saint-of-the-last-ember': {
    name: 'Saint of the Last Ember', art: 'saint', hp: [178, 192], scale: 2.05, boss: true,
    moves: [
      { kind: 'attack', dmg: 12, hits: 2, label: 'Twin Pyres' },
      { kind: 'debuff', vulnerable: 3, label: 'Judgement of Ash' },
      { kind: 'charge', label: 'The Last Ember Flares…' },
      { kind: 'attack', dmg: 30, label: 'Final Conflagration' },
      { kind: 'summon', summon: 'choir-ghost', label: 'Summon the Choir' },
      { kind: 'attack', dmg: 20, label: 'Cinder Halo' },
    ],
  },
};

export const ACTS = [
  {
    name: 'Act I — The Frozen Nave',
    normal: ['candle-wraith', 'frost-hound', 'pew-ghoul', 'choir-ghost'],
    elite: 'the-verger',
    boss: 'keeper-of-the-first-bell',
    hue: '#7fb7ff',
  },
  {
    name: 'Act II — The Drowned Transept',
    normal: ['bell-knight', 'organ-golem', 'gargoyle', 'ash-priest'],
    elite: 'mother-of-bells',
    boss: 'the-drowned-organist',
    hue: '#6fe3c1',
  },
  {
    name: 'Act III — The Burning Spire',
    normal: ['rime-seraph', 'tallow-brute', 'ash-priest', 'gargoyle'],
    elite: 'frost-abbot',
    boss: 'saint-of-the-last-ember',
    hue: '#ffb37f',
  },
];

export function makeEnemy(rng, speciesId, actIndex) {
  const def = ENEMIES[speciesId];
  const hp = rng.int(def.hp[0], def.hp[1]) + actIndex * 4;
  return {
    species: speciesId,
    name: def.name,
    art: def.art,
    scale: def.scale,
    elite: !!def.elite,
    boss: !!def.boss,
    hp,
    maxHp: hp,
    block: 0,
    strength: 0,
    vulnerable: 0,
    weak: 0,
    burn: 0,
    moveIndex: rng.int(0, def.moves.length - 1),
    intent: null,
    alive: true,
    flash: 0,
  };
}

export function rollIntent(rng, enemy) {
  const def = ENEMIES[enemy.species];
  // Mostly walk the pattern; sometimes skip ahead so fights vary by seed.
  if (rng.chance(0.25)) enemy.moveIndex = (enemy.moveIndex + 1) % def.moves.length;
  const move = def.moves[enemy.moveIndex % def.moves.length];
  enemy.moveIndex = (enemy.moveIndex + 1) % def.moves.length;
  enemy.intent = { ...move };
  return enemy.intent;
}

export function intentDamage(enemy) {
  const move = enemy.intent;
  if (!move || move.kind !== 'attack') return null;
  let dmg = move.dmg + enemy.strength;
  if (enemy.weak > 0) dmg = Math.floor(dmg * 0.75);
  return { dmg: Math.max(0, dmg), hits: move.hits || 1 };
}

export function encounterFor(rng, actIndex, kind) {
  const act = ACTS[actIndex];
  if (kind === 'boss') return [makeEnemy(rng, act.boss, actIndex)];
  if (kind === 'elite') return [makeEnemy(rng, act.elite, actIndex)];
  const count = rng.weighted([[1, 2], [2, 6], [3, 3]]);
  const foes = [];
  for (let i = 0; i < count; i++) {
    foes.push(makeEnemy(rng, rng.pick(act.normal), actIndex));
  }
  return foes;
}
