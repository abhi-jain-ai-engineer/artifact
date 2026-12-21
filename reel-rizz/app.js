/* Reel Rizz · Creator Club Ghaziabad
 * One app, three views: Faculty, Club Leader, Member.
 * Data lives in Supabase (cc_* tables, row-level security decides who can do what).
 * If Supabase can't be reached (e.g. inside a preview frame) it runs as a demo on sample data.
 */
const SB_URL = 'https://tuhrpfwjiskcuenyapbn.supabase.co';
const SB_KEY = 'sb_publishable_S7dNqT4elc7vnvNqnrDi9Q_IU45R3hs';
const SB_ESM = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.49.4/+esm';
const APP = 'Reel Rizz';

let sb = null, DEMO = false, me = null, view = 'home', calMonth = new Date(), calSel = null, taskTab = 'mine', openIdea = null, installEvt = null;
const S = { profiles: [], tasks: [], done: [], goals: [], ideas: [], replies: [], fires: [], rewards: [], claims: [], meetings: [], notes: [] };
const TABLE = { cc_profiles: 'profiles', cc_tasks: 'tasks', cc_task_done: 'done', cc_goals: 'goals', cc_ideas: 'ideas', cc_replies: 'replies', cc_fires: 'fires', cc_rewards: 'rewards', cc_claims: 'claims', cc_meetings: 'meetings', cc_notifications: 'notes' };
const $ = (s, el = document) => el.querySelector(s);
const root = $('#root');

/* ── icons ─────────────────────────────────────────────────────────── */
const IC = {
  home: '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  tasks: '<rect x="3" y="4" width="18" height="17" rx="3"/><path d="m8 12 3 3 5-6"/>',
  idea: '<path d="M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2z"/>',
  goal: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  gift: '<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13M19 12v9H5v-9M7.5 8a2.5 2.5 0 1 1 4.5-1.5V8M16.5 8A2.5 2.5 0 1 0 12 6.5"/>',
  cal: '<rect x="3" y="4" width="18" height="18" rx="3"/><path d="M16 2v4M8 2v4M3 10h18"/>',
  team: '<circle cx="9" cy="8" r="4"/><path d="M2 21a7 7 0 0 1 14 0M16 3.5a4 4 0 0 1 0 9M22 21a7 7 0 0 0-4-6.3"/>',
  bell: '<path d="M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10.3 21a1.9 1.9 0 0 0 3.4 0"/>',
  fire: '<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.4-.5-2-1-3-1.1-2.1-.2-4 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.2.4-2.3 1-3.3.4 1.6 1.4 2.8 2.5 2.8z"/>',
  plus: '<path d="M12 5v14M5 12h14"/>', minus: '<path d="M5 12h14"/>', check: '<path d="m5 12 5 5L20 7"/>',
  link: '<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/>',
  send: '<path d="m22 2-7 20-4-9-9-4z"/><path d="M22 2 11 13"/>', crown: '<path d="m2 7 5 5 5-8 5 8 5-5-2 12H4z"/>',
  trash: '<path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6"/>', moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>',
  out: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>', clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  video: '<rect x="2" y="6" width="14" height="12" rx="3"/><path d="m22 8-6 4 6 4z"/>',
  ig: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".8"/>',
  yt: '<path d="M2.5 7.5A3 3 0 0 1 5 5c3-.5 11-.5 14 0a3 3 0 0 1 2.5 2.5c.4 3 .4 6 0 9A3 3 0 0 1 19 19c-3 .5-11 .5-14 0a3 3 0 0 1-2.5-2.5c-.4-3-.4-6 0-9z"/><path d="m10 9 5 3-5 3z"/>',
  mega: '<path d="m3 11 15-6v14L3 13zM11.6 16.8a3 3 0 1 1-5.8-1.6"/>', user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  download: '<path d="M12 3v12M7 10l5 5 5-5M5 21h14"/>', trophy: '<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0zM17 5h3v2a4 4 0 0 1-3 4M7 5H4v2a4 4 0 0 0 3 4"/>',
  x: '<path d="M18 6 6 18M6 6l12 12"/>', reply: '<path d="M9 17 4 12l5-5"/><path d="M20 18v-2a4 4 0 0 0-4-4H4"/>',
  zap: '<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>', gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/>',
  chev: '<path d="m9 18 6-6-6-6"/>', star: '<polygon points="12 2 15.1 8.3 22 9.3 17 14.1 18.2 21 12 17.8 5.8 21 7 14.1 2 9.3 8.9 8.3 12 2"/>', chevl: '<path d="m15 18-6-6 6-6"/>',
};
const ic = (n, c = 'i') => `<svg class="${c}" viewBox="0 0 24 24" aria-hidden="true">${IC[n] || ''}</svg>`;

/* ── helpers ───────────────────────────────────────────────────────── */
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const uid = () => (crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).slice(2));
const byId = (id) => S.profiles.find((p) => p.id === id);
const nameOf = (id) => byId(id)?.name || 'Someone';
const role = () => (me?.role === 'faculty' ? 'faculty' : me?.is_leader ? 'leader' : 'member');
const staff = () => role() !== 'member';
const members = () => S.profiles.filter((p) => p.role === 'member');
const ROLE = { faculty: { label: 'Faculty', em: '🎓', tone: 't-violet' }, leader: { label: 'Club Leader', em: '👑', tone: 't-amber' }, member: { label: 'Creator', em: '🎬', tone: 't-sky' } };
const roleOf = (p) => (p.role === 'faculty' ? 'faculty' : p.is_leader ? 'leader' : 'member');
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const parseDay = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const fmtDay = (s) => parseDay(s).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
const fmtTime = (t) => new Date(t).toLocaleString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
function ago(t) {
  const s = (Date.now() - new Date(t)) / 1000;
  if (s < 60) return 'just now';
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  return `${Math.floor(s / 86400)}d ago`;
}
function left(t) {
  const s = (new Date(t) - Date.now()) / 1000;
  if (s <= 0) return 'Ended';
  const d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60);
  return d ? `${d}d ${h}h left` : h ? `${h}h ${m}m left` : `${m}m left`;
}
const HUES = ['#3451e8', '#7c5cff', '#e5486a', '#0e9f6e', '#1d8fe1', '#d48a00', '#e0559b'];
function av(p, size = 34) {
  if (!p) return '';
  const h = HUES[[...(p.id || p.name || 'x')].reduce((a, c) => a + c.charCodeAt(0), 0) % HUES.length];
  const ini = (p.name || p.email || '?').split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase();
  const img = p.avatar && !DEMO && /^https:/.test(p.avatar) ? `<img src="${esc(p.avatar)}" alt="" referrerpolicy="no-referrer" onerror="this.remove()">` : '';
  return `<span class="av" style="width:${size}px;height:${size}px;background:${h}">${img || esc(ini)}</span>`;
}
function lastSeen(p) {
  const ts = [p.last_active, ...S.ideas.filter((x) => x.user_id === p.id).map((x) => x.created_at), ...S.replies.filter((x) => x.user_id === p.id).map((x) => x.created_at), ...S.done.filter((x) => x.user_id === p.id).map((x) => x.done_at)].filter(Boolean).map((t) => +new Date(t));
  return ts.length ? Math.max(...ts) : 0;
}
const quiet = (p, days = 3) => Date.now() - lastSeen(p) > days * 86400000;
function safeUrl(u) {
  try { const x = new URL(String(u).trim()); return /^https?:$/.test(x.protocol) ? x : null; } catch { return null; }
}
function linkCard(u) {
  const url = safeUrl(u);
  if (!url) return '';
  const h = url.hostname.replace(/^www\./, '');
  const yt = /(^|\.)youtu(be\.com|\.be)$/.test(h), ig = /(^|\.)instagram\.com$/.test(h);
  let vid = '';
  if (yt) vid = url.searchParams.get('v') || (h === 'youtu.be' ? url.pathname.slice(1) : (url.pathname.match(/\/(shorts|embed|live)\/([^/?]+)/) || [])[2] || '');
  const thumb = vid && !DEMO ? `<img src="https://i.ytimg.com/vi/${encodeURIComponent(vid)}/mqdefault.jpg" alt="" onerror="this.remove()">` : '';
  const logo = `<span class="lg" style="background:${ig ? 'var(--ig)' : yt ? '#ff0033' : 'var(--primary)'}">${ic(ig ? 'ig' : yt ? 'yt' : 'link')}</span>`;
  const label = ig ? (/\/reels?\//.test(url.pathname) ? 'Instagram reel' : 'Instagram') : yt ? (/shorts/.test(url.pathname) ? 'YouTube Short' : 'YouTube') : h;
  return `<a class="lk" href="${esc(url.href)}" target="_blank" rel="noopener">${thumb || logo}<span><b>${esc(label)}</b><br>${esc((h + url.pathname).slice(0, 46))}</span></a>`;
}
const linkTone = (u) => { const h = safeUrl(u)?.hostname || ''; return /instagram/.test(h) ? 'var(--ig)' : /youtu/.test(h) ? 'linear-gradient(135deg,#ff5f6d,#ff0033)' : 'var(--ai)'; };

/* ── feedback: toast, confetti, system notifications ───────────────── */
let toastT;
function toast(msg) {
  const old = $('.toast'); old && old.remove();
  const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg; document.body.appendChild(t);
  clearTimeout(toastT); toastT = setTimeout(() => t.remove(), 3200);
}
const CONF = ['#3451e8', '#7c5cff', '#e5486a', '#0e9f6e', '#ffc53d', '#1d8fe1', '#ff8fa6'];
function burst(x, y, word, n = 16) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const l = document.createElement('div'); l.className = 'burst'; l.style.left = x + 'px'; l.style.top = y + 'px';
  for (let i = 0; i < n; i++) {
    const p = document.createElement('i'), a = (Math.PI * 2 * i) / n + Math.random() * 0.5, d = 34 + Math.random() * 46;
    p.style.setProperty('--dx', Math.cos(a) * d + 'px'); p.style.setProperty('--dy', Math.sin(a) * d - 18 + 'px'); p.style.setProperty('--r', Math.random() * 540 - 270 + 'deg');
    p.style.background = CONF[i % CONF.length]; if (i % 3 === 0) p.style.borderRadius = '50%'; l.appendChild(p);
  }
  if (word) { const b = document.createElement('b'); b.textContent = word; l.appendChild(b); }
  document.body.appendChild(l); setTimeout(() => l.remove(), 1100);
}
const CHEERS = ['Slay! 💅', 'Ate that 🔥', 'No cap, great', 'Main character energy', 'W move', 'Ticked ✨'];
const cheer = () => CHEERS[Math.floor(Math.random() * CHEERS.length)];
function sysNotify(n) {
  try { if ('Notification' in window && Notification.permission === 'granted' && document.hidden) new Notification(n.title, { body: n.body || '', icon: 'icons/icon-192.png' }); } catch {}
}

/* ── data layer: Supabase, or the demo store ───────────────────────── */
const db = {
  async ins(t, row) { if (DEMO) return demo.ins(t, row); const { error } = await sb.from(t).insert(row); if (error) throw error; },
  async del(t, m) { if (DEMO) return demo.del(t, m); const { error } = await sb.from(t).delete().match(m); if (error) throw error; },
  async upd(t, m, p) { if (DEMO) return demo.upd(t, m, p); const { error } = await sb.from(t).update(p).match(m); if (error) throw error; },
  async rpc(n, a = {}) { if (DEMO) return demo.rpc(n, a); const { data, error } = await sb.rpc(n, a); if (error) throw error; return data; },
};
async function load() {
  if (DEMO) return;
  const names = Object.keys(TABLE).filter((t) => t !== 'cc_notifications');
  const res = await Promise.all(names.map((t) => sb.from(t).select('*').limit(2000)));
  res.forEach((r, i) => { if (!r.error) S[TABLE[names[i]]] = r.data; });
  const n = await sb.from('cc_notifications').select('*').order('created_at', { ascending: false }).limit(80);
  if (!n.error) S.notes = n.data;
  me = byId(me.id) || me;
}
async function act(fn, ok) {
  try { await fn(); await load(); render(); if (ok) toast(ok); }
  catch (e) { console.error(e); toast('⚠️ ' + (e.message || 'Something went wrong')); }
}

