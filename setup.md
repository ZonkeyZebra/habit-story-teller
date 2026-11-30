# Habit Storyteller: setup

See README.md for what the app does. This file covers structure and deployment.

## Structure
```
index.html          page shell
login.html          sign-in page          privacy.html  privacy note
css/styles.css      look and responsive layout (bottom nav on mobile, sidebar on desktop)
css/login.css       sign-in page extras
css/scenes/*.svg    background scenes
js/config.js        your public IDs (Google client ID, Worker URL)
js/app.js           startup, sign-in gate, events
js/guide.js         works out the next step (habits -> story -> first beat -> finale -> new campaign)
js/ui.js            views and the "next step" card
js/engine.js        schedules, scoring, chaos, endings
js/story.js         prompt building and AI reply parsing
js/store.js         state + sync     js/api.js  Worker calls     js/login.js  Google sign-in page
js/icons.js         pixel item icons   js/scenes.js  scene list   js/export.js  story downloads
worker/index.js     Cloudflare Worker (sign-in, sessions, data storage, Anthropic proxy)
worker/wrangler.toml Worker settings (no secrets)
```
The site (GitHub Pages) never sees the Anthropic key. Browser -> Worker -> Anthropic.

## Setup

### 1. Anthropic key
Create a key at console.anthropic.com (API keys). Set a monthly spend limit there. You'll paste it into Cloudflare in step 3; never into the repo.

### 2. Google sign-in
1. console.cloud.google.com: create a project, then **APIs & Services > OAuth consent screen** (External; add your friends as Test users while in testing mode).
2. **Credentials > Create credentials > OAuth client ID > Web application**.
3. Under **Authorized JavaScript origins** add `https://YOUR-GITHUB-USERNAME.github.io` and `http://localhost:8000` (for local testing). No redirect URI is needed.
4. Copy the Client ID into `js/config.js` and `worker/wrangler.toml`. A client ID is public, not a secret.

### 3. Cloudflare Worker
```bash
npm i -g wrangler && wrangler login
cd worker
wrangler kv namespace create DATA        # paste the returned id into wrangler.toml
# set ALLOWED_ORIGIN and GOOGLE_CLIENT_ID in wrangler.toml
wrangler secret put ANTHROPIC_API_KEY    # paste key when prompted
wrangler secret put SESSION_SECRET       # any long random string, e.g. from: openssl rand -hex 32
wrangler secret put ALLOWED_EMAILS       # e.g. you@gmail.com,friend@gmail.com
wrangler deploy
```
Copy the printed `https://habit-story.<you>.workers.dev` URL into `js/config.js` as `WORKER_URL`. `ALLOWED_EMAILS` is a secret so friends' emails don't land in a public repo. Leave it unset to allow any Google account (not recommended). Changing `SESSION_SECRET` signs everyone out.

### 4. GitHub Pages
Push the repo, then **Settings > Pages > Deploy from branch > main / root**. Your site appears at `https://YOUR-GITHUB-USERNAME.github.io/REPO/`. The origin (without the path) is what goes in steps 2 and 3.

### Local testing
`python3 -m http.server 8000` in the repo root, then open http://localhost:8000. Temporarily set the Worker's `ALLOWED_ORIGIN` to `http://localhost:8000` (redeploy) or run `wrangler dev`.

## Security checklist
- The only secrets are `ANTHROPIC_API_KEY`, `SESSION_SECRET` and `ALLOWED_EMAILS`, stored as Worker secrets. `.gitignore` blocks `.dev.vars` and `.env`.
- The Worker rejects other origins, verifies the Google token once at sign-in, then uses its own signed 30-day session token. The email allowlist is rechecked on every request, so removing someone takes effect right away. It caps each user at `DAILY_LIMIT` stories per day, fixes the model and token limit server-side, and caps stored data size.
- If a key is ever committed, revoke it in the Anthropic console immediately; deleting the commit is not enough.

## Known prototype limits
- Sessions last 30 days; after that you are asked to sign in again.
- Cloud sync is last-write-wins (one device at a time).
- Only the allowlist and daily cap limit usage; there is no billing per user.
- Storage is capped at 500 KB per account. Export and delete old campaigns to free space.
