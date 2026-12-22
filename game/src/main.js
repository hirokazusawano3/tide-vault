// THE TIDE VAULT — game logic. One room, three locks, two resources.
// Every search costs tide ticks; dark places force the keeper's choice:
// burn lamp oil (fast) or feel in the dark (slow). Deterministic, offline.
import { LOCKS, ITEMS, FRAGMENTS, ACHIEVEMENTS, ENDINGS, HOWTO } from './data.js';

const $ = (s) => document.querySelector(s);
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem('tidevault.' + k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem('tidevault.' + k, JSON.stringify(v)); } catch {} },
};

export function newGame() {
  return {
    tide: 36, oil: 5, moves: 0, lampBurned: 0, started: Date.now(),
    inv: [], frags: [], seen: {}, locks: { drawer: false, safe: false, door: false },
    power: false, dialFree: false, oilcanUsed: false, chronoTaken: false,
    dialStage: 0, dialValue: 0, over: false, ending: null, muted: false,
  };
}
let S = newGame();
let career = store.get('career', { endings: [], achievements: [], bestTide: -1, runs: 0, fragments: 0 });

function beep(freq = 660, ms = 60) {
  if (S.muted) return;
  try {
    const ctx = beep.ctx ??= new (window.AudioContext || window.webkitAudioContext)();
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.frequency.value = freq; g.gain.value = 0.04;
    o.connect(g); g.connect(ctx.destination); o.start(); o.stop(ctx.currentTime + ms / 1000);
  } catch {}
}
function log(msg) {
  const el = $('#log'); const p = document.createElement('p'); p.textContent = msg; el.prepend(p);
  while (el.children.length > 6) el.lastChild.remove();
  $('#status').textContent = msg;
}
function frag(i) {
  if (!S.frags.includes(i)) { S.frags.push(i); log('📜 Log fragment found: ' + FRAGMENTS[i]); beep(880, 80); }
  render();
}
function give(id) {
  if (!S.inv.includes(id)) { S.inv.push(id); const it = ITEMS.find(x => x.id === id); log(`You take: ${it.icon} ${it.name}.`); beep(740, 70); }
  render();
}
function has(id) { return S.inv.includes(id); }
function spend(n, why) {
  S.tide -= n; S.moves += n;
  if (S.tide <= 0 && !S.over) { S.tide = 0; endGame('flooded'); }
  render();
}
function achieve(id) {
  if (!career.achievements.includes(id)) {
    career.achievements.push(id); store.set('career', career);
    const a = ACHIEVEMENTS.find(x => x.id === id); log(`🏆 Achievement: ${a.name} — ${a.desc}`);
  }
}

// ---------- the keeper's choice: lamp or hands ----------
function darkChoice(title, onDone) {
  fragOnceChoice();
  openModal(`
    <h2>${title}</h2>
    <p class="dilemma">It is pitch dark in there. The keeper's choice, every time:</p>
    <button class="choice" id="ch-lamp" ${S.oil <= 0 ? 'disabled' : ''}>🔦 BURN THE LAMP — spend 1 oil, search in 1 tick, see everything (oil left: ${S.oil})</button>
    <button class="choice" id="ch-feel">✋ FEEL IN THE DARK — spend 0 oil, grope for 3 ticks while the water rises</button>
    <button class="choice ghost" id="ch-back">Step back (0 ticks)</button>`);
  $('#ch-lamp') && ($('#ch-lamp').onclick = () => { S.oil--; S.lampBurned++; closeModal(); spend(1); onDone('lamp'); });
  $('#ch-feel').onclick = () => { closeModal(); spend(3); onDone('dark'); };
  $('#ch-back').onclick = closeModal;
}
function fragOnceChoice() { if (!S.seen.choice) { S.seen.choice = 1; frag(5); } }

