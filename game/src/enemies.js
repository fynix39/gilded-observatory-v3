// 15 foes: 9 regulars, 3 elites, 3 act bosses.
// Intent cycle entries: {kind:'attack', dmg, hits} | {kind:'block', n} |
// {kind:'buff', str} | {kind:'debuff', weak} | {kind:'summon'} (bosses).
const e = (id, name, kind, hp, hue, shape, intents, blurb) =>
  ({ id, name, kind, hp, hue, shape, intents, blurb });
const atk = (dmg, hits = 1) => ({ kind: 'attack', dmg, hits });
const blk = (n) => ({ kind: 'block', n });
const buf = (str) => ({ kind: 'buff', str });
const deb = (weak) => ({ kind: 'debuff', weak });

export const ENEMIES = [
  e('moth', 'Void Moth', 'foe', 29, 265, 'moth', [atk(7), atk(5, 2), blk(8)], 'It eats starlight and memories.'),
  e('imp', 'Ink Imp', 'foe', 24, 220, 'imp', [atk(6), deb(1), atk(9)], 'Spilled from a forbidden footnote.'),
  e('sentinel', 'Brass Sentinel', 'foe', 40, 38, 'golem', [atk(10), blk(12), atk(12)], 'It still guards a door that burned.'),
  e('wraith', 'Page Wraith', 'foe', 32, 190, 'wraith', [deb(1), atk(8), atk(6, 2)], 'A torn page that learned to hunt.'),
  e('beetle', 'Gear Beetle', 'foe', 36, 95, 'beetle', [blk(10), atk(9), buf(2)], 'Its shell ticks like a clock.'),
  e('cultist', 'Eclipse Cultist', 'foe', 34, 320, 'cultist', [buf(2), atk(8), atk(11)], 'She chants the sun shut.'),
  e('hound', 'Comet Hound', 'foe', 31, 200, 'hound', [atk(5, 2), atk(10), deb(1)], 'It runs the tail of falling stars.'),
  e('gargoyle', 'Dome Gargoyle', 'foe', 44, 150, 'gargoyle', [atk(11), blk(14), atk(8, 2)], 'Stone by day, judge by night.'),
  e('jelly', 'Nebula Jelly', 'foe', 38, 285, 'jelly', [atk(7), buf(2), atk(13)], 'A drifting nebula with an appetite.'),
  e('librarian', 'The Pale Librarian', 'elite', 66, 45, 'cultist', [atk(12), deb(2), atk(8, 2), buf(3)], 'Elite. Silence, enforced.'),
  e('wyvern', 'Clockwork Wyvern', 'elite', 76, 15, 'wyvern', [atk(14), blk(16), atk(9, 2), buf(2)], 'Elite. Wound by a dead king.'),
  e('twin', 'Twin Eclipses', 'elite', 70, 255, 'jelly', [atk(7, 3), deb(1), atk(15), blk(12)], 'Elite. Two moons, one hunger.'),
  e('sovereign', 'Moth Sovereign', 'boss', 104, 275, 'moth', [atk(13), atk(7, 2), buf(3), atk(16), deb(2)], 'Boss of Act I. Crown of eaten light.'),
  e('orreryking', 'The Orrery King', 'boss', 138, 35, 'golem', [atk(15), blk(20), atk(10, 2), buf(3), atk(19)], 'Boss of Act II. He orbits his own throne.'),
  e('unstarred', 'The Unstarred', 'boss', 172, 230, 'wraith', [atk(17), deb(2), atk(11, 2), buf(4), atk(22), blk(24)], 'Boss of Act III. The sky before names.'),
];

export const ENEMY_BY_ID = Object.fromEntries(ENEMIES.map((x) => [x.id, x]));
export const ACTS = [
  { name: 'Act I — The Brass Dome', boss: 'sovereign', foes: ['moth', 'imp', 'sentinel', 'wraith', 'beetle'], elite: 'librarian' },
  { name: 'Act II — The Orrery Deep', boss: 'orreryking', foes: ['cultist', 'hound', 'gargoyle', 'jelly', 'sentinel', 'beetle'], elite: 'wyvern' },
  { name: 'Act III — The Event Horizon', boss: 'unstarred', foes: ['wraith', 'cultist', 'jelly', 'gargoyle', 'hound', 'moth'], elite: 'twin' },
];
