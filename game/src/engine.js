// Run and combat rules: the whole game state lives in G, actions mutate it,
// render.js draws whatever G says. No DOM in here, so shots.js can stage runs.
import { makeRng } from './random.js';
import { STARTER_DECK, resolveCard, draftChoices, cardPrice, cardById } from './cards.js';
import { enemyById, encounterFor, RELICS } from './enemies.js';
import { generateRoute, nodeById } from './mapgen.js';
import { sfx } from './audio.js';

export const G = {
  screen: 'title', seed: 0, rng: null, run: null, combat: null,
  reward: null, shop: null, event: null, log: [], banner: '',
  selected: -1, fx: [], lastHit: null, stats: null, endTitle: '', endText: '',
};

const hasRelic = (id) => G.run.relics.includes(id);
export function logLine(text) {
  G.log.unshift(text);
  G.log = G.log.slice(0, 5);
}
function floatNum(who, text, cls = '') {
  G.fx.push({ who, text, cls, id: Math.random() });
  G.lastHit = { who, at: Date.now() };
}

export function newRun(seed) {
  G.seed = seed;
  G.rng = makeRng(seed);
  G.run = {
    hp: 80, maxHp: 80, gold: 99,
    deck: STARTER_DECK.map((c) => ({ ...c })),
    relics: [], route: generateRoute(G.rng), at: null,
  };
  G.combat = null; G.reward = null; G.shop = null; G.event = null;
  G.log = []; G.selected = -1; G.fx = [];
  G.stats = { battles: 0, cardsPlayed: 0, turns: 0, goldEarned: 0 };
  G.screen = 'map';
  logLine('The Night Tram rolls out of Fogmarket. Choose your first stop.');
}

export function openStops() {
  const { route, at } = G.run;
  if (!at) return route[0].map((n) => n.id);
  return nodeById(route, at).next;
}

export function travelTo(nodeId) {
  if (!openStops().includes(nodeId)) return;
  const node = nodeById(G.run.route, nodeId);
  G.run.at = nodeId;
  sfx.bell();
  if (node.type === 'battle' || node.type === 'elite' || node.type === 'boss') startCombat(node);
  else if (node.type === 'shop') openShop();
  else if (node.type === 'rest') { G.screen = 'rest'; }
  else if (node.type === 'event') openEvent();
}

export function makeEnemy(id, row) {
  const base = enemyById(id);
  const hp = G.rng.int(base.hp[0], base.hp[1]) + (row >= 5 && id !== 'timetable' ? 4 : 0);
  return {
    id, name: base.name, kind: base.kind, hp, maxHp: hp, block: 0,
    strength: 0, marked: hasRelic('lantern') ? 2 : 0, weak: 0, soot: 0,
    moves: base.moves, moveIdx: G.rng.int(0, base.moves.length - 1),
  };
}

export function startCombat(node) {
  const ids = encounterFor(G.rng, node.row, node.type);
  G.combat = {
    node, turn: 0, energy: 3, block: hasRelic('umbrella') ? 6 : 0,
    strength: hasRelic('heart') ? 1 : 0, guardrail: 0, lantern: 0, boiler: 0,
    weak: 0, chilled: 0,
    drawPile: G.rng.shuffle(G.run.deck.map((c) => ({ ...c }))),
    hand: [], discard: [], exhaust: [],
    enemies: ids.map((id) => makeEnemy(id, node.row)),
  };
  G.screen = 'combat';
  G.selected = -1;
  G.stats.battles++;
  logLine(node.type === 'boss'
    ? 'The Timetable itself bars the terminus. Punch every ticket you have.'
    : `${ids.map((id) => enemyById(id).name).join(' and ')} board${ids.length > 1 ? '' : 's'} without paying.`);
  beginPlayerTurn(true);
}

function drawCards(n) {
  const c = G.combat;
  for (let i = 0; i < n; i++) {
    if (c.hand.length >= 10) return;
    if (!c.drawPile.length) {
      if (!c.discard.length) return;
      c.drawPile = G.rng.shuffle(c.discard);
      c.discard = [];
      logLine('Discard shuffled back into the deck.');
    }
    c.hand.push(c.drawPile.pop());
  }
}

