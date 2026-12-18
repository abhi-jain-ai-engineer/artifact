# Reel Rizz · Creator Club Ghaziabad

Installable web app (PWA) for the Stride Creator Club with three views:

| Role | Signs in with | Can do |
|---|---|---|
| 🎓 Faculty | email link (then enters the faculty code once) | everything: tasks for team / leader / one creator, trending reels, goals, timed rewards, shout-out points, meetings, pick or change the leader, remove members, nudge |
| 👑 Club Leader | email link or Gmail | team tasks, goals, meetings, nudge quiet members |
| 🎬 Creator | Gmail | tick tasks (with reel link), pitch ideas, reply and 🔥 in the Idea room, see goals, rewards, leaderboard, meetings |

Leader access is a flag in the database, not a login: when faculty taps **Make leader**, every leader power moves to that student instantly and the old leader becomes a Creator again.

## Stack
- Plain HTML/CSS/JS, no build step (Dayline design system: Geist + Instrument Serif, paper-cut hero).
- Supabase, tables prefixed `cc_` with row-level security; triggers send notifications and points; a daily `pg_cron` job nudges members quiet for 3+ days.
- Realtime updates; in-app + system notifications while the app is open.
- Deployed on Vercel. Open with `?demo` to explore with sample data (nothing saved).

## One-time Supabase setup
1. Authentication → URL Configuration → add the Vercel URL to **Redirect URLs**.
2. Authentication → Providers → **Google**: enable with a Google OAuth client (for Gmail sign-in).
3. Faculty join code: shared privately by the club owner; change it any time from the Team page.
