// The ticket deck: every card the conductor can punch, ring, brake or brew.
// fx fields: dmg/hits (per hit), aoe (damage to all), randomHits, block, draw,
// energy, marked (takes +50% damage), weak (deals 25% less), soot (damage each
// turn), strength (+damage), guardrail (+block each turn), lantern (draw each
// turn), boiler (+steam each turn), heal, exhaust (leaves the fight after use).
const C = (id, name, cost, type, rarity, icon, text, fx, up) =>
  ({ id, name, cost, type, rarity, icon, text, fx, up });

export const CARDS = [
  // starter tickets
  C('punch', 'Punch Ticket', 1, 'attack', 'starter', '🎟️', 'Deal <b>7</b> damage.', { dmg: 7 },
    { text: 'Deal <b>9</b> damage.', fx: { dmg: 9 } }),
  C('guard', 'Brass Guard', 1, 'skill', 'starter', '🛡️', 'Gain <b>6</b> Block.', { block: 6 },
    { text: 'Gain <b>8</b> Block.', fx: { block: 8 } }),
  C('bell', 'Ring the Bell', 1, 'skill', 'starter', '🔔', 'Draw <b>2</b> cards.', { draw: 2 },
    { cost: 0, text: 'Draw <b>2</b> cards.', fx: { draw: 2 } }),
  // commons
  C('heavy', 'Heavy Punch', 2, 'attack', 'common', '🥊', 'Deal <b>14</b> damage.', { dmg: 14 },
    { text: 'Deal <b>19</b> damage.', fx: { dmg: 19 } }),
  C('double', 'Double Punch', 1, 'attack', 'common', '✌️', 'Deal <b>4</b> damage twice.', { dmg: 4, hits: 2 },
    { text: 'Deal <b>6</b> damage twice.', fx: { dmg: 6, hits: 2 } }),
  C('broom', 'Sweeping Broom', 1, 'attack', 'common', '🧹', 'Deal <b>5</b> damage to ALL passengers.', { aoe: 5 },
    { text: 'Deal <b>8</b> damage to ALL passengers.', fx: { aoe: 8 } }),
  C('lantern', 'Lantern Swing', 1, 'attack', 'common', '🏮', 'Deal <b>7</b> damage. Apply <b>2</b> Marked.', { dmg: 7, marked: 2 },
    { text: 'Deal <b>9</b> damage. Apply <b>3</b> Marked.', fx: { dmg: 9, marked: 3 } }),
  C('umbrella', 'Umbrella Parry', 1, 'skill', 'common', '☂️', 'Gain <b>8</b> Block.', { block: 8 },
    { text: 'Gain <b>12</b> Block.', fx: { block: 12 } }),
  C('stub', 'Ticket Stub', 0, 'attack', 'common', '🧾', 'Deal <b>3</b> damage. Draw <b>1</b>. Exhaust.', { dmg: 3, draw: 1, exhaust: true },
    { text: 'Deal <b>5</b> damage. Draw <b>1</b>. Exhaust.', fx: { dmg: 5, draw: 1, exhaust: true } }),
  C('shovel', 'Coal Shovel', 1, 'attack', 'common', '⛏️', 'Deal <b>8</b> damage. Apply <b>3</b> Soot.', { dmg: 8, soot: 3 },
    { text: 'Deal <b>10</b> damage. Apply <b>5</b> Soot.', fx: { dmg: 10, soot: 5 } }),
  C('step', 'Quick Step', 0, 'skill', 'common', '👞', 'Gain <b>3</b> Block. Draw <b>1</b>.', { block: 3, draw: 1 },
    { text: 'Gain <b>5</b> Block. Draw <b>1</b>.', fx: { block: 5, draw: 1 } }),
  C('tea', 'Tea Break', 1, 'skill', 'common', '🍵', 'Heal <b>3</b>. Gain <b>4</b> Block.', { heal: 3, block: 4 },
    { text: 'Heal <b>5</b>. Gain <b>6</b> Block.', fx: { heal: 5, block: 6 } }),
  // uncommons
  C('brake', 'Emergency Brake', 2, 'attack', 'uncommon', '🛑', 'Deal <b>9</b> damage to ALL. Apply <b>2</b> Weak to ALL.', { aoe: 9, weakAll: 2 },
    { text: 'Deal <b>12</b> damage to ALL. Apply <b>3</b> Weak to ALL.', fx: { aoe: 12, weakAll: 3 } }),
  C('steam', 'Full Steam', 0, 'skill', 'uncommon', '💨', 'Gain <b>2</b> Steam. Exhaust.', { energy: 2, exhaust: true },
    { text: 'Gain <b>3</b> Steam. Exhaust.', fx: { energy: 3, exhaust: true } }),
  C('coat', "Conductor's Coat", 1, 'power', 'uncommon', '🧥', 'At the start of your turn, gain <b>3</b> Block.', { guardrail: 3 },
    { text: 'At the start of your turn, gain <b>5</b> Block.', fx: { guardrail: 5 } }),
  C('momentum', 'Momentum', 1, 'power', 'uncommon', '🚃', 'Gain <b>2</b> Strength.', { strength: 2 },
    { text: 'Gain <b>3</b> Strength.', fx: { strength: 3 } }),
  C('inspect', 'Marked for Inspection', 1, 'skill', 'uncommon', '🔍', 'Apply <b>3</b> Marked. Draw <b>1</b>.', { marked: 3, draw: 1 },
    { text: 'Apply <b>4</b> Marked. Draw <b>2</b>.', fx: { marked: 4, draw: 2 } }),
  C('vent', 'Steam Vent', 1, 'attack', 'uncommon', '♨️', 'Deal <b>6</b> damage to ALL. Apply <b>2</b> Soot to ALL.', { aoe: 6, sootAll: 2 },
    { text: 'Deal <b>9</b> damage to ALL. Apply <b>3</b> Soot to ALL.', fx: { aoe: 9, sootAll: 3 } }),
  C('flask', 'Hot Tea Flask', 1, 'skill', 'uncommon', '🫖', 'Heal <b>7</b>. Exhaust.', { heal: 7, exhaust: true },
    { text: 'Heal <b>11</b>. Exhaust.', fx: { heal: 11, exhaust: true } }),
  C('leap', 'Platform Leap', 1, 'skill', 'uncommon', '🦘', 'Gain <b>7</b> Block. Draw <b>1</b>.', { block: 7, draw: 1 },
    { text: 'Gain <b>10</b> Block. Draw <b>2</b>.', fx: { block: 10, draw: 2 } }),
  C('flags', 'Signal Flags', 1, 'skill', 'uncommon', '🚩', 'Apply <b>2</b> Weak and <b>1</b> Marked.', { weak: 2, marked: 1 },
    { text: 'Apply <b>3</b> Weak and <b>2</b> Marked.', fx: { weak: 3, marked: 2 } }),
  C('token', 'Ricochet Token', 1, 'attack', 'uncommon', '🪙', 'Deal <b>3</b> damage to a random passenger <b>3</b> times.', { randomHits: 3, randomDmg: 3 },
    { text: 'Deal <b>4</b> damage to a random passenger <b>4</b> times.', fx: { randomHits: 4, randomDmg: 4 } }),
  C('luggage', 'Heavy Luggage', 2, 'attack', 'uncommon', '🧳', 'Deal <b>18</b> damage.', { dmg: 18 },
    { text: 'Deal <b>24</b> damage.', fx: { dmg: 24 } }),
  // rares
  C('terminus', 'Terminus Slam', 3, 'attack', 'rare', '💥', 'Deal <b>27</b> damage.', { dmg: 27 },
    { text: 'Deal <b>36</b> damage.', fx: { dmg: 36 } }),
  C('ghosts', 'Ghost Passengers', 2, 'power', 'rare', '👻', 'Draw <b>1</b> extra card each turn.', { lantern: 1 },
    { cost: 1, text: 'Draw <b>1</b> extra card each turn.', fx: { lantern: 1 } }),
  C('boiler', 'Overclock Boiler', 2, 'power', 'rare', '🔥', 'Gain <b>1</b> extra Steam each turn.', { boiler: 1 },
    { cost: 1, text: 'Gain <b>1</b> extra Steam each turn.', fx: { boiler: 1 } }),
  C('foghorn', 'Foghorn', 2, 'attack', 'rare', '📣', 'Deal <b>12</b> damage to ALL. Apply <b>2</b> Marked to ALL.', { aoe: 12, markedAll: 2 },
    { text: 'Deal <b>16</b> damage to ALL. Apply <b>3</b> Marked to ALL.', fx: { aoe: 16, markedAll: 3 } }),
  C('golden', 'Golden Ticket', 0, 'skill', 'rare', '🌟', 'Draw <b>3</b>. Gain <b>1</b> Steam. Exhaust.', { draw: 3, energy: 1, exhaust: true },
    { text: 'Draw <b>4</b>. Gain <b>2</b> Steam. Exhaust.', fx: { draw: 4, energy: 2, exhaust: true } }),
  C('laststop', 'Last Stop', 2, 'attack', 'rare', '🌙', 'Deal <b>11</b> damage. Heal <b>5</b>.', { dmg: 11, heal: 5 },
    { text: 'Deal <b>15</b> damage. Heal <b>8</b>.', fx: { dmg: 15, heal: 8 } }),
  // curse shuffled in by rude passengers
  C('fog', 'Fog in the Carriage', 1, 'curse', 'curse', '🌫️', 'Unplayable. At the end of your turn, lose <b>2</b> HP if this is in hand.', { unplayable: true },
    { text: 'Unplayable.', fx: { unplayable: true } }),
];

