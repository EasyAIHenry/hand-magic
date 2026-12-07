# Learn how Hand Magic works (and build your own)

This guide is for people who want to understand the project, change it, or build something like it from scratch. You don't need to be a developer. If you can open a file and follow steps, you can follow this.

What you get in this repo:
- `index.html`: **Hand Magic**, a glowing particle Christmas tree you build with hand gestures in front of your webcam.
- `gift/`: **Gift Magic**, a branded gift-unwrapping game (pinch the ribbon, twirl for a prize) that also works with touch and mouse.

Both are plain web pages. No install, no build step, no account.

---

## 1. Run it in 2 minutes

1. Download the repo: the green **Code** button on GitHub, then **Download ZIP**, then unzip it. (Or `git clone` it.)
2. Start it:
   - **Mac:** double-click `Start Hand Magic (Mac).command`. The first time, right-click it and choose **Open**.
   - **Windows:** double-click `Start Hand Magic (Windows).bat`.
   - **Any computer with Python:** open a terminal in the folder and run `python3 -m http.server 8000`, then go to http://localhost:8000
3. Click **Start camera** and allow the camera.
4. Stand about an arm's length or more from the laptop, with your hands in view and a light in front of you (not behind you).

Why a local server and not just double-clicking `index.html`? Browsers only let a page use the camera when it comes from `https://` or `localhost`. The start scripts serve the folder on `localhost` for you.

You need internet the first time, because the page loads three.js and the hand-tracking model from a CDN.

---

## 2. Build the tree: the gestures

A list on the left shows the step you're on, and a cue at the top says what to do. Press `Space` to do a step without the camera (handy for testing).

| Step | Do this | What happens |
|---|---|---|
| 1 | Rub your thumb, index and middle fingertips together, like sprinkling salt | Shooting stars rain down and a gold rune floor ripples out |
| 2 | Swirl one finger in small circles (2 to 3 circles) | A rainbow ring rises and the tree spirals up |
| 3 | Snap your fingers | The star lights up on top |
| 4 | Point a finger straight up and swirl it | Garlands, lights and bells climb the tree |
| 5 | Show both open palms | Presents pop up around the base |
| 6 | Make a heart with both hands | A reindeer flies in and lands on the tree |
| 7 | Wave | Snow falls |

Once it's built: pinch and drag to move it, pinch with both hands to resize it, twist an open hand to turn it, raise both hands to make it dance, hold two fists to explode it. A peace sign switches to the next shape (snowman, snowflake, heart, Saturn, galaxy, text).

**If a swirl doesn't count:** make the circles smaller and a little faster, and keep the fingertip in view. The swirl is measured by how fast your fingertip turns around a centre point, so slow, big circles can fall under the threshold. This is the most common thing that trips people up.

---

## 3. How it works, in plain English

The whole thing is four ideas stacked together.

### Idea 1: the camera gives you 21 dots per hand
Google's **MediaPipe Hand Landmarker** looks at each camera frame and returns 21 points per hand: the wrist (point 0), and four joints for each finger. The thumb tip is point 4, the index tip is 8, the middle tip is 12, the ring tip is 16, the pinky tip is 20. Each point has an `x` and `y` (0 to 1 across the image) and a rough depth `z`.

It runs entirely in your browser. No video leaves your computer.

In the code: `startTracking()` loads the model, and `handleHands()` gets the 21 points for each hand every frame.

### Idea 2: a gesture is just distances between dots
You don't need machine learning to recognise gestures. You compare distances:

- **Pinch:** the thumb tip (4) and index tip (8) are close together. To make it work at any distance from the camera, divide that gap by the size of the hand (wrist to middle knuckle). A ratio, not pixels.
- **Finger extended:** the fingertip is further from the wrist than its middle joint is.
- **Open hand:** 4 fingers extended. **Fist:** none extended and the tips are tucked in. **Peace:** index and middle up, the others down. **Pointing up:** only the index is up, and roughly vertical.
- **Swirl:** keep the last 0.7 s of fingertip positions, find their centre, and measure how fast the angle around that centre is changing. Fast enough, in a steady direction, and it counts.

In the code: `classify()` turns 21 points into a gesture name, and `trackSwirl()` measures the swirl.

