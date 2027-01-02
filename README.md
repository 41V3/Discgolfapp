# Discgolfapp

A phone app for tracking disc golf practice rounds, throw by throw. It is built to be used with one hand while walking, works without mobile coverage and sends finished rounds to Google Sheets for analysis.

**Live app:** https://41v3.github.io/Discgolfapp/

The interface is in Estonian. The app currently covers these layouts in Estonia:

| Course | Holes | Par | Length | Landing |
|---|---|---|---|---|
| Viimsi | 18 | 58 | 1698 m | marked on a map (approximate shapes) |
| Järve AM | 18 | 62 | 1820 m | marked on a map |
| Järve PRO | 18 | 62 | 2211 m | marked on a map |

![Home screen, drive on the map, throw rating and basket screens](screenshots.png)

## How a hole works

Each screen asks one question, and most answers take a single tap.

1. **Tee:** repeat the last throw on this hole, or pick a throw type and disc on two wheels. Hyzer and anhyzer throws can also have an angle. Wind is optional.
2. **Landing:** tap where the disc landed on the hole map. A tree hit can be marked too. If the throw ended at the basket, tap the green basket and choose whether it went in.
3. **Throw rating:** after the drive, choose "as planned" or tick everything that went wrong: disc too understable or overstable, too much hyzer or anhyzer, too short or long, too low, nose up, no commitment, shank, too far left or right.

   Landing repeats for every approach until the disc is within 10 m.
4. **Putt:** tap one of nine points in the chains for a make, or a point around the basket for a miss. A separate mode records spit-outs and where in the chains they hit.
5. **Score:** calculated from the recorded throws, with an option to correct mistakes.

A typical par 3 takes about six taps.

## Features

- Works offline once it has been opened with a connection
- Saves after every tap, so an interrupted round can be resumed
- "In the bag today" list, sorted by speed and stability, so the disc wheel shows only the discs you are carrying
- Hole maps in metres with a 10 m grid, and a 5 m grid around the basket
- Estimated flight line based on the throw type, angle, distance and the turn and fade of the disc
- Out of bounds, hazards, islands and the mandatory are detected or marked per hole, with the penalty and next lie worked out automatically
- Statistics based on Disc Golf Metrix definitions: BUE, GRH, OCP, ICP, IBP, penalties and scramble
- Light and dark themes
- Optional settings: show the running round score, and keep the screen on during a round

## Installing on Android

1. Open the live app in Chrome.
2. Open the menu and choose **Add to Home screen**.
3. Open the app once while online so it is stored on the phone.

## Google Sheets connection

The app can be used without a spreadsheet, in which case rounds stay on the phone. To save them to Google Sheets, the app needs a Google Apps Script web app attached to your spreadsheet. That script is not part of this repository.

In the app, open the settings with the gear icon on the home screen and paste the web app address, which ends in `/exec`.

> Keep this address private. Anyone who has it can read and write the data through the script. It is stored only on your phone and must not be committed to this repository.

Rounds are written to three sheets:

| Sheet | One row per | Contents |
|---|---|---|
| `Ringid` | round | score and round statistics |
| `Korvid` | hole | throw, disc, rating, wind, score, Metrix statistics and one 1/0 column per error type |
| `Visked` | throw | type, start and landing zone, tree hit, penalty, putt point, and on mapped courses the throw length and the landing, tree and next lie positions |

Rounds finished without coverage wait on the phone and are sent when a connection is available. Sending a round again replaces its rows instead of adding duplicates.

Positions are in metres from the basket: `x` is to the right and `y` is along the line from tee to basket, so a negative `y` is short of the basket.

## Files

| File | Purpose |
|---|---|
| `index.html` | The whole app: markup, styles and code |
| `sw.js` | Service worker for offline use |
| `manifest.webmanifest` | Name, icons and display settings for the installed app |
| `icon-192.png`, `icon-512.png` | App icons |

The app is plain HTML, CSS and JavaScript, with no dependencies and no build step.

## Updating

Upload the changed file to this repository and GitHub Pages publishes it. An installed app downloads the new version in the background and shows it the next time it is opened.

## Known limitations

- Landings are recorded as distance zones (0–3 m, 3–10 m, over 10 m), without direction. Hole maps will replace this.
- The layout is designed for a Pixel 10a. Smaller phones may need to scroll on some screens.
- Tree hits and penalties are recorded without a position.

## Planned

- Hole maps for marking landings, tree hits and out-of-bounds positions
- A statistics page
- More courses
