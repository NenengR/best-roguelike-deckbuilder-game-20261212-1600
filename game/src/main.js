// Input and boot: mouse clicks, keyboard conducting, and the first render.
import { G, newRun, travelTo, playCard, endTurn, chooseReward, buyCard,
  removeCard, leaveToMap, restHeal, restUpgrade, chooseEvent, needsTarget } from './engine.js';
import { resolveCard } from './cards.js';
import { render } from './render.js';
import { stageShot } from './shots.js';
import { seedFromQuery } from './random.js';
import { toggleMute, sfx } from './audio.js';

let fxTimer = null;
function refresh() {
  render();
  if (G.fx.length) {
    clearTimeout(fxTimer);
    fxTimer = setTimeout(() => { G.fx = []; G.banner = ''; render(); }, 1150);
  } else if (G.banner) {
    clearTimeout(fxTimer);
    fxTimer = setTimeout(() => { G.banner = ''; render(); }, 1650);
  }
}

function tryPlay(handIdx, targetIdx = firstAlive()) {
  const entry = G.combat?.hand[handIdx];
  if (!entry) return;
  const card = resolveCard(entry);
  if (card.fx.unplayable || card.cost > G.combat.energy) { sfx.click(); return; }
  if (needsTarget(card) && G.combat.enemies.filter((e) => e.hp > 0).length > 1
      && G.selected !== handIdx) {
    G.selected = handIdx;
    sfx.click();
    refresh();
    return;
  }
  playCard(handIdx, targetIdx);
  refresh();
}

const firstAlive = () => G.combat ? G.combat.enemies.findIndex((e) => e.hp > 0) : 0;

document.getElementById('app').addEventListener('click', (event) => {
  const el = event.target.closest('[data-act]');
  if (!el) return;
  const act = el.dataset.act;
  const i = Number(el.dataset.i);
  if (act === 'start') { newRun(seedFromQuery()); sfx.bell(); }
  else if (act === 'travel') travelTo(el.dataset.id);
  else if (act === 'card') return tryPlay(i);
  else if (act === 'target') {
    if (G.selected >= 0) { const sel = G.selected; G.selected = -1; playCard(sel, i); }
    else return;
  }
  else if (act === 'endturn') endTurn();
  else if (act === 'reward') chooseReward(i);
  else if (act === 'buy') buyCard(i);
  else if (act === 'remove') removeCard(i);
  else if (act === 'leave') leaveToMap();
  else if (act === 'heal') restHeal();
  else if (act === 'upgrade') restUpgrade(i);
  else if (act === 'event') chooseEvent(i);
  else if (act === 'help') G.showHelp = !G.showHelp;
  else if (act === 'mute') toggleMute();
  else return;
  refresh();
});

let targetCursor = 0;
document.addEventListener('keydown', (event) => {
  const key = event.key;
  if (key === 'm' || key === 'M') { toggleMute(); refresh(); return; }
  if (key === 'h' || key === 'H') { G.showHelp = !G.showHelp; refresh(); return; }
  if (G.screen === 'title' || G.screen === 'end') {
    if (key === 'Enter' || key === ' ') { newRun(seedFromQuery()); refresh(); }
    return;
  }
  if (G.screen !== 'combat') return;
  if (/^[1-9]$/.test(key)) tryPlay(Number(key) - 1);
  else if (key === 'e' || key === 'E' || key === ' ') { event.preventDefault(); endTurn(); refresh(); }
  else if (key === 'Escape') { G.selected = -1; G.showHelp = false; refresh(); }
  else if ((key === 'ArrowLeft' || key === 'ArrowRight') && G.selected >= 0) {
    const alive = G.combat.enemies.map((e, i) => i).filter((i) => G.combat.enemies[i].hp > 0);
    const pos = alive.indexOf(targetCursor);
    targetCursor = alive[(pos + (key === 'ArrowRight' ? 1 : alive.length - 1)) % alive.length];
    document.querySelectorAll('.fighter.targetable .art').forEach((art, j) => {
      art.style.outlineStyle = alive[j] === targetCursor ? 'solid' : 'dashed';
    });
  } else if (key === 'Enter' && G.selected >= 0) {
    const sel = G.selected; G.selected = -1;
    playCard(sel, targetCursor);
    refresh();
  }
});

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
if (shot && stageShot(shot, seedFromQuery())) refresh();
else refresh();
