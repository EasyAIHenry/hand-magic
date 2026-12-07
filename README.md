# Hand Magic

Build a glowing particle Christmas tree with your hands, one gesture at a time: rub your fingertips to rain shooting stars that ripple out into a gold rune floor, swirl a finger to raise a rainbow ring while the tree spirals up under it, snap to light the star, point up and swirl to send garlands and jingle bells up the tree, show both palms for presents, make a heart for a reindeer that flies in and lands on the tree, and wave for snow. Pinch to move it, pinch with both hands to resize it, twist an open hand to turn it, raise both hands to make it dance, blow at the screen to push it like wind, and hold two fists to explode it into snow. It stays still unless you turn it.
**New to this? Start with the learner guide: [GUIDE.md](GUIDE.md)** (how it works in plain English, how to change it, how to build your own).

One HTML file, runs in Chrome or Edge on Mac or Windows. Hand tracking (Google MediaPipe) runs on the computer; no video is uploaded.

## Run it
- **Mac:** double-click `Start Hand Magic (Mac).command` (first time: right-click → Open). It starts a tiny local server and opens http://localhost:8765 — keep that Terminal window open while you play.
- **Manual (any Mac):** `cd ~/Code/hand-magic && python3 -m http.server 8000`, then open http://localhost:8000.
- **Windows:** double-click `Start Hand Magic (Windows).bat`.
- Or drag `index.html` into Chrome. Click **Start camera** and allow the camera.
- Needs internet the first time it loads (it pulls three.js and the hand model from a CDN).

## Building the Christmas tree
A step list on the left shows where you are, and a cue at the top says what to do next. `Space` does the current step without the camera.

| Step | Gesture | What happens |
|---|---|---|
| 1 | ✨ Rub your thumb, index and middle fingertips together, like sprinkling salt (or flick them open) | shooting stars rain down; the first one lands and ripples out into a gold rune floor |
| 2 | 🌀 Swirl a finger (about 2–3 circles). Your other palm can stay up | a rainbow ring rises from the floor and the tree spirals up under it, base first, tip last |
| 3 | 🫰 Snap your fingers (thumb on the middle fingertip, then a quick snap) | the ring vanishes and the star lights on top with a flash |
| 4 | ☝️ Point one finger straight up and swirl it (about 2 circles) | rainbow tinsel, lights and little gold bells climb the tree, with jingle bells |
| 5 | 🙌 Show both open palms | wrapped presents pop up around the base |
| 6 | 🫶 Make a heart with both hands (thumb tips together at the bottom, index tips together on top) | a glowing reindeer flies in from the top right and lands on the tree |
| 7 | 👋 Wave (move your open hand side to side) | snow and sparkles fall from the top; a gentle snowfall stays |

During the steps, dancing and the peace-sign shape switch wait until the tree is done. Pinch-to-move, twist and the fist explosion work throughout. Exploding the tree starts again from step 1. The other shapes keep the simple build: hold up a palm, then circle a finger on your other hand.

## Gestures once it's built
| Gesture | What happens |
|---|---|
| 🤏 Pinch and drag | grab the tree and move it; let go to drop it. The pinch is measured in 3D and holds through short tracking blips |
| 🤏🤏 Pinch with both hands | pull apart / push together = size; tilt like a steering wheel = turn |
| ✋ Twist one open hand like a knob | the tree turns with your hand (twice as far), then coasts to a stop. It no longer spins on its own |
| 🙌 Both hands open and raised | dance: the tree bounces to a jingle beat; lower your hands to stop |
| ✨ Flick bunched fingertips open | more shooting stars |
| 👋 Wave | more snow |
| ✊✊ Hold both fists (about ⅔ second) | a ring charges on each fist, then it explodes into snow. Open a hand to cancel. After any pinch, open both hands first: closing your hands straight after a pinch never explodes it |
| 🌬️ Tap **Blow**, then blow at the screen | wind pushes the tree and the snow; it springs back when you stop. Turn your head left or right to aim the wind (no face found = straight ahead). Talking and music don't trigger it |
| ✌️ Peace sign | next shape |

## Keys
`Space` next step (Christmas tree) or build (other shapes) / explode · `B` skip to the swirl step · `1`–`7` or `←` `→` pick shape · `D` dance · `R` back to the middle ·
`C` clean mode for screen recording (hides all UI and the cursor) · `V` camera bright/dim/dark/off · `H` full hand skeleton / fingertips only / off · `S` snow · `M` sound · `?` help

## Shapes
Christmas Tree, Snowman, Snowflake, Heart (beats), Saturn, Galaxy, and custom text.
Custom text: add `?text=HAPPY|NEW YEAR` to the address (`|` = new line, up to 3 lines), e.g.
`index.html?text=HO HO HO`.

## Gift Magic (game version)
A branded gift-unwrapping game: pinch the ribbon open, twirl to summon a prize, collect all 5. See [gift/README.md](gift/README.md). Mac: double-click `Start Gift Magic (Mac).command`.

## Licence
Free to use under the MIT licence (see [LICENSE](LICENSE)). Hand tracking by Google MediaPipe, 3D by three.js.