/* ── the paper scene (hero) ────────────────────────────────────────── */
const PAL = {
  dawn: { sky: ['#ff9fc2', '#ffe0b8'], hills: ['#ffd09a', '#ff9db4', '#c88ae8', '#7d8df2', '#4b5cd6'], sun: ['#fff0c8', '#ffc98f', '#ff9a5c'], cloud: '#fff4f6' },
  day: { sky: ['#6cc0ff', '#dff3ff'], hills: ['#ffd86b', '#8fe3a0', '#2fc4a4', '#2a97e0', '#3c4fd0'], sun: ['#fff6c8', '#ffe07a', '#ffbf3a'], cloud: '#ffffff' },
  dusk: { sky: ['#5a48c8', '#ff9a72'], hills: ['#ffbf6e', '#ff7b8e', '#de5fae', '#8f4fc0', '#47348f'], sun: ['#ffe0a8', '#ffa86a', '#ff7a50'], cloud: '#ffd2c6' },
  night: { sky: ['#0b1336', '#2d3f8f'], hills: ['#4656b8', '#2f6aa8', '#563f9e', '#203f78', '#141d4c'], sun: ['#fbf7e4', '#e9e4c6', '#d6d0ad'], cloud: '#3a4a88' },
};
const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
function phase(m = new Date().getHours() * 60 + new Date().getMinutes()) { const h = m / 60; return h < 5.5 || h >= 20.5 ? 'night' : h < 8 ? 'dawn' : h >= 17.5 ? 'dusk' : 'day'; }
function ridge(W, base, amp, seed, steps) {
  const pts = Array.from({ length: steps + 1 }, (_, i) => [(W / steps) * i, base - amp * (0.3 + 0.7 * rnd(seed + i))]);
  let d = `M-40 ${base + 600} L-40 ${pts[0][1]} L0 ${pts[0][1]}`;
  for (let i = 0; i < steps; i++) { const [x0, y0] = pts[i], [x1, y1] = pts[i + 1], mx = (x0 + x1) / 2; d += ` C ${mx} ${y0}, ${mx} ${y1}, ${x1} ${y1}`; }
  return d + ` L${W + 40} ${pts[steps][1]} L${W + 40} ${base + 600} Z`;
}
function scene() {
  const W = 1600, H = 640, ph = phase(), p = PAL[ph], night = ph === 'night';
  const m = new Date().getHours() * 60 + new Date().getMinutes(), f = Math.max(0, Math.min(1, (m - 360) / 960));
  const sx = night ? W * 0.5 : W * (0.12 + 0.6 * f), sy = night ? H * 0.2 : H * (0.6 - 0.42 * Math.sin(Math.PI * f));
  const stars = night ? Array.from({ length: 50 }, (_, i) => `<circle class="star" cx="${rnd(i) * W}" cy="${rnd(i + 90) * H * 0.55}" r="${1 + rnd(i + 7) * 2}" fill="#fff6d6" style="animation-delay:${rnd(i + 3) * 3}s"/>`).join('') : '';
  const sun = night
    ? `<circle r="34" fill="${p.sun[0]}" filter="url(#lift)"/><circle cx="-10" cy="-8" r="6" fill="${p.sun[1]}"/><circle cx="9" cy="10" r="4.5" fill="${p.sun[1]}"/>`
    : `<g class="rays">${Array.from({ length: 14 }, (_, i) => `<path d="M-6 -70 L0 -92 L6 -70 Z" fill="${p.sun[0]}" transform="rotate(${i * (360 / 14)})"/>`).join('')}</g><circle r="62" fill="${p.sun[0]}" filter="url(#lift)"/><circle r="48" fill="${p.sun[1]}" filter="url(#lift)"/><circle r="34" fill="${p.sun[2]}" filter="url(#lift)"/>`;
  const cloud = (y, s, dur, del) => `<g class="cloud" style="animation-duration:${dur}s;animation-delay:${del}s"><g transform="translate(0 ${y}) scale(${s})" filter="url(#lift)"><path d="M-80 30 C -80 12, -60 4, -44 10 C -38 -12, -4 -20, 12 -4 C 24 -16, 52 -12, 56 8 C 74 6, 86 18, 84 30 Z" fill="${p.cloud}"/></g></g>`;
  const hills = [[0.6, 0.2, 3, 5], [0.7, 0.16, 11, 6], [0.79, 0.13, 19, 5], [0.88, 0.1, 29, 6], [0.97, 0.07, 41, 4]]
    .map(([b, a, s, st], i) => `<g class="breath" style="animation-duration:${7 + i * 1.7}s;animation-delay:${-i * 1.3}s"><path d="${ridge(W, H * b, H * a, s, st)}" fill="${p.hills[i]}" filter="url(#paper)"/></g>`).join('');
  // creator props: a phone playing a reel, hearts and a ring light floating over the hills
  const props = `<g transform="translate(${W * 0.8} ${H * 0.36})"><g class="bob"><g filter="url(#lift)" transform="rotate(-8)"><rect x="-48" y="-92" width="96" height="176" rx="18" fill="#0e1530"/><rect x="-41" y="-82" width="82" height="152" rx="12" fill="url(#scr)"/><circle r="20" fill="#fff" opacity=".9"/><path d="M-6 -10 L12 0 L-6 10 Z" fill="#d62976"/><rect x="-30" y="44" width="60" height="6" rx="3" fill="#fff" opacity=".7"/><rect x="-30" y="56" width="38" height="6" rx="3" fill="#fff" opacity=".5"/></g></g></g>
    <g transform="translate(${W * 0.9} ${H * 0.22})"><g class="bob" style="animation-delay:-1.5s"><path filter="url(#lift)" d="M0 12 C -22 -4 -14 -22 0 -12 C 14 -22 22 -4 0 12 Z" fill="#ff5d8f" transform="scale(1.4)"/></g></g>
    <g transform="translate(${W * 0.7} ${H * 0.16})"><g class="bob" style="animation-delay:-2.6s"><path filter="url(#lift)" d="M0 12 C -22 -4 -14 -22 0 -12 C 14 -22 22 -4 0 12 Z" fill="#ffc53d"/></g></g>
    <g transform="translate(${W * 0.93} ${H * 0.5})"><g class="bob" style="animation-delay:-.8s"><circle r="26" fill="none" stroke="#fff" stroke-width="9" filter="url(#lift)"/></g></g>`;
  return `<svg class="sc" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p.sky[0]}"/><stop offset="1" stop-color="${p.sky[1]}"/></linearGradient>
    <linearGradient id="scr" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#feda75"/><stop offset=".35" stop-color="#fa7e1e"/><stop offset=".65" stop-color="#d62976"/><stop offset="1" stop-color="#4f5bd5"/></linearGradient>
    <filter id="paper" x="-10%" y="-30%" width="120%" height="160%"><feDropShadow dx="0" dy="-6" stdDeviation="6" flood-color="#0b1030" flood-opacity="${night ? 0.55 : 0.32}"/></filter>
    <filter id="lift" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="4" stdDeviation="5" flood-color="#0b1030" flood-opacity=".18"/></filter>
    <radialGradient id="glow"><stop offset="0" stop-color="${p.sun[0]}" stop-opacity=".9"/><stop offset="1" stop-color="${p.sun[0]}" stop-opacity="0"/></radialGradient></defs>
    <rect width="${W}" height="${H}" fill="url(#sky)"/>${stars}
    <g transform="translate(${sx} ${sy})"><circle r="150" fill="url(#glow)" opacity=".6"/>${sun}</g>
    ${cloud(H * 0.14, 1.2, 140, -30)}${cloud(H * 0.3, 0.8, 100, -70)}${cloud(H * 0.22, 0.6, 120, -5)}
    ${props}${hills}</svg><div class="shade"></div>`;
}

/* ── shell & navigation ────────────────────────────────────────────── */
const NAV = [
  { id: 'home', label: 'Home', icon: 'home' },
  { id: 'tasks', label: 'Tasks', icon: 'tasks' },
  { id: 'ideas', label: 'Ideas', icon: 'idea' },
  { id: 'goals', label: 'Goals', icon: 'goal' },
  { id: 'rewards', label: 'Rewards', icon: 'gift' },
  { id: 'meet', label: 'Meetings', icon: 'cal' },
  { id: 'team', label: 'Team', icon: 'team', staff: true },
];
const navItems = () => NAV.filter((n) => !n.staff || staff());
const unread = () => S.notes.filter((n) => !n.read).length;

function shell(body) {
  const u = unread();
  const nb = (n, extra = '') => `<button class="nav-b ${view === n.id ? 'on' : ''}" data-a="go" data-id="${n.id}" aria-label="${n.label}">${ic(n.icon)}<span class="tip">${n.label}</span>${extra}</button>`;
  const bottom = navItems().filter((n) => n.id !== 'goals' || !staff()).slice(0, 6);
  return `<div class="app">
    <aside class="rail"><div class="rail-in">
      <button class="logo" data-a="go" data-id="home" aria-label="${APP} home">R</button>
      ${navItems().map((n) => nb(n)).join('')}
      <div style="flex:1"></div>
      <button class="nav-b" data-a="alerts" aria-label="Notifications">${ic('bell')}<span class="tip">Notifications</span>${u ? `<span class="badge">${u > 99 ? '99+' : u}</span>` : ''}</button>
      <button class="nav-b" data-a="settings" aria-label="Profile and settings">${av(me, 34)}<span class="tip">You</span></button>
    </div></aside>
    <main class="main" id="main"><div class="wrap">${body}</div></main>
    <nav class="bottom">${bottom.map((n) => `<button class="${view === n.id ? 'on' : ''}" data-a="go" data-id="${n.id}">${ic(n.icon)}${n.label}</button>`).join('')}
      <button data-a="alerts">${ic('bell')}Alerts${u ? `<span class="badge">${u}</span>` : ''}</button></nav>
  </div>`;
}

function render() {
  if (!me) return;
  // keep what people were typing across live refreshes
  const keep = {}; document.querySelectorAll('#root [id]').forEach((e) => { if ('value' in e && e.type !== 'file') keep[e.id] = e.type === 'checkbox' ? e.checked : e.value; });
  const focus = document.activeElement?.id, sel = document.activeElement?.selectionStart, scroll = $('#main')?.scrollTop;
  if (view === 'team' && !staff()) view = 'home';
  const V = { home: vHome, tasks: vTasks, ideas: vIdeas, goals: vGoals, rewards: vRewards, meet: vMeet, team: vTeam }[view] || vHome;
  root.innerHTML = shell(V());
  for (const [id, v] of Object.entries(keep)) { const e = document.getElementById(id); if (e) e.type === 'checkbox' ? (e.checked = v) : (e.value = v); }
  if (focus) { const e = document.getElementById(focus); if (e) { e.focus(); try { e.setSelectionRange(sel, sel); } catch {} } }
  if (scroll) $('#main').scrollTop = scroll;
  if (DEMO) demoBar();
}

