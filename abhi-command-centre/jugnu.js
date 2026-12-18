/* Jugnu: animated firefly buddy, chat, rewards, reminders, 3D background */
(() => {
const NICK = 'Tubelight';
const VAPID_PUBLIC = 'BBDwUeyti51TYI1YffZ316mo8tvS1-WlHYI6B2Mv9Df40AB_DL75Yrlxbg8hjn5KQI9iBUHRBa6odznoGq9gksk';
const A = () => window.APP;
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad = n => String(n).padStart(2, '0');
const ymd = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const parse = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const today = () => ymd(new Date());
const addDays = (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return ymd(d); };
const diffDays = (a, b) => Math.round((parse(a) - parse(b)) / 864e5);
const fmt = s => s ? parse(s).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' }) : 'no date';
const pick = a => a[Math.floor(Math.random() * a.length)];
const lsGet = k => { try { return localStorage.getItem(k); } catch { return null; } };
const lsSet = (k, v) => { try { localStorage.setItem(k, v); } catch {} };
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- character ---------- */
const FACE = {
  happy:  { mouth: 'M-14 22 Q0 36 14 22', brows: false, glow: '#ffe066' },
  excited:{ mouth: 'M-16 20 Q0 42 16 20 Z', brows: false, glow: '#ffd23f' },
  neutral:{ mouth: 'M-10 26 Q0 30 10 26', brows: false, glow: '#ffe9a8' },
  worried:{ mouth: 'M-10 30 Q0 22 10 30', brows: 'worried', glow: '#ffb86b' },
  angry:  { mouth: 'M-12 30 Q0 20 12 30', brows: 'angry', glow: '#ff4d6d' }
};
function svgBuddy(id, size) {
  return `<svg class="jg-svg" id="${id}" viewBox="-120 -130 240 260" width="${size}" height="${size}" role="img" aria-label="Jugnu, your firefly buddy">
  <defs>
    <radialGradient id="${id}-glow" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(0 70) scale(95)">
      <stop offset="0" stop-color="var(--jg-glow,#ffe066)" stop-opacity=".95"/><stop offset=".45" stop-color="var(--jg-glow,#ffe066)" stop-opacity=".35"/><stop offset="1" stop-color="var(--jg-glow,#ffe066)" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="${id}-body" x1="0" y1="-80" x2="0" y2="80" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#a855f7"/><stop offset="1" stop-color="#ec4899"/></linearGradient>
    <radialGradient id="${id}-tail" cx="0" cy="62" r="40" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#fffbe6"/><stop offset=".6" stop-color="var(--jg-glow,#ffe066)"/><stop offset="1" stop-color="#f59e0b"/></radialGradient>
  </defs>
  <circle class="jg-halo" cx="0" cy="70" r="95" fill="url(#${id}-glow)"/>
  <g class="jg-sway">
    <g class="jg-wings">
      <ellipse class="jg-wing l" cx="-52" cy="-6" rx="44" ry="24" fill="#e9d5ff" fill-opacity=".55" stroke="#f5d0fe" stroke-width="2" transform="rotate(-25 -52 -6)"/>
      <ellipse class="jg-wing r" cx="52" cy="-6" rx="44" ry="24" fill="#e9d5ff" fill-opacity=".55" stroke="#f5d0fe" stroke-width="2" transform="rotate(25 52 -6)"/>
    </g>
    <g class="jg-breathe">
      <ellipse cx="0" cy="62" rx="36" ry="34" fill="url(#${id}-tail)"/>
      <path d="M-30 52 Q0 60 30 52 M-33 70 Q0 78 33 70" stroke="#f59e0b" stroke-opacity=".5" stroke-width="3" fill="none"/>
      <ellipse cx="0" cy="0" rx="62" ry="58" fill="url(#${id}-body)"/>
      <g class="jg-ant l"><path d="M-20 -52 Q-36 -92 -46 -104" stroke="#7c3aed" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="-46" cy="-106" r="9" fill="#ffe066"/></g>
      <g class="jg-ant r"><path d="M20 -52 Q36 -92 46 -104" stroke="#7c3aed" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="46" cy="-106" r="9" fill="#ffe066"/></g>
      <g class="jg-eyes">
        <g class="jg-eye" data-x="-22"><ellipse cx="-22" cy="-6" rx="17" ry="20" fill="#fff"/><g class="jg-pupil"><circle cx="-22" cy="-6" r="9" fill="#2e1065"/><circle cx="-19" cy="-10" r="3.2" fill="#fff"/></g><rect class="jg-lid" x="-41" y="-28" width="38" height="0" fill="#a855f7"/></g>
        <g class="jg-eye" data-x="22"><ellipse cx="22" cy="-6" rx="17" ry="20" fill="#fff"/><g class="jg-pupil"><circle cx="22" cy="-6" r="9" fill="#2e1065"/><circle cx="25" cy="-10" r="3.2" fill="#fff"/></g><rect class="jg-lid" x="3" y="-28" width="38" height="0" fill="#a855f7"/></g>
      </g>
      <g class="jg-brows"><path class="b l" d="M-36 -32 L-10 -30" stroke="#2e1065" stroke-width="5" stroke-linecap="round"/><path class="b r" d="M10 -30 L36 -32" stroke="#2e1065" stroke-width="5" stroke-linecap="round"/></g>
      <circle cx="-40" cy="14" r="7" fill="#fda4af" opacity=".7"/><circle cx="40" cy="14" r="7" fill="#fda4af" opacity=".7"/>
      <path class="jg-mouth" d="${FACE.happy.mouth}" stroke="#2e1065" stroke-width="5" fill="#be185d" stroke-linecap="round" stroke-linejoin="round"/>
    </g>
  </g>
</svg>`;
}
let mood = 'happy', talkTimer = null;
function setMood(m) {
  mood = FACE[m] ? m : 'happy';
  document.querySelectorAll('.jg-svg').forEach(svg => {
    const f = FACE[mood];
    svg.style.setProperty('--jg-glow', f.glow);
    svg.querySelector('.jg-mouth').setAttribute('d', f.mouth);
    const bl = svg.querySelector('.b.l'), br = svg.querySelector('.b.r'), brows = svg.querySelector('.jg-brows');
    brows.style.opacity = f.brows ? 1 : 0;
    if (f.brows === 'angry') { bl.setAttribute('d', 'M-38 -38 L-10 -26'); br.setAttribute('d', 'M10 -26 L38 -38'); }
    if (f.brows === 'worried') { bl.setAttribute('d', 'M-36 -28 L-10 -36'); br.setAttribute('d', 'M10 -36 L36 -28'); }
    svg.classList.toggle('shake', mood === 'angry');
    svg.classList.toggle('bounce', mood === 'excited');
  });
}
function talk(ms) {
  document.querySelectorAll('.jg-svg').forEach(s => s.classList.add('talking'));
  clearTimeout(talkTimer);
  talkTimer = setTimeout(() => document.querySelectorAll('.jg-svg').forEach(s => s.classList.remove('talking')), ms);
}
// eyes follow pointer
let px = innerWidth / 2, py = innerHeight / 3;
addEventListener('pointermove', e => { px = e.clientX; py = e.clientY; }, { passive: true });
addEventListener('touchstart', e => { const t = e.touches[0]; if (t) { px = t.clientX; py = t.clientY; } }, { passive: true });
function eyeLoop() {
  document.querySelectorAll('.jg-svg').forEach(svg => {
    const r = svg.getBoundingClientRect();
    if (!r.width) return;
    const sx = r.width / 240;
    svg.querySelectorAll('.jg-eye').forEach(eye => {
      const ex = r.left + (120 + Number(eye.dataset.x)) * sx, ey = r.top + (130 - 6) * sx;
      const dx = px - ex, dy = py - ey, d = Math.hypot(dx, dy) || 1, m = Math.min(7, d / 25);
      eye.querySelector('.jg-pupil').setAttribute('transform', `translate(${(dx / d * m).toFixed(2)} ${(dy / d * m * 1.15).toFixed(2)})`);
    });
    // lean the body slightly toward the pointer, staying in place
    const cx = r.left + r.width / 2, lean = Math.max(-6, Math.min(6, (px - cx) / 60));
    svg.style.setProperty('--lean', lean.toFixed(2) + 'deg');
  });
  requestAnimationFrame(eyeLoop);
}
function blink() {
  document.querySelectorAll('.jg-lid').forEach(l => { l.setAttribute('height', '46'); setTimeout(() => l.setAttribute('height', '0'), 130); });
  setTimeout(blink, 2500 + Math.random() * 3500);
}

/* ---------- chat ---------- */
const log = [];
function msg(who, html, opts = {}) {
  log.push({ who, html });
  const box = $('jg-log');
  if (!box) return;
  const el = document.createElement('div');
  el.className = 'jg-msg ' + who;
  el.innerHTML = html + (opts.chips ? `<div class="jg-chips">${opts.chips.map(c => `<button type="button" data-say="${esc(c.say || c)}" ${c.act ? `data-act="${esc(c.act)}"` : ''}>${esc(c.label || c)}</button>`).join('')}</div>` : '');
  box.appendChild(el);
  box.scrollTop = box.scrollHeight;
  if (who === 'bot') { talk(Math.min(2400, 400 + html.length * 12)); if (opts.mood) setMood(opts.mood); }
}
function bot(html, opts) {
  const box = $('jg-log');
  if (!box) return msg('bot', html, opts);
  const typing = document.createElement('div');
  typing.className = 'jg-msg bot typing'; typing.innerHTML = '<i></i><i></i><i></i>';
  box.appendChild(typing); box.scrollTop = box.scrollHeight;
  setTimeout(() => { typing.remove(); msg('bot', html, opts); }, reduced ? 0 : 450);
}

/* ---------- task helpers ---------- */
const SECTIONS = [
  ['research', /\b(conference|ic5|abstract|camera[- ]ready|research|publication|paper submission)\b/i],
  ['exams', /\b(exam|question paper|internals?|externals?|blueprint|rubric|answer key)\b/i],
  ['iic', /\b(iic|yukti|innovation|funding|grant|prototype|nidhi|startup)\b/i],
  ['creator-challenge', /\b(challenge|views|leaderboard)\b/i],
  ['creator-club', /\b(creator club|club|instagram|insta|post(?:s|ing)?)\b/i]
];
const SECNAME = { '': 'General', exams: 'Exams', iic: 'IIC', 'creator-club': 'Creator Club', 'creator-challenge': 'Creator Challenge', research: 'Research' };
const MONTHS = ['jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec'];
const DAYS = ['sun','mon','tue','wed','thu','fri','sat'];
function parseDue(text) {
  let t = ' ' + text + ' ', due = '';
  const T = today();
  const take = (re, fn) => { if (due) return; const m = t.match(re); if (m) { const v = fn(m); if (v) { due = v; t = t.replace(m[0], ' '); } } };
  take(/\s(?:by |on |before |due )?day after tomorrow\b/i, () => addDays(T, 2));
  take(/\s(?:by |on |before |due )?(?:tomorrow|tmrw|tmr|kal)\b/i, () => addDays(T, 1));
  take(/\s(?:by |on |before |due )?(?:today|tonight|aaj)\b/i, () => T);
  take(/\s(?:with)?in (\d+) (day|days|week|weeks)\b/i, m => addDays(T, Number(m[1]) * (/week/i.test(m[2]) ? 7 : 1)));
  take(/\s(?:by |before )?(?:the )?end of (?:the )?month\b/i, () => { const d = new Date(); return ymd(new Date(d.getFullYear(), d.getMonth() + 1, 0)); });
  take(/\s(?:by |before )?next week\b/i, () => { const d = parse(T); d.setDate(d.getDate() + ((8 - d.getDay()) % 7 || 7)); return ymd(d); });
  take(/\s(\d{4})-(\d{2})-(\d{2})\b/, m => `${m[1]}-${m[2]}-${m[3]}`);
  const monthDay = (d, mo, y) => { let yr = y ? Number(y.length === 2 ? '20' + y : y) : new Date().getFullYear(); let s = `${yr}-${pad(mo + 1)}-${pad(d)}`; if (!y && s < T) s = `${yr + 1}-${pad(mo + 1)}-${pad(d)}`; return s; };
  take(/\s(?:by |on |before |due )?(\d{1,2})(?:st|nd|rd|th)?\s+(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?(?:\s+(\d{4}))?\b/i, m => monthDay(Number(m[1]), MONTHS.indexOf(m[2].toLowerCase().slice(0, 3)), m[3]));
  take(/\s(?:by |on |before |due )?(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?\s+(\d{1,2})(?:st|nd|rd|th)?(?:,?\s+(\d{4}))?\b/i, m => monthDay(Number(m[2]), MONTHS.indexOf(m[1].toLowerCase().slice(0, 3)), m[3]));
  take(/\s(?:by |on |before |due )?(\d{1,2})[\/.](\d{1,2})(?:[\/.](\d{2,4}))?\b/, m => monthDay(Number(m[1]), Number(m[2]) - 1, m[3]));
  take(/\s(?:by |on |before |due |this )?(?:next )?(sun|mon|tue|wed|thu|fri|sat)[a-z]*\b/i, m => { const d = parse(T), want = DAYS.indexOf(m[1].toLowerCase()); d.setDate(d.getDate() + ((want - d.getDay() + 7) % 7 || 7)); return ymd(d); });
  return { due, rest: t.replace(/\s+/g, ' ').trim() };
}
function guessSection(text) { for (const [k, re] of SECTIONS) if (re.test(text)) return k; return ''; }
const STOP = new Set('the a an to of for and my is it on in by at with as done mark task tasks complete completed finished finish i have has this that'.split(' '));
const toks = s => String(s).toLowerCase().replace(/[^a-z0-9\s']/g, ' ').split(/\s+/).filter(w => w.length > 2 && !STOP.has(w));
function findTasks(q, includeDone) {
  const qt = toks(q); if (!qt.length) return [];
  const S = A().S;
  return Object.entries(S.tasks).filter(([, t]) => includeDone || !t.done).map(([id, t]) => {
    const tt = new Set(toks(t.t)); let hit = 0; qt.forEach(w => { if (tt.has(w) || [...tt].some(x => x.startsWith(w) || w.startsWith(x))) hit++; });
    return { id, t, score: hit / qt.length };
  }).filter(x => x.score >= .5).sort((a, b) => b.score - a.score);
}
function taskLine(t) {
  const T = today();
  let tag = '';
  if (t.due) { const d = diffDays(t.due, T); tag = d < 0 ? `<b class="late">${-d}d overdue</b>` : d === 0 ? '<b class="soon">today</b>' : d === 1 ? '<b class="soon">tomorrow</b>' : fmt(t.due); }
  return `<li><span>${esc(t.t)}</span><small>${tag}${t.sec ? ' · ' + esc(SECNAME[t.sec] || '') : ''}</small></li>`;
}
function listTasks(filter, title) {
  const T = today(), S = A().S;
  let l = Object.entries(S.tasks).filter(([, t]) => !t.done);
  if (filter.when === 'today') l = l.filter(([, t]) => t.due === T);
  if (filter.when === 'tomorrow') l = l.filter(([, t]) => t.due === addDays(T, 1));
  if (filter.when === 'week') l = l.filter(([, t]) => t.due && t.due >= T && diffDays(t.due, T) <= 7);
  if (filter.when === 'overdue') l = l.filter(([, t]) => t.due && t.due < T);
  if (filter.sec != null) l = l.filter(([, t]) => (t.sec || '') === filter.sec);
  l.sort((a, b) => String(a[1].due || '9').localeCompare(String(b[1].due || '9')));
  return { l, html: l.length ? `<p>${title} (${l.length}):</p><ul class="jg-list">${l.slice(0, 12).map(([, t]) => taskLine(t)).join('')}</ul>${l.length > 12 ? `<p class="mut">…and ${l.length - 12} more in the tabs.</p>` : ''}` : '' };
}

/* ---------- rewards ---------- */
function stats() { return { points: 0, streak: 0, best: 0, lastDay: '', early: 0, doneToday: 0, doneDay: '', badges: [], ...(A().S.stats?.main || {}) }; }
function saveStats(s) { A().S.stats = { ...(A().S.stats || {}), main: s }; A().save('stats', 'main', s); renderStats(); }
const BADGES = [
  ['first', 'First spark', s => s.points > 0],
  ['streak3', 'On a roll: 3-day streak', s => s.streak >= 3],
  ['streak7', 'Unstoppable: 7-day streak', s => s.streak >= 7],
  ['p100', '100 points club', s => s.points >= 100],
  ['p250', '250 points: Bright firefly', s => s.points >= 250],
  ['p500', '500 points: Lighthouse', s => s.points >= 500],
  ['early5', 'Early bird: 5 tasks early', s => s.early >= 5]
];
function level(p) { return Math.floor(p / 100) + 1; }
function renderStats() {
  const s = stats();
  document.querySelectorAll('[data-jg=points]').forEach(e => e.textContent = s.points);
  document.querySelectorAll('[data-jg=streak]').forEach(e => e.textContent = s.streak);
  document.querySelectorAll('[data-jg=level]').forEach(e => e.textContent = level(s.points));
  const lb = $('jg-levelbar'); if (lb) lb.style.width = (s.points % 100) + '%';
  const b = $('jg-badges');
  if (b) b.innerHTML = BADGES.map(([k, n]) => `<span class="${s.badges.includes(k) ? 'on' : ''}" title="${esc(n)}">${esc(n)}</span>`).join('');
}
function celebrate(big) {
  if (!window.confetti || reduced) return;
  const o = { colors: ['#ec4899', '#8b5cf6', '#ffe066', '#f9a8d4'], disableForReducedMotion: true };
  confetti({ ...o, particleCount: big ? 160 : 70, spread: big ? 100 : 60, origin: { y: .7 } });
}
function onDone(id, t) {
  const T = today(), s = stats();
  let pts, line, m, notify = null;
  if (!t.due) { pts = 10; m = 'happy'; line = pick([`Done! +10. See, ${NICK}, you do light up sometimes.`, `+10 points. Nice one, ${NICK}.`, `Ticked off. +10 for you, ${NICK}.`]); }
  else {
    const d = diffDays(t.due, T);
    if (d > 0) { pts = 15 + Math.min(10, d * 2); s.early++; m = 'excited'; line = pick([`${d} day${d > 1 ? 's' : ''} early?! Who are you and what did you do with ${NICK}? +${pts}`, `Early finish! +${pts}. This tubelight switched on before the deadline for once.`, `Look at you, ${d} day${d > 1 ? 's' : ''} ahead. +${pts} points and full respect.`]); }
    else if (d === 0) { pts = 5; m = 'worried'; line = pick([`Done on the deadline day… classic ${NICK}, flickering on at the last second. +5 only. Next time start earlier, okay?`, `Phew, just in time. +5. I aged three years watching that, ${NICK}.`, `Last-moment hero again. +5. Do it a day earlier and I'll give you +15.`]); notify = 'Cutting it close'; }
    else { pts = 2; m = 'angry'; line = pick([`${-d} day${d < -1 ? 's' : ''} LATE, ${NICK}! I'm marking it done, but I'm not happy. +2.`, `Finally! It was due ${fmt(t.due)}. ${-d} day${d < -1 ? 's' : ''} late. Tubelights take time to start, I know, but this is too much. +2.`, `Late by ${-d} day${d < -1 ? 's' : ''}. Done is better than never, but deadlines are not suggestions. +2.`]); notify = 'Late finish'; }
  }
  // streak
  if (s.lastDay !== T) { s.streak = s.lastDay === addDays(T, -1) ? s.streak + 1 : 1; s.lastDay = T; }
  s.best = Math.max(s.best || 0, s.streak);
  if (s.doneDay !== T) { s.doneDay = T; s.doneToday = 0; }
  s.doneToday++;
  s.points += pts;
  let extra = '';
  if (s.doneToday === 3) { s.points += 20; extra += `<p class="jg-reward">Hat-trick bonus: 3 tasks today, +20!</p>`; }
  if (s.doneToday === 5) { s.points += 30; extra += `<p class="jg-reward">5 in a day! +30. Full brightness, ${NICK}.</p>`; }
  const newB = BADGES.filter(([k, , f]) => !s.badges.includes(k) && f(s));
  newB.forEach(([k, n]) => { s.badges.push(k); extra += `<p class="jg-reward">New badge unlocked: <b>${esc(n)}</b></p>`; });
  if (level(s.points) > level(s.points - pts)) extra += `<p class="jg-reward">Level up! You're now level ${level(s.points)}.</p>`;
  saveStats(s);
  bot(`<p>${esc(line)}</p>${extra}<p class="mut">Streak: ${s.streak} day${s.streak > 1 ? 's' : ''} · ${s.points} points</p>`, { mood: m });
  if (m === 'excited' || newB.length || extra) celebrate(m === 'excited' || newB.length > 0);
  if (notify) localNotify('Jugnu: ' + notify, line, 'done-' + id);
}

/* ---------- reminders ---------- */
async function localNotify(title, body, tag) {
  if (!('Notification' in window) || Notification.permission !== 'granted') return;
  try {
    const reg = await navigator.serviceWorker?.getRegistration?.();
    if (reg) reg.showNotification(title, { body, tag, icon: 'icon-192.png', badge: 'icon-192.png', data: { url: '/#jugnu' } });
    else new Notification(title, { body, tag });
  } catch {}
}
function dailyCheck(force) {
  const T = today(), S = A().S;
  const open = Object.values(S.tasks).filter(t => !t.done);
  const over = open.filter(t => t.due && t.due < T), due = open.filter(t => t.due === T), tom = open.filter(t => t.due === addDays(T, 1));
  if (!force && lsGet('jg-day') === T) return;
  lsSet('jg-day', T);
  const h = new Date().getHours(), hi = h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
  if (over.length) {
    bot(`<p>${hi}, ${NICK}. Before anything else: <b>${over.length} task${over.length > 1 ? 's are' : ' is'} overdue</b>. Not cool.</p><ul class="jg-list">${over.slice(0, 5).map(taskLine).join('')}</ul><p>Pick one and finish it now. I'm watching. 👀</p>`.replace(' 👀', ''), { mood: 'angry', chips: ['Show overdue', 'Show today'] });
    localNotify(`${over.length} overdue task${over.length > 1 ? 's' : ''}`, `${NICK}, ${over[0].t}${over.length > 1 ? ` and ${over.length - 1} more` : ''} slipped past the deadline.`, 'overdue-' + T);
  } else if (due.length) {
    bot(`<p>${hi}, ${NICK}! ${due.length} thing${due.length > 1 ? 's' : ''} due today:</p><ul class="jg-list">${due.map(taskLine).join('')}</ul><p>Light it up early today, okay?</p>`, { mood: 'happy', chips: ['Show this week'] });
  } else {
    bot(`<p>${hi}, ${NICK}! Nothing is overdue and nothing is due today. ${tom.length ? `Heads up: ${tom.length} due tomorrow.` : 'Great time to get ahead.'}</p>`, { mood: 'excited', chips: ['Upcoming deadlines', 'Motivate me'] });
  }
  if (due.length) localNotify(`${due.length} due today`, due.map(t => t.t).slice(0, 3).join(' · '), 'today-' + T);
}
function watchLoop() {
  const T = today(), h = new Date().getHours(), S = A()?.S;
  if (!S) return;
  const due = Object.values(S.tasks).filter(t => !t.done && t.due === T);
  if (due.length && h >= 18 && lsGet('jg-eve') !== T) {
    lsSet('jg-eve', T);
    setMood('worried');
    bot(`<p>${NICK}, it's evening and ${due.length} task${due.length > 1 ? 's are' : ' is'} still due today. Last call!</p><ul class="jg-list">${due.map(taskLine).join('')}</ul>`, { mood: 'worried' });
    localNotify('Last call for today', `${due.length} task${due.length > 1 ? 's' : ''} still due today, ${NICK}.`, 'eve-' + T);
  }
}

/* ---------- brain ---------- */
const QUOTES = [
  'Small progress every day beats a perfect plan you never start.',
  'You don\'t have to see the whole staircase. Just take the first step.',
  'Discipline is choosing what you want most over what you want now.',
  'A firefly doesn\'t wait for the night to be perfect. It just glows.',
  'Done is better than perfect. Start the ugly first draft.',
  'One task. Twenty-five minutes. Go.'
];
function handle(raw, act) {
  const text = raw.trim(); if (!text && !act) return;
  const app = A(); if (!app) return;
  const T = today(), lo = text.toLowerCase();
  if (act) {
    const [k, id] = act.split(':');
    const t = app.S.tasks[id];
    if (k === 'done' && t && !t.done) { app.setDone(id, true); return; }
    if (k === 'del' && t) { app.removeTask(id); bot(`<p>Deleted “${esc(t.t)}”.</p>`, { mood: 'neutral' }); return; }
  }
  // done
  let m = text.match(/^(?:mark\s+)?(.+?)\s+(?:as\s+)?(?:done|completed?|finished)$/i) || text.match(/^(?:done|completed?|finished|i(?:'ve| have)? (?:done|completed|finished)|mark)\s*[:\-]?\s+(.+)$/i);
  if (m && !/^(show|list|what)/i.test(text)) {
    const q = m[1].replace(/^(with|the)\s+/i, '');
    const hits = findTasks(q);
    if (!hits.length) return bot(`<p>I couldn't find an open task like “${esc(q)}”, ${NICK}. Try a few words from its title.</p>`, { mood: 'worried' });
    if (hits.length > 1 && hits[0].score === hits[1].score) return bot('<p>Which one did you finish?</p>', { chips: hits.slice(0, 4).map(h => ({ label: h.t.t.slice(0, 48), say: 'Done: ' + h.t.t, act: 'done:' + h.id })) });
    app.setDone(hits[0].id, true); return;
  }
  // delete
  m = text.match(/^(?:delete|remove|cancel|drop)\s+(?:task\s+)?(.+)$/i);
  if (m) {
    const hits = findTasks(m[1], true);
    if (!hits.length) return bot(`<p>No task matches “${esc(m[1])}”.</p>`, { mood: 'worried' });
    return bot(`<p>Delete this one?</p><ul class="jg-list">${taskLine(hits[0].t)}</ul>`, { chips: [{ label: 'Yes, delete', say: 'Delete it', act: 'del:' + hits[0].id }] });
  }
  // add
  m = text.match(/^(?:add|note(?: down)?|note:|remind me(?: to)?|todo:?|to-do:?|new task:?|create (?:a )?task:?|task:|i (?:have|need|got) to|i must|i should)\s+(.+)$/i);
  if (m) {
    const { due, rest } = parseDue(m[1]);
    const title = rest.replace(/^(to|that)\s+/i, '').replace(/[.\s]+$/, '');
    if (!title) return bot('<p>What should I note down?</p>');
    const sec = guessSection(title);
    app.addTask(title.charAt(0).toUpperCase() + title.slice(1), due, 'via Jugnu', sec);
    const when = due ? (due === T ? 'today' : due === addDays(T, 1) ? 'tomorrow' : fmt(due)) : '';
    return bot(`<p>Noted, ${NICK}! “${esc(title)}”${when ? ` due <b>${esc(when)}</b>` : ''}${sec ? ` in <b>${esc(SECNAME[sec])}</b>` : ''}.</p>${due ? '<p class="mut">I\'ll remind you before the deadline.</p>' : '<p class="mut">No date yet. Say “add … by Friday” to set one.</p>'}`, { mood: 'happy', chips: ['Show this week'] });
  }
  // show
  const sec = /\bexam/.test(lo) ? 'exams' : /\biic\b|innovation/.test(lo) ? 'iic' : /\bclub\b/.test(lo) ? 'creator-club' : /challenge/.test(lo) ? 'creator-challenge' : /research|paper|conference/.test(lo) ? 'research' : null;
  if (/overdue|missed|late|pending|behind/.test(lo)) {
    const r = listTasks({ when: 'overdue', sec }, 'Overdue');
    return bot(r.l.length ? r.html + `<p>${pick(['Clear these first, then reward yourself with chai.', 'No excuses, ' + NICK + '. One at a time, starting now.', 'These are glowing red. Fix them.'])}</p>` : `<p>Nothing overdue! Proud of you, ${NICK}.</p>`, { mood: r.l.length ? 'angry' : 'excited' });
  }
  if (/\b(today|aaj)\b/.test(lo) && /task|due|do|plan|kya|what|show|list/.test(lo) || lo === 'today') {
    const r = listTasks({ when: 'today', sec }, 'Due today');
    return bot(r.l.length ? r.html : `<p>Nothing is due today${sec ? ' in ' + SECNAME[sec] : ''}. Want this week's list?</p>`, { mood: 'happy', chips: r.l.length ? null : ['Show this week'] });
  }
  if (/tomorrow|kal/.test(lo)) { const r = listTasks({ when: 'tomorrow', sec }, 'Due tomorrow'); return bot(r.l.length ? r.html : '<p>Nothing due tomorrow.</p>', { mood: 'happy' }); }
  if (/deadline|upcoming|coming up|this week|next 7|week/.test(lo)) {
    const r = listTasks({ when: 'week', sec }, 'Due in the next 7 days');
    return bot(r.l.length ? r.html : '<p>No deadlines in the next 7 days. Get ahead on something?</p>', { mood: 'happy' });
  }
  if (/\b(task|tasks|todo|to-dos|to do|list|show|work|kaam)\b/.test(lo)) {
    const r = listTasks({ sec }, sec ? SECNAME[sec] + ' tasks' : 'All open tasks');
    return bot(r.l.length ? r.html : '<p>No open tasks. Enjoy it while it lasts!</p>', { mood: 'happy' });
  }
  if (/point|streak|reward|badge|level/.test(lo)) {
    const s = stats();
    return bot(`<p>You have <b>${s.points} points</b>, level ${level(s.points)}, a ${s.streak}-day streak (best ${s.best || s.streak}) and ${s.badges.length} badge${s.badges.length === 1 ? '' : 's'}.</p><p class="mut">Finish early for big points; last-minute gets +5; late gets +2 and a scolding.</p>`, { mood: 'happy' });
  }
  if (/\bkra\b|score/.test(lo)) {
    const tot = app.kraState().tot * 100;
    return bot(`<p>Your KRA score is <b>${tot.toFixed(1)}%</b>. ${tot < 30 ? 'Long way to go, ' + NICK + '. Let\'s pick up speed.' : 'Keep going!'}</p>`, { mood: tot < 30 ? 'worried' : 'happy' });
  }
  if (/motivat|inspire|tired|lazy|bored|stress|sad|demotivat|thak/.test(lo)) {
    const s = stats();
    return bot(`<p>${esc(pick(QUOTES))}</p><p>You've earned ${s.points} points so far, ${NICK}. Pick the smallest task, do it in 25 minutes, and I'll throw confetti.</p>`, { mood: 'excited', chips: ['Show today'] });
  }
  if (/^(hi|hello|hey|yo|namaste|hii+|good (morning|afternoon|evening))\b/.test(lo)) return bot(`<p>${pick(['Hey', 'Hello', 'Namaste'])} ${NICK}! ${pick(['What are we finishing today?', 'Ready to glow?', 'Shall I show today\'s list?'])}</p>`, { mood: 'happy', chips: ['Show today', 'Upcoming deadlines'] });
  if (/thank|thanks|shukriya/.test(lo)) return bot(`<p>Anytime, ${NICK}. Now go finish something. ✨</p>`.replace(' ✨', ''), { mood: 'happy' });
  if (/who are you|your name|help|what can you do/.test(lo)) return bot(helpHTML(), { mood: 'happy' });
  return bot(`<p>Hmm, I didn't catch that, ${NICK}. Try:</p>${helpHTML(true)}`, { mood: 'worried' });
}
function helpHTML(short) {
  return `${short ? '' : `<p>I'm Jugnu, your firefly buddy. I keep you glowing, ${NICK}.</p>`}<ul class="jg-list plain"><li>“Add submit abstract by 25 Dec”</li><li>“Show today” · “What's overdue?” · “Upcoming deadlines”</li><li>“Done blueprint” to tick a task off</li><li>“Delete n8n task”</li><li>“My points” · “Motivate me” · “KRA score”</li></ul>`;
}

/* ---------- notifications (push) ---------- */
function b64ToU8(s) { const p = '='.repeat((4 - s.length % 4) % 4), b = atob((s + p).replace(/-/g, '+').replace(/_/g, '/')); return Uint8Array.from([...b].map(c => c.charCodeAt(0))); }
async function enableNotifications() {
  const out = $('jg-notif-msg');
  const say = t => { if (out) out.textContent = t; };
  if (!('Notification' in window)) return say('This browser can\'t show notifications. Install the app first.');
  const p = await Notification.requestPermission();
  if (p !== 'granted') return say('Notifications are blocked. Allow them in your browser or phone settings.');
  try {
    const reg = await navigator.serviceWorker?.ready;
    if (!reg || !('pushManager' in reg) || window.claude) { say('Notifications on while the app is open.'); return; }
    let sub = await reg.pushManager.getSubscription();
    if (!sub) sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64ToU8(VAPID_PUBLIC) });
    const j = sub.toJSON();
    const id = 'p' + Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(j.endpoint)))).slice(0, 8).map(b => b.toString(16).padStart(2, '0')).join('');
    A().save('push', id, { sub: j, ua: navigator.userAgent.slice(0, 120), at: new Date().toISOString() });
    lsSet('jg-push', '1');
    say('Notifications are on. Jugnu will ping you about deadlines even when the app is closed.');
    localNotify('Jugnu is connected', `I'll remind you before deadlines, ${NICK}.`, 'hello');
    renderNotifBtn();
  } catch (e) { say('Could not turn on push: ' + (e.message || e)); }
}
function renderNotifBtn() {
  const b = $('jg-notif'); if (!b) return;
  const on = 'Notification' in window && Notification.permission === 'granted' && (lsGet('jg-push') || window.claude);
  b.textContent = on ? 'Notifications on' : 'Turn on notifications';
  b.classList.toggle('ghost', !!on);
}
async function testPush() {
  const out = $('jg-notif-msg');
  if (!A().invokeFn) { localNotify('Test from Jugnu', 'This is how reminders will look.', 'test'); return; }
  out.textContent = 'Sending a test notification…';
  try { const r = await A().invokeFn('jugnu-reminders', { test: true }); out.textContent = r?.sent ? 'Sent! Check your notifications.' : 'No device is subscribed yet. Turn on notifications first.'; }
  catch (e) { out.textContent = 'Test failed: ' + (e.message || e); }
}

/* ---------- install (PWA) ---------- */
let deferred = null;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferred = e; document.querySelectorAll('.jg-install').forEach(b => b.hidden = false); });
if (matchMedia('(display-mode: standalone)').matches) document.addEventListener('DOMContentLoaded', () => document.querySelectorAll('.jg-install').forEach(b => b.hidden = true));
addEventListener('appinstalled', () => { document.querySelectorAll('.jg-install').forEach(b => b.hidden = true); bot(`<p>Installed! I live on your home screen now, ${NICK}.</p>`, { mood: 'excited' }); celebrate(true); });
async function install() {
  if (deferred) { deferred.prompt(); await deferred.userChoice; deferred = null; return; }
  const box = $('jg-install-help'); if (box) box.hidden = !box.hidden;
}

/* ---------- 3D background ---------- */
function bg3d() {
  const THREE = window.THREE; const cv = $('bg3d');
  if (!THREE || !cv) return;
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas: cv, alpha: true, antialias: false, powerPreference: 'low-power' }); } catch { return; }
  const small = innerWidth < 760;
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, small ? 1.25 : 1.5));
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(60, 1, .1, 200);
  cam.position.z = 34;
  // fireflies
  const N = small ? 220 : 520, pos = new Float32Array(N * 3), col = new Float32Array(N * 3), ph = new Float32Array(N);
  const palette = [[1, .88, .4], [.93, .28, .6], [.66, .45, .97], [1, .95, .75]];
  for (let i = 0; i < N; i++) {
    pos[i * 3] = (Math.random() - .5) * 90; pos[i * 3 + 1] = (Math.random() - .5) * 60; pos[i * 3 + 2] = (Math.random() - .5) * 50;
    const c = palette[i % 4]; col.set(c, i * 3); ph[i] = Math.random() * 6.28;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const dot = document.createElement('canvas'); dot.width = dot.height = 64;
  const x = dot.getContext('2d'), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.25, 'rgba(255,255,255,.75)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = gr; x.fillRect(0, 0, 64, 64);
  const mat = new THREE.PointsMaterial({ size: small ? 1.5 : 1.2, map: new THREE.CanvasTexture(dot), vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: .9 });
  const pts = new THREE.Points(g, mat); scene.add(pts);
  // floating glass shapes
  const shapes = [];
  const mk = (geo, color, x0, y0, z0, s) => { const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color, wireframe: true, transparent: true, opacity: .22 })); m.position.set(x0, y0, z0); m.scale.setScalar(s); scene.add(m); shapes.push(m); };
  mk(new THREE.IcosahedronGeometry(1, 1), 0xec4899, 22, 9, -6, 6);
  mk(new THREE.TorusKnotGeometry(1, .3, 90, 10), 0x8b5cf6, -24, -9, -10, 5);
  mk(new THREE.OctahedronGeometry(1, 0), 0xf9a8d4, -18, 14, -16, 4);
  mk(new THREE.TorusGeometry(1, .35, 10, 40), 0xa855f7, 20, -14, -14, 5);
  let tx = 0, ty = 0, raf = 0, t0 = performance.now();
  const resize = () => { const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); };
  resize(); addEventListener('resize', resize);
  const frame = now => {
    const t = (now - t0) / 1000;
    tx += ((px / innerWidth - .5) * 6 - tx) * .03; ty += ((py / innerHeight - .5) * 4 - ty) * .03;
    cam.position.x = tx; cam.position.y = -ty; cam.lookAt(0, 0, 0);
    const p = g.attributes.position.array;
    for (let i = 0; i < N; i++) { p[i * 3 + 1] += Math.sin(t * .6 + ph[i]) * .012; p[i * 3] += Math.cos(t * .4 + ph[i]) * .01; }
    g.attributes.position.needsUpdate = true;
    mat.opacity = .75 + Math.sin(t * 1.7) * .15;
    pts.rotation.y = t * .02;
    shapes.forEach((m, i) => { m.rotation.x = t * (.12 + i * .03); m.rotation.y = t * (.09 + i * .02); m.position.y += Math.sin(t * .8 + i) * .01; });
    renderer.render(scene, cam);
    if (!reduced) raf = requestAnimationFrame(frame);
  };
  document.addEventListener('visibilitychange', () => { cancelAnimationFrame(raf); if (!document.hidden && !reduced) raf = requestAnimationFrame(frame); });
  raf = requestAnimationFrame(frame);
}

