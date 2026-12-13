// The 54-card pool of the Gilded Observatory.
// Fields: cost, type, dmg (per hit), hits, block, draw, energy, vuln, weak,
// burn (starfire, ticks each enemy turn), heal, str (strength), thorns,
// aoe (hits every foe), exhaust, self (damage to you), gold.
// Upgraded copies get +3 damage / +3 block / +1 draw (see engine.upgradeCard).
const c = (id, name, cost, type, icon, text, fx, rarity = 'common') =>
  ({ id, name, cost, type, icon, text, rarity, ...fx });

export const CARDS = [
  // --- starter staples ---
  c('strike', 'Brass Strike', 1, 'Attack', '⚔', 'Deal 6 damage.', { dmg: 6 }),
  c('guard', 'Dome Guard', 1, 'Skill', '⛨', 'Gain 5 Block.', { block: 5 }),
  c('chart', 'Star Chart', 1, 'Skill', '✦', 'Draw 2 cards.', { draw: 2 }),
  c('jab', 'Comet Jab', 0, 'Attack', '☄', 'Deal 4 damage.', { dmg: 4 }),
  // --- attacks ---
  c('lens', 'Burning Lens', 1, 'Attack', '◎', 'Deal 7 damage. Apply 2 Burn.', { dmg: 7, burn: 2 }),
  c('orbit', 'Orbital Slam', 2, 'Attack', '◉', 'Deal 14 damage.', { dmg: 14 }),
  c('shards', 'Meteor Shards', 1, 'Attack', '✧', 'Deal 3 damage 3 times.', { dmg: 3, hits: 3 }, 'uncommon'),
  c('eclipse', 'Eclipse Cut', 2, 'Attack', '☾', 'Deal 11 damage. Apply 2 Vulnerable.', { dmg: 11, vuln: 2 }, 'uncommon'),
  c('flare', 'Solar Flare', 2, 'Attack', '☀', 'Deal 9 damage to ALL foes. Apply 2 Burn to all.', { dmg: 9, aoe: true, burn: 2 }, 'rare'),
  c('pierce', 'Telescope Pierce', 1, 'Attack', '➹', 'Deal 8 damage. Draw 1 card.', { dmg: 8, draw: 1 }),
  c('gravity', 'Gravity Well', 2, 'Attack', '⬤', 'Deal 7 damage to ALL foes. Apply 1 Weak to all.', { dmg: 7, aoe: true, weak: 1 }, 'uncommon'),
  c('nova', 'Nova Bloom', 3, 'Attack', '✺', 'Deal 24 damage.', { dmg: 24 }, 'rare'),
  c('twin', 'Twin Comets', 1, 'Attack', '☄', 'Deal 5 damage twice.', { dmg: 5, hits: 2 }),
  c('zenith', 'Zenith Fall', 2, 'Attack', '▼', 'Deal 16 damage. Lose 3 HP.', { dmg: 16, self: 3 }, 'uncommon'),
  c('prism', 'Prism Volley', 2, 'Attack', '◆', 'Deal 4 damage to ALL foes twice.', { dmg: 4, hits: 2, aoe: true }, 'rare'),
  c('sickle', 'Moon Sickle', 1, 'Attack', '☽', 'Deal 6 damage. Gain 4 Block.', { dmg: 6, block: 4 }),
  c('anchor', 'Star Anchor', 1, 'Attack', '⚓', 'Deal 9 damage. Apply 1 Weak.', { dmg: 9, weak: 1 }),
  c('quasar', 'Quasar Lance', 3, 'Attack', '✹', 'Deal 18 damage. Apply 3 Vulnerable.', { dmg: 18, vuln: 3 }, 'rare'),
  c('dust', 'Stardust Fan', 0, 'Attack', '⋆', 'Deal 2 damage to ALL foes.', { dmg: 2, aoe: true }),
  c('ram', 'Orrery Ram', 2, 'Attack', '⚙', 'Deal 10 damage. Gain 6 Block.', { dmg: 10, block: 6 }, 'uncommon'),
  c('tail', 'Comet Tail', 1, 'Attack', '〰', 'Deal 5 damage. Apply 3 Burn.', { dmg: 5, burn: 3 }),
  c('singularity', 'Singularity', 3, 'Attack', '●', 'Deal 13 damage to ALL foes. Exhaust.', { dmg: 13, aoe: true, exhaust: true }, 'rare'),
  c('needle', 'Astrolabe Needle', 0, 'Attack', '✒', 'Deal 3 damage. Draw 1 card.', { dmg: 3, draw: 1 }, 'uncommon'),
  c('hammer', 'Forge Hammer', 2, 'Attack', '⚒', 'Deal 12 damage. Gain 1 Strength.', { dmg: 12, str: 1 }, 'uncommon'),
  // --- skills ---
  c('aegis', 'Aegis of Hours', 2, 'Skill', '⛨', 'Gain 14 Block.', { block: 14 }),
  c('veil', 'Nebula Veil', 1, 'Skill', '≋', 'Gain 7 Block. Draw 1 card.', { block: 7, draw: 1 }),
  c('focus', 'Deep Focus', 1, 'Skill', '◎', 'Gain 2 Energy. Exhaust.', { energy: 2, exhaust: true }, 'uncommon'),
  c('mend', 'Mend the Dome', 2, 'Skill', '✚', 'Heal 8 HP. Exhaust.', { heal: 8, exhaust: true }, 'uncommon'),
  c('glare', 'Blinding Glare', 1, 'Skill', '☀', 'Apply 2 Weak. Gain 5 Block.', { weak: 2, block: 5 }),
  c('expose', 'Expose the Core', 1, 'Skill', '✦', 'Apply 3 Vulnerable.', { vuln: 3 }),
  c('ignite', 'Ignite', 1, 'Skill', '♨', 'Apply 5 Burn.', { burn: 5 }),
  c('secondwind', 'Second Wind', 0, 'Skill', '↻', 'Draw 2 cards. Exhaust.', { draw: 2, exhaust: true }, 'uncommon'),
  c('bastion', 'Brass Bastion', 2, 'Skill', '♜', 'Gain 10 Block. Gain 3 Thorns.', { block: 10, thorns: 3 }, 'uncommon'),
  c('rewind', 'Rewind the Clock', 1, 'Skill', '⟲', 'Draw 3 cards. Lose 2 HP.', { draw: 3, self: 2 }, 'rare'),
  c('siphon', 'Starlight Siphon', 1, 'Skill', '✧', 'Gain 1 Energy. Draw 1 card.', { energy: 1, draw: 1 }, 'rare'),
  c('mirror', 'Mirror Polish', 1, 'Skill', '◐', 'Gain 8 Block. Apply 1 Vulnerable to ALL.', { block: 8, vuln: 1, aoe: true }),
  c('omen', 'Read the Omen', 0, 'Skill', '☽', 'Draw 1 card. Gain 3 Block.', { draw: 1, block: 3 }),
  c('tithe', 'Gilded Tithe', 1, 'Skill', '◈', 'Gain 25 Gold. Gain 6 Block.', { gold: 25, block: 6 }, 'uncommon'),
  c('stasis', 'Stasis Field', 2, 'Skill', '⬡', 'Apply 2 Weak to ALL. Gain 8 Block.', { weak: 2, aoe: true, block: 8 }, 'rare'),
  c('kindle', 'Kindle', 0, 'Skill', '♨', 'Apply 2 Burn to ALL foes.', { burn: 2, aoe: true }),
  c('parallax', 'Parallax Step', 1, 'Skill', '⇄', 'Gain 6 Block. Draw 2 cards.', { block: 6, draw: 2 }, 'uncommon'),
  c('ward', 'Warding Glyph', 1, 'Skill', '✠', 'Gain 9 Block. Exhaust.', { block: 9, exhaust: true }),
  // --- powers ---
  c('orrery', 'Living Orrery', 2, 'Power', '⚙', 'Gain 2 Strength.', { str: 2 }, 'uncommon'),
  c('corona', 'Corona Mantle', 2, 'Power', '☀', 'Gain 4 Thorns.', { thorns: 4 }, 'uncommon'),
  c('telescope', 'Grand Telescope', 2, 'Power', '🔭', 'Draw 2 cards. Gain 1 Strength.', { draw: 2, str: 1 }, 'rare'),
  c('armillary', 'Armillary Heart', 3, 'Power', '◎', 'Gain 3 Strength. Heal 5 HP.', { str: 3, heal: 5 }, 'rare'),
  c('phases', 'Moon Phases', 1, 'Power', '☾', 'Gain 1 Strength. Gain 6 Block.', { str: 1, block: 6 }),
  c('constellation', 'New Constellation', 2, 'Power', '✦', 'Draw 3 cards. Gain 1 Energy.', { draw: 3, energy: 1 }, 'rare'),
  c('furnace', 'Star Furnace', 2, 'Power', '♨', 'Apply 4 Burn to ALL foes. Gain 1 Strength.', { burn: 4, aoe: true, str: 1 }, 'rare'),
  c('gyro', 'Gyroscope Guard', 1, 'Power', '◉', 'Gain 5 Block. Gain 2 Thorns.', { block: 5, thorns: 2 }),
  c('archive', 'Forbidden Archive', 2, 'Power', '❖', 'Draw 4 cards. Lose 3 HP.', { draw: 4, self: 3 }, 'rare'),
  c('beacon', 'Last Beacon', 3, 'Power', '✺', 'Heal 12 HP. Gain 10 Block.', { heal: 12, block: 10 }, 'rare'),
  c('meridian', 'Meridian Line', 1, 'Power', '✚', 'Heal 4 HP. Draw 1 card.', { heal: 4, draw: 1 }, 'uncommon'),
  c('ecliptic', 'Ecliptic Engine', 2, 'Power', '⟳', 'Gain 2 Energy. Draw 1 card.', { energy: 2, draw: 1 }, 'rare'),
];

export const CARD_BY_ID = Object.fromEntries(CARDS.map((x) => [x.id, x]));
export const STARTER_DECK = ['strike', 'strike', 'strike', 'strike', 'guard', 'guard', 'guard', 'chart', 'jab', 'sickle'];
export const REWARD_POOL = CARDS.filter((x) => !['strike', 'guard'].includes(x.id));