// ---------- hotspots ----------
const HOTSPOTS = [
  { id: 'painting', label: 'Painting', key: '1', x: 6, y: 8, w: 17, h: 26, art: '🖼️' },
  { id: 'clock', label: 'Stopped Clock', key: '2', x: 27, y: 6, w: 11, h: 24, art: '🕖' },
  { id: 'tidechart', label: 'Tide Chart', key: '3', x: 41, y: 8, w: 15, h: 22, art: '📈' },
  { id: 'sampler', label: 'Sampler', key: '4', x: 59, y: 8, w: 13, h: 20, art: '🧵' },
  { id: 'window', label: 'Storm Window', key: '5', x: 76, y: 6, w: 18, h: 30, art: '🌊' },
  { id: 'logbook', label: 'Logbook & Desk', key: '6', x: 5, y: 42, w: 20, h: 18, art: '📖' },
  { id: 'drawer', label: 'Keypad Drawer', key: '7', x: 5, y: 63, w: 20, h: 16, art: '🔢' },
  { id: 'cabinet', label: 'Dark Cabinet', key: '8', x: 28, y: 40, w: 15, h: 39, art: '🗄️' },
  { id: 'bookshelf', label: 'Bookshelf', key: '9', x: 46, y: 38, w: 16, h: 41, art: '📚' },
  { id: 'safe', label: 'Moon Safe', key: '0', x: 65, y: 44, w: 16, h: 35, art: '🎛️' },
  { id: 'door', label: 'Tide Door', key: 'Q', x: 84, y: 40, w: 13, h: 46, art: '🚪' },
  { id: 'coat', label: 'Keeper\'s Coat', key: 'W', x: 65, y: 82, w: 10, h: 14, art: '🧥' },
  { id: 'underdesk', label: 'Under the Desk', key: 'E', x: 5, y: 82, w: 20, h: 14, art: '🌑' },
  { id: 'rug', label: 'Rug', key: 'R', x: 28, y: 84, w: 16, h: 12, art: '🟫' },
  { id: 'kettle', label: 'Kettle & Stove', key: 'T', x: 46, y: 82, w: 13, h: 14, art: '🫖' },
  { id: 'mirror', label: 'Fogged Mirror', key: 'Y', x: 84, y: 82, w: 13, h: 14, art: '🪞' },
  { id: 'fern', label: 'Fern Pot', key: 'U', x: 59, y: 84, w: 5, h: 12, art: '🪴' },
  { id: 'radio', label: 'Radio', key: 'I', x: 28, y: 66, w: 15, h: 13, art: '📻' },
  { id: 'fusebox', label: 'Fuse Box', key: 'O', x: 76, y: 84, w: 7, h: 12, art: '⚡' },
  { id: 'globe', label: 'Globe', key: 'P', x: 46, y: 66, w: 13, h: 13, art: '🌐' },
  { id: 'gramophone', label: 'Gramophone', key: 'A', x: 65, y: 66, w: 10, h: 13, art: '📯' },
];
export { HOTSPOTS };

