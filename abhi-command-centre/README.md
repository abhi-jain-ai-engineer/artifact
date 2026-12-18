# Abhi OS: command centre

Personal KRA 2027 dashboard: tasks, semester planning, class log, curriculum, certifications, exams, IIC, Creator Club, Creator Challenge, research and KRA score.

- Front end: single static `index.html` (no build step)
- Data: Supabase table `public.docs`, row-level security limited to the owner account (see `supabase/schema.sql`)
- Hosting: Vercel, root directory `abhi-command-centre`