/* ── shared card bits ──────────────────────────────────────────────── */
const head = (icon, tone, title, sub, right = '') => `<div class="head"><span class="ic ${tone}">${ic(icon)}</span><div><h3>${title}</h3>${sub ? `<p>${sub}</p>` : ''}</div>${right ? `<div class="r">${right}</div>` : ''}</div>`;
const bar = (pct, color) => `<div class="bar"><i style="width:${Math.max(0, Math.min(100, pct))}%;background:${color}"></i></div>`;
const chip = (t, tone = 't-grey') => `<span class="chip ${tone}">${t}</span>`;
const isDone = (t, uidv = me.id) => S.done.some((d) => d.task_id === t.id && d.user_id === uidv);
function visibleTasks() {
  const r = role();
  return S.tasks.filter((t) => r === 'faculty' || t.audience === 'team' || (t.audience === 'leader' && r === 'leader') || (t.audience === 'person' && t.assignee === me.id) || t.created_by === me.id)
    .sort((a, b) => (a.due || '9999').localeCompare(b.due || '9999') || new Date(b.created_at) - new Date(a.created_at));
}
const mustDo = (t) => (t.audience === 'team' && role() !== 'faculty') || (t.audience === 'leader' && role() === 'leader') || (t.audience === 'person' && t.assignee === me.id);
const upcomingMeetings = () => S.meetings.filter((m) => new Date(m.starts_at) > Date.now() - 3600000).sort((a, b) => new Date(a.starts_at) - new Date(b.starts_at));
const activeRewards = () => S.rewards.filter((r) => new Date(r.deadline) > Date.now()).sort((a, b) => new Date(a.deadline) - new Date(b.deadline));

