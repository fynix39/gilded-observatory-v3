// The 21 relics. Hooks read by the engine: combatBlock, combatDraw,
// combatStr, maxEnergy, healAfter, goldBonus, thorns, maxHp, shopDiscount.
const r = (id, name, icon, text, fx) => ({ id, name, icon, text, ...fx });

export const RELICS = [
  r('astrolabe', 'Brass Astrolabe', '◎', '+1 Energy every turn.', { maxEnergy: 1 }),
  r('mothlamp', 'Moth Lamp', '✦', 'Start each combat with 8 Block.', { combatBlock: 8 }),
  r('staratlas', 'Star Atlas', '❖', 'Draw 1 extra card each combat.', { combatDraw: 1 }),
  r('ironquill', 'Iron Quill', '✒', 'Start each combat with 1 Strength.', { combatStr: 1 }),
  r('phial', 'Sun Phial', '☀', 'Heal 4 HP after each combat.', { healAfter: 4 }),
  r('coinpurse', 'Gilded Purse', '◈', 'Earn 40% more Gold.', { goldBonus: 0.4 }),
  r('thorncrown', 'Thorn Crown', '♜', 'Start each combat with 3 Thorns.', { thorns: 3 }),
  r('heartgear', 'Heart Gear', '⚙', '+12 Max HP.', { maxHp: 12 }),
  r('discountseal', 'Guild Seal', '✠', 'Shop prices are 25% lower.', { shopDiscount: 0.25 }),
  r('cometshard', 'Comet Shard', '☄', 'Start each combat with 2 Strength.', { combatStr: 2 }),
  r('voidpearl', 'Void Pearl', '●', '+1 Energy. Lose 6 Max HP.', { maxEnergy: 1, maxHp: -6 }),
  r('domekey', 'Dome Key', '⚷', 'Start each combat with 12 Block.', { combatBlock: 12 }),
  r('lunarmirror', 'Lunar Mirror', '☾', 'Draw 2 extra cards each combat.', { combatDraw: 2 }),
  r('emberheart', 'Ember Heart', '♨', 'Heal 7 HP after each combat.', { healAfter: 7 }),
  r('goldenlens', 'Golden Lens', '◉', 'Earn 70% more Gold.', { goldBonus: 0.7 }),
  r('spikedome', 'Spike Dome', '✹', 'Start each combat with 5 Thorns.', { thorns: 5 }),
  r('titanrib', 'Titan Rib', '⬡', '+20 Max HP.', { maxHp: 20 }),
  r('hourglass', 'Cracked Hourglass', '⟲', 'Draw 1 extra card. Start with 1 Strength.', { combatDraw: 1, combatStr: 1 }),
  r('waxseal', 'Wax Seal', '◆', 'Start each combat with 6 Block and 2 Thorns.', { combatBlock: 6, thorns: 2 }),
  r('northstar', 'North Star', '✺', '+1 Energy. Heal 3 after combat.', { maxEnergy: 1, healAfter: 3 }),
  r('archivist', 'Archivist’s Eye', '👁', 'Draw 1 extra card. +8 Max HP.', { combatDraw: 1, maxHp: 8 }),
];

export const RELIC_BY_ID = Object.fromEntries(RELICS.map((x) => [x.id, x]));
