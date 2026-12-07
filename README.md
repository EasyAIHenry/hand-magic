# Hand Magic

Hold up one open palm and the base of a glowing particle Christmas tree drops onto it. With your free hand, draw circles in the air with your index finger and the tree pours out of your fingertip and grows on your palm, with sparkles. When it's full, a star appears in your swirling hand; one more swirl sends it to the top. Make a fist with the palm hand and it all explodes into snow.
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
| ✋ Hold one palm still (½ second) | the base lands on your palm |
| ☝️ Circle the index finger of your free hand (either hand) | the tree grows (about 2–3 circles) |
| | keep the swirling hand about as close to the camera as the palm |
| ☝️ One more circle | the star flies from your hand to the top |
| 👋 Wave (side to side) | instant version: the shape just appears |
| ✊ Fist | squeeze, then explode into snow |
| ✌️ Peace sign | next shape |
| 🤏 Pinch | sparkle wand from your fingertips |
| ✋ Move hand left/right, up/down | spin and tilt |
| 🙌 Two open hands | pull apart / push together to resize |

## Keys
`B` build without hands (then `Space` to grow it) · `Space` appear/explode · `1`–`7` or `←` `→` pick shape · `C` clean mode for screen recording (hides all UI and the cursor) ·
`F` float the shape on your palm · `V` camera bright/dim/dark/off · `H` fingertip glow / skeleton / off · `S` snow · `M` sound · `R` reset size · `?` help

## Shapes
Christmas Tree, Snowman, Snowflake, Heart (beats), Saturn, Galaxy, and custom text.
Custom text: add `?text=HAPPY|NEW YEAR` to the address (`|` = new line, up to 3 lines), e.g.
`index.html?text=HO HO HO`.