export const cardById = (id) => CARDS.find((c) => c.id === id);

// A deck entry is {id, up}; resolve it to displayable, playable numbers.
export function resolveCard(entry) {
  const base = cardById(entry.id);
  if (!entry.up) return { ...base, up: false };
  return {
    ...base, up: true, name: base.name + '+',
    cost: base.up.cost ?? base.cost, text: base.up.text, fx: base.up.fx,
  };
}

export const STARTER_DECK = [
  ...Array(5).fill('punch'), ...Array(4).fill('guard'), 'bell',
].map((id) => ({ id, up: false }));

export function draftChoices(rng, count, elite = false) {
  const pool = CARDS.filter((c) => ['common', 'uncommon', 'rare'].includes(c.rarity));
  const chosen = [];
  while (chosen.length < count) {
    const rarity = rng.weighted(elite
      ? [['common', 34], ['uncommon', 44], ['rare', 22]]
      : [['common', 58], ['uncommon', 32], ['rare', 10]]);
    const options = pool.filter((c) => c.rarity === rarity && !chosen.includes(c.id));
    if (options.length) chosen.push(rng.pick(options).id);
  }
  return chosen.map((id) => ({ id, up: false }));
}

export const cardPrice = (card, rng) =>
  ({ common: 48, uncommon: 78, rare: 128 }[card.rarity] ?? 60) + rng.int(-6, 8);
