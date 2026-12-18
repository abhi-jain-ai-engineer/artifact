// Jugnu reminders: runs every hour (pg_cron) and sends Web Push notifications
// about deadlines. Also handles { test: true } from the app's "Send test" button.
import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2.49.4";
import webpush from "npm:web-push@3.6.7";

const OWNER = "abhi.jain@strideschool.ai";
const NICK = "Tubelight";
const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};
type Task = { t: string; due?: string; done?: boolean; sec?: string };
const pick = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)];
const addDays = (s: string, n: number) => { const d = new Date(s + "T00:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  const json = (o: unknown, status = 200) => new Response(JSON.stringify(o), { status, headers: { ...cors, "Content-Type": "application/json" } });
  try {
    const body = await req.json().catch(() => ({}));
    const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const { data: cfg } = await sb.from("app_config").select("key,value");
    const conf = Object.fromEntries((cfg ?? []).map((r) => [r.key, r.value]));
    webpush.setVapidDetails("mailto:" + OWNER, conf.vapid_public, conf.vapid_private);

    const { data: rows, error } = await sb.from("docs").select("collection,id,data").eq("owner", OWNER).in("collection", ["tasks", "push", "pushlog"]);
    if (error) throw error;
    const tasks = rows!.filter((r) => r.collection === "tasks").map((r) => r.data as Task);
    const subs = rows!.filter((r) => r.collection === "push");
    const sent = new Set(rows!.filter((r) => r.collection === "pushlog").map((r) => r.id));

    // India time
    const ist = new Date(Date.now() + 5.5 * 3600e3);
    const today = ist.toISOString().slice(0, 10), hour = ist.getUTCHours();
    const open = tasks.filter((t) => !t.done);
    const overdue = open.filter((t) => t.due && t.due < today);
    const dueToday = open.filter((t) => t.due === today);
    const dueTomorrow = open.filter((t) => t.due === addDays(today, 1));
    const names = (l: Task[]) => l.slice(0, 3).map((t) => t.t).join(" · ") + (l.length > 3 ? ` +${l.length - 3} more` : "");

    const out: { key: string; title: string; body: string; tag: string }[] = [];
    if (body?.test) {
      out.push({ key: "", title: "Jugnu test ✨", body: `Hi ${NICK}! Notifications work. ${open.length} open tasks, ${overdue.length} overdue.`, tag: "test" });
    } else {
      if (hour === 9) {
        if (overdue.length) out.push({ key: `${today}-am-over`, title: `${overdue.length} overdue, ${NICK}!`, body: pick([`Seriously? ${names(overdue)}. Finish one before lunch.`, `Deadlines passed: ${names(overdue)}. Not cool. Fix it today.`]), tag: "overdue" });
        if (dueToday.length) out.push({ key: `${today}-am-today`, title: `${dueToday.length} due today`, body: `Good morning ${NICK}! Today: ${names(dueToday)}. Start early, glow early.`, tag: "today" });
        if (!overdue.length && !dueToday.length) out.push({ key: `${today}-am-clear`, title: `Good morning, ${NICK} ✨`, body: dueTomorrow.length ? `Nothing due today. Tomorrow: ${names(dueTomorrow)}. Get ahead and earn bonus points.` : `Clean slate today. Get ahead on something and earn early-bird points.`, tag: "today" });
      }
      if (hour === 13 && dueToday.length) out.push({ key: `${today}-noon`, title: "Halfway through the day", body: `${dueToday.length} still due today: ${names(dueToday)}.`, tag: "today" });
      if (hour === 18) {
        if (dueToday.length) out.push({ key: `${today}-pm-today`, title: "Last call for today ⏰", body: `${NICK}, ${names(dueToday)} still due today. Don't make me angry.`, tag: "today" });
        if (dueTomorrow.length) out.push({ key: `${today}-pm-tom`, title: `${dueTomorrow.length} due tomorrow`, body: `Heads up: ${names(dueTomorrow)}. Finish tonight for early-bird points.`, tag: "tomorrow" });
      }
      if (hour === 21 && dueToday.length) out.push({ key: `${today}-late`, title: `${NICK}, 3 hours left!`, body: pick([`${names(dueToday)} is due TODAY. The tubelight needs to switch on NOW.`, `Still pending: ${names(dueToday)}. Last-moment again? Move!`]), tag: "today" });
    }
    const todo = out.filter((m) => !m.key || !sent.has(m.key));
    let delivered = 0;
    for (const m of todo) {
      for (const s of subs) {
        try {
          await webpush.sendNotification((s.data as { sub: webpush.PushSubscription }).sub, JSON.stringify({ title: m.title, body: m.body, tag: m.tag, url: "/#jugnu" }), { TTL: 3600 * 6 });
          delivered++;
        } catch (e) {
          const code = (e as { statusCode?: number }).statusCode;
          if (code === 404 || code === 410) await sb.from("docs").delete().eq("owner", OWNER).eq("collection", "push").eq("id", s.id);
        }
      }
      if (m.key) await sb.from("docs").upsert({ owner: OWNER, collection: "pushlog", id: m.key, data: { at: new Date().toISOString() } }, { onConflict: "owner,collection,id" });
    }
    return json({ ok: true, hour, messages: todo.length, devices: subs.length, sent: delivered });
  } catch (e) {
    return json({ ok: false, error: String((e as Error).message ?? e) }, 500);
  }
});