/* ── HOME ──────────────────────────────────────────────────────────── */
function vHome() {
  const r = role(), R = ROLE[r], h = new Date().getHours();
  const hello = h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
  const mine = visibleTasks().filter(mustDo), open = mine.filter((t) => !isDone(t));
  const ranked = [...members()].sort((a, b) => b.points - a.points), rank = ranked.findIndex((p) => p.id === me.id) + 1;
  const ideasToday = S.ideas.filter((i) => new Date(i.created_at).toDateString() === new Date().toDateString()).length;
  const nm = upcomingMeetings()[0];
  const quietOnes = members().filter((p) => quiet(p));
  const stats = r === 'faculty'
    ? [['Creators', members().length], ['Quiet 3d+', quietOnes.length], ['Ideas today', ideasToday]]
    : [['To do', open.length], ['Points', me.points], ['Rank', rank ? '#' + rank : '—']];
  const lines = r === 'faculty' ? 'Drop a trend, set a goal, and let the crew cook.' : r === 'leader' ? 'You run the crew today. Post the plan, hype the team.' : open.length ? `${open.length} ${open.length === 1 ? 'task' : 'tasks'} waiting. Let's make something that hits.` : 'All caught up. Pitch an idea while the vibe is right.';
  const heroTxt = `<section class="hero">${scene()}<div class="in-h">
      <div class="row" style="justify-content:space-between"><span class="kick"><span class="live"></span> Creator Club · Ghaziabad · ${new Date().toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' })}</span>
      <span class="rolepill">${R.em} ${R.label}</span></div>
      <h1>${hello},<br><em>${esc((me.name || 'creator').split(' ')[0])}.</em></h1>
      <p style="margin:0;max-width:430px;font-size:15px;color:rgba(255,255,255,.88)">${lines}</p>
      <div class="stats">${stats.map(([k, v]) => `<div class="glass"><small>${k}</small><b>${esc(v)}</b></div>`).join('')}</div>
      <div class="row">
        ${staff() ? `<button class="btn" style="background:#fff;color:#0e1530" data-a="go" data-id="tasks">${ic('plus', 'i s')} Post a task</button>` : `<button class="btn" style="background:#fff;color:#0e1530" data-a="go" data-id="ideas">${ic('idea', 'i s')} Pitch an idea</button>`}
        ${nm ? `<a class="next-m glass" style="color:#fff;text-decoration:none" href="${esc(safeUrl(nm.link)?.href || '#meet')}" ${safeUrl(nm.link) ? 'target="_blank" rel="noopener"' : ''}><span class="d"><small>${new Date(nm.starts_at).toLocaleDateString('en-IN', { month: 'short' })}</small><b>${new Date(nm.starts_at).getDate()}</b></span><span><small style="opacity:.8">Next meeting · ${new Date(nm.starts_at).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' })}</small><br><b>${esc(nm.title)}</b></span></a>` : ''}
      </div></div></section>`;

  const clubGoals = S.goals.filter((g) => !g.user_id), cg = clubGoals[0];
  const ar = activeRewards()[0];
  const tile = (tone, icon, title, v, unit, sub, pct, go) => `<button class="tile ${tone}" data-a="go" data-id="${go}" style="background:linear-gradient(150deg,var(--surface-2),var(--surface) 140%)"><span class="tl"><span>${ic(icon, 'i s')}</span><span style="color:var(--ink)">${title}</span></span><span class="v">${v}<small>${unit}</small></span><span class="s">${sub}</span>${bar(pct, 'currentColor')}</button>`;
  const doneMine = mine.length - open.length;
  const tiles = `<section class="tiles">
    ${tile('t-violet', 'tasks', 'My tasks', doneMine, `/ ${mine.length} done`, open[0] ? 'Next: ' + esc(open[0].title) : 'Nothing pending', mine.length ? (doneMine / mine.length) * 100 : 100, 'tasks')}
    ${tile('t-amber', 'zap', 'Points', r === 'faculty' ? ranked[0]?.points || 0 : me.points, r === 'faculty' ? 'top score' : 'pts', r === 'faculty' ? (ranked[0] ? esc(ranked[0].name) + ' leads' : 'No creators yet') : rank ? `Rank #${rank} of ${ranked.length}` : 'Climb the board', ranked[0] ? ((r === 'faculty' ? ranked[0].points : me.points) / Math.max(1, ranked[0].points)) * 100 : 0, 'rewards')}
    ${tile('t-coral', 'idea', 'Ideas', S.ideas.length, 'pitched', `${ideasToday} today · tap to pitch`, Math.min(100, ideasToday * 20), 'ideas')}
    ${tile('t-mint', 'goal', 'Club goal', cg ? Math.round((cg.progress / Math.max(1, cg.target)) * 100) : 0, '%', cg ? esc(cg.title) : 'No goal yet', cg ? (cg.progress / Math.max(1, cg.target)) * 100 : 0, 'goals')}
    ${tile('t-pink', 'gift', 'Reward', ar ? esc(ar.emoji) : '🎁', ar ? left(ar.deadline) : '', ar ? esc(ar.title) : 'None running', ar ? 60 : 0, 'rewards')}
  </section>`;

  const trends = S.tasks.filter((t) => t.kind === 'trend' && visibleTasks().includes(t)).slice(0, 6);
  const trendCard = trends.length ? `<section class="card">${head('fire', 't-coral', 'Trending to recreate', 'Reels and topics posted by faculty and the leader', `<button class="btn g sm" data-a="go" data-id="tasks">All tasks</button>`)}
    <div class="trends">${trends.map(trendTile).join('')}</div></section>` : '';

  const attention = staff() ? `<section class="card">${head('mega', 't-coral', 'Needs a nudge', quietOnes.length ? `${quietOnes.length} quiet for 3+ days · no ideas, replies or tasks` : 'Everyone is active. Love to see it.', quietOnes.length ? `<button class="btn p sm" data-a="nudgeAll">${ic('bell', 'i s')} Nudge all</button>` : '')}
    <div class="list">${quietOnes.slice(0, 6).map((p) => `<div class="lead">${av(p)}<div><b>${esc(p.name)}</b><div style="font-size:12px;color:var(--ink-3)">Last seen ${lastSeen(p) ? ago(lastSeen(p)) : 'never'}</div></div><button class="btn g sm" style="margin-left:auto" data-a="nudge" data-id="${p.id}">Nudge</button></div>`).join('') || '<p class="empty">No one to chase today.</p>'}</div></section>`
    : `<section class="card">${head('tasks', 't-violet', 'Up next for you', open.length ? `${open.length} open` : 'All done 🎉')}<div class="list">${open.slice(0, 4).map(taskRow).join('') || '<p class="empty">Nothing pending. Pitch an idea or help a friend with theirs.</p>'}</div></section>`;

  const board = `<section class="card">${head('trophy', 't-amber', 'Leaderboard', 'Points from tasks and rewards', `<button class="btn g sm" data-a="go" data-id="rewards">Rewards</button>`)}${leaderboard(5)}</section>`;
  const latest = S.ideas.slice().sort((a, b) => new Date(b.created_at) - new Date(a.created_at)).slice(0, 3);
  const ideasCard = `<section class="card">${head('idea', 't-sky', 'Fresh ideas', 'Latest pitches from the crew', `<button class="btn g sm" data-a="go" data-id="ideas">Open chat</button>`)}<div class="chat">${latest.map((i) => ideaMsg(i, true)).join('') || '<p class="empty">No ideas yet. Be the first to pitch.</p>'}</div></section>`;
  return `${heroTxt}${tiles}${trendCard}<div class="grid2">${attention}${board}</div><div class="grid2 even">${ideasCard}${meetCard(3)}</div>`;
}
function trendTile(t) {
  const d = isDone(t), u = safeUrl(t.trend_url);
  return `<article class="trend" style="background:${linkTone(t.trend_url)}">
    <span class="chip" style="background:rgba(255,255,255,.25);color:#fff;width:max-content;position:relative">${ic('fire', 'i s')} ${t.due ? 'Due ' + fmtDay(t.due) : 'Trend'} · +${t.points}</span>
    <h4>${esc(t.title)}</h4>${t.trend_topic ? `<p>${esc(t.trend_topic)}</p>` : ''}
    <div class="row">${u ? `<a class="tbtn" href="${esc(u.href)}" target="_blank" rel="noopener">${ic('video', 'i s')} Watch</a>` : ''}
    ${mustDo(t) ? `<button class="tbtn w" data-a="done" data-id="${t.id}">${d ? ic('check', 'i s') + ' Done' : 'Mark done'}</button>` : `<span class="tbtn">${S.done.filter((x) => x.task_id === t.id).length} made it</span>`}</div></article>`;
}
function leaderboard(n) {
  const ranked = [...members()].sort((a, b) => b.points - a.points).slice(0, n);
  const max = ranked[0]?.points || 1, medal = ['🥇', '🥈', '🥉'];
  return `<div class="list">${ranked.map((p, i) => `<div class="lead"><span class="n">${medal[i] || i + 1}</span>${av(p)}<div style="flex:1"><b>${esc(p.name)}</b> ${p.is_leader ? '👑' : ''}${p.id === me.id ? chip('you', 't-blue') : ''}${bar((p.points / max) * 100, HUES[i % HUES.length])}</div><span class="p">${p.points}</span></div>`).join('') || '<p class="empty">No creators yet. Share the app link.</p>'}</div>`;
}

/* ── TASKS ─────────────────────────────────────────────────────────── */
function taskRow(t) {
  const d = isDone(t), r = role(), doneList = S.done.filter((x) => x.task_id === t.id);
  const aud = t.audience === 'team' ? chip('Whole team', 't-sky') : t.audience === 'leader' ? chip('👑 Leader', 't-amber') : chip('For ' + esc(nameOf(t.assignee)), 't-pink');
  const overdue = t.due && t.due < today() && !d;
  const canDel = r === 'faculty' || t.created_by === me.id;
  const total = t.audience === 'team' ? members().length : 1;
  return `<div class="task ${d ? 'done' : ''}">
    ${mustDo(t) ? `<button class="check ${d ? 'on' : ''}" data-a="done" data-id="${t.id}" aria-label="${d ? 'Mark not done' : 'Mark done'}">${d ? ic('check', 'i s') : ''}</button>` : `<span class="check" style="border-style:dashed" title="Set by you">${ic('user', 'i s')}</span>`}
    <div style="flex:1">
      <div class="tt">${t.kind === 'trend' ? '🔥 ' : ''}${esc(t.title)}</div>
      ${t.details ? `<div class="det">${esc(t.details)}</div>` : ''}${t.trend_topic ? `<div class="det"><b>Topic:</b> ${esc(t.trend_topic)}</div>` : ''}
      ${t.trend_url ? linkCard(t.trend_url) : ''}
      <div class="meta">${aud}${t.due ? chip((overdue ? '⏰ Overdue · ' : 'Due ') + fmtDay(t.due), overdue ? 't-coral' : 't-grey') : ''}${chip('+' + t.points + ' pts', 't-amber')}
        <span>by ${esc(nameOf(t.created_by))}</span>${staff() ? `<button class="chip t-mint" data-a="who" data-id="${t.id}">${doneList.length}/${total} done</button>` : ''}
        ${canDel ? `<button class="chip t-grey" data-a="delTask" data-id="${t.id}" aria-label="Delete task">${ic('trash', 'i s')}</button>` : ''}</div>
    </div></div>`;
}
function taskForm() {
  const r = role();
  return `<section class="card">${head('plus', 't-blue', r === 'faculty' ? 'Post a task or trend' : 'Post a task for the team', r === 'faculty' ? 'For the whole team, the leader, or one creator' : 'Leaders can post for the team or one creator')}
  <form class="form" data-f="task">
    <div class="seg" role="radiogroup"><label class="row" style="gap:4px"><input type="radio" name="kind" value="task" checked> Task</label><label class="row" style="gap:4px;margin-left:10px"><input type="radio" name="kind" value="trend"> 🔥 Trending reel / topic</label></div>
    <input class="in" id="tf_title" name="title" placeholder="e.g. Recreate the ‘day in my life’ trend at campus" required maxlength="140">
    <textarea class="in" id="tf_details" name="details" placeholder="Details, hook, audio to use…" maxlength="800"></textarea>
    <div class="row"><input class="in grow" id="tf_url" name="trend_url" placeholder="Instagram / YouTube link (optional)" inputmode="url"><input class="in grow" id="tf_topic" name="trend_topic" placeholder="Trending topic (optional)" maxlength="140"></div>
    <div class="row">
      <label class="f grow">Who<select class="in" id="tf_aud" name="aud"><option value="team">Whole team</option>${r === 'faculty' ? '<option value="leader">Club leader only</option>' : ''}${members().map((p) => `<option value="p:${p.id}">${esc(p.name)}</option>`).join('')}</select></label>
      <label class="f grow">Due<input class="in" type="date" id="tf_due" name="due" min="${today()}"></label>
      <label class="f" style="width:110px">Points<input class="in" type="number" id="tf_pts" name="points" value="10" min="0" max="500"></label>
    </div>
    <button class="btn p" style="justify-self:start">${ic('send', 'i s')} Post & notify</button>
  </form></section>`;
}
function vTasks() {
  const all = visibleTasks(), r = role();
  const tabs = r === 'faculty' ? [['mine', 'Active'], ['trend', '🔥 Trends'], ['done', 'Past due']] : [['mine', 'To do'], ['trend', '🔥 Trends'], ['team', 'All tasks'], ['done', 'Done']];
  const list = {
    mine: r === 'faculty' ? all.filter((t) => !t.due || t.due >= today()) : all.filter((t) => mustDo(t) && !isDone(t)),
    trend: all.filter((t) => t.kind === 'trend'),
    team: all,
    done: r === 'faculty' ? all.filter((t) => t.due && t.due < today()) : all.filter((t) => isDone(t)),
  }[taskTab] || all;
  const mine = all.filter(mustDo), dn = mine.filter((t) => isDone(t)).length;
  return `${staff() ? taskForm() : ''}<section class="card">${head('tasks', 't-violet', r === 'faculty' ? 'All club tasks' : 'Your tasks', r === 'faculty' ? `${all.length} tasks · tap “x/y done” to see who finished` : `${dn} of ${mine.length} done · each tick sends points + a notification`)}
    ${r !== 'faculty' ? bar(mine.length ? (dn / mine.length) * 100 : 0, 'var(--violet)') + '<div style="height:14px"></div>' : ''}
    <div class="seg" style="margin-bottom:8px">${tabs.map(([k, l]) => `<button class="${taskTab === k ? 'on' : ''}" data-a="tab" data-id="${k}">${l}</button>`).join('')}</div>
    <div class="list">${list.map(taskRow).join('') || '<p class="empty">Nothing here.</p>'}</div></section>`;
}

/* ── IDEAS (common chat) ───────────────────────────────────────────── */
function ideaMsg(i, compact = false) {
  const p = byId(i.user_id) || { name: 'Former member' }, mine = i.user_id === me.id;
  const reps = S.replies.filter((x) => x.idea_id === i.id).sort((a, b) => new Date(a.created_at) - new Date(b.created_at));
  const fires = S.fires.filter((f) => f.idea_id === i.id), lit = fires.some((f) => f.user_id === me.id);
  const r = p.role ? ROLE[roleOf(p)] : null;
  return `<div class="msg ${mine ? 'me' : ''}">${av(p)}<div class="bubble">
    <div class="who">${esc(p.name)} ${r && roleOf(p) !== 'member' ? chip(r.em + ' ' + r.label, r.tone) : ''}<time>${ago(i.created_at)}</time></div>
    <div class="txt">${esc(i.body)}</div>${linkCard(i.link)}
    ${compact ? '' : `<div class="acts"><button class="${lit ? 'on' : ''}" data-a="fire" data-id="${i.id}">🔥 ${fires.length || ''}</button><button data-a="replyOpen" data-id="${i.id}">${ic('reply', 'i s')} ${reps.length ? reps.length + (reps.length === 1 ? ' reply' : ' replies') : 'Reply'}</button>${mine || role() === 'faculty' ? `<button data-a="delIdea" data-id="${i.id}" aria-label="Delete">${ic('trash', 'i s')}</button>` : ''}</div>`}
    ${!compact && (reps.length || openIdea === i.id) ? `<div class="replies">${reps.map((x) => `<div class="reply"><b>${esc(nameOf(x.user_id))}</b> <span style="color:var(--ink-3);font-size:11.5px">${ago(x.created_at)}</span><br>${esc(x.body)}${linkCard(x.link)}</div>`).join('')}
      ${openIdea === i.id ? `<form class="row" data-f="reply" data-id="${i.id}"><input class="in grow" id="rp_${i.id}" name="body" placeholder="Reply… (paste a link too)" maxlength="600" required><button class="btn p sm" aria-label="Send reply">${ic('send', 'i s')}</button></form>` : ''}</div>` : ''}
  </div></div>`;
}
function vIdeas() {
  const list = S.ideas.slice().sort((a, b) => new Date(a.created_at) - new Date(b.created_at));
  return `<section class="card">${head('idea', 't-sky', 'Idea room', 'Everyone sees every pitch. Drop Instagram or YouTube links for reference, 🔥 the ones you love.', chip(list.length + ' ideas', 't-sky'))}
    <div class="chat">${list.map((i) => ideaMsg(i)).join('') || '<p class="empty">Quiet in here… pitch the first reel idea 💡</p>'}</div></section>
    <form class="composer" data-f="idea">${av(me)}
      <div style="flex:1;display:grid;gap:4px"><textarea class="in" id="idea_body" name="body" rows="1" placeholder="Pitch a reel idea…" maxlength="1000" required></textarea>
      <input class="in" id="idea_link" name="link" placeholder="🔗 Instagram / YouTube link (optional)" style="height:36px;font-size:14px;border:0;background:var(--surface-2)"></div>
      <button class="btn ig ico" aria-label="Send idea">${ic('send')}</button></form>`;
}

/* ── GOALS ─────────────────────────────────────────────────────────── */
function goalRow(g) {
  const pct = Math.round((g.progress / Math.max(1, g.target)) * 100), can = staff() || g.user_id === me.id;
  const col = pct >= 100 ? 'var(--mint)' : g.user_id ? 'var(--pink)' : 'var(--primary)';
  return `<div class="goal"><div class="top"><div><b style="font-size:14.5px">${pct >= 100 ? '🏁 ' : ''}${esc(g.title)}</b><div style="font-size:12px;color:var(--ink-3)">${g.user_id ? 'For ' + esc(nameOf(g.user_id)) : 'Whole club'} · ${g.progress}/${g.target} ${esc(g.unit || '')}${g.due ? ' · by ' + fmtDay(g.due) : ''}</div></div><span class="pc" style="color:${col}">${pct}%</span></div>
    <div style="margin:8px 0">${bar(pct, col)}</div>
    ${can ? `<div class="row"><button class="btn g sm" data-a="goalStep" data-id="${g.id}" data-n="-1" aria-label="Minus one">${ic('minus', 'i s')}</button><button class="btn g sm" data-a="goalStep" data-id="${g.id}" data-n="1">${ic('plus', 'i s')} 1 ${esc(g.unit || '')}</button>${staff() ? `<button class="btn g sm" data-a="delGoal" data-id="${g.id}" aria-label="Delete goal">${ic('trash', 'i s')}</button>` : ''}</div>` : ''}</div>`;
}
function vGoals() {
  const club = S.goals.filter((g) => !g.user_id), mineG = S.goals.filter((g) => g.user_id === me.id), others = S.goals.filter((g) => g.user_id && g.user_id !== me.id);
  const form = staff() ? `<section class="card">${head('plus', 't-mint', 'Set a goal', 'For the whole club or one creator — they get notified')}
    <form class="form" data-f="goal"><input class="in" id="gf_title" name="title" placeholder="e.g. 30 reels this month" required maxlength="120">
    <div class="row"><label class="f" style="width:110px">Target<input class="in" type="number" id="gf_target" name="target" value="10" min="1"></label><label class="f grow">Unit<input class="in" id="gf_unit" name="unit" value="reels" maxlength="20"></label><label class="f grow">By<input class="in" type="date" id="gf_due" name="due"></label></div>
    <label class="f">For<select class="in" id="gf_for" name="for"><option value="">Whole club</option>${members().map((p) => `<option value="${p.id}">${esc(p.name)}</option>`).join('')}</select></label>
    <button class="btn p" style="justify-self:start">${ic('goal', 'i s')} Set goal</button></form></section>` : '';
  return `${form}<div class="grid2 even"><section class="card">${head('goal', 't-blue', 'Club goals', 'Where the whole crew is heading')}<div class="list">${club.map(goalRow).join('') || '<p class="empty">No club goals yet.</p>'}</div></section>
    <section class="card">${head('star', 't-pink', role() === 'member' ? 'Your goals' : 'Creator goals', 'Personal targets')}<div class="list">${(role() === 'member' ? mineG : [...mineG, ...others]).map(goalRow).join('') || '<p class="empty">No personal goals yet.</p>'}</div></section></div>`;
}

/* ── REWARDS ───────────────────────────────────────────────────────── */
function vRewards() {
  const f = role() === 'faculty';
  const rw = (r) => {
    const cl = S.claims.filter((c) => c.reward_id === r.id), got = cl.some((c) => c.user_id === me.id), gone = new Date(r.deadline) < Date.now();
    const cond = r.task_id ? `Finish “${esc(S.tasks.find((t) => t.id === r.task_id)?.title || 'a task')}”` : `Complete ${r.min_tasks} tasks`;
    return `<div class="rw ${gone ? 'gone' : ''}" style="margin-top:10px"><span class="em">${esc(r.emoji)}</span><div style="flex:1"><h4>${esc(r.title)}</h4>
      <div style="font-size:12.5px;color:var(--ink-2)">${cond} before ${fmtTime(r.deadline)}</div>
      <div class="row" style="margin-top:6px">${chip('+' + r.points + ' pts', 't-amber')}${chip(ic('clock', 'i s') + ' ' + left(r.deadline), gone ? 't-grey' : 't-coral')}${got ? chip('✓ You won this', 't-mint') : ''}${cl.length ? chip(cl.length + ' winners', 't-violet') : ''}</div>
      ${cl.length ? `<div style="font-size:12px;color:var(--ink-3);margin-top:6px">🏅 ${cl.map((c) => esc(nameOf(c.user_id))).join(', ')}</div>` : ''}</div>
      ${f ? `<button class="btn g sm" data-a="delReward" data-id="${r.id}" aria-label="Delete reward">${ic('trash', 'i s')}</button>` : ''}</div>`;
  };
  const act = activeRewards(), past = S.rewards.filter((r) => new Date(r.deadline) <= Date.now());
  const forms = f ? `<div class="grid2 even"><section class="card">${head('gift', 't-amber', 'Create a timed reward', 'Unlocks automatically when someone hits it before the deadline')}
    <form class="form" data-f="reward"><div class="row"><select class="in" id="rf_emoji" name="emoji" style="width:84px">${['🏆', '🔥', '🎬', '⚡', '🍕', '🎟️', '👑', '💎'].map((e) => `<option>${e}</option>`).join('')}</select><input class="in grow" id="rf_title" name="title" placeholder="e.g. Speed Demon" required maxlength="80"></div>
    <div class="row"><label class="f grow">Condition<select class="in" id="rf_cond" name="cond"><option value="n">Complete N tasks</option>${S.tasks.map((t) => `<option value="t:${t.id}">Finish: ${esc(t.title.slice(0, 40))}</option>`).join('')}</select></label><label class="f" style="width:90px">N<input class="in" type="number" id="rf_n" name="n" value="3" min="1"></label></div>
    <div class="row"><label class="f grow">Deadline<input class="in" type="datetime-local" id="rf_dl" name="deadline" required></label><label class="f" style="width:110px">Bonus<input class="in" type="number" id="rf_pts" name="points" value="50" min="1"></label></div>
    <button class="btn p" style="justify-self:start">${ic('gift', 'i s')} Launch reward</button></form></section>
    <section class="card">${head('star', 't-violet', 'Shout-out points', 'Appreciate great work directly')}
    <form class="form" data-f="award"><select class="in" id="af_who" name="who" required>${members().map((p) => `<option value="${p.id}">${esc(p.name)}</option>`).join('')}</select>
    <div class="row"><input class="in" type="number" id="af_pts" name="points" value="25" min="1" style="width:110px"><input class="in grow" id="af_note" name="note" placeholder="Why? e.g. Your reel crossed 50k views!" maxlength="140"></div>
    <button class="btn ai" style="justify-self:start">🌟 Send appreciation</button></form></section></div>` : '';
  return `${forms}<div class="grid2"><section class="card">${head('gift', 't-amber', 'Live rewards', act.length ? 'Beat the clock to unlock bonus points' : 'No rewards running right now')}${act.map(rw).join('') || '<p class="empty">Faculty will drop the next challenge soon 👀</p>'}
    ${past.length ? `<p class="eyebrow">Ended</p>${past.slice(0, 5).map(rw).join('')}` : ''}</section>
    <section class="card">${head('trophy', 't-amber', 'Leaderboard', 'All-time points')}${leaderboard(20)}</section></div>`;
}

/* ── MEETINGS ──────────────────────────────────────────────────────── */
function gcal(m) {
  const s = new Date(m.starts_at), e = new Date(+s + 3600000), z = (d) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
  return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(m.title)}&dates=${z(s)}/${z(e)}&details=${encodeURIComponent((m.notes || '') + (m.link ? '\n' + m.link : ''))}`;
}
function meetRow(m) {
  const s = new Date(m.starts_at), u = safeUrl(m.link), soon = s - Date.now() < 15 * 60000 && s > Date.now() - 3600000;
  return `<div class="meet"><span class="dd"><small>${s.toLocaleDateString('en-IN', { month: 'short' })}</small><b>${s.getDate()}</b></span>
    <div style="flex:1"><b>${esc(m.title)}</b><div style="font-size:12.5px;color:var(--ink-3)">${s.toLocaleString('en-IN', { weekday: 'short', hour: 'numeric', minute: '2-digit' })} · by ${esc(nameOf(m.created_by))}</div>${m.notes ? `<div style="font-size:13px;color:var(--ink-2)">${esc(m.notes)}</div>` : ''}</div>
    <div class="row" style="flex-shrink:0">${u ? `<a class="btn ${soon ? 'p' : 'g'} sm" href="${esc(u.href)}" target="_blank" rel="noopener">${soon ? '<span class="live"></span> ' : ''}Join</a>` : ''}<a class="btn g sm" href="${esc(gcal(m))}" target="_blank" rel="noopener" aria-label="Add to Google Calendar">${ic('cal', 'i s')}</a>${role() === 'faculty' || m.created_by === me.id ? `<button class="btn g sm" data-a="delMeet" data-id="${m.id}" aria-label="Delete meeting">${ic('trash', 'i s')}</button>` : ''}</div></div>`;
}
function meetCard(n) {
  const up = upcomingMeetings().slice(0, n);
  return `<section class="card">${head('cal', 't-coral', 'Upcoming meetings', up.length ? 'Tap Join when it starts' : 'Nothing scheduled', `<button class="btn g sm" data-a="go" data-id="meet">Calendar</button>`)}<div class="list">${up.map(meetRow).join('') || '<p class="empty">No meetings yet.</p>'}</div></section>`;
}
function vMeet() {
  const y = calMonth.getFullYear(), mo = calMonth.getMonth(), first = new Date(y, mo, 1), startDow = (first.getDay() + 6) % 7, days = new Date(y, mo + 1, 0).getDate();
  const cells = [];
  for (let i = 0; i < 42; i++) {
    const d = new Date(y, mo, 1 - startDow + i), key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const ms = S.meetings.filter((m) => new Date(m.starts_at).toDateString() === d.toDateString()), ts = visibleTasks().filter((t) => t.due === key);
    cells.push(`<button class="d ${d.getMonth() !== mo ? 'o' : ''} ${key === today() ? 'today' : ''} ${calSel === key ? 'sel' : ''}" data-a="calDay" data-id="${key}">${d.getDate()}${ms.map(() => '<i style="background:var(--coral)"></i>').join('')}${ts.slice(0, 2).map(() => '<i style="background:var(--violet)"></i>').join('')}</button>`);
    if (i >= 34 && d.getMonth() !== mo && cells.length % 7 === 0) break;
  }
  const selM = calSel ? S.meetings.filter((m) => new Date(m.starts_at).toDateString() === parseDay(calSel).toDateString()) : [];
  const selT = calSel ? visibleTasks().filter((t) => t.due === calSel) : [];
  const form = staff() ? `<section class="card">${head('plus', 't-coral', 'Schedule a meeting', 'Everyone gets a notification with the link')}
    <form class="form" data-f="meet"><input class="in" id="mf_title" name="title" placeholder="e.g. Weekly content sprint" required maxlength="100">
    <div class="row"><label class="f grow">When<input class="in" type="datetime-local" id="mf_at" name="at" required></label><label class="f grow">Link<input class="in" id="mf_link" name="link" placeholder="Google Meet / Zoom link" inputmode="url"></label></div>
    <input class="in" id="mf_notes" name="notes" placeholder="Agenda (optional)" maxlength="300"><button class="btn p" style="justify-self:start">${ic('cal', 'i s')} Schedule</button></form></section>` : '';
  return `${form}<div class="grid2"><section class="card">${head('cal', 't-blue', calMonth.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' }), '<span style="color:var(--coral)">●</span> meetings · <span style="color:var(--violet)">●</span> task deadlines', `<button class="btn g sm ico" data-a="calMove" data-n="-1" aria-label="Previous month">${ic('chevl', 'i s')}</button><button class="btn g sm ico" data-a="calMove" data-n="1" aria-label="Next month">${ic('chev', 'i s')}</button>`)}
    <div class="cal">${['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => `<span class="dh">${d}</span>`).join('')}${cells.join('')}</div>
    ${calSel ? `<p class="eyebrow">${parseDay(calSel).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}</p><div class="list">${selM.map(meetRow).join('')}${selT.map(taskRow).join('')}${!selM.length && !selT.length ? '<p class="empty">Free day.</p>' : ''}</div>` : ''}
  </section>${meetCard(8)}</div>`;
}

/* ── TEAM (faculty + leader) ───────────────────────────────────────── */
function vTeam() {
  const f = role() === 'faculty', all = [...S.profiles].sort((a, b) => (a.role === b.role ? b.points - a.points : a.role === 'faculty' ? -1 : 1));
  const leader = S.profiles.find((p) => p.is_leader);
  const rowP = (p) => {
    const q = p.role === 'member' && quiet(p), R = ROLE[roleOf(p)];
    return `<div class="lead">${av(p, 38)}<div style="flex:1"><b>${esc(p.name)}</b> ${chip(R.em + ' ' + R.label, R.tone)} ${q ? chip('😴 quiet', 't-coral') : ''}<div style="font-size:12px;color:var(--ink-3)">${esc(p.email || '')} · ${p.points} pts · seen ${lastSeen(p) ? ago(lastSeen(p)) : 'never'}</div></div>
      <div class="row" style="justify-content:flex-end">${p.role === 'member' && p.id !== me.id ? `<button class="btn g sm" data-a="nudge" data-id="${p.id}">Nudge</button>` : ''}
      ${f && p.role === 'member' && !p.is_leader ? `<button class="btn g sm" data-a="makeLeader" data-id="${p.id}">${ic('crown', 'i s')} Make leader</button>` : ''}
      ${f && p.role === 'member' ? `<button class="btn g sm" data-a="removeMember" data-id="${p.id}" aria-label="Remove from club">${ic('x', 'i s')}</button>` : ''}</div></div>`;
  };
  const access = f ? `<section class="card">${head('crown', 't-amber', 'Leader access', 'Only one leader at a time. Making someone leader moves every leader power to them instantly — the old leader goes back to Creator.')}
    <div class="rw">${leader ? `${av(leader, 52)}<div style="flex:1"><h4>👑 ${esc(leader.name)}</h4><div style="font-size:12.5px;color:var(--ink-2)">${esc(leader.email || '')} · can post team tasks, goals and meetings, nudge members</div></div>` : '<div style="flex:1"><h4>No leader yet</h4><div style="font-size:12.5px;color:var(--ink-2)">Pick a creator below and tap “Make leader”.</div></div>'}</div>
    <p style="font-size:12.5px;color:var(--ink-3);margin:12px 0 0">Teachers get faculty access automatically by creating an account with their @strideschool.ai email.</p></section>` : '';
  return `${access}<section class="card">${head('team', 't-sky', 'The crew', `${members().length} creators · ${members().filter((p) => quiet(p)).length} quiet for 3+ days`, `<button class="btn p sm" data-a="nudgeAll">${ic('bell', 'i s')} Nudge quiet ones</button>`)}<div class="list">${all.map(rowP).join('')}</div></section>`;
}

/* ── drawers & modals ──────────────────────────────────────────────── */
function overlay(html, center = false) {
  const l = $('#layer');
  l.innerHTML = `<div class="scrim ${center ? 'c' : ''}" data-a="closeLayer"><div class="${center ? 'modal' : 'drawer'}" role="dialog" aria-modal="true">${html}</div></div>`;
}
const closeLayer = () => { $('#layer').innerHTML = ''; };
const KIND = { task: '📝', done: '✅', reward: '🏆', idea: '💡', meeting: '📅', nudge: '👀', leader: '👑', goal: '🎯', info: '🔔' };
function showAlerts() {
  overlay(`<div class="row" style="justify-content:space-between;margin-bottom:10px"><h2 style="font-size:30px">Notifications</h2><button class="btn g sm ico" data-a="closeLayer" aria-label="Close">${ic('x', 'i s')}</button></div>
    <div class="row" style="margin-bottom:10px"><button class="btn g sm" data-a="readAll">Mark all read</button>${'Notification' in window && Notification.permission !== 'granted' ? `<button class="btn ai sm" data-a="askNotif">${ic('bell', 'i s')} Turn on phone alerts</button>` : ''}</div>
    <div class="list">${S.notes.map((n) => `<div class="nt ${n.read ? '' : 'u'}"><span class="k">${KIND[n.kind] || '🔔'}</span><div style="flex:1"><b style="font-size:13.5px">${esc(n.title)}</b>${n.body ? `<div style="font-size:12.5px;color:var(--ink-2)">${esc(n.body)}</div>` : ''}<div style="font-size:11.5px;color:var(--ink-3)">${ago(n.created_at)}</div></div></div>`).join('') || '<p class="empty">You are all caught up ✨</p>'}</div>`);
}
function showSettings() {
  const R = ROLE[role()];
  overlay(`<div class="row" style="justify-content:space-between"><h2 style="font-size:30px">You</h2><button class="btn g sm ico" data-a="closeLayer" aria-label="Close">${ic('x', 'i s')}</button></div>
    <div class="rw" style="margin:14px 0">${av(me, 54)}<div style="flex:1"><h4>${esc(me.name)}</h4><div style="font-size:12.5px;color:var(--ink-2)">${esc(me.email || '')}</div>${chip(R.em + ' ' + R.label, R.tone)}</div></div>
    <form class="row" data-f="name"><input class="in grow" id="st_name" name="name" value="${esc(me.name || '')}" maxlength="40" aria-label="Display name"><button class="btn g">Save name</button></form>
    <p class="eyebrow">App</p><div class="row">
      <button class="btn ig" data-a="install">${ic('download', 'i s')} Install ${APP}</button>
      <button class="btn g" data-a="askNotif">${ic('bell', 'i s')} Alerts</button>
      <button class="btn g" data-a="theme">${ic('moon', 'i s')} Dark / light</button></div>
    <p style="font-size:12.5px;color:var(--ink-3)">On iPhone: open in Safari → Share → “Add to Home Screen”.</p>
    <p class="eyebrow">Account</p><button class="btn g" data-a="signout">${ic('out', 'i s')} Sign out</button>`);
}
function askLink(t) {
  overlay(`<h2 style="font-size:30px">Done? Let's see it 🔥</h2><p style="color:var(--ink-2)">Paste the link to your reel or post (optional). Faculty and your leader get notified.</p>
    <form class="form" data-f="done" data-id="${t.id}"><input class="in" id="dn_link" name="link" placeholder="https://www.instagram.com/reel/…" inputmode="url"><div class="row"><button class="btn ok">${ic('check', 'i s')} Mark done · +${t.points}</button><button type="button" class="btn g" data-a="closeLayer">Cancel</button></div></form>`, true);
  setTimeout(() => $('#dn_link')?.focus(), 50);
}
function showWho(t) {
  const want = t.audience === 'team' ? members() : t.audience === 'leader' ? S.profiles.filter((p) => p.is_leader) : [byId(t.assignee)].filter(Boolean);
  overlay(`<div class="row" style="justify-content:space-between"><h2 style="font-size:28px">${esc(t.title)}</h2><button class="btn g sm ico" data-a="closeLayer" aria-label="Close">${ic('x', 'i s')}</button></div>
    <div class="list" style="margin-top:10px">${want.map((p) => { const d = S.done.find((x) => x.task_id === t.id && x.user_id === p.id); return `<div class="lead">${av(p)}<div style="flex:1"><b>${esc(p.name)}</b><div style="font-size:12px;color:var(--ink-3)">${d ? 'Done ' + ago(d.done_at) : 'Pending'}</div>${d?.link ? linkCard(d.link) : ''}</div>${d ? chip('✓', 't-mint') : `<button class="btn g sm" data-a="nudge" data-id="${p.id}">Nudge</button>`}</div>`; }).join('') || '<p class="empty">No one assigned.</p>'}</div>`, true);
}

/* ── actions ───────────────────────────────────────────────────────── */
const A = {
  go: (id) => { view = id; openIdea = null; render(); $('#main')?.scrollTo({ top: 0 }); if (id === 'ideas') setTimeout(() => { const m = $('#main'); m.scrollTop = m.scrollHeight; }, 30); },
  tab: (id) => { taskTab = id; render(); },
  alerts: () => { showAlerts(); },
  settings: () => showSettings(),
  closeLayer: (id, el, e) => { if (e.target === el || el.tagName === 'BUTTON') closeLayer(); },
  done: (id, el, e) => {
    const t = S.tasks.find((x) => x.id === id);
    if (isDone(t)) return act(() => db.del('cc_task_done', { task_id: id, user_id: me.id }), 'Unticked');
    askLink(t);
  },
  who: (id) => showWho(S.tasks.find((t) => t.id === id)),
  delTask: (id) => confirmIt('Delete this task?', () => act(() => db.del('cc_tasks', { id }), 'Task deleted')),
  fire: (id, el, e) => {
    const lit = S.fires.some((f) => f.idea_id === id && f.user_id === me.id);
    if (!lit) burst(e.clientX, e.clientY, '🔥', 10);
    act(() => (lit ? db.del('cc_fires', { idea_id: id, user_id: me.id }) : db.ins('cc_fires', { idea_id: id, user_id: me.id })));
  },
  replyOpen: (id) => { openIdea = openIdea === id ? null : id; render(); setTimeout(() => document.getElementById('rp_' + id)?.focus(), 20); },
  delIdea: (id) => confirmIt('Delete this idea?', () => act(() => db.del('cc_ideas', { id }), 'Deleted')),
  goalStep: (id, el) => { const g = S.goals.find((x) => x.id === id), n = Math.max(0, g.progress + Number(el.dataset.n)); if (n >= g.target && g.progress < g.target) { const r = el.getBoundingClientRect(); burst(r.left + r.width / 2, r.top, 'Goal smashed! 🏁', 26); } act(() => db.upd('cc_goals', { id }, { progress: n })); },
  delGoal: (id) => confirmIt('Delete this goal?', () => act(() => db.del('cc_goals', { id }), 'Goal removed')),
  delReward: (id) => confirmIt('Delete this reward?', () => act(() => db.del('cc_rewards', { id }), 'Reward removed')),
  delMeet: (id) => confirmIt('Cancel this meeting?', () => act(() => db.del('cc_meetings', { id }), 'Meeting cancelled')),
  calMove: (id, el) => { calMonth = new Date(calMonth.getFullYear(), calMonth.getMonth() + Number(el.dataset.n), 1); render(); },
  calDay: (id) => { calSel = calSel === id ? null : id; render(); },
  nudge: (id) => act(() => db.ins('cc_notifications', { user_id: id, title: `👀 ${me.name} is waiting on you`, body: 'Drop an idea, reply in the Idea room or tick a task today!', kind: 'nudge' }), `Nudged ${nameOf(id)} 👋`),
  nudgeAll: () => act(async () => { const n = await db.rpc('cc_nudge_inactive', { p_days: 3 }); toast(n ? `Nudged ${n} quiet ${n === 1 ? 'creator' : 'creators'} 👀` : 'Nobody quiet right now'); }),
  makeLeader: (id) => confirmIt(`Make ${nameOf(id)} the Club Leader? The current leader loses leader access.`, () => act(() => db.rpc('cc_make_leader', { p_user: id }), `👑 ${nameOf(id)} is now leader`)),
  removeMember: (id) => confirmIt(`Remove ${nameOf(id)} from the club?`, () => act(() => db.rpc('cc_remove_member', { p_user: id }), 'Removed')),
  readAll: () => act(async () => { if (DEMO) S.notes.forEach((n) => (n.read = true)); else await sb.from('cc_notifications').update({ read: true }).eq('user_id', me.id).eq('read', false); }).then(showAlerts),
  askNotif: async () => {
    if (!('Notification' in window)) return toast('This browser has no notifications. Install the app first.');
    const p = await Notification.requestPermission().catch(() => 'denied');
    toast(p === 'granted' ? '🔔 Alerts on' : 'Alerts blocked — allow them in browser settings');
  },
  install: async () => {
    if (installEvt) { installEvt.prompt(); installEvt = null; }
    else toast(/iphone|ipad/i.test(navigator.userAgent) ? 'Safari → Share → Add to Home Screen' : 'Use your browser menu → “Install app” / “Add to Home screen”');
  },
  theme: () => { const d = document.documentElement, n = d.dataset.theme === 'dark' ? 'light' : 'dark'; d.dataset.theme = n; try { localStorage.setItem('rr_theme', n); } catch {} },
  signout: async () => { if (DEMO) return location.reload(); await sb.auth.signOut(); location.reload(); },
  confirmYes: () => { const f = pendingConfirm; closeLayer(); pendingConfirm = null; f && f(); },
};
let pendingConfirm = null;
function confirmIt(msg, fn) {
  pendingConfirm = fn;
  overlay(`<h2 style="font-size:28px">${esc(msg)}</h2><div class="row" style="margin-top:16px"><button class="btn p" data-a="confirmYes">Yes</button><button class="btn g" data-a="closeLayer">Cancel</button></div>`, true);
}

/* ── forms ─────────────────────────────────────────────────────────── */
const F = {
  async task(fd, form) {
    const aud = fd.get('aud'), url = fd.get('trend_url').trim();
    if (url && !safeUrl(url)) return toast('That link looks off — paste the full https:// link');
    const row = { title: fd.get('title').trim(), details: fd.get('details').trim() || null, kind: fd.get('kind'), trend_url: url || null, trend_topic: fd.get('trend_topic').trim() || null,
      audience: aud.startsWith('p:') ? 'person' : aud, assignee: aud.startsWith('p:') ? aud.slice(2) : null, due: fd.get('due') || null, points: Number(fd.get('points')) || 0, created_by: me.id };
    form.reset();
    await act(() => db.ins('cc_tasks', row), '📣 Posted — everyone concerned got notified');
  },
  async done(fd, form) {
    const id = form.dataset.id, link = fd.get('link').trim();
    if (link && !safeUrl(link)) return toast('Paste the full https:// link');
    const r = form.querySelector('button').getBoundingClientRect(); closeLayer(); burst(r.left + r.width / 2, r.top, cheer(), 22);
    await act(() => db.ins('cc_task_done', { task_id: id, user_id: me.id, link: link || null }));
  },
  async idea(fd, form) {
    const body = fd.get('body').trim(), link = fd.get('link').trim();
    if (!body) return; if (link && !safeUrl(link)) return toast('Paste the full https:// link');
    $('#idea_body').value = ''; $('#idea_link').value = '';
    const r = form.querySelector('button').getBoundingClientRect(); burst(r.left, r.top, '💡', 10);
    await act(() => db.ins('cc_ideas', { user_id: me.id, body, link: link || null }));
    const m = $('#main'); m.scrollTop = m.scrollHeight;
  },
  async reply(fd, form) {
    const raw = fd.get('body').trim(), m = raw.match(/https?:\/\/\S+/), link = m ? m[0] : null, body = (m ? raw.replace(m[0], '') : raw).trim() || '🔗';
    document.getElementById('rp_' + form.dataset.id).value = '';
    await act(() => db.ins('cc_replies', { idea_id: form.dataset.id, user_id: me.id, body, link }));
  },
  async goal(fd, form) {
    form.reset();
    await act(() => db.ins('cc_goals', { title: fd.get('title').trim(), target: Number(fd.get('target')) || 1, unit: fd.get('unit').trim(), due: fd.get('due') || null, user_id: fd.get('for') || null, created_by: me.id }), '🎯 Goal set');
  },
  async reward(fd, form) {
    const c = fd.get('cond');
    form.reset();
    await act(() => db.ins('cc_rewards', { title: fd.get('title').trim(), emoji: fd.get('emoji'), points: Number(fd.get('points')) || 0, task_id: c.startsWith('t:') ? c.slice(2) : null, min_tasks: c === 'n' ? Number(fd.get('n')) || 1 : null, deadline: new Date(fd.get('deadline')).toISOString(), created_by: me.id }), '🏆 Reward is live');
  },
  async award(fd, form) {
    const r = form.querySelector('button').getBoundingClientRect(); burst(r.left + 60, r.top, '🌟 Appreciated!', 24);
    form.reset();
    await act(() => db.rpc('cc_award', { p_user: fd.get('who'), p_points: Number(fd.get('points')) || 0, p_note: fd.get('note').trim() || 'Great work!' }), 'Points sent');
  },
  async meet(fd, form) {
    const link = fd.get('link').trim(); if (link && !safeUrl(link)) return toast('Paste the full meeting link');
    form.reset();
    await act(() => db.ins('cc_meetings', { title: fd.get('title').trim(), starts_at: new Date(fd.get('at')).toISOString(), link: link || null, notes: fd.get('notes').trim() || null, created_by: me.id }), '📅 Scheduled — everyone notified');
  },
  async name(fd) { await act(() => db.rpc('cc_rename', { p_name: fd.get('name') }), 'Name saved'); closeLayer(); },
};

document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-a]'); if (!el) return;
  const a = A[el.dataset.a]; if (!a) return;
  if (el.dataset.a !== 'closeLayer') e.preventDefault();
  a(el.dataset.id, el, e);
});
document.addEventListener('submit', (e) => {
  const f = e.target.closest('[data-f]'); if (!f) return;
  e.preventDefault();
  const h = F[f.dataset.f]; h && h(new FormData(f), f);
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeLayer();
  if (e.key === 'Enter' && !e.shiftKey && e.target.id === 'idea_body') { e.preventDefault(); e.target.form.requestSubmit(); }
});
document.addEventListener('input', (e) => { if (e.target.id === 'idea_body') { e.target.style.height = 'auto'; e.target.style.height = Math.min(160, e.target.scrollHeight) + 'px'; } });

