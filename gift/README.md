# Gift Magic

A branded holiday game for laptops, phones and tablets. The visitor has **30 seconds** to unwrap as many glowing gifts as they can. Each gift shows a subtle cue for how to open it: pull it apart, stretch it, twist it, lift the lid or turn both wrists, always with both hands pinched. Every opened gift poofs and the next one pops up somewhere else on screen. The more gifts they open, the higher their **boost**, shown at the bottom, and the better their chance of a rare prize. When time is up, a magic platform rises and they twirl one finger to summon their prize. **The reward code only appears after they enter their email**, and the code is emailed to them. There are 5 prizes to collect, plus a secret one. Collecting all 5 enters them into a Grand Prize draw.

The camera draws the visitor's whole hand (all 21 joints). One pinched hand picks a gift up and moves it; an open hand turned at the wrist spins it.

It is a static site (`index.html` for the game, `redeem.html` for the voucher, `config.js` for the brand settings) and runs in Chrome, Safari, Edge and Firefox, on desktop and mobile, in portrait or landscape. Hand tracking (Google MediaPipe) runs on the device and no video is uploaded. On a phone held in one hand, the same game plays with touch: swipe outward to pull the ribbon, then draw circles to twirl.

## Run it
- **Mac:** double-click `Start Gift Magic (Mac).command` in the repo folder. It opens http://localhost:8765/gift/index.html.
- **Manual:** `cd ~/Code/hand-magic && python3 -m http.server 8000`, then open http://localhost:8000/gift/
- **Phones and other people's devices:** the camera needs **HTTPS**, so host the `gift` folder (Netlify, Vercel, GitHub Pages or the brand's site). Opening it from a plain `http://` address only works on the computer serving it.

## How to play
| Step | Camera | Touch / mouse | Key |
|---|---|---|---|
| Pull it apart | 🤏🤏 pinch both sides, pull hands apart | spread two fingers, or swipe sideways | `Space` |
| Stretch it | 🤏🤏 pinch top and bottom, pull apart vertically | spread two fingers up and down, or swipe down | `Space` |
| Twist it | 🤏🤏 pinch both sides, rotate like a steering wheel | rotate two fingers, or draw a circle | `Space` |
| Lift the lid | 🤏🤏 pinch both sides, raise both hands | slide two fingers up, or swipe up | `Space` |
| Turn your wrists | 🤏🤏 keep pinching, roll both wrists outward | (camera only) | `Space` |
| Move a gift | 🤏 pinch it with one hand and drag | | |
| Spin a gift | ✋ turn an open hand at the wrist | | |
| Summon the prize | ☝️ twirl one finger (about 2 circles) | draw circles on the screen | `Space` |
| Unlock the code | enter email | enter email | |
| Play again | **Play again** button | | `Space` |

The pinch is measured in 3D against the size of the hand, with a wide gap between "pinch" and "let go", so it does not flicker while you pull. A fist never counts as a pinch. A pinched hand that drops out of tracking for up to 0.2 s stays pinched. Joints are smoothed with a One Euro filter.

### Score and boost
- `roundSeconds` (default 30) in `config.js` sets the round; `?round=45` overrides it in the link.
- Boost = gifts opened ÷ `boostFull` (default 10), up to 100%. Each prize has a `boost` value in `config.js`: positive makes it more likely as the boost rises, negative less likely. At 10 gifts the demo's Legendary chance is about 5× the base. The **Odds** panel shows base and max-boost odds.

`M` mutes the sound.

## Link options (for brands)
- `?store=orchard-flagship` tags every event and email with the store, so each store's QR code can be measured.
- `?src=instagram` (or `utm_source=`) tags the channel.
- `?kiosk` is for an in-store screen: nothing is saved between visitors, and the game resets to the start screen after 90 seconds with nobody playing.
- `?brand=Name` changes the brand name for a quick demo. The full white-label settings are in `config.js`: name, shop site, box and ribbon colours, prizes, odds, what each code redeems for, how-to-redeem steps, code prefix, gifts per day and expiry date.

## Voucher and redeem page
Every code says what it is for: `NOEL-BELL-4HJ56` is a Golden Bell, which redeems for personal engraving. The prize card shows **Redeem for**, the how-to-redeem steps and an **Open my voucher** link to `redeem.html?code=...`.

`redeem.html` is a mock voucher and staff page. It shows the prize, what it redeems for and whether the code is valid. Staff can type a code, check it, and tap **Mark as redeemed**. The last letter of each code is a check letter, so typos show as invalid. In this mock, "redeemed" is only remembered on that device; a live campaign checks codes on the brand's own system.

## Prizes (demo brand "Maison Noël")
| Prize | Rarity | Odds | Reward |
|---|---|---|---|
| 🍬 Candy Cane | Common | 40% | Signature gift wrapping |
| 🔮 Snow Globe | Uncommon | 30% | Deluxe sample set |
| 🔔 Golden Bell | Rare | 18% | Personal engraving |
| 🌟 Crystal Star | Epic | 9% | Private styling appointment |
| 👑 Royal Crown | Legendary | 2.5% | Early access to the new collection |
| 💎 Midnight Diamond | Secret | 0.5% | Invitation to a private Christmas soirée |

The rewards are services and access, not discounts, because luxury brands avoid discounting. Change them in `prizes` in `config.js`.

## Email, leads and tracking
- The prize card shows the code masked (`NOEL-STAR-•••••`) until the visitor enters a valid email.
- **Live mode** (`CONFIG.endpoint` set): the email goes to the Apps Script backend, which makes the code on the server, saves it to the **Codes** and **Leads** sheets, emails it to the visitor, and only then sends it back to the game. `redeem.html` checks and redeems codes against the same sheet, so a code works on any device and can only be redeemed once.
- **Demo mode** (`endpoint` empty): the code is made in the browser after the email is entered, and **no email is sent**. The card says so.
- To go live, deploy `backend/Code.gs` as a Google Apps Script web app (setup steps are in the file), paste its `/exec` URL into `endpoint` in `config.js`, and set `VOUCHER_PAGE` in `Code.gs` to the live `redeem.html` address. Every play is also logged to an **Events** sheet, tagged with store and source.
- Every event is also pushed to `window.dataLayer`, so a brand's Google Tag Manager, GA4 or Meta Pixel can pick them up. The events are: `gift_session_start`, `gift_gift_opened`, `gift_prize_revealed`, `gift_code_copied`, `gift_email_submitted`, `gift_collection_complete` and `gift_odds_viewed`.
- Marketing consent is a separate, unticked box. That is what Singapore's PDPA and the GDPR expect.
- **Before a real campaign:** use live mode, so codes are made and checked on the server. Have a lawyer check the Grand Prize draw: in Singapore it falls under the trade-promotion class licence, which requires free entry and rules published before play.

## Sound
The round has its own music (`audio/music.mp3`, an ElevenLabs track), Santa voice lines and sound effects. Anything missing from `audio/manifest.json` falls back to built-in synth sounds, including a procedural music loop that adds layers as the score rises. To make them: `SANTA_VOICE_ID=<voice id> ./audio/make-audio.sh`. You need a Santa voice in your ElevenLabs "My Voices", and an API key with the Text to Speech and Sound Effects permissions.
