# BeatBox – Music for Every Mood

Full-stack music discovery app: React (Vite) + Node/Express + MongoDB, with the Spotify Web API and Web Playback SDK.

## What is inside

```
beatbox/
├── server/   Express REST API (MVC): config, models, controllers, routes, middleware, services, utils, uploads
└── client/   React app (Vite, React Router, Context API, Axios, Lucide icons)
```

Features: public landing page, register/login (bcrypt 12 rounds, JWT in HTTP-only cookie, rate limiting, helmet, express-validator),
RBAC (user / admin / superadmin) enforced on the backend, 24 real artists (12 Hindi/Indian + 12 English), artist pages
(songs, albums, singles, playlists, related artists), 8 mood pages, follow artists, follow users, playlists
(cover upload, public/private, save public playlists), likes, bottom music player (Spotify Web Playback SDK), admin and super admin dashboards.

## Requirements

- Node.js 18 or newer
- MongoDB (local install, or a free MongoDB Atlas cluster)
- A Spotify account and a free Spotify developer app. **Playback needs Spotify Premium** (a Spotify rule, not a BeatBox limit).

## 1. Create the Spotify app

1. Go to https://developer.spotify.com/dashboard and create an app.
2. Add this Redirect URI exactly: `http://127.0.0.1:5173/callback`
3. Tick **Web API** and **Web Playback SDK**.
4. In app settings, add your own Spotify account under **User Management** (apps in development mode only work for listed users).
5. Copy the **Client ID** and **Client Secret**.

## 2. Install

```bash
cd beatbox
npm run install:all
```

## 3. Configure

```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```

`server/.env`: set `MONGO_URI`, a long random `JWT_SECRET`, `SPOTIFY_CLIENT_ID`, `SPOTIFY_CLIENT_SECRET`,
and the `SUPERADMIN_*` values. The super admin account is created automatically the first time the server starts.
Change `SUPERADMIN_PASSWORD` before the first start.

`client/.env`: set `VITE_SPOTIFY_CLIENT_ID` (the Client ID only; never put the secret here).

## 4. Run

Two terminals:

```bash
npm run dev:server     # http://127.0.0.1:5000
npm run dev:client     # http://127.0.0.1:5173
```

Open **http://127.0.0.1:5173** (use `127.0.0.1`, not `localhost`, so Spotify's redirect works).

## How roles work

| Role | Can do |
|------|--------|
| user | search, play, playlists, likes, follow artists and users, edit own profile |
| admin | everything a user can, plus view users and reports, delete normal users, remove public playlists |
| superadmin | everything an admin can, plus promote users to admin / demote admins, delete admins |

Register always creates a `user`. Roles can only be changed by a super admin through `PUT /api/admin/users/:id/role`.
Open `/admin` or `/superadmin` after logging in with the matching account.

## API summary

- Auth: `POST /api/auth/register | login | logout`, `GET /api/auth/me`
- Users: `GET /api/users/:id`, `PUT /api/users/profile`, `POST|DELETE /api/users/:id/follow`, `GET /api/users/:id/followers | following`
- Music: `GET /api/songs/search`, `GET /api/artists`, `GET /api/artists/:id`, `/songs`, `/albums`, `/playlists`
- Artist follow: `POST|DELETE /api/artists/:id/follow`
- Songs: `GET /api/songs/liked`, `POST|DELETE /api/songs/:id/like`
- Playlists: `POST|GET /api/playlists`, `GET|PUT|DELETE /api/playlists/:id`, `POST /api/playlists/:id/songs`, `DELETE /api/playlists/:id/songs/:spotifyId`
- Moods: `GET /api/moods`, `GET /api/moods/:moodId/songs`
- Admin: `GET /api/admin/users | stats | playlists`, `PUT /api/admin/users/:id/role`, `DELETE /api/admin/users/:id`

## Things worth knowing

- **Artist IDs.** `server/config/constants.js` lists the 24 artists. IDs I was sure of are filled in; for the rest the server looks the artist up on Spotify by name on first start and caches the verified result (a wrong ID is checked against the artist's name and replaced by a search).
- **Spotify API changes.** Spotify has retired some endpoints for new apps (related artists, recommendations, featured playlists, preview URLs). BeatBox avoids them: related artists come from the same-language catalog, mood songs come from curated Spotify searches, and artist top songs fall back to search if needed.
- **Biographies.** Spotify has no artist bio, so the artist page shows the Wikipedia summary when one exists.
- **Playback.** Songs only play after "Connect Spotify" with a Premium account. If playback is not possible, the player shows a clear message and never shows a fake "playing" state.
- **Forgot password.** The page exists, but email reset is not implemented (it needs an email service).
- **Uploads** are stored in `server/uploads` (2 MB, JPG/PNG/WEBP). For production, use cloud storage.
- **Production:** set `NODE_ENV=production`, use HTTPS, set `CLIENT_URL`, and build the client with `npm run build --prefix client`.
