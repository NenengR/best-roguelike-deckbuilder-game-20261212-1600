// Drawing G: carriage backdrop, combat stage, route map and every panel.
import { G, openStops, playable, needsTarget } from './engine.js';
import { resolveCard } from './cards.js';
import { intentLabel, RELICS } from './enemies.js';
import { NODE_META, STOP_NAMES, nodeById } from './mapgen.js';
import { conductorArt, enemyArt } from './art.js';
import { isMuted } from './audio.js';

const esc = (s) => String(s).replace(/[&<>"]/g, (ch) =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));

export function cardHtml(entry, attrs = '', extraCls = '', keyHint = '') {
  const card = resolveCard(entry);
  const rare = card.rarity === 'rare' ? '★★★' : card.rarity === 'uncommon' ? '★★' : card.rarity === 'common' ? '★' : '';
  return `<button class="card ${card.type} ${extraCls}" ${attrs} title="${esc(card.name)}">
    <span class="cost">${card.fx.unplayable ? '—' : card.cost}</span>
    ${rare ? `<span class="rare">${rare}</span>` : ''}
    <div class="cname">${esc(card.name)}</div>
    <span class="ctype">${card.type}</span>
    <div class="art">${card.icon}</div>
    <div class="ctext">${card.text}</div>
    ${keyHint ? `<span class="key">${keyHint}</span>` : ''}
  </button>`;
}

function backdrop() {
  return `<div class="scene">
    <div class="windows"><div class="window"></div><div class="window"></div><div class="window"></div><div class="window"></div></div>
    <div class="lamps"><div class="lamp"></div><div class="lamp"></div><div class="lamp"></div></div>
    <div class="floor"></div>
    <div class="fog" style="bottom:150px"></div>
    <div class="fog" style="bottom:40px;animation-delay:-8s"></div>
  </div>`;
}

function topbar() {
  const run = G.run;
  if (!run) return `<div class="topbar"><div class="logo">🚃 The <b>Night Tram</b></div></div>`;
  const hpPct = Math.max(0, (run.hp / run.maxHp) * 100);
  const relics = run.relics.map((id) => {
    const r = RELICS.find((x) => x.id === id);
    return `<div class="relic" title="${esc(r.name)}: ${esc(r.text)}">${r.icon}</div>`;
  }).join('');
  const stop = run.at ? STOP_NAMES[nodeById(run.route, run.at).row] : 'Fogmarket';
  return `<div class="topbar">
    <div class="logo">🚃 The <b>Night Tram</b></div>
    <div class="stat">❤️ <div class="hpbar"><i style="width:${hpPct}%"></i><span>${run.hp} / ${run.maxHp}</span></div></div>
    <div class="stat" title="Gold">🪙 ${run.gold}</div>
    <div class="stat" title="Cards in your deck">🎟️ Deck ${run.deck.length}</div>
    <div class="stat" title="Current stop">📍 ${esc(stop)}</div>
    <div class="stat" title="Run seed">🌱 ${G.seed}</div>
    <div class="relics">${relics}</div>
    <button class="iconbtn" data-act="help" title="How to play (H)">? Help</button>
    <button class="iconbtn" data-act="mute" title="Sound (M)">${isMuted() ? '🔇' : '🔊'}</button>
  </div>`;
}

function badgesFor(enemy) {
  const b = [];
  if (enemy.block > 0) b.push(`<span class="badge block">🛡️ ${enemy.block} Block</span>`);
  if (enemy.strength > 0) b.push(`<span class="badge bad">💪 +${enemy.strength} Str</span>`);
  if (enemy.marked > 0) b.push(`<span class="badge bad">🎯 Marked ${enemy.marked}</span>`);
  if (enemy.weak > 0) b.push(`<span class="badge good">🌀 Weak ${enemy.weak}</span>`);
  if (enemy.soot > 0) b.push(`<span class="badge bad">🔥 Soot ${enemy.soot}</span>`);
  return b.join('');
}

function floatsFor(who) {
  return G.fx.filter((f) => f.who === who)
    .map((f, i) => `<div class="floatnum ${f.cls}" style="left:${38 + i * 14}%;top:${6 + i * 9}%">${esc(f.text)}</div>`)
    .join('');
}

function combatHtml() {
  const c = G.combat;
  const selectedCard = G.selected >= 0 && c.hand[G.selected] ? resolveCard(c.hand[G.selected]) : null;
  const targeting = selectedCard && needsTarget(selectedCard);
  const playerBadges = [
    c.block > 0 ? `<span class="badge block">🛡️ ${c.block} Block</span>` : '',
    c.strength > 0 ? `<span class="badge good">💪 +${c.strength} Str</span>` : '',
    c.guardrail > 0 ? `<span class="badge good">🧥 Guardrail ${c.guardrail}</span>` : '',
    c.lantern > 0 ? `<span class="badge good">👻 Draw +${c.lantern}</span>` : '',
    c.boiler > 0 ? `<span class="badge good">🔥 Steam +${c.boiler}</span>` : '',
    c.weak > 0 ? `<span class="badge bad">🌀 Weak ${c.weak}</span>` : '',
  ].join('');
  const enemies = c.enemies.map((enemy, i) => {
    if (enemy.hp <= 0) return '';
    const move = enemy.moves[enemy.moveIdx % enemy.moves.length];
    const intent = intentLabel(move, enemy.strength);
    const hit = G.lastHit && G.lastHit.who === i && Date.now() - G.lastHit.at < 450 ? 'hit' : '';
    return `<div class="fighter ${targeting ? 'targetable' : ''} ${hit}" data-act="target" data-i="${i}">
      <div class="intent ${intent.cls}"><small>${intent.sub}</small>${intent.icon} ${intent.label}</div>
      ${floatsFor(i)}
      ${enemyArt(enemy.kind, enemy.kind === 'boss')}
      <div class="nameplate">${esc(enemy.name)}</div>
      <div class="plate-hp"><i style="width:${(enemy.hp / enemy.maxHp) * 100}%"></i><span>${enemy.hp} / ${enemy.maxHp}</span></div>
      <div class="badges">${badgesFor(enemy)}</div>
    </div>`;
  }).join('');
  const hand = c.hand.map((entry, i) => {
    const card = resolveCard(entry);
    const angle = (i - (c.hand.length - 1) / 2) * 4.5;
    const lift = Math.abs(i - (c.hand.length - 1) / 2) * 7;
    const cls = `${playable(entry) ? '' : 'unplayable'} ${G.selected === i ? 'selected' : ''}`;
    return cardHtml(entry, `data-act="card" data-i="${i}" style="transform:rotate(${angle}deg) translateY(${lift}px)"`,
      cls, `${i + 1}`).replace('class="card', `data-cost="${card.cost}" class="card`);
  }).join('');
  const hitP = G.lastHit && G.lastHit.who === 'player' && Date.now() - G.lastHit.at < 450 ? 'hit' : '';
  return `<div class="stage">
    ${G.banner ? `<div class="turnbanner">${esc(G.banner)}</div>` : ''}
    <div class="log">${G.log.map((l) => `<div>${esc(l)}</div>`).join('')}</div>
    <div class="conductor fighter ${hitP}">
      ${floatsFor('player')}
      ${conductorArt()}
      <div class="nameplate">You, the Conductor</div>
      <div class="plate-hp"><i style="width:${(G.run.hp / G.run.maxHp) * 100}%"></i><span>${G.run.hp} / ${G.run.maxHp}</span></div>
      <div class="badges">${playerBadges}</div>
    </div>
    <div class="enemies">${enemies}</div>
    ${targeting ? `<div class="hint">Choose a passenger for <b>${esc(selectedCard.name)}</b> (click, or ← → then Enter, Esc cancels)</div>` : ''}
    <div class="handbar">
      <div class="steam" title="Steam: your energy this turn"><div><b>${c.energy}</b><small>STEAM</small></div></div>
      <div class="pile deck" title="Draw pile"><div><b>${c.drawPile.length}</b><small>Deck</small></div></div>
      <div class="hand">${hand}</div>
      <div class="pile discard" title="Discard pile"><div><b>${c.discard.length}</b><small>Discard</small></div></div>
      <button class="endturn" data-act="endturn">End Turn ⏭</button>
    </div>
  </div>`;
}

function mapHtml() {
  const run = G.run;
  const open = openStops();
  const nodes = run.route.flat();
  const lines = nodes.flatMap((node) => node.next.map((nextId) => {
    const to = nodeById(run.route, nextId);
    const live = open.includes(nextId) && (run.at === node.id || !run.at);
    return `<line x1="${node.x * 100}" y1="${node.y * 100}" x2="${to.x * 100}" y2="${to.y * 100}"
      stroke="${live ? '#ffd98a' : '#7d9b96'}" stroke-width="${live ? 0.55 : 0.32}"
      stroke-dasharray="1.6 1.2" opacity="${live ? 1 : 0.65}"/>`;
  })).join('');
  const dots = nodes.map((node) => {
    const meta = NODE_META[node.type];
    const state = node.done ? 'done' : run.at === node.id ? 'here' : open.includes(node.id) ? 'open' : 'locked';
    return `<button class="node ${node.type} ${state}" data-act="travel" data-id="${node.id}"
      style="left:${node.x * 100}%;top:${node.y * 100}%" title="${meta.label} at ${STOP_NAMES[node.row]}">
      <span class="dot">${node.done ? '✓' : meta.icon}</span>
      <small>${STOP_NAMES[node.row]}<br>${meta.label}</small>
    </button>`;
  }).join('');
  return `<div class="panel">
    <h2>🚃 The Route to Dawn</h2>
    <div class="sub">Eight stops through the fog. Battle for cards and gold, brave elites for relics,
      rest at depots, and face <b>The Timetable</b> at the Terminus. Click a glowing stop to travel.</div>
    <div class="mapwrap"><svg viewBox="0 0 100 100" preserveAspectRatio="none">${lines}</svg>${dots}</div>
  </div>`;
}

function rewardHtml() {
  const r = G.reward;
  const cards = r.cards.map((entry, i) =>
    `<div>${cardHtml(entry, `data-act="reward" data-i="${i}"`)}</div>`).join('');
  return `<div class="panel">
    <h2>${r.elite ? '👑 Elite Defeated' : '⚔️ Carriage Clear'}</h2>
    <div class="sub">You collect <b>🪙 ${r.gold} gold</b>${r.relic ? ` and the relic <b>${r.relic.icon} ${esc(r.relic.name)}</b> (${esc(r.relic.text)})` : ''}.
      Add one ticket to your deck, or travel light.</div>
    <div class="choices">${cards}</div>
    <button class="ghostbtn" data-act="reward" data-i="-1">Skip: keep the deck lean</button>
  </div>`;
}

function shopHtml() {
  const s = G.shop;
  const cards = s.cards.map((item, i) => `<div>
      ${cardHtml(item.entry, `data-act="buy" data-i="${i}"`, item.sold || G.run.gold < item.price ? 'unplayable' : '')}
      <div class="price">${item.sold ? 'Sold' : `🪙 ${item.price}`}</div></div>`).join('');
  const removable = G.run.deck.map((entry, i) => {
    const card = resolveCard(entry);
    return `<button class="deckchip" data-act="remove" data-i="${i}">${card.icon} ${esc(card.name)} <small>${card.cost}⚡</small></button>`;
  }).join('');
  return `<div class="panel">
    <h2>🛒 The Kiosk</h2>
    <div class="sub">A keeper with too many eyes sells tickets by lamplight. You have <b>🪙 ${G.run.gold}</b>.</div>
    <div class="choices">${cards}</div>
    <div class="sub" style="margin:16px 0 6px">${s.removed ? 'One ticket burned. The keeper smiles with all her eyes.'
      : `Or burn one card from your deck for 🪙 ${s.removePrice}:`}</div>
    ${s.removed ? '' : `<div class="decklist">${removable}</div>`}
    <button class="bigbtn" data-act="leave">Back to the route</button>
  </div>`;
}

function restHtml() {
  const heal = Math.floor(G.run.maxHp * 0.3) + (G.run.relics.includes('thermos') ? 12 : 0);
  const upgradable = G.run.deck.map((entry, i) => ({ entry, i })).filter(({ entry }) => !entry.up && entry.id !== 'fog');
  const chips = upgradable.map(({ entry, i }) => {
    const card = resolveCard(entry);
    return `<button class="deckchip" data-act="upgrade" data-i="${i}">${card.icon} ${esc(card.name)} → ${esc(card.name)}+</button>`;
  }).join('');
  return `<div class="panel">
    <h2>🛏️ Depot Rest</h2>
    <div class="sub">The tram sighs to a stop. Sleep, or work the bench while the fog waits outside.</div>
    <div class="choices">
      <button class="bigbtn" data-act="heal">😴 Sleep: heal ${heal} HP</button>
    </div>
    <div class="sub" style="margin:18px 0 6px">…or upgrade one card:</div>
    <div class="decklist">${chips || '<div class="sub">Every card already upgraded.</div>'}</div>
  </div>`;
}

function eventHtml() {
  const e = G.event;
  return `<div class="panel">
    <h2>❓ ${esc(e.title)}</h2>
    <div class="sheet"><p>${esc(e.text)}</p></div>
    <div class="choices" style="margin-top:20px">
      ${e.choices.map((ch, i) => `<button class="bigbtn" data-act="event" data-i="${i}">${esc(ch.label)}</button>`).join('')}
    </div>
  </div>`;
}

function titleHtml() {
  return `<div class="panel">
    <h1>The Night Tram</h1>
    <div class="sub">A roguelike deckbuilder. You conduct the last tram through a fogbound city:
      punch tickets, ring the bell, and read every passenger's <b>intent</b> before it lands.
      Build your deck stop by stop, claim relics from elites, and reach the Terminus before dawn.</div>
    <div class="choices" style="gap:14px;margin-bottom:14px">
      ${cardHtml({ id: 'punch', up: false })}
      ${cardHtml({ id: 'brake', up: false })}
      ${cardHtml({ id: 'golden', up: false })}
    </div>
    <button class="bigbtn" data-act="start">🚃 Board the Night Tram</button>
    <div class="footer-note">Mouse or keyboard: 1-9 play cards · ← → choose target · Enter confirm · E end turn · H help · M mute</div>
  </div>`;
}

function endHtml() {
  const s = G.stats;
  return `<div class="panel">
    <h1>${esc(G.endTitle)}</h1>
    <div class="sub">${esc(G.endText)}</div>
    <div class="sheet"><p>🌱 Seed ${G.seed} · ⚔️ ${s.battles} battles · 🎟️ ${s.cardsPlayed} cards played ·
      🔄 ${s.turns} turns · 🪙 ${s.goldEarned} gold earned · 🃏 deck of ${G.run.deck.length} ·
      ✨ ${G.run.relics.length} relics</p></div>
    <button class="bigbtn" data-act="start">🚃 Ride again (new seed)</button>
  </div>`;
}

function helpHtml() {
  if (!G.showHelp) return '';
  return `<div class="help"><div class="sheet">
    <h2 style="font-size:28px;margin-bottom:12px">How to conduct</h2>
    <p>Each turn you gain <b>3 Steam</b> ⚡ and draw <b>5 cards</b>. Click a card to play it;
      attacks ask you to click a passenger. The bubble over each passenger is their <b>intent</b>:
      exactly what they will do when you end your turn. Block absorbs damage and fades each turn.</p>
    <p><b>Marked</b> passengers take 50% more damage. <b>Weak</b> deals 25% less. <b>Soot</b> burns each turn.
      Powers stay in play all battle. Exhausted cards leave the fight. Fog curses hurt if left in hand.</p>
    <p>Win battles to draft new cards, beat elites for relics, spend gold at kiosks, rest or upgrade
      at depots, and defeat <b>The Timetable</b> at the Terminus to see dawn.</p>
    <p><span class="kbd">1</span>–<span class="kbd">9</span> play card · <span class="kbd">←</span><span class="kbd">→</span> target ·
      <span class="kbd">Enter</span> confirm · <span class="kbd">E</span> end turn · <span class="kbd">Esc</span> cancel ·
      <span class="kbd">M</span> mute</p>
    <button class="bigbtn" data-act="help">Close</button>
  </div></div>`;
}

export function render() {
  const screens = {
    title: titleHtml, map: mapHtml, combat: combatHtml, reward: rewardHtml,
    shop: shopHtml, rest: restHtml, event: eventHtml, end: endHtml,
  };
  document.getElementById('app').innerHTML =
    backdrop() + topbar() + (screens[G.screen] ?? titleHtml)() + helpHtml();
}
