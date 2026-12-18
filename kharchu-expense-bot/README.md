# Kharchu — money buddy bot

A chatbot expense keeper. A cute robot (its eyes and body follow your cursor) sits over a moving 3D blue-purple background. You chat what you spent, earned or saved, and it keeps the statement.

**Live:** https://kharchu-expense-bot.vercel.app

## Features
- Email + password login (Supabase Auth); every user's data is private (row level security)
- Setup chat: what the bot calls you, the robot's name, your own categories, starting balance, minimum-balance alert, savings reward goal
- Chat parsing: "spent 450 on food at zomato", "got salary 60k", "saved 2000 in SIP", "paid 500 to Naman yesterday"; asks for anything missing
- Upcoming: planned expenses and income with due dates (chat "rent 15000 due on 1st jan" or the form), reminders when due within 3 days, projected balance with a minimum-balance warning, and a Done button that moves the item into the statement
- People ledger: "gave 500 to Abhi", "took 200 from Abhi", "Abhi gave me 100", "abhi balance"; People tab shows who owes whom with history
- Savings accounts: put money in and take it out ("took out 2000 from savings"), balance per account (FD, Emergency fund...)
- Install help for every platform (WhatsApp/Instagram in-app browsers, Android Chrome, Samsung Internet, iPhone Safari/Chrome, desktop); password reset by email
- Tabs: Chat, Upcoming, People, Savings, Statement (filters, search, copy as CSV), Insights, Categories, Alerts & rewards (badges, confetti), Profile
- Installable PWA for Android and iPhone, offline app shell, WhatsApp share with a preview card

## Stack
- Plain HTML/CSS/JS, Three.js r128 for the background, supabase-js v2
- Supabase project `abhi-command-centre`, tables `exp_profiles`, `exp_categories`, `exp_transactions`, `exp_rewards`, `exp_upcoming` (see `supabase_schema.sql`)
- Vercel static site + edge functions `api/icon.js` (app icons) and `api/og.js` (WhatsApp/social preview image) using `@vercel/og`

## Files
| File | Purpose |
|---|---|
| `index.html` | Page, styles and robot SVG |
| `app.js` | App logic: auth, chat parser, statement, insights, rewards |
| `pwa.js`, `sw.js`, `manifest.webmanifest` | Install prompt, offline cache, app manifest |
| `api/icon.js`, `api/og.js` | Generated PNG icons and share image |
| `api/chat.js` | Optional Ollama brain: reads chat messages with an LLM (needs `OLLAMA_API_KEY` in Vercel env; falls back to the built-in parser) |
| `supabase_schema.sql` | Database tables and policies |

## Supabase settings
In Authentication → URL Configuration, set Site URL to `https://kharchu-expense-bot.vercel.app`. For many users, add your own SMTP sender or turn off "Confirm email".