Two tricks make it feel solid instead of jittery:
- **Smoothing.** Raw points shake a little. A *One Euro filter* (`oneEuro()`) smooths them when your hand is still and follows quickly when it moves.
- **Hysteresis.** A pinch starts below one threshold and only ends above a higher one, so it doesn't flicker on and off. A gesture also has to hold for a few frames before it counts.

### Idea 3: the tree is thousands of glowing points
The visuals use **three.js**, drawing about 9,000 tiny additive points for the shape, plus snow and sparkles (where points overlap, they get brighter, which makes the glow). Each shape (tree, snowman, heart, text) is just a list of target positions and colours made by a `gen...()` function, for example `genTree()`.

Every frame, each particle moves a little toward its target. Change the targets and the particles flow into the new shape. That's the "morph".

In the code: `genTree()` and friends make the shapes, `makePoints()` creates the particle system, and `update()` moves everything each frame.

### Idea 4: a small state machine runs the ceremony
The 7-step Christmas tree is a list of stages. Each stage waits for one gesture, plays its effect, then moves on. `cerGestures()` checks the gesture for the current stage, and `cerAdvance()` is what `Space` calls.

That's the whole recipe: **landmarks → gestures → particles → stages.**

---

## 4. Change it yourself

All of these are small edits in `index.html`. Save, then refresh the page.

| You want to | Look for | Change |
|---|---|---|
| Different text shape | open the page with `?text=HAPPY|NEW YEAR` | No code needed. `|` makes a new line, up to 3 lines |
| A different tree colour | `genTree()` | the colour values pushed for each layer |
| Easier or harder pinch | `PINCH_ON` | a bigger number makes pinching easier |
| Easier swirl | `trackSwirl()` | lower the `2.5` speed threshold |
| More or fewer particles | `const N = 9000` | the particle count (fewer runs faster on old laptops) |
| A new shape | copy `genHeart()` | write your own list of points, then add it to the `shapes = [genTree(), ...]` line near the end of the file |

Keys while it runs: `H` cycles the hand skeleton, `V` dims the camera, `C` hides all the UI for screen recording, `S` snow, `M` sound, `?` help.

---

## 5. Build your own version with an AI coding assistant

This project was built by describing it to an AI coding assistant (Claude Code), testing in the browser, and describing what felt wrong. You can do the same for your own idea. A good first prompt has four parts:

1. **What it is:** "A single HTML file that uses my webcam to track my hands with MediaPipe Hand Landmarker and draws a glowing particle [shape] with three.js."
2. **The gestures, one line each:** "Pinch and drag moves it. Two-hand pinch resizes it. A peace sign switches shape."
3. **How it should feel:** "Smooth the hand points with a One Euro filter. The pinch must not flicker. Draw the full hand skeleton on screen."
4. **How to run it:** "It must run from a local server on localhost. Give me a start script for Mac."

Then work in short loops: try it, say exactly what went wrong ("the second pinch doesn't register when I'm 2 m away"), and ask for one fix at a time. Ask for a keyboard shortcut for every gesture so you can test without the camera.

---

## 6. Put it online

The camera only works on `https://` (or `localhost`), so for anyone else to play it, host the folder:
- **Netlify:** drag the folder onto https://app.netlify.com/drop
- **GitHub Pages:** in your fork, Settings, Pages, deploy from the main branch.
- **Vercel** works the same way.

The Gift Magic game has its own guide in [gift/README.md](gift/README.md), including how to set up the email and prize-code backend with Google Apps Script.

---

## 7. Troubleshooting

| Problem | Fix |
|---|---|
| "Camera blocked" or a black screen | Use the start script (localhost) or an `https://` link, and allow the camera in the browser's address bar |
| Hands not found | More light in front of you, plain background, keep both hands fully in the frame |
| Gestures fire by accident | Hold your hands still between gestures; drop them out of view to reset |
| Swirl doesn't count | Smaller, faster circles with one fingertip |
| It's slow | Close other tabs, use Chrome or Edge, or lower the particle count |

---

## Credits and licence
- Hand tracking: [MediaPipe](https://developers.google.com/mediapipe) by Google (Apache 2.0).
- 3D: [three.js](https://threejs.org) (MIT).
- Gift Magic voice lines, music and sound effects were made with ElevenLabs.
- "Jingle Bells" (the dance tune) is public domain.

The code in this repo is free to use under the MIT licence (see `LICENSE`). Made by Henry Chua.
