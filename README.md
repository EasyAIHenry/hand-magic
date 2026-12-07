# Hand Magic

Hold up one open palm and the base of a glowing particle Christmas tree drops onto it. With your free hand, draw circles in the air with your index finger and the tree pours out of your fingertip and grows on your palm, with sparkles. When it's full, a star appears in your swirling hand; one more swirl sends it to the top. Pinch to move it, pinch with both hands to resize and turn it, raise both hands to make it dance, and make two fists to explode it into snow.
One HTML file, runs in Chrome or Edge on Mac or Windows. Hand tracking (Google MediaPipe) runs on the computer; no video is uploaded.

## Run it
- **Mac:** double-click `Start Hand Magic (Mac).command` (first time: right-click → Open). It starts a tiny local server and opens http://localhost:8765 — keep that Terminal window open while you play.
- **Manual (any Mac):** `cd ~/Code/hand-magic && python3 -m http.server 8000`, then open http://localhost:8000.
- **Windows:** double-click `Start Hand Magic (Windows).bat`.
- Or drag `index.html` into Chrome. Click **Start camera** and allow the camera.
- Needs internet the first time it loads (it pulls three.js and the hand model from a CDN).

## Gestures
| Gesture | What happens |
|---|---|
| ✋ Hold one palm up, still (½ second) | the base drops into the middle of the screen |
| ☝️ Circle the index finger of your free hand | the tree grows (about 2–3 circles); keep that hand about as close to the camera as the palm |
| ☝️ One more circle | the star flies from your fingertip to the top |
| 🤏 Pinch and drag | grab the tree and move it; let go to drop it |
| 🤏🤏 Pinch with both hands | pull apart / push together = size; tilt like a steering wheel = turn |
| 🙌 Both hands open and raised | dance: the tree bounces to a jingle beat; lower your hands to stop |
| ✊✊ Both fists | squeeze, then explode into snow |
| ✌️ Peace sign | next shape |

## Keys
`Space` build (auto-grows) / explode · `1`–`7` or `←` `→` pick shape · `D` dance · `R` back to the middle ·
`C` clean mode for screen recording (hides all UI and the cursor) · `V` camera bright/dim/dark/off · `H` fingertip glow / skeleton / off · `S` snow · `M` sound · `?` help

## Shapes
Christmas Tree, Snowman, Snowflake, Heart (beats), Saturn, Galaxy, and custom text.
Custom text: add `?text=HAPPY|NEW YEAR` to the address (`|` = new line, up to 3 lines), e.g.
`index.html?text=HO HO HO`.

## Gift Magic (game version)
A branded gift-unwrapping game: pinch the ribbon open, twirl to summon a prize, collect all 5. See [gift/README.md](gift/README.md). Mac: double-click `Start Gift Magic (Mac).command`.