/* ── sign in: email + password, confirmed by email ──────────────────
 * Faculty create their account with an @strideschool.ai address (the
 * database gives that domain faculty access). Everyone else is a student;
 * faculty later pick one student as Club Leader. */
const FAC_DOMAIN = '@strideschool.ai';
let authMode = 'in', authRole = 'student';
function showLogin(msg = '', good = true) {
  const m = authMode;
  const tabs = `<div class="seg" style="background:#eef0f6;margin:16px 0 12px;width:100%"><button style="flex:1" class="${m === 'in' ? 'on' : ''}" data-a="authMode" data-id="in">Sign in</button><button style="flex:1" class="${m === 'up' ? 'on' : ''}" data-a="authMode" data-id="up">Create account</button></div>`;
  const pw = (id, ph, ac) => `<input class="in" type="password" id="${id}" name="${id === 'lg_pw2' ? 'pw2' : 'pw'}" placeholder="${ph}" required minlength="8" autocomplete="${ac}">`;
  const forms = {
    in: `<form class="form" data-f="signin"><input class="in" type="email" id="lg_email" name="email" placeholder="Email" required autocomplete="email">${pw('lg_pw', 'Password', 'current-password')}
      <button class="btn p">Sign in</button><button type="button" class="btn g sm" style="justify-self:start" data-a="authMode" data-id="forgot">Forgot password?</button></form>`,
    up: `<div class="seg" style="background:#eef0f6;margin-bottom:10px"><button type="button" class="${authRole === 'student' ? 'on' : ''}" data-a="authRole" data-id="student">🎬 I'm a student</button><button type="button" class="${authRole === 'faculty' ? 'on' : ''}" data-a="authRole" data-id="faculty">🎓 I'm faculty</button></div>
      <form class="form" data-f="signup"><input class="in" id="lg_name" name="name" placeholder="Full name" required maxlength="40" autocomplete="name">
      <input class="in" type="email" id="lg_email" name="email" placeholder="${authRole === 'faculty' ? 'you' + FAC_DOMAIN : 'Your email (Gmail is fine)'}" required autocomplete="email">
      ${pw('lg_pw', 'Password (8+ characters)', 'new-password')}${pw('lg_pw2', 'Repeat password', 'new-password')}
      <button class="btn p">Create account</button>
      <p style="font-size:12px;color:#8a91ab;margin:0">${authRole === 'faculty' ? `Faculty must use their ${FAC_DOMAIN} email.` : 'Your faculty can later make you Club Leader — same dashboard, extra powers.'}</p></form>`,
    forgot: `<form class="form" data-f="forgot"><p style="margin:12px 0 0;color:#4a5272">Enter your email and we'll send a reset link.</p><input class="in" type="email" id="lg_email" name="email" placeholder="Email" required autocomplete="email"><button class="btn p">Send reset link</button><button type="button" class="btn g sm" style="justify-self:start" data-a="authMode" data-id="in">Back to sign in</button></form>`,
    reset: `<form class="form" data-f="newpass"><p style="margin:12px 0 0;color:#4a5272">Choose a new password.</p>${pw('lg_pw', 'New password', 'new-password')}${pw('lg_pw2', 'Repeat password', 'new-password')}<button class="btn p">Save password</button></form>`,
  };
  root.innerHTML = `<div class="login"><section class="hero">${scene()}<div class="in-h" style="justify-content:center">
    <div class="box">
      <div class="row" style="gap:12px"><span class="logo" style="margin:0">R</span><div><h2>${APP}</h2><div style="color:#4a5272;font-size:13px">Creator Club · Ghaziabad</div></div></div>
      ${m === 'in' || m === 'up' ? tabs : ''}${forms[m]}
      <p id="lg_msg" style="font-size:13px;color:${good ? '#0e9f6e' : '#e5486a'};min-height:18px;margin:10px 0 0">${esc(msg)}</p>
      <p style="font-size:12px;color:#8a91ab;margin:4px 0 0"><a href="?demo">Try the demo</a></p>
    </div></div></section></div>`;
}
const say = (msg, good = false) => { const e = $('#lg_msg'); if (e) { e.style.color = good ? '#0e9f6e' : '#e5486a'; e.textContent = msg; } };
const busy = (form, on) => { const b = form.querySelector('.btn.p'); if (b) { b.disabled = on; b.dataset.t ??= b.textContent; b.textContent = on ? 'Please wait…' : b.dataset.t; } };
A.authMode = (id) => { authMode = id; showLogin(); };
A.authRole = (id) => { authRole = id; showLogin(); };
F.signin = async (fd, form) => {
  busy(form, true);
  const { error } = await sb.auth.signInWithPassword({ email: fd.get('email').trim(), password: fd.get('pw') });
  busy(form, false);
  if (!error) return;
  if (/confirm/i.test(error.message)) {
    say('Please confirm your email first — check your inbox and spam folder.');
    const m = $('#lg_msg'), email = fd.get('email').trim();
    const btn = document.createElement('button'); btn.type = 'button'; btn.className = 'btn g sm'; btn.style.marginTop = '8px'; btn.textContent = '✉️ Resend confirmation email';
    btn.onclick = async () => { btn.disabled = true; const r = await sb.auth.resend({ type: 'signup', email, options: { emailRedirectTo: location.origin + location.pathname } }); r.error ? say(/rate/i.test(r.error.message) ? 'Too many emails right now — try again in a few minutes.' : r.error.message) : say('✉️ Sent again — check inbox and spam.', true); };
    m.after(btn);
  } else say(/invalid/i.test(error.message) ? 'Wrong email or password.' : /rate/i.test(error.message) ? 'Too many tries right now — wait a few minutes and try again.' : error.message);
};
F.signup = async (fd, form) => {
  const email = fd.get('email').trim().toLowerCase();
  if (fd.get('pw') !== fd.get('pw2')) return say('Passwords don’t match.');
  if (authRole === 'faculty' && !email.endsWith(FAC_DOMAIN)) return say(`Faculty accounts need an ${FAC_DOMAIN} email.`);
  if (authRole === 'student' && email.endsWith(FAC_DOMAIN)) return say(`${FAC_DOMAIN} emails are for faculty — pick “I'm faculty”.`);
  busy(form, true);
  const { data, error } = await sb.auth.signUp({ email, password: fd.get('pw'), options: { data: { full_name: fd.get('name').trim(), app: 'reel-rizz' }, emailRedirectTo: location.origin + location.pathname } });
  busy(form, false);
  if (error) return say(/rate/i.test(error.message) ? 'Lots of people are signing up right now — please try again in a few minutes.' : error.message);
  if (data.user && !data.user.identities?.length) return say('That email already has an account — sign in instead.');
  authMode = 'in'; showLogin(`✉️ Almost there! We sent a confirmation link to ${email}. Tap it, then sign in here.`);
};
F.forgot = async (fd, form) => {
  busy(form, true);
  const { error } = await sb.auth.resetPasswordForEmail(fd.get('email').trim(), { redirectTo: location.origin + location.pathname });
  busy(form, false);
  error ? say(error.message) : say('✉️ If that email has an account, a reset link is on its way.', true);
};
F.newpass = async (fd, form) => {
  if (fd.get('pw') !== fd.get('pw2')) return say('Passwords don’t match.');
  busy(form, true);
  const { error } = await sb.auth.updateUser({ password: fd.get('pw') });
  busy(form, false);
  if (error) return say(error.message);
  toast('🔑 Password updated'); const { data: { session } } = await sb.auth.getSession(); session ? enter(session) : (authMode = 'in', showLogin('Password saved — sign in.'));
};

