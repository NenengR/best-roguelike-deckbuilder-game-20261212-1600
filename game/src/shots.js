// Screenshot staging (?shot=cover|map|reward|boss): real runs, paused mid-story,
// so the four screenshots show the game exactly as it plays.
import { G, newRun, startCombat, makeEnemy, logLine } from './engine.js';

const deck = (...ids) => ids.map((id) => ({ id, up: id.endsWith('+') , ...(id.endsWith('+') ? { id: id.slice(0, -1) } : {}) }));

function midRun(seed) {
  newRun(seed);
  G.run.hp = 54; G.run.gold = 137;
  G.run.deck = deck('punch+', 'punch', 'punch', 'guard+', 'guard', 'guard', 'bell', 'lantern',
    'double', 'broom', 'momentum', 'leap', 'inspect', 'shovel', 'steam', 'foghorn');
  G.run.relics = ['punch', 'lantern'];
  // A believable path so far: three stops done, standing at row 3.
  const route = G.run.route;
  let node = route[0][1];
  for (let row = 0; row < 3; row++) {
    node.done = true;
    node = route[row + 1].find((n) => n.id === node.next[0]);
  }
  G.run.at = node.id;
  return node;
}

function stageCombat(seed, enemyIds, handIds, tweak) {
  const node = midRun(seed);
  startCombat({ ...node, type: enemyIds.includes('timetable') ? 'boss' : 'elite', row: 4 });
  const c = G.combat;
  c.enemies = enemyIds.map((id) => makeEnemy(id, 4));
  c.hand = deck(...handIds);
  c.drawPile = G.run.deck.slice(0, 9);
  c.discard = deck('punch', 'guard', 'stub', 'bell');
  c.turn = 3;
  G.banner = '';
  tweak(c);
  G.screen = 'combat';
}

export function stageShot(name, seed) {
  if (name === 'cover') {
    stageCombat(seed, ['inspector', 'widow'],
      ['foghorn', 'lantern', 'guard+', 'double', 'steam'], (c) => {
        c.energy = 3; c.block = 8; c.strength = 2; c.guardrail = 3;
        c.enemies[0].hp = 29; c.enemies[0].marked = 2; c.enemies[0].moveIdx = 0;
        c.enemies[1].hp = 30; c.enemies[1].block = 10; c.enemies[1].moveIdx = 3;
        G.log = [];
        logLine('Clockwork Inspector winds up: 6 × 2 incoming.');
        logLine('You play Momentum. Strength +2.');
        logLine('Lantern Swing marks the Inspector.');
      });
  } else if (name === 'map') {
    midRun(seed);
    G.screen = 'map';
    G.log = [];
    logLine('Three stops behind you. The fog thickens ahead.');
  } else if (name === 'reward') {
    midRun(seed);
    G.screen = 'reward';
    G.reward = {
      gold: 47, elite: true,
      cards: deck('terminus', 'ghosts', 'brake+'),
      relic: { id: 'bell', name: 'Golden Bell', icon: '🔔', text: 'Gain 1 extra Steam on turn 1.' },
    };
    if (!G.run.relics.includes('bell')) G.run.relics.push('bell');
  } else if (name === 'boss') {
    stageCombat(seed, ['timetable', 'bat'],
      ['terminus', 'golden', 'leap', 'inspect', 'laststop'], (c) => {
        G.run.hp = 38; G.run.relics = ['punch', 'lantern', 'bell', 'heart'];
        c.energy = 4; c.block = 11; c.strength = 3; c.guardrail = 3; c.lantern = 1; c.boiler = 1;
        c.turn = 6;
        c.enemies[0].hp = 74; c.enemies[0].marked = 1; c.enemies[0].soot = 3; c.enemies[0].moveIdx = 4;
        c.enemies[1].hp = 14; c.enemies[1].moveIdx = 0;
        G.log = [];
        logLine('The Timetable raises its great hand: 18 incoming.');
        logLine('Ghost Passengers draw you an extra card.');
      });
  }
  return Boolean(name);
}