function act(id) {
  if (S.over) return;
  beep(520, 40);
  switch (id) {
    case 'painting':
      spend(1);
      if (!S.seen.paintingBack && S.seen.painting) {
        S.seen.paintingBack = 1; give('photo'); frag(9);
        log('Behind the painting: a Storm Photograph, and a dry niche. The keeper hid paper where water climbs last.');
      } else { S.seen.painting = 1; frag(1); log('The plaque reads: “THE FIRST LIGHT, 1887.” A lighthouse rearing over black water. (Click again to look behind it.)'); }
      break;
    case 'clock': spend(1); frag(2); log('The clock stopped at 7:20 — the hour the light went out. Its hands have not moved since.'); break;
    case 'tidechart': spend(1); frag(3); log('The tide chart promises a low tide of 33 that never came. The keeper circled 33 three times, hard enough to tear the paper.'); break;
    case 'sampler': spend(1); frag(4); log('Cross-stitch, in plain sight all along: “ONE for the harbour, FOUR for the foam, SEVEN for home.”'); break;
    case 'window': spend(1); frag(22); log('Outside: the storm, the rocks, and a light that is not yours sweeping past. The water at the sill is already ankle-deep in the yard.'); break;
    case 'logbook':
      spend(1); frag(0); give('magnifier');
      log('The logbook lies open. Its last page: “I wrote the year backwards, so the sea could not read it.” You take the Magnifier beside it.'); break;
    case 'drawer':
      if (S.locks.drawer) { log('The drawer stands open and empty.'); break; }
      keypad('Drawer Keypad — 4 digits', '7881', () => {
        S.locks.drawer = true; give('brasskey'); achieve('firstlight');
        log('CLICK. Inside the drawer: the Brass Key, smelling of machine oil. Lock I is open.');
        render();
      });
      break;
    case 'cabinet':
      if (S.seen.cabinet) { log('The cabinet is empty now — screwdriver and oil can both taken.'); break; }
      darkChoice('The Dark Cabinet', () => { S.seen.cabinet = 1; give('screwdriver'); give('oilcan'); frag(6); log('In the cabinet: a Screwdriver and a single Oil Can. One can — and two things in this room are thirsty for it.'); });
      break;
    case 'underdesk':
      if (S.seen.underdesk) { log('Only dust and a dead spider under the desk now.'); break; }
      darkChoice('Under the Desk', () => { S.seen.underdesk = 1; give('token1'); frag(11); checkTokens(); log('Your fingers close on something round and cold: Tide Token I.'); });
      break;
    case 'bookshelf':
      if (S.seen.books) { log('The other books are only books. Mostly about weather. All of them wrong.'); break; }
      spend(2); S.seen.books = 1; give('fuse'); frag(8); log('One book is hollow — “A Keeper’s Guide to Being Forgotten.” Inside: a Brass Fuse.'); break;
    case 'safe':
      if (S.locks.safe) {
        if (!S.chronoTaken && has('oilcan') !== true) { /* fallthrough to chrono prompt below */ }
        if (!S.chronoTaken) {
          openModal(`<h2>The Moon Safe — open</h2><p>The Gold Chronometer still sits inside, heavy and ticking. Taking it costs <b>3 tide ticks</b> to carry — greed, priced in water.</p>
          <button class="choice" id="ch-chrono">⏱ TAKE THE CHRONOMETER (3 ticks)</button>
          <button class="choice ghost" id="ch-leave">Leave it</button>`);
          $('#ch-chrono').onclick = () => { closeModal(); S.chronoTaken = true; give('chronometer'); frag(18); spend(3); };
          $('#ch-leave').onclick = closeModal;
        } else log('The safe is empty. The chronometer weighs in your pocket like a second heart.');
        break;
      }
      if (!S.dialFree) {
        frag(16);
        openModal(`<h2>The Moon Safe — the dial is rusted stiff</h2>
        <p>It turns right, left, right — if it turns at all. Your Oil Can would free it in 1 tick, but the can is also the lamp's only refill.</p>
        <button class="choice" id="ch-oildial" ${has('oilcan') && !S.oilcanUsed ? '' : 'disabled'}>🛢 OIL THE DIAL — use the Oil Can (1 tick)</button>
        <button class="choice" id="ch-force">🔧 FORCE IT — ${has('screwdriver') ? 'with the screwdriver, 4 ticks' : 'bare-handed, 6 ticks'}</button>
        <button class="choice ghost" id="ch-back2">Step back</button>`);
        const done = () => { S.dialFree = true; closeModal(); log('The dial spins free now, smooth as a moon. Right, left, right.'); render(); };
        $('#ch-oildial') && ($('#ch-oildial').onclick = () => { S.oilcanUsed = true; removeItem('oilcan'); frag(7); spend(1); done(); });
        $('#ch-force').onclick = () => { spend(has('screwdriver') ? 4 : 6); done(); };
        $('#ch-back2').onclick = closeModal;
        break;
      }
      dialUI();
      break;
    case 'door': {
      frag(19);
      const missing = [];
      if (!has('brasskey')) missing.push('the Brass Key');
      if (!has('ironkey')) missing.push('the Iron Key');
      if (!S.power) missing.push('live power (its keypad is dark)');
      if (missing.length) { spend(1); log('The Tide Door will not move. Still missing: ' + missing.join(', ') + '.'); break; }
      keypad('Tide Door Keypad — 3 digits', '147', () => {
        S.locks.door = true; frag(23);
        const e = S.chronoTaken && S.frags.length >= 18 && S.tide >= 8 ? 'heir' : (S.tide >= 8 ? 'dry' : 'waist');
        endGame(e);
      });
      break;
    }
    case 'coat': spend(1); if (!S.seen.coat) { S.seen.coat = 1; give('note'); frag(15); log('In the coat pocket: a Torn Note — “Right, left, right. Like a man changing his mind twice.”'); } else log('The coat smells of pipe smoke and salt. Nothing else.'); break;
    case 'rug': spend(1); if (!S.seen.rug) { S.seen.rug = 1; give('token2'); frag(10); checkTokens(); log('Under the rug, where the floor drinks first: Tide Token II.'); } else log('The rug is already dark with water at its edges.'); break;
    case 'kettle': spend(1); frag(13); log('The kettle is cold, but its whistle cap is engraved with a waltz, not a code. Not every number in this room is a key.'); break;
    case 'mirror': spend(2); frag(17); log('You wipe the fogged mirror with your sleeve. In the clearing glass, scratched from behind: “THE THIRD TURN IS THE TIDE THAT NEVER CAME.”'); break;
    case 'fern': spend(1); if (!S.seen.fern) { S.seen.fern = 1; give('token3'); frag(12); checkTokens(); log('The fern is plastic. Buried in its dry soil: Tide Token III.'); } else log('Plastic leaves. Immortal, unhelpful.'); break;
    case 'radio':
      spend(1);
      if (S.power) { frag(14); log('The radio crackles alive: a calm voice counts the way home — “…one … four … seven…” — then the shipping forecast.'); }
      else log('The radio is dead. A small label: “MAINS ONLY. THE KEEPER DISTRUSTED BATTERIES.” It needs the fuse box alive.'); break;
    case 'fusebox':
      if (S.power) { log('The fuse box hums. Power is live — the door keypad glows faintly now.'); break; }
      if (has('fuse') && has('screwdriver')) { spend(2); S.power = true; beep(980, 120); log('Fuse in, screws down — POWER. Somewhere across the room, a keypad wakes with a green eye.'); }
      else { spend(1); log('The fuse box gapes empty. It wants a Brass Fuse, fitted with a Screwdriver.'); }
      render(); break;
    case 'globe': spend(1); frag(20); log('The globe spins and stops, as it always stops, on an island that is on no chart. The keeper has inked a tiny lighthouse there.'); break;
    case 'gramophone': spend(1); frag(21); log('You wind the gramophone. One waltz, scratchy and slow. For a moment the room is almost a ballroom, ankle-deep in the sea.'); break;
  }
  render();
}
function removeItem(id) { S.inv = S.inv.filter(x => x !== id); }
function checkTokens() { if (['token1','token2','token3'].every(has)) achieve('collector'); }

