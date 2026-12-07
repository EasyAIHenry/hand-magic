# Gift Magic

A branded holiday game for laptops, phones and tablets. A glowing gift box appears. The visitor pinches the ribbon with both hands and pulls it open. A magic platform rises, and they twirl one finger to summon a prize. There are 5 prizes to collect, plus a secret one, each with a different rarity. Every prize carries a reward code the visitor can email to themselves. Collecting all 5 enters them into a Grand Prize draw.

It is a static site (`index.html` for the game, `redeem.html` for the voucher, `config.js` for the brand settings) and runs in Chrome, Safari, Edge and Firefox, on desktop and mobile, in portrait or landscape. Hand tracking (Google MediaPipe) runs on the device and no video is uploaded. On a phone held in one hand, the same game plays with touch: swipe outward to pull the ribbon, then draw circles to twirl.

## Run it
- **Mac:** double-click `Start Gift Magic (Mac).command` in the repo folder. It opens http://localhost:8765/gift/index.html.
- **Manual:** `cd ~/Code/hand-magic && python3 -m http.server 8000`, then open http://localhost:8000/gift/
- **Phones and other people's devices:** the camera needs **HTTPS**, so host the `gift` folder (Netlify, Vercel, GitHub Pages or the brand's site). Opening it from a plain `http://` address only works on the computer serving it.

## How to play
| Step | Camera | Touch / mouse | Key |
|---|---|---|---|
| Open the gift | 🤏🤏 pinch with both hands, pull apart | swipe outward, or spread two fingers | `Space` |
| Summon the prize | ☝️ twirl one finger (about 2 circles) | draw circles on the screen | `Space` |
| Next gift | | **Open another gift** button | `Space` |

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
- The game always works without a backend. With `CONFIG.endpoint` empty (demo mode), the email form says the address was saved but **nothing is sent**.
- To send real emails and collect data, deploy `backend/Code.gs` as a Google Apps Script web app (setup steps are in the file), then paste its URL into `endpoint` in `config.js`, and set `VOUCHER_PAGE` in `Code.gs` to the live `redeem.html` address. Each email is saved to a **Leads** sheet and the visitor is emailed their code. Every play is logged to an **Events** sheet, tagged with store and source.
- Every event is also pushed to `window.dataLayer`, so a brand's Google Tag Manager, GA4 or Meta Pixel can pick them up. The events are: `gift_session_start`, `gift_gift_opened`, `gift_prize_revealed`, `gift_code_copied`, `gift_email_submitted`, `gift_collection_complete` and `gift_odds_viewed`.
- Marketing consent is a separate, unticked box. That is what Singapore's PDPA and the GDPR expect.
- **Before a real campaign:** codes are currently made in the browser. For real rewards, make them on the server, or check them against a list at redemption. Have a lawyer check the Grand Prize draw: in Singapore it falls under the trade-promotion class licence, which requires free entry and rules published before play.

## Sound
The game plays ElevenLabs files from `audio/` if they exist, and falls back to built-in synth sounds otherwise. To make them: `SANTA_VOICE_ID=<voice id> ./audio/make-audio.sh`. You need a Santa voice in your ElevenLabs "My Voices", and an API key with the Text to Speech and Sound Effects permissions.
