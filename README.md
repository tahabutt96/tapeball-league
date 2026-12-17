# Tape Ball League Live – GitHub Pages + Firebase

Viewers: open the link, no login needed, scores update live.
Admins: tap "Admin login", sign in, then "Update this match".

## Setup (about 10 minutes)

### 1. Firebase project
1. Go to https://console.firebase.google.com → Add project (e.g. `tapeball-league`). Analytics not needed.
2. Build → **Firestore Database** → Create database → Production mode → region `asia-south1` (Mumbai) or nearest.
3. Firestore → **Rules** tab → paste the contents of `firestore.rules` → replace `admin@example.com`
   with your admin email(s) → **Publish**.
4. Build → **Authentication** → Get started → **Email/Password** → Enable.
5. Authentication → **Users** → Add user → your admin email + a password
   (share this login with Zahid bhai, he will use it on your phone).
6. Project settings (gear icon) → **Your apps** → Web `</>` → register app → copy the `firebaseConfig` object.

### 2. Paste config
Open `index.html`, find `const FIREBASE_CONFIG={...}` near the top of the script, and replace it with your config values.

### 3. GitHub Pages
1. Create a public repo (e.g. `tapeball-league`) and upload `index.html` to the root.
2. Repo **Settings → Pages** → Source: *Deploy from a branch* → Branch `main` / root → Save.
3. After ~1 minute your link is: `https://<your-username>.github.io/tapeball-league/`
4. Firebase → Authentication → **Settings → Authorized domains** → Add `<your-username>.github.io`.

### Test
- Open the link on two phones. On one, Admin login → Matches → Match 1 → Update → enter a few runs → Save.
- The other phone should update within a second. Then reset Match 1 (zeros, status Upcoming) and Save.

## Ball-by-ball scoring
Admin login → open a match → **Update this match** (or **Score this match** on the Live tab).
- Pick the opening batters and bowler, then tap **0 1 2 3 4 6 5** for each ball.
- Extras: tap **Wide / No ball / Bye / Leg bye** first, then the runs. A no ball makes the next ball a **FREE HIT**.
- **OUT**: choose how out (and the fielder / who was run out). **Undo ball** reverses the last ball exactly.
- Strike rotates automatically on odd runs and at the end of each over; you're asked for the next bowler each over.
- Every tap saves straight away. **Edit totals** still lets you fix numbers by hand.

## Score overlay for your live stream (OBS + VDO.Ninja)
1. **Camera (optional, VDO.Ninja):** on the phone filming the match open https://vdo.ninja → *Add your camera to OBS* → Start.
   Copy the view link it shows. In OBS: Sources → **+** → **Browser** → paste that link, 1920×1080.
2. **Scoreboard:** in OBS add another **Browser** source *above* the camera:
   - URL: `https://tahabutt96.github.io/tapeball-league/overlay.html`
   - Width **1920**, Height **1080**. The background is transparent, so only the scoreboard shows.
3. **Control what's on screen** from the scorer (or the Watch live tab when logged in): **Score bar · Scorecard · Points table · Hide**.
   FOUR / SIX / OUT / FREE HIT pop-ups appear automatically.
4. URL options: `?pos=top` (bar at the top), `?scale=0.8` (smaller), `?m=M3` (always show Match 3).