/* ---------- mount ---------- */
function mount() {
  const hero = $('jg-hero'); if (hero) hero.innerHTML = svgBuddy('jg-big', '100%');
  const mini = $('jg-fab-face'); if (mini) mini.innerHTML = svgBuddy('jg-mini', 56);
  setMood('happy');
  $('jg-form')?.addEventListener('submit', e => { e.preventDefault(); const i = $('jg-input'), v = i.value; if (!v.trim()) return; msg('me', `<p>${esc(v)}</p>`); i.value = ''; handle(v); });
  $('jg-log')?.addEventListener('click', e => { const b = e.target.closest('button[data-say]'); if (!b) return; msg('me', `<p>${esc(b.dataset.say)}</p>`); handle(b.dataset.say, b.dataset.act); });
  document.querySelectorAll('.jg-quick button').forEach(b => b.addEventListener('click', () => { msg('me', `<p>${esc(b.textContent)}</p>`); handle(b.textContent); }));
  $('jg-notif')?.addEventListener('click', enableNotifications);
  $('jg-test')?.addEventListener('click', testPush);
  document.querySelectorAll('.jg-install').forEach(b => b.addEventListener('click', install));
  // poke the firefly
  document.querySelectorAll('#jg-hero').forEach(h => h.addEventListener('click', () => { setMood('excited'); bot(`<p>${pick(['Hehe, that tickles!', 'Boop! I\'m awake, ' + NICK + '.', 'Yes, ' + NICK + '? Need your list?'])}</p>`, { mood: 'excited', chips: ['Show today'] }); }));
  renderNotifBtn(); renderStats();
  if (!reduced) { requestAnimationFrame(eyeLoop); setTimeout(blink, 1800); } else eyeLoop();
  bg3d();
  setInterval(watchLoop, 10 * 60 * 1000);
}
window.JUGNU = {
  onDone, renderStats,
  onData() { renderStats(); if (!window.JUGNU._greeted) { window.JUGNU._greeted = true; setTimeout(() => dailyCheck(false), 600); } watchLoop(); },
  greet() { bot(`<p>Hey ${NICK}! I'm Jugnu. Ask me for your tasks, tell me to note something down, or say “done …” when you finish.</p>`, { mood: 'happy', chips: ['Show today', 'Upcoming deadlines', 'My points'] }); }
};
if (document.readyState === 'loading') addEventListener('DOMContentLoaded', mount); else mount();
})();
