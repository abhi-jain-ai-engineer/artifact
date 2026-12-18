# Jugnu: Abhi's command centre

Personal KRA 2027 dashboard with **Jugnu**, an animated firefly chatbot buddy.

- **App**: installable PWA (Android, Mac, iPhone). `manifest.webmanifest`, `sw.js`, icons.
- **Jugnu** (`jugnu.js`): eyes follow the cursor, body breathes and sways; shows, adds, completes and deletes tasks; reminders; points, streaks, badges; scolds last-minute and late work; calls the user "Tubelight".
- **3D background**: three.js r128 firefly field.
- **Data**: Supabase table `public.docs` with owner-only row-level security (`supabase/schema.sql`).
- **Notifications**: Supabase Edge Function `jugnu-reminders` (`supabase/functions/`), run hourly by pg_cron, sends Web Push at 9:00, 13:00, 18:00 and 21:00 IST. Push keys are stored server-side in `public.app_config` (no client access).
- **Hosting**: Vercel, root directory `abhi-command-centre`.
