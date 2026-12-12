// The passengers: who rides the Night Tram, and what they intend to do.
// Move kinds: atk (dmg x hits), block, buff (+strength), curse (shuffles Fog
// into your discard), chill (you gain 1 less Steam next turn), weak (your
// attacks deal 25% less). Intents are always shown before they happen.
const E = (id, name, hp, kind, moves) => ({ id, name, hp, kind, moves });

export const ENEMIES = [
  E('wraith', 'Fare Wraith', [22, 27], 'ghost', [
    { kind: 'atk', dmg: 7 }, { kind: 'atk', dmg: 7 },
    { kind: 'curse' }, { kind: 'atk', dmg: 10 },
  ]),
  E('widow', 'Umbrella Widow', [27, 33], 'widow', [
    { kind: 'block', amount: 10 }, { kind: 'atk', dmg: 8 },
    { kind: 'weak', amount: 2 }, { kind: 'atk', dmg: 11 },
  ]),
  E('inspector', 'Clockwork Inspector', [32, 39], 'inspector', [
    { kind: 'atk', dmg: 5, hits: 2 }, { kind: 'buff', amount: 2 },
    { kind: 'atk', dmg: 9 }, { kind: 'block', amount: 12 },
  ]),
  E('moth', 'Soot Moth', [19, 24], 'moth', [
    { kind: 'atk', dmg: 5, chill: true }, { kind: 'atk', dmg: 8 },
    { kind: 'atk', dmg: 5, chill: true },
  ]),
  E('golem', 'Luggage Golem', [42, 50], 'golem', [
    { kind: 'atk', dmg: 12 }, { kind: 'block', amount: 14 },
    { kind: 'atk', dmg: 14 }, { kind: 'block', amount: 8 },
  ]),
  E('bat', 'Ticket Bat', [15, 20], 'bat', [
    { kind: 'atk', dmg: 5 }, { kind: 'atk', dmg: 5 }, { kind: 'buff', amount: 1 },
  ]),
  E('keeper', 'Lantern Keeper', [54, 62], 'keeper', [
    { kind: 'atk', dmg: 10 }, { kind: 'block', amount: 14, buff: 2 },
    { kind: 'atk', dmg: 7, hits: 2 }, { kind: 'curse' }, { kind: 'atk', dmg: 13 },
  ]),
  E('timetable', 'The Timetable', [102, 112], 'boss', [
    { kind: 'atk', dmg: 12 }, { kind: 'atk', dmg: 8, hits: 2 },
    { kind: 'block', amount: 16, buff: 2 }, { kind: 'curse', chill: true },
    { kind: 'atk', dmg: 16 }, { kind: 'atk', dmg: 9, hits: 3 },
  ]),
];

export const enemyById = (id) => ENEMIES.find((e) => e.id === id);

// Encounter tables by route row (0 is the first stop, 7 the terminus).
export function encounterFor(rng, row, nodeType) {
  if (nodeType === 'boss') return ['timetable'];
  if (nodeType === 'elite') return rng.pick([['keeper'], ['golem', 'bat'], ['inspector', 'widow']]);
  const table = [
    [['wraith'], ['bat', 'bat'], ['moth']],
    [['wraith', 'bat'], ['widow'], ['inspector']],
    [['moth', 'moth'], ['golem'], ['widow', 'bat']],
    [['inspector', 'moth'], ['wraith', 'wraith'], ['golem', 'bat']],
    [['widow', 'inspector'], ['golem', 'moth'], ['keeper']],
    [['inspector', 'wraith'], ['golem', 'widow'], ['moth', 'bat', 'bat']],
    [['keeper', 'bat'], ['golem', 'inspector']],
  ];
  return rng.pick(table[Math.min(row, table.length - 1)]);
}

export function intentLabel(move, strength) {
  switch (move.kind) {
    case 'atk': {
      const per = move.dmg + strength;
      return { icon: '⚔️', label: move.hits ? `${per} × ${move.hits}` : `${per}`,
        sub: move.chill ? 'Attack + Chill' : 'Attack', cls: 'atk' };
    }
    case 'block': return { icon: '🛡️', label: `${move.amount} Block`,
      sub: move.buff ? `+${move.buff} Strength` : 'Defending', cls: '' };
    case 'buff': return { icon: '⬆️', label: `+${move.amount} Strength`, sub: 'Winding up', cls: '' };
    case 'curse': return { icon: '🌫️', label: 'Fog curse', sub: move.chill ? 'Curse + Chill' : 'Curse', cls: '' };
    case 'weak': return { icon: '🌀', label: `${move.amount} Weak`, sub: 'Debuff', cls: '' };
    default: return { icon: '?', label: 'Unknown', sub: '', cls: '' };
  }
}

export const RELICS = [
  { id: 'key', name: 'Brass Key', icon: '🗝️', text: 'Draw 2 extra cards on turn 1.' },
  { id: 'seat', name: 'Velvet Seat', icon: '💺', text: 'Heal 4 HP after every battle.' },
  { id: 'heart', name: 'Coal Heart', icon: '🖤', text: 'Start each battle with 1 Strength.' },
  { id: 'lantern', name: 'Glass Lantern', icon: '🏮', text: 'All passengers start Marked 2.' },
  { id: 'punch', name: 'Golden Punch', icon: '✨', text: 'Your attacks deal 1 extra damage.' },
  { id: 'umbrella', name: 'Umbrella Charm', icon: '☂️', text: 'Start each battle with 6 Block.' },
  { id: 'thermos', name: 'Tea Thermos', icon: '🫖', text: 'Resting heals 12 extra HP.' },
  { id: 'bell', name: 'Golden Bell', icon: '🔔', text: 'Gain 1 extra Steam on turn 1.' },
];
