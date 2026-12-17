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
Step-by-step guide: **[OBS-GUIDE.md](OBS-GUIDE.md)**. In short, add an OBS **Browser** source (1920×1080) with
`https://tahabutt96.github.io/tapeball-league/overlay.html` above your VDO.Ninja camera.

- **Stream graphic** (from the scorer): Score bar · Scorecard · Points table · Result · Hide
- **10-second scenes**: team matchup, team sheets, batter / bowler stats, recent wickets, over recap, fours & sixes, points table
- **Pop-ups**: FOUR, SIX, OUT, WIDE, NO BALL (can be switched off)
- **Colours**: 9 preset themes or your own two colours (Watch live tab → Overlay colours)
- **Portrait 9:16**: `overlay.html?layout=portrait` at 1080×1920
- **Super Over**: when the 2nd innings ends level, the scorer offers *Play Super Over* (1 over, 2 wickets each)