function beginPlayerTurn(first = false) {
  const c = G.combat;
  c.turn++;
  G.stats.turns++;
  c.block = first ? c.block : 0;
  if (c.guardrail) c.block += c.guardrail;
  c.energy = 3 + c.boiler - (c.chilled > 0 ? 1 : 0);
  if (first && hasRelic('bell')) c.energy += 1;
  c.chilled = 0;
  drawCards(5 + c.lantern + (first && hasRelic('key') ? 2 : 0));
  G.banner = `Turn ${c.turn}`;
  G.selected = -1;
  sfx.draw();
}

export const needsTarget = (card) => {
  const fx = card.fx;
  return Boolean(fx.dmg || fx.marked || fx.weak || fx.soot) && !fx.aoe && !fx.randomHits;
};
export const playable = (entry) => {
  const card = resolveCard(entry);
  return !card.fx.unplayable && card.cost <= G.combat.energy;
};

function damageEnemy(enemy, raw, idx) {
  let dmg = raw;
  if (enemy.marked > 0) dmg = Math.floor(dmg * 1.5);
  const blocked = Math.min(enemy.block, dmg);
  enemy.block -= blocked;
  enemy.hp -= dmg - blocked;
  floatNum(idx, blocked && dmg - blocked === 0 ? 'Blocked' : `-${dmg - blocked}`, blocked && dmg - blocked === 0 ? 'block' : '');
  if (enemy.hp <= 0) logLine(`${enemy.name} dissolves into fog.`);
}

function attackDamage(base) {
  const c = G.combat;
  let dmg = base + c.strength + (hasRelic('punch') ? 1 : 0);
  if (c.weak > 0) dmg = Math.floor(dmg * 0.75);
  return Math.max(0, dmg);
}

export function playCard(handIdx, targetIdx = 0) {
  const c = G.combat;
  if (!c || G.screen !== 'combat') return false;
  const entry = c.hand[handIdx];
  if (!entry) return false;
  const card = resolveCard(entry);
  if (card.fx.unplayable || card.cost > c.energy) return false;
  const alive = c.enemies.map((e, i) => [e, i]).filter(([e]) => e.hp > 0);
  let target = c.enemies[targetIdx];
  if (needsTarget(card) && (!target || target.hp <= 0)) target = alive[0]?.[0];
  c.energy -= card.cost;
  c.hand.splice(handIdx, 1);
  G.selected = -1;
  G.stats.cardsPlayed++;
  const fx = card.fx;
  if (card.type === 'attack') sfx.punch(); else if (card.type === 'power') sfx.power();
  else if (fx.energy) sfx.steam(); else if (fx.heal) sfx.heal(); else sfx.click();

  if (fx.dmg) for (let h = 0; h < (fx.hits ?? 1); h++) damageEnemy(target, attackDamage(fx.dmg), c.enemies.indexOf(target));
  if (fx.aoe) for (const [e, i] of alive) damageEnemy(e, attackDamage(fx.aoe), i);
  if (fx.randomHits) for (let h = 0; h < fx.randomHits; h++) {
    const pool = c.enemies.map((e, i) => [e, i]).filter(([e]) => e.hp > 0);
    if (!pool.length) break;
    const [e, i] = G.rng.pick(pool);
    damageEnemy(e, attackDamage(fx.randomDmg), i);
  }
  if (target && target.hp > 0) {
    if (fx.marked) target.marked += fx.marked;
    if (fx.weak) target.weak += fx.weak;
    if (fx.soot) target.soot += fx.soot;
  }
  for (const [e] of alive) {
    if (e.hp <= 0) continue;
    if (fx.markedAll) e.marked += fx.markedAll;
    if (fx.weakAll) e.weak += fx.weakAll;
    if (fx.sootAll) e.soot += fx.sootAll;
  }
  if (fx.block) { c.block += fx.block; floatNum('player', `+${fx.block} Block`, 'block'); sfx.block(); }
  if (fx.draw) drawCards(fx.draw);
  if (fx.energy) c.energy += fx.energy;
  if (fx.heal) {
    const healed = Math.min(fx.heal, G.run.maxHp - G.run.hp);
    G.run.hp += healed;
    floatNum('player', `+${healed} HP`, 'heal');
  }
  if (fx.strength) c.strength += fx.strength;
  if (fx.guardrail) c.guardrail += fx.guardrail;
  if (fx.lantern) c.lantern += fx.lantern;
  if (fx.boiler) c.boiler += fx.boiler;
  logLine(`You play ${card.name}.`);
  (fx.exhaust || card.type === 'power' ? c.exhaust : c.discard).push(entry);
  checkCombatEnd();
  return true;
}

