# Reel Rizz · Creator Club Ghaziabad

Installable web app (PWA) for the Stride Creator Club with three views:

| Role | Signs in with | Can do |
|---|---|---|
| 🎓 Faculty | email + password, account created with an @strideschool.ai email | everything: tasks for team / leader / one creator, trending reels, goals, timed rewards, shout-out points, meetings, pick or change the leader, remove members, nudge |
| 👑 Club Leader | same student account — faculty switches leader on | team tasks, goals, meetings, nudge quiet members |
| 🎬 Creator | email + password (any email) | tick tasks (with reel link), pitch ideas, reply and 🔥 in the Idea room, see goals, rewards, leaderboard, meetings |

Leader access is a flag in the database, not a login: when faculty taps **Make leader**, every leader power moves to that student instantly and the old leader becomes a Creator again.

## Stack
- Plain HTML/CSS/JS, no build step (Dayline design system: Geist + Instrument Serif, paper-cut hero).
- Supabase, tables prefixed `cc_` with row-level security; triggers send notifications and points; a daily `pg_cron` job nudges members quiet for 3+ days.
- Realtime updates; in-app + system notifications while the app is open.
- Deployed on Vercel. Open with `?demo` to explore with sample data (nothing saved).

## One-time Supabase setup
1. Authentication → URL Configuration → add the Vercel URL to **Redirect URLs**.
2. Authentication → Providers → Email: keep **Confirm email** on (accounts must confirm before signing in).
3. Authentication → SMTP: add your own email sender — Supabase's built-in one sends only a few emails an hour.
