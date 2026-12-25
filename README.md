# Lagnam — Purvita & Akshat Wedding Invitation

## 🌐 Live Demo

Check out the live website: [Lagnam – Wedding Invitation](https://lagnam-invitations.netlify.app/)

A royal Indian wedding invitation website built with **Vite**, **HTML5/CSS3**, **Vanilla ES Modules**, and **Supabase**.

- **Wedding Date:** 02 February 2027 (10:00 AM – 10:00 PM IST)
- **Venue:** H.B Patel Farm, Laxmi Pura Road, Vadodara, Gujarat
- **Wedding Hashtag:** `#Purviksh`

---

## Pages

| Page | Description |
| :--- | :--- |
| `index.html` | Interactive 3D carved palace doors entrance with Shankh audio and "Lagnam" CTA |
| `main.html` | Main wedding invitation (`Home`, `Our Story`, `Blessings & Shloka`, `Wedding Events`, `Countdown`, `Gallery`, `Hashtag`, `Wishes`, `Venue`, `Thank You`) |
| `bride.html` | Bride's side wedding ceremonies and schedule |
| `groom.html` | Groom's side wedding ceremonies and schedule |
| `wedding-wishes.html` | Public read-only guestbook displaying submitted wedding wishes |
| `login.html` | Supabase administrator sign-in page |
| `admin.html` | Wishes dashboard (read-only for visitors; delete controls for verified admins) |

---

## Features

- **Interactive Palace Door Entrance:** 3D door-opening animation synced with Shankh audio (`assets/shankh.mp3`) and animated call-to-action pointer.
- **Global Ambient Animations:** Session-synchronized falling petals/golden leaves and a scroll-controlled 28-frame sprite baby elephant across all pages.
- **Live IST Countdown:** Real-time countdown targeting `2027-02-02T00:00:00+05:30` (`Asia/Kolkata`).
- **Cross-Platform Save the Date:** Standards-compliant RFC 5545 `.ics` generator (`Purvita-Akshat-Wedding.ics`) with Web Share API, iOS Safari handoff, desktop `.ics` download, and optional Google Calendar fallback.
- **Wedding Wishes & RLS Security:** Public wish submission (`status = 'pending'`), public read-only board (`pending` and `approved` wishes), and Supabase Row Level Security restricting `DELETE` and `UPDATE` strictly to authenticated users with `app_metadata.role = "admin"`.

---

## Tech Stack

- **Build Tool:** Vite (`^8.3.4`) — Multi-page Rollup bundle
- **Frontend:** HTML5, CSS3, Vanilla JavaScript (ES Modules)
- **Backend / Auth / Database:** Supabase (`@supabase/supabase-js ^2.118.0`)

---

## Local Development

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables:**
   Copy `.env.example` to `.env` and fill in your public Supabase credentials *(never use a `service_role` key in frontend files)*:
   ```env
   VITE_SUPABASE_URL=https://your-project-ref.supabase.co
   VITE_SUPABASE_ANON_KEY=your-supabase-anon-public-key
   ```

3. **Start the development server:**
   ```bash
   npm run dev
   ```

4. **Build and preview production output:**
   ```bash
   npm run build
   npm run preview
   ```

---

## Supabase Database Setup

Apply the SQL migrations in order inside **Supabase Dashboard → SQL Editor**:

1. `supabase/migrations/001_create_wedding_wishes.sql` — Creates `public.wedding_wishes`, constraints, indexes, and base RLS policies.
2. `supabase/migrations/002_public_read_wedding_wishes.sql` — Grants column-scoped `SELECT` for `pending` and `approved` wishes.
3. `supabase/migrations/003_admin_only_delete_wedding_wishes.sql` — Enforces admin-only `DELETE` via `app_metadata.role = 'admin'`.

To grant admin moderation access to an account, set `{"role": "admin"}` in that user's **Raw App Meta Data** (`app_metadata`) under **Authentication → Users** in Supabase.

---

## Deployment (Netlify)

- **Build command:** `npm run build`
- **Publish directory:** `dist`
- **Environment variables:** Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in Netlify Site Settings.
- **Auth URLs:** Add your deployed Netlify domain to **Supabase → Authentication → URL Configuration**.