function hurtPlayer(raw) {
  const c = G.combat;
  const blocked = Math.min(c.block, raw);
  c.block -= blocked;
  const through = raw - blocked;
  G.run.hp -= through;
  floatNum('player', through === 0 ? 'Blocked' : `-${through}`, through === 0 ? 'block' : '');
  if (through > 0) sfx.hurt();
}

export function endTurn() {
  const c = G.combat;
  if (!c || G.screen !== 'combat') return;
  const fogs = c.hand.filter((e) => e.id === 'fog').length;
  if (fogs) { G.run.hp -= 2 * fogs; logLine(`Fog in hand chokes you for ${2 * fogs}.`); }
  c.discard.push(...c.hand);
  c.hand = [];
  G.selected = -1;
  if (G.run.hp <= 0) return defeat();
  // Passengers act on the intents they showed.
  for (const [i, enemy] of c.enemies.entries()) {
    if (enemy.hp <= 0) continue;
    if (enemy.soot > 0) {
      enemy.hp -= enemy.soot;
      floatNum(i, `-${enemy.soot} Soot`);
      enemy.soot = Math.max(0, enemy.soot - 1);
      if (enemy.hp <= 0) { logLine(`${enemy.name} burns away in soot.`); continue; }
    }
    const move = enemy.moves[enemy.moveIdx % enemy.moves.length];
    enemy.moveIdx++;
    enemy.block = 0;
    if (move.kind === 'atk') {
      let per = move.dmg + enemy.strength;
      if (enemy.weak > 0) per = Math.floor(per * 0.75);
      for (let h = 0; h < (move.hits ?? 1); h++) hurtPlayer(per);
      logLine(`${enemy.name} hits you for ${per}${move.hits ? ` × ${move.hits}` : ''}.`);
      if (move.chill) { c.chilled = 1; logLine('A chill settles: 1 less Steam next turn.'); }
    } else if (move.kind === 'block') {
      enemy.block += move.amount;
      if (move.buff) enemy.strength += move.buff;
      logLine(`${enemy.name} braces behind ${move.amount} Block.`);
    } else if (move.kind === 'buff') {
      enemy.strength += move.amount;
      logLine(`${enemy.name} winds up: +${move.amount} Strength.`);
    } else if (move.kind === 'curse') {
      c.discard.push({ id: 'fog', up: false });
      if (move.chill) c.chilled = 1;
      sfx.curse();
      logLine(`${enemy.name} lets Fog into the carriage.`);
    } else if (move.kind === 'weak') {
      c.weak += move.amount;
      logLine(`${enemy.name} saps you: ${move.amount} Weak.`);
    }
    if (G.run.hp <= 0) return defeat();
  }
  for (const e of c.enemies) {
    if (e.marked > 0) e.marked--;
    if (e.weak > 0) e.weak--;
  }
  if (c.weak > 0) c.weak--;
  if (checkCombatEnd()) return;
  beginPlayerTurn();
}

function checkCombatEnd() {
  const c = G.combat;
  if (!c || c.enemies.some((e) => e.hp > 0)) return false;
  const node = c.node;
  node.done = true;
  if (hasRelic('seat')) G.run.hp = Math.min(G.run.maxHp, G.run.hp + 4);
  if (node.type === 'boss') return victory(), true;
  const gold = node.type === 'elite' ? G.rng.int(38, 55) : G.rng.int(16, 30);
  G.run.gold += gold;
  G.stats.goldEarned += gold;
  const relicPool = RELICS.filter((r) => !G.run.relics.includes(r.id));
  G.reward = {
    gold, elite: node.type === 'elite',
    cards: draftChoices(G.rng, 3, node.type === 'elite'),
    relic: node.type === 'elite' && relicPool.length ? G.rng.pick(relicPool) : null,
  };
  if (G.reward.relic) G.run.relics.push(G.reward.relic.id);
  G.combat = null;
  G.screen = 'reward';
  sfx.coin();
  logLine(`Carriage clear. +${gold} gold.`);
  return true;
}

export function chooseReward(idx) {
  if (idx >= 0 && G.reward.cards[idx]) {
    G.run.deck.push(G.reward.cards[idx]);
    logLine(`${resolveCard(G.reward.cards[idx]).name} joins your deck.`);
  }
  G.reward = null;
  G.screen = 'map';
  sfx.click();
}

