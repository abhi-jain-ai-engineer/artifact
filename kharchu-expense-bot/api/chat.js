export const config = { runtime: 'edge' };
const SB_URL = 'https://tuhrpfwjiskcuenyapbn.supabase.co';
const SB_KEY = 'sb_publishable_S7dNqT4elc7vnvNqnrDi9Q_IU45R3hs';
const json = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { 'content-type': 'application/json' } });
const SYS = `You read one chat message for an Indian personal expense tracker and reply with JSON only:
{"intent":"log"|"chat","kind":"expense"|"income"|"saving"|null,"amount":number|null,"category":string|null,"note":string,"date":"YYYY-MM-DD"|null,"reply":string}
Rules:
- intent "log" when the message records money spent, received or saved; otherwise "chat".
- kind: spent/paid/bought/gave = expense; got/received/salary/earned/refund = income; saved/invested/SIP/FD = saving.
- amount in rupees as a plain number: 5k = 5000, 1.5 lakh = 150000. null if no amount.
- category: copy exactly one category name from the list whose kind matches, if one clearly fits (a person's name matches a category with that name); else null.
- note: what it was for, 2 to 6 words, no amount.
- date: work it out from "today", "yesterday", "kal", "2 days ago" relative to the given today; default today.
- reply: for "chat", a short friendly answer of at most 25 words that nudges them to log money; for "log", an empty string.
Understand English, Hindi and Hinglish.`;
export default async function handler(req) {
  if (req.method !== 'POST') return json({ error: 'method' }, 405);
  const key = process.env.OLLAMA_API_KEY;
  if (!key) return json({ error: 'no_key' }, 501);
  const auth = req.headers.get('authorization') || '';
  const u = await fetch(SB_URL + '/auth/v1/user', { headers: { apikey: SB_KEY, Authorization: auth } });
  if (!u.ok) return json({ error: 'auth' }, 401);
  let b; try { b = await req.json(); } catch { return json({ error: 'body' }, 400); }
  const text = String(b.text || '').slice(0, 500);
  const cats = (Array.isArray(b.cats) ? b.cats : []).slice(0, 60).map(c => ({ name: String(c.name).slice(0, 40), kind: String(c.kind) }));
  const r = await fetch('https://ollama.com/api/chat', {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: process.env.OLLAMA_MODEL || 'gpt-oss:120b', stream: false, format: 'json', options: { temperature: 0 },
      messages: [{ role: 'system', content: SYS }, { role: 'user', content: JSON.stringify({ message: text, today: String(b.today || ''), categories: cats, user_name: String(b.name || '').slice(0, 40), bot_name: String(b.bot || '').slice(0, 40) }) }]
    })
  });
  if (!r.ok) return json({ error: 'ollama', status: r.status }, 502);
  const d = await r.json();
  try { return json(JSON.parse(d.message.content)); } catch { return json({ error: 'parse' }, 502); }
}