/* ── live updates ──────────────────────────────────────────────────── */
let reloadT;
const soon = () => { clearTimeout(reloadT); reloadT = setTimeout(async () => { await load(); render(); }, 400); };
function live() {
  sb.channel('cc-live')
    .on('postgres_changes', { event: '*', schema: 'public' }, (p) => { if (p.table?.startsWith('cc_') && p.table !== 'cc_notifications') soon(); })
    .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'cc_notifications', filter: `user_id=eq.${me.id}` }, (p) => { S.notes.unshift(p.new); toast(p.new.title); sysNotify(p.new); render(); })
    .subscribe();
  setInterval(() => { if (!document.hidden) sb.rpc('cc_touch').then(() => {}); }, 5 * 60000);
}
let entered = false;
async function enter(session) {
  if (entered) return; entered = true;
  const md = session.user.user_metadata || {};
  const { data, error } = await sb.rpc('cc_touch', { p_name: md.full_name || md.name || null, p_avatar: null });
  if (error) { entered = false; await sb.auth.signOut(); showLogin('⚠️ ' + error.message, false); return; }
  me = data; await load(); render(); live();
  if (location.hash || location.search.includes('code=')) history.replaceState(null, '', location.pathname);
}

/* ── demo mode (preview frames, ?demo) ─────────────────────────────── */
const demo = {
  ins(t, row) {
    const k = TABLE[t], r = { id: uid(), created_at: new Date().toISOString(), ...row };
    if (t === 'cc_task_done') { r.done_at = r.created_at; const task = S.tasks.find((x) => x.id === row.task_id); byId(me.id).points += task.points; S.notes.unshift(note('✅ Done: ' + task.title, `+${task.points} points. Keep slaying!`, 'done')); }
    if (t === 'cc_notifications') { if (row.user_id === me.id) S.notes.unshift(note(row.title, row.body, row.kind)); return; }
    S[k].push(r);
  },
  del(t, m) {
    const k = TABLE[t];
    if (t === 'cc_task_done') { const task = S.tasks.find((x) => x.id === m.task_id); byId(m.user_id).points = Math.max(0, byId(m.user_id).points - task.points); }
    S[k] = S[k].filter((r) => !Object.entries(m).every(([a, b]) => r[a] === b));
  },
  upd(t, m, p) { S[TABLE[t]].forEach((r) => { if (Object.entries(m).every(([a, b]) => r[a] === b)) Object.assign(r, p); }); },
  rpc(n, a) {
    if (n === 'cc_make_leader') S.profiles.forEach((p) => (p.is_leader = p.id === a.p_user));
    if (n === 'cc_award') byId(a.p_user).points += a.p_points;
    if (n === 'cc_remove_member') S.profiles = S.profiles.filter((p) => p.id !== a.p_user);
    if (n === 'cc_rename') me.name = a.p_name;
    if (n === 'cc_nudge_inactive') return members().filter((p) => quiet(p)).length;
    if (n === 'cc_claim_faculty') return false;
    return null;
  },
};
const note = (title, body, kind) => ({ id: uid(), title, body, kind, read: false, created_at: new Date().toISOString() });
function seedDemo() {
  const t = (h) => new Date(Date.now() - h * 3600000).toISOString(), d = (n) => { const x = new Date(); x.setDate(x.getDate() + n); return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`; };
  const at = (n, hh) => { const x = new Date(); x.setDate(x.getDate() + n); x.setHours(hh, 0, 0, 0); return x.toISOString(); };
  S.profiles = [
    { id: 'f1', name: 'Abhi Jain', email: 'faculty@stride.example', role: 'faculty', is_leader: false, points: 0, last_active: t(1) },
    { id: 'm1', name: 'Riya Sharma', email: 'riya@gmail.com', role: 'member', is_leader: true, points: 340, last_active: t(2) },
    { id: 'm2', name: 'Aarav Gupta', email: 'aarav@gmail.com', role: 'member', is_leader: false, points: 290, last_active: t(5) },
    { id: 'm3', name: 'Kavya Singh', email: 'kavya@gmail.com', role: 'member', is_leader: false, points: 255, last_active: t(1) },
    { id: 'm4', name: 'Ishaan Verma', email: 'ishaan@gmail.com', role: 'member', is_leader: false, points: 180, last_active: t(30) },
    { id: 'm5', name: 'Meher Kapoor', email: 'meher@gmail.com', role: 'member', is_leader: false, points: 120, last_active: t(80) },
    { id: 'm6', name: 'Dev Malhotra', email: 'dev@gmail.com', role: 'member', is_leader: false, points: 40, last_active: t(130) },
  ];
  S.tasks = [
    { id: 't1', title: 'Recreate the “POV: first day at Stride” trend', details: 'Use the trending audio, 7–9 sec, end on the campus gate.', kind: 'trend', trend_url: 'https://www.instagram.com/reels/', trend_topic: 'POV campus reels', audience: 'team', due: d(2), points: 30, created_by: 'f1', created_at: t(20) },
    { id: 't2', title: 'Street-food review short at Raj Nagar', details: 'Hook in first 2 seconds. Rate out of 10.', kind: 'trend', trend_url: 'https://www.youtube.com/shorts', trend_topic: 'Ghaziabad food spots', audience: 'team', due: d(4), points: 25, created_by: 'm1', created_at: t(10) },
    { id: 't3', title: 'Post 2 reels this week', details: 'Twice-a-week rule. Tag @stride in both.', kind: 'task', audience: 'team', due: d(5), points: 20, created_by: 'f1', created_at: t(40) },
    { id: 't4', title: 'Plan Friday shoot schedule + locations', details: 'Share it in the Idea room by Thursday.', kind: 'task', audience: 'leader', due: d(1), points: 15, created_by: 'f1', created_at: t(6) },
    { id: 't5', title: 'Edit the hackathon recap reel', kind: 'task', audience: 'person', assignee: 'm3', due: d(-1), points: 20, created_by: 'm1', created_at: t(50) },
    { id: 't6', title: 'Try the “expectation vs reality” format', kind: 'trend', trend_url: 'https://www.instagram.com/explore/', trend_topic: 'Exam-season relatable', audience: 'team', due: d(7), points: 20, created_by: 'f1', created_at: t(3) },
  ];
  S.done = [
    { task_id: 't3', user_id: 'm1', link: 'https://www.instagram.com/reels/', done_at: t(4) },
    { task_id: 't1', user_id: 'm1', done_at: t(8) }, { task_id: 't1', user_id: 'm2', done_at: t(9) }, { task_id: 't3', user_id: 'm3', done_at: t(2) },
  ];
  S.goals = [
    { id: 'g1', title: '12M views — Creator Challenge', target: 12, progress: 4, unit: 'M views', due: d(70), user_id: null, created_by: 'f1' },
    { id: 'g2', title: 'Two reels a week, every creator', target: 8, progress: 5, unit: 'reels', due: d(25), user_id: null, created_by: 'f1' },
    { id: 'g3', title: 'Hit 1k followers', target: 1000, progress: 640, unit: 'followers', user_id: 'm2', created_by: 'm1' },
    { id: 'g4', title: 'Learn CapCut transitions', target: 5, progress: 2, unit: 'edits', user_id: 'm3', created_by: 'f1' },
  ];
  S.ideas = [
    { id: 'i1', user_id: 'm2', body: 'What if we do a “rate my outfit” series across all 4 Stride campuses? Same audio, quick cuts.', link: 'https://www.instagram.com/reels/', created_at: t(26) },
    { id: 'i2', user_id: 'm3', body: 'Collab with the canteen uncle — “things he’s heard students say” 😭', created_at: t(9) },
    { id: 'i3', user_id: 'f1', body: 'Reference for pacing: notice how every shot is under 1 second in the first 5 seconds.', link: 'https://www.youtube.com/shorts', created_at: t(4) },
    { id: 'i4', user_id: 'm1', body: 'Friday shoot: library steps at 4pm, golden hour. Who’s in?', created_at: t(1) },
  ];
  S.replies = [
    { id: 'r1', idea_id: 'i1', user_id: 'm1', body: 'Love this. I’ll ask Noida campus too.', created_at: t(25) },
    { id: 'r2', idea_id: 'i2', user_id: 'm4', body: 'I can shoot it on Thursday!', created_at: t(8) },
    { id: 'r3', idea_id: 'i4', user_id: 'm3', body: 'In 🙋‍♀️', created_at: t(0.5) },
  ];
  S.fires = [{ idea_id: 'i1', user_id: 'm1' }, { idea_id: 'i1', user_id: 'm3' }, { idea_id: 'i2', user_id: 'm2' }, { idea_id: 'i2', user_id: 'm1' }, { idea_id: 'i2', user_id: 'f1' }];
  S.rewards = [
    { id: 'w1', title: 'Speed Demon', emoji: '⚡', points: 50, task_id: 't1', min_tasks: null, deadline: at(2, 18), created_by: 'f1', created_at: t(20) },
    { id: 'w2', title: 'Hat-trick week', emoji: '🔥', points: 80, task_id: null, min_tasks: 3, deadline: at(5, 21), created_by: 'f1', created_at: t(30) },
    { id: 'w3', title: 'First 10k views', emoji: '🏆', points: 100, task_id: null, min_tasks: 1, deadline: at(-3, 20), created_by: 'f1', created_at: t(200) },
  ];
  S.claims = [{ reward_id: 'w1', user_id: 'm1', awarded_at: t(8) }, { reward_id: 'w3', user_id: 'm2', awarded_at: t(100) }];
  S.meetings = [
    { id: 'mt1', title: 'Weekly content sprint', starts_at: at(1, 16), link: 'https://meet.google.com/', notes: 'Bring 3 hooks each.', created_by: 'f1' },
    { id: 'mt2', title: 'Shoot planning with leader', starts_at: at(3, 13), link: 'https://meet.google.com/', created_by: 'm1' },
    { id: 'mt3', title: 'Monthly review + rewards', starts_at: at(9, 17), link: 'https://meet.google.com/', created_by: 'f1' },
  ];
  S.notes = [note('🔥 New trend task: Try the “expectation vs reality” format', 'Exam-season relatable', 'task'), note('📅 Meeting: Weekly content sprint', 'Tomorrow, 4 PM', 'meeting'), note('💬 Riya replied to your idea', 'Love this.', 'idea')];
  S.notes[2].read = true;
}
function demoBar() {
  let b = $('.demo-bar');
  if (!b) { b = document.createElement('div'); b.className = 'demo-bar'; document.body.appendChild(b); }
  const as = [['f1', '🎓 Faculty'], [S.profiles.find((p) => p.is_leader)?.id || 'm1', '👑 Leader'], ['m3', '🎬 Creator']];
  b.innerHTML = `<span>Demo</span>${as.map(([id, l]) => `<button class="${me.id === id ? 'on' : ''}" data-demo="${id}">${l}</button>`).join('')}`;
}
document.addEventListener('click', (e) => { const b = e.target.closest('[data-demo]'); if (b) { me = byId(b.dataset.demo); view = 'home'; taskTab = 'mine'; render(); } });

/* ── boot ──────────────────────────────────────────────────────────── */
try { const th = localStorage.getItem('rr_theme'); if (th) document.documentElement.dataset.theme = th; } catch {}
addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); installEvt = e; });
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
setInterval(() => { if (me && !document.querySelector('#layer .scrim') && !document.activeElement?.matches('input,textarea,select')) render(); }, 60000);

async function boot() {
  if (!new URLSearchParams(location.search).has('demo')) {
    try {
      const ok = await Promise.race([fetch(SB_URL + '/auth/v1/health', { headers: { apikey: SB_KEY } }).then((r) => r.status < 500), new Promise((r) => setTimeout(() => r(false), 5000))]);
      if (!ok) throw new Error('offline');
      const { createClient } = await import(SB_ESM);
      sb = createClient(SB_URL, SB_KEY, { auth: { persistSession: true, detectSessionInUrl: true } });
    } catch { sb = null; }
  }
  if (!sb) { DEMO = true; seedDemo(); me = byId('m3'); render(); toast('Demo mode — sample crew, nothing is saved'); return; }
  let recovering = /type=recovery/.test(location.hash);
  sb.auth.onAuthStateChange((ev, session) => {
    if (ev === 'PASSWORD_RECOVERY') { recovering = true; authMode = 'reset'; showLogin(); return; }
    if (ev === 'SIGNED_IN' && session && !me && !recovering) enter(session);
  });
  const { data: { session } } = await sb.auth.getSession();
  if (recovering) { authMode = 'reset'; showLogin(); }
  else if (session) enter(session);
  else showLogin(/type=signup/.test(location.hash) ? '✅ Email confirmed — sign in below.' : '');
}
boot();