function openShop() {
  const cards = draftChoices(G.rng, 5, G.rng.chance(0.3)).map((entry) => ({
    entry, price: cardPrice(resolveCard(entry), G.rng), sold: false,
  }));
  G.shop = { cards, removePrice: 75, removed: false };
  G.screen = 'shop';
}

export function buyCard(idx) {
  const item = G.shop.cards[idx];
  if (!item || item.sold || G.run.gold < item.price) return;
  G.run.gold -= item.price;
  item.sold = true;
  G.run.deck.push(item.entry);
  sfx.coin();
  logLine(`Bought ${resolveCard(item.entry).name}.`);
}

export function removeCard(deckIdx) {
  if (G.shop.removed || G.run.gold < G.shop.removePrice) return;
  const [gone] = G.run.deck.splice(deckIdx, 1);
  G.run.gold -= G.shop.removePrice;
  G.shop.removed = true;
  logLine(`The kiosk keeper burns your ${resolveCard(gone).name}.`);
}

export function leaveToMap() {
  const node = nodeById(G.run.route, G.run.at);
  if (node) node.done = true;
  G.shop = null; G.event = null;
  G.screen = 'map';
}

export function restHeal() {
  const amount = Math.floor(G.run.maxHp * 0.3) + (hasRelic('thermos') ? 12 : 0);
  G.run.hp = Math.min(G.run.maxHp, G.run.hp + amount);
  sfx.heal();
  logLine(`You sleep in the depot and recover ${amount} HP.`);
  leaveToMap();
}

export function restUpgrade(deckIdx) {
  const entry = G.run.deck[deckIdx];
  if (!entry || entry.up) return;
  entry.up = true;
  sfx.power();
  logLine(`${cardById(entry.id).name} upgraded at the workbench.`);
  leaveToMap();
}

const EVENTS = [
  {
    title: 'The Umbrella Widow’s Nephew',
    text: 'A small ghost in a too-big coat offers you his aunt’s spare umbrella, or a purse of old fares, if you will punch his ticket twice for luck.',
    choices: [
      { label: 'Take the umbrella charm (relic)', apply() { gainRandomRelic(); } },
      { label: 'Take 45 gold in old fares', apply() { G.run.gold += 45; } },
    ],
  },
  {
    title: 'A Singer in the Fog',
    text: 'Her song makes the carriage lamps burn blue. She will teach your deck a new verse, or sing your bruises away.',
    choices: [
      { label: 'Learn a rare card', apply() { G.run.deck.push(draftChoices(G.rng, 1, true)[0]); } },
      { label: 'Heal 18 HP', apply() { G.run.hp = Math.min(G.run.maxHp, G.run.hp + 18); } },
    ],
  },
  {
    title: 'The Broken Signal',
    text: 'The signal lever is stuck between stops. Force it and something in the fog notices you; oil it and lose the quiet hour.',
    choices: [
      { label: 'Force it: gain a relic, lose 8 HP', apply() { G.run.hp -= 8; gainRandomRelic(); } },
      { label: 'Oil it: upgrade a random card', apply() {
        const plain = G.run.deck.filter((c) => !c.up);
        if (plain.length) G.rng.pick(plain).up = true;
      } },
    ],
  },
];

function gainRandomRelic() {
  const pool = RELICS.filter((r) => !G.run.relics.includes(r.id));
  if (pool.length) {
    const relic = G.rng.pick(pool);
    G.run.relics.push(relic.id);
    logLine(`Relic gained: ${relic.name}.`);
  } else G.run.gold += 40;
}

function openEvent() {
  G.event = G.rng.pick(EVENTS);
  G.screen = 'event';
}

export function chooseEvent(idx) {
  const choice = G.event.choices[idx];
  if (!choice) return;
  choice.apply();
  sfx.bell();
  if (G.run.hp <= 0) return defeat();
  leaveToMap();
}

function victory() {
  G.combat = null;
  G.screen = 'end';
  G.endTitle = 'Dawn at the Terminus';
  G.endText = 'The Timetable folds itself into a paper bird and flies into the sunrise. Every passenger is home, every ticket punched. The Night Tram rests.';
  sfx.win();
}

function defeat() {
  G.combat = null;
  G.screen = 'end';
  G.endTitle = 'Lost in the Fog';
  G.endText = 'The lamps dim, the bell rings once for nobody, and the tram carries your empty coat on without you. The route remembers. Ride again.';
  sfx.lose();
}