// ---------- keypad & dial ----------
let padTarget = null, padValue = '';
function keypad(title, code, onOk) {
  padTarget = { code, onOk }; padValue = '';
  openModal(`<h2>${title}</h2><div class="pad-display" id="pad-disp">_ _ _ _</div>
  <div class="pad-grid">${[1,2,3,4,5,6,7,8,9,'C',0,'⌫'].map(k => `<button class="pad-key" data-k="${k}">${k}</button>`).join('')}</div>
  <p class="hint">Type with the mouse or your keyboard digits. Esc closes.</p>`);
  document.querySelectorAll('.pad-key').forEach(b => b.onclick = () => padPress(b.dataset.k));
}
function padPress(k) {
  if (!padTarget) return;
  if (k === 'C') padValue = '';
  else if (k === '⌫') padValue = padValue.slice(0, -1);
  else if (padValue.length < padTarget.code.length) padValue += k;
  beep(600 + Number(k || 0) * 20, 40);
  $('#pad-disp').textContent = padValue.padEnd(padTarget.code.length, '_').split('').join(' ');
  if (padValue.length === padTarget.code.length) {
    if (padValue === padTarget.code) { const ok = padTarget.onOk; padTarget = null; closeModal(); spend(1); ok(); }
    else { spend(1); log('The keypad buzzes red. Wrong code — and the buzzing cost you a tick.'); padValue = ''; $('#pad-disp').textContent = '_ '.repeat(padTarget.code.length); }
  }
}
function dialUI() {
  const stages = ['RIGHT', 'LEFT', 'RIGHT'];
  openModal(`<h2>The Moon Safe Dial</h2>
  <p>Turn <b>${stages[S.dialStage]}</b> — stage ${S.dialStage + 1} of 3. (Clock & chart hold the numbers.)</p>
  <div class="dial-face"><div class="dial-num" id="dial-num">${S.dialValue}</div><div class="dial-dir">${stages[S.dialStage]}</div></div>
  <div class="dial-btns"><button class="choice" id="d-minus">◀ −1</button><button class="choice" id="d-plus">+1 ▶</button>
  <button class="choice" id="d-ten">+10</button><button class="choice" id="d-set">SET & TURN</button></div>
  <p class="hint">Keys ←/→ also turn the dial. Esc steps back.</p>`);
  const upd = () => { $('#dial-num').textContent = S.dialValue; };
  $('#d-plus').onclick = () => { S.dialValue = (S.dialValue + 1) % 100; beep(500, 25); upd(); };
  $('#d-minus').onclick = () => { S.dialValue = (S.dialValue + 99) % 100; beep(460, 25); upd(); };
  $('#d-ten').onclick = () => { S.dialValue = (S.dialValue + 10) % 100; beep(540, 25); upd(); };
  $('#d-set').onclick = () => {
    spend(1);
    if (S.dialValue === LOCKS[1].code[S.dialStage]) {
      S.dialStage++; beep(920, 90); log(`A soft tumbler falls — stage ${S.dialStage} of 3 set.`);
      if (S.dialStage >= 3) {
        S.locks.safe = true; S.dialStage = 0; give('ironkey'); achieve('safehands'); closeModal();
        log('The Moon Safe swings open: the Iron Key — and a Gold Chronometer, still ticking, priced at 3 ticks to carry.');
      } else dialUI();
    } else { S.dialStage = 0; log('The dial resets with a clunk. Wrong number — the safe forgets everything.'); dialUI(); }
    render();
  };
}

