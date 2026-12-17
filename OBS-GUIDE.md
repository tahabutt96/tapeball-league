# Streaming a match (PRISM on one phone, or OBS on a laptop)

## Easiest: PRISM Live Studio on one phone (no laptop)
The phone films, puts the scoreboard on top and streams to YouTube by itself. A second phone does the scoring.

1. Install **PRISM Live Studio** (free) from the App Store / Play Store on the camera phone and sign in.
2. Tap the **YouTube** icon and connect your YouTube account (you sign in yourself, in the app).
3. Switch to the **back camera** and **landscape**. In settings choose **1080p** (or 720p if the ground's internet is weak).
4. Add the scoreboard: open **My Studio** (swipe left), tap **Widget → Web**, then fill in:
   - **URL**: `https://tahabutt96.github.io/tapeball-league/overlay.html`
     (add `?sound=1` to hear the FOUR / SIX / OUT sound effects on the stream)
   - **Title**: `Scoreboard`
   - Stretch the widget to cover the **whole screen**, then turn on **Lock layer**.
5. Tap **Go Live**.
6. On the **scorer phone**: league site → **Admin login** → open the match → **Ball by ball**. The scoreboard on the stream updates within about a second.
7. Use the scorer's **On stream** buttons (Score bar, Scorecard, Result, 10-second scenes) exactly as described further down this guide.

PRISM tips: keep the camera phone on a power bank and tripod, turn on Do Not Disturb, and test once before match day.
If the scoreboard looks stuck, remove the Web widget and add it again (that reloads the page).

---

# Streaming with OBS + VDO.Ninja + the scoreboard overlay (laptop)

What you end up with: a phone films the match, OBS on a laptop puts the live scoreboard on top, and the stream goes to YouTube.
Scoring happens on a second phone (or the same laptop) in the Tape Ball League site.

```
 Phone 1 (camera) ──VDO.Ninja──▶ OBS on laptop ◀── overlay.html (score from Firebase)
                                     │
 Phone 2 (scorer) ──taps runs──▶ Firebase          OBS ──▶ YouTube Live
```

You need: a laptop (Windows/Mac), 2 phones, and good internet at the ground (mobile hotspot is fine; 5+ Mbps upload).

---

## Part 1 – Install OBS (one time, ~5 minutes)
1. Download OBS Studio from https://obsproject.com and install it.
2. The first time it opens, the **Auto-Configuration Wizard** appears. Choose **Optimize for streaming**, resolution **1920×1080**, **30 FPS**, then follow it through (you can skip connecting a service for now).
3. Check: **Settings → Video** → Base (Canvas) **1920×1080**, Output (Scaled) **1920×1080** (use **1280×720** if your internet is slow), FPS **30**.

## Part 2 – Camera from a phone with VDO.Ninja (each match day)
1. On **Phone 1** (the camera phone) open **https://vdo.ninja** in Chrome/Safari.
2. Tap **Add your Camera to OBS**. Allow camera + microphone. Pick the **back camera** and the best quality offered, then tap **Start**.
3. VDO.Ninja shows a link that looks like `https://vdo.ninja/?view=AbCdEf123`. Send this link to the laptop (WhatsApp it to yourself, or type it).
4. In **OBS**: in the **Sources** box press **+** → **Browser** → name it `Camera` → OK.
   - **URL**: the `?view=` link from step 3
   - **Width** `1920`, **Height** `1080`
   - Tick **Control audio via OBS** (so you hear the ground sound in OBS)
   - OK. The phone's camera should appear.
5. Right-click `Camera` → **Transform → Fit to screen** if it doesn't fill the screen.
6. Tips: keep the camera phone plugged into a power bank, turn on Do Not Disturb, and lock the phone in landscape.

## Part 3 – Add the scoreboard (one time; OBS remembers it)
1. In **Sources** press **+** → **Browser** → name it `Scoreboard` → OK.
2. Fill in:
   - **URL**: `https://tahabutt96.github.io/tapeball-league/overlay.html`
   - **Width** `1920`, **Height** `1080`
   - Tick **Refresh browser when scene becomes active**
   - Leave Custom CSS as it is (the background is already transparent)
3. OK. **Make sure `Scoreboard` is ABOVE `Camera`** in the Sources list (drag it up). Sources at the top are drawn on top.
4. If a match is live you'll see the score bar at the bottom. If none is live you'll see "Up next".

Optional URL extras (add to the end of the URL):
| Add | What it does |
|---|---|
| `?pos=top` | score bar at the top of the screen |
| `?scale=0.8` | everything 20% smaller |
| `?m=M3` | always show Match 3 (otherwise it follows whichever match is Live) |
| `?theme=blue` | force a colour theme just in this OBS (otherwise the admin's choice is used) |
| `?sound=1` | play the FOUR / SIX / OUT sound effects and the soundboard on the stream (tick **Control audio via OBS**) |
| `?voice=1` | announcer voice on the stream (on some PCs the voice plays through the speakers instead of OBS: test first) |
| `?layout=portrait` | 9:16 for YouTube Shorts / Instagram / TikTok: set the source to **1080×1920** and OBS Video to 1080×1920 |

Combine with `&`, e.g. `overlay.html?pos=top&scale=0.9`.

## Part 4 – Connect YouTube (one time)
1. On YouTube (laptop browser): **Create → Go live → Stream**. Set title, visibility (Public/Unlisted), then copy the **Stream key**.
2. In OBS: **Settings → Stream** → Service **YouTube - RTMPS** → **Use Stream Key** → paste the key → OK.
   (Or press **Connect Account** and sign in to YouTube.)
3. Keep the stream key private; anyone with it can stream to your channel.

## Part 5 – On match day
1. Laptop: open OBS. Phone 1: start VDO.Ninja (Part 2, steps 1–3). If the view link changed, right-click `Camera` → **Properties** → paste the new link.
2. Phone 2 (scorer): open the league site → **Admin login** → **Matches** → the match → **Update this match** → **Ball by ball**.
3. Set the toss (use **🪙 Flip coin** if you like), pick the opening batters and bowler.
4. In OBS press **Start Streaming**. Then paste the YouTube link into the site's **Watch live** tab (admin) so viewers can watch from the site too.
5. Score every ball. The overlay updates within about a second, and **FOUR / SIX / OUT / WIDE / NO BALL** pop up by themselves.
6. When the match ends tap **Finish match & publish result** and switch the stream graphic to **Result**.
7. In OBS press **Stop Streaming**.

## Controlling what's on screen (from the scorer phone)
In the match editor, under **On stream (OBS overlay)**:
- **Score bar / Scorecard / Points table / Result / Hide**: what stays on screen.
- **Show for 10 seconds**: Team matchup, Batting team, Bowling team, Batter stats, Bowler stats, Recent wickets, Over recap, Fours & sixes, Points table. These pop up, then the score comes back by itself.
- **Pop-ups** tick box: turn the FOUR/SIX/OUT animations off or on.

Colours: logged in as admin, open the **Watch live** tab → **Overlay colours**. Pick a preset or choose your own two colours → **Use these colours**. OBS changes straight away.

Between matches, try **Points table** or **Team matchup** for the next game.

## Troubleshooting
| Problem | Fix |
|---|---|
| Scoreboard not showing | Is `Scoreboard` above `Camera` in Sources? Is the eye icon on? Is the match status **Live**? |
| Shows an old score / old design | Right-click `Scoreboard` → **Properties** → **Refresh cache of current page** |
| Black or white box behind the scoreboard | Delete anything in the source's **Custom CSS** box, or set it to `body{background:transparent}` |
| Camera is black in OBS | The phone screen locked or VDO.Ninja was closed. Reopen it and press Start. Check the `?view=` link matches. |
| Echo / no sound | Only one source should have sound: keep **Control audio via OBS** on `Camera`; mute the laptop mic in the Audio Mixer |
| Stream stutters | Settings → Output → lower **Video Bitrate** to 2500 Kbps, or Output resolution to 1280×720 |
| Score changes on the phone but not OBS | Check the laptop's internet. The site's top-right should say **Live · Admin** on the scorer phone (not "Can't save") |
| Wrong match on screen | Add `?m=M3` (the match id) to the overlay URL, or set the other match's status to Completed |

## Do a test before match day
Open the overlay URL in Chrome on the laptop. On the scorer phone set a match to Live and tap a few balls: Chrome should update and show the pop-ups. Then **Reset match** in the editor to clear the test.