// ---------- endings ----------
function endGame(kind) {
  if (S.over) return; S.over = true; S.ending = kind;
  career.runs++; career.fragments = Math.max(career.fragments, S.frags.length);
  if (!career.endings.includes(kind)) career.endings.push(kind);
  if (kind !== 'flooded') {
    career.bestTide = Math.max(career.bestTide, S.tide);
    if (S.tide >= 15) achieve('dryboots');
    if (S.oil >= 3) achieve('oilbaron');
    if (S.lampBurned === 0) achieve('nolamp');
    if (S.chronoTaken) achieve('heir');
    if (S.frags.length >= 24) achieve('completionist');
  }
  store.set('career', career);
  const e = ENDINGS.find(x => x.id === kind);
  const mins = Math.max(0, Math.round((Date.now() - S.started) / 1000));
  openModal(`<h2>${kind === 'flooded' ? '🌊' : '🔓'} ${e.name}</h2>
  <p>${kind === 'flooded' ? 'The water takes the room, the logbook, and the light. The keeper\'s chair floats past, politely, like it is leaving first.'
    : kind === 'heir' ? 'Out — dry-shod, chronometer heavy in your pocket, the keeper\'s whole log in your head. The light behind you sweeps once, in salute. You are the keeper now.'
    : kind === 'dry' ? 'Out, with the water still at the doorstep and your boots barely wet. The storm applauds, distantly.'
    : 'Out — waist-deep, gasping, alive. The sea lets go of your coat one finger at a time.'}</p>
  <p class="stats-line">Tide left: ${S.tide} · Moves: ${S.moves} · Oil left: ${S.oil} · Fragments: ${S.frags.length}/24 · Time: ${mins}s</p>
  <button class="choice" id="again">↻ PLAY AGAIN</button>
  <button class="choice ghost" id="see-collection">SEE THE COLLECTION</button>`);
  $('#again').onclick = () => { closeModal(); S = newGame(); log('A new tide, a new keeper. The room resets — the sea is patient.'); render(); };
  $('#see-collection').onclick = () => showCollection();
  render();
}

// ---------- panels ----------
function openModal(html) { $('#modal').innerHTML = html; $('#modal-wrap').classList.add('open'); }
function closeModal() { $('#modal-wrap').classList.remove('open'); padTarget = null; }
function showHowto() { openModal(`<h2>How to Play</h2><pre class="howto">${HOWTO}</pre><button class="choice" id="m-close">CLOSE</button>`); $('#m-close').onclick = closeModal; }
function showCollection() {
  const fragRows = FRAGMENTS.map((f, i) => `<li class="${S.frags.includes(i) || career.fragments > i ? 'got' : ''}">${S.frags.includes(i) ? f : (i < career.fragments ? f + ' (a past run)' : '· · · not yet found · · ·')}</li>`).join('');
  openModal(`<h2>The Keeper's Collection — proof of depth, counted live</h2>
  <div class="cols">
   <div><h3>Items (${ITEMS.length})</h3><ul>${ITEMS.map(it => `<li class="${has(it.id) ? 'got' : ''}">${it.icon} ${it.name} — ${it.where}</li>`).join('')}</ul>
   <h3>Locks (${LOCKS.length})</h3><ul>${LOCKS.map(l => `<li class="${S.locks[l.id] ? 'got' : ''}">${l.name} · ${l.kind}</li>`).join('')}</ul>
   <h3>Endings seen (${career.endings.length}/${ENDINGS.length})</h3><ul>${ENDINGS.map(e => `<li class="${career.endings.includes(e.id) ? 'got' : ''}">${e.name} — ${e.rule}</li>`).join('')}</ul></div>
   <div><h3>Log fragments (${S.frags.length}/${FRAGMENTS.length} this run · best ${career.fragments})</h3><ul class="frags">${fragRows}</ul>
   <h3>Achievements (${career.achievements.length}/${ACHIEVEMENTS.length})</h3><ul>${ACHIEVEMENTS.map(a => `<li class="${career.achievements.includes(a.id) ? 'got' : ''}">🏆 ${a.name} — ${a.desc}</li>`).join('')}</ul>
   <p class="stats-line">Career: ${career.runs} runs · best tide left ${career.bestTide < 0 ? '—' : career.bestTide} · this run: ${S.moves} moves, ${S.lampBurned} lamp burns</p></div>
  </div><button class="choice" id="m-close2">CLOSE</button>`);
  $('#m-close2').onclick = closeModal;
}

// ---------- render ----------
function render() {
  $('#tide-fill').style.width = Math.max(0, S.tide / 36 * 100) + '%';
  $('#tide-num').textContent = S.tide;
  $('#oil-num').textContent = '🔦'.repeat(S.oil) + ` (${S.oil})`;
  $('#moves-num').textContent = S.moves;
  $('#frag-num').textContent = `${S.frags.length}/24`;
  $('#water').style.height = Math.min(92, (36 - S.tide) * 2.4) + '%';
  $('#inv').innerHTML = S.inv.length
    ? S.inv.map(id => { const it = ITEMS.find(x => x.id === id); return `<button class="inv-item" data-item="${id}" title="${it.name} — ${it.where}">${it.icon}<span>${it.name}</span></button>`; }).join('')
    : '<p class="empty">Nothing yet. The room is full of answers.</p>';
  document.querySelectorAll('.inv-item').forEach(b => b.onclick = () => useItem(b.dataset.item));
  document.querySelectorAll('.hotspot').forEach(h => {
    const id = h.dataset.id;
    h.classList.toggle('done', !!(S.seen[id] || (id === 'drawer' && S.locks.drawer) || (id === 'safe' && S.locks.safe) || (id === 'door' && S.locks.door)));
  });
}
function useItem(id) {
  if (id === 'oilcan' && !S.oilcanUsed) {
    openModal(`<h2>The Oil Can — one can, two thirsts</h2>
    <p>Pour it into the lamp (+3 oil, dark places get cheap) — or save it for the rusty safe dial. You cannot do both.</p>
    <button class="choice" id="oc-lamp">🔦 FILL THE LAMP (+3 oil)</button>
    <button class="choice ghost" id="oc-save">Save it for the dial</button>`);
    $('#oc-lamp').onclick = () => { S.oilcanUsed = true; S.oil += 3; removeItem('oilcan'); frag(7); closeModal(); log('The lamp drinks deep: +3 oil. The safe dial will have to be forced, slowly, when its time comes.'); render(); };
    $('#oc-save').onclick = closeModal;
  } else if (id === 'magnifier') { log('Through the magnifier, the logbook\'s margin reads: “BACKWARDS. ALWAYS BACKWARDS.”'); }
  else if (id === 'note') { log('The Torn Note: “Right, left, right. Like a man changing his mind twice.” — the safe dial\'s turning order.'); }
  else if (id === 'photo') { log('The Storm Photograph: the lighthouse in 1887, new-painted, the keeper young on its steps, waving at the camera like the sea was a friend.'); }
  else { const it = ITEMS.find(x => x.id === id); log(`${it.icon} ${it.name} — ${it.where}.`); }
}

// ---------- boot & input ----------
function boot() {
  $('#room').innerHTML = HOTSPOTS.map(h => `<button class="hotspot" data-id="${h.id}" style="left:${h.x}%;top:${h.y}%;width:${h.w}%;height:${h.h}%" aria-label="${h.label}"><span class="hs-art">${h.art}</span><span class="hs-label">${h.label}</span><span class="hs-key">${h.key}</span></button>`).join('') + '<div id="water"></div>';
  document.querySelectorAll('.hotspot').forEach(h => h.onclick = () => act(h.dataset.id));
  $('#btn-howto').onclick = showHowto;
  $('#btn-collection').onclick = showCollection;
  $('#btn-restart').onclick = () => { S = newGame(); closeModal(); log('A new tide, a new keeper.'); render(); };
  $('#btn-mute').onclick = (e) => { S.muted = !S.muted; e.target.textContent = S.muted ? '🔇' : '🔊'; };
  $('#modal-wrap').addEventListener('click', (e) => { if (e.target.id === 'modal-wrap') closeModal(); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeModal();
    else if (padTarget && /^[0-9]$/.test(e.key)) padPress(e.key);
    else if ($('#modal-wrap').classList.contains('open')) {
      if (e.key === 'ArrowRight') { const b = $('#d-plus'); b && b.click(); }
      if (e.key === 'ArrowLeft') { const b = $('#d-minus'); b && b.click(); }
    }
    else if (e.key.toLowerCase() === 'h') showHowto();
    else if (e.key.toLowerCase() === 'c') showCollection();
    else if (e.key.toLowerCase() === 'm') $('#btn-mute').click();
    else { const h = HOTSPOTS.find(x => x.key.toLowerCase() === e.key.toLowerCase()); if (h) act(h.id); }
  });
  log('Locked in. The tide gauge reads 36 ticks and falling. Burn the lamp, or feel in the dark — every move is that choice.');
  render();
  stageShot();
}

// Deterministic screenshot staging (?shot=cover|howto|mid|collection|heir):
// states are built from the game's own items, fragments and locks.
function stageShot() {
  const shot = new URLSearchParams(location.search).get('shot');
  if (!shot || shot === 'cover') return;
  if (shot === 'howto') { showHowto(); return; }
  if (shot === 'heir') {
    // The finale, staged one move before it happens: both keys in hand, the
    // chronometer taken (greed paid for), power live, 19 fragments in reach.
    // The door keypad is then typed for real, so this frame is the game's own
    // ending screen — The Keeper's Heir — not a mock-up.
    S.tide = 10; S.oil = 3; S.moves = 26; S.lampBurned = 2;
    ['brasskey', 'ironkey', 'chronometer', 'magnifier', 'note', 'photo', 'token1', 'token2', 'token3'].forEach(id => { if (!S.inv.includes(id)) S.inv.push(id); });
    [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 14, 15, 16, 17].forEach(i => { if (!S.frags.includes(i)) S.frags.push(i); });
    S.locks.drawer = true; S.locks.safe = true; S.power = true; S.dialFree = true; S.chronoTaken = true;
    S.seen.cabinet = 1; S.seen.books = 1; S.seen.coat = 1; S.seen.rug = 1; S.seen.fern = 1; S.seen.underdesk = 1;
    log('Two keys, one live fuse, the chronometer heavy in your pocket. Only the Tide Door is left.');
    render();
    act('door');
    ['1', '4', '7'].forEach(k => { const b = document.querySelector(`.pad-key[data-k="${k}"]`); if (b) b.click(); });
    return;
  }
  // a mid-game keeper: drawer open, cabinet looted by lamplight, fuse in
  S.tide = 19; S.oil = 3; S.moves = 17; S.lampBurned = 2;
  ['magnifier', 'brasskey', 'screwdriver', 'fuse', 'token1', 'token2', 'note'].forEach(id => { if (!S.inv.includes(id)) S.inv.push(id); });
  [0, 1, 2, 3, 4, 5, 6, 8, 10, 11, 15].forEach(i => { if (!S.frags.includes(i)) S.frags.push(i); });
  S.locks.drawer = true; S.power = true; S.dialFree = true; S.seen.cabinet = 1; S.seen.books = 1;
  if (!career.achievements.includes('firstlight')) career.achievements.push('firstlight');
  log('The drawer is open, the fuse hums, the dial spins free. Two locks down — the Moon Safe is open under your hands.');
  render();
  if (shot === 'collection') showCollection();
  if (shot === 'mid') { S.dialValue = 20; S.dialStage = 1; dialUI(); }
}
document.addEventListener('DOMContentLoaded', boot);
export { S, act, showHowto, showCollection, endGame };
