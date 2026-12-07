/**
 * Gift Magic backend: Google Apps Script web app.
 * - claim:  a visitor enters their email to unlock their prize. The server makes the reward code, saves it to the
 *           "Codes" sheet with the email, and emails it to them. The game only shows the code after this succeeds.
 * - check / redeem: the voucher page (redeem.html) checks a code and staff mark it redeemed. Works from any device.
 * - event:  game events (rounds, gifts opened, prizes, unlocks) go to the "Events" sheet, tagged with ?store= and ?src=.
 *
 * Set up (about 5 minutes):
 *  1. Create a Google Sheet (e.g. "Gift Magic – Maison Noël"). Extensions → Apps Script.
 *  2. Paste this whole file into Code.gs. Change BRAND, FROM_NAME, CODE_PREFIX and VOUCHER_PAGE below. Save.
 *  3. Run the function "setup" once (▶ Run) and allow access, so it can send email and write to the sheet.
 *  4. Deploy → New deployment → type "Web app". Execute as: Me. Who has access: Anyone. Deploy.
 *  5. Copy the web-app URL (ends in /exec) into `endpoint` in config.js.
 * Emails are sent from the Google account that deploys it (about 100 a day on a free account,
 * 1,500 a day on Workspace). For a real campaign, use the brand's own email service.
 */
const BRAND = 'Maison Noël';
const FROM_NAME = 'Maison Noël';
const CODE_PREFIX = 'NOEL';                 // must match codePrefix in config.js
const VALID_UNTIL = '31 Dec 2026';
const SITE = 'maisonnoel.example';
const MAX_CLAIMS_PER_EMAIL_PER_DAY = 10;    // raise or lower for the campaign (demo: generous, so it can be tested)
const VOUCHER_PAGE = '';                    // e.g. 'https://your-site.netlify.app/redeem.html' (links in emails only ever point here)
// Prize words inside codes, and what they redeem for. Keep in step with config.js.
const PRIZES = {
  CANE:  { name: 'Candy Cane',       tier: 'Common',    redeemFor: 'Signature gift wrapping',        reward: 'Complimentary signature gift wrapping on your next purchase.' },
  GLOBE: { name: 'Snow Globe',       tier: 'Uncommon',  redeemFor: 'Deluxe sample set',              reward: 'A deluxe sample set with your next purchase.' },
  BELL:  { name: 'Golden Bell',      tier: 'Rare',      redeemFor: 'Personal engraving',             reward: 'Complimentary personal engraving or monogramming on any piece.' },
  STAR:  { name: 'Crystal Star',     tier: 'Epic',      redeemFor: 'Private styling appointment',    reward: 'A 45-minute private styling appointment, with champagne.' },
  CROWN: { name: 'Royal Crown',      tier: 'Legendary', redeemFor: 'Early access + welcome gift',    reward: 'Early access to the new collection, plus a gift on arrival.' },
  GEM:   { name: 'Midnight Diamond', tier: 'Secret',    redeemFor: 'Private soirée invitation (+1)', reward: "An invitation for two to the Maison's private Christmas soirée." },
};
const PRIZE_IDS = { cane: 'CANE', globe: 'GLOBE', bell: 'BELL', star: 'STAR', crown: 'CROWN', diamond: 'GEM' };

function setup() {   // run once from the editor to grant permissions and create the sheets
  sheet_('Codes', CODE_HEADER); sheet_('Events', EVENT_HEADER); sheet_('Leads', LEAD_HEADER);
  MailApp.getRemainingDailyQuota();
}

function doPost(e) {
  try {
    const d = JSON.parse(e.postData.contents);
    if (d.type === 'event') { logEvent_(d); return json_({ ok: true }); }
    if (d.type === 'claim') return json_(claim_(d));
    if (d.type === 'redeem') return json_(redeem_(String(d.code || '')));
    return json_({ ok: false, error: 'unknown type' });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  }
}

function doGet(e) {
  const p = (e && e.parameter) || {};
  if (p.action === 'check') return json_(check_(String(p.code || '')));
  return json_({ ok: true, service: 'gift-magic' });
}

/* ---------- codes: PREFIX-PRIZE-XXXX + check letter (same scheme as config.js, so a typo is caught anywhere) */
const ALPHA = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
function checkLetter_(s) { let h = 7; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 99991; return ALPHA[h % ALPHA.length]; }
function makeCode_(word) {
  let r = ''; for (let i = 0; i < 4; i++) r += ALPHA[Math.floor(Math.random() * ALPHA.length)];
  const body = CODE_PREFIX + '-' + word + '-' + r; return body + checkLetter_(body);
}
function wellFormed_(c) {
  const m = c.match(/^([A-Z0-9]+)-([A-Z]+)-([A-Z0-9]{5})$/);
  return !!m && m[1] === CODE_PREFIX && !!PRIZES[m[2]] && checkLetter_(c.slice(0, -1)) === c.slice(-1);
}

const CODE_HEADER = ['Code', 'Created', 'Email', 'Prize', 'Tier', 'Redeem for', 'Score', 'Boost', 'Marketing opt-in', 'Store', 'Source', 'Session', 'Redeemed at'];
const LEAD_HEADER = ['Time', 'Email', 'Marketing opt-in', 'Prize', 'Tier', 'Code', 'Score', 'Collected', 'Collection complete', 'Store', 'Source', 'Session'];
const EVENT_HEADER = ['Time', 'Event', 'Prize', 'Tier', 'Score', 'Store', 'Source', 'Device', 'Input', 'Session'];

function claim_(d) {
  const email = String(d.email || '').trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || email.length > 120) return { ok: false, error: 'bad email' };
  const word = PRIZE_IDS[String(d.prizeId || '')];
  if (!word) return { ok: false, error: 'unknown prize' };
  const cache = CacheService.getScriptCache(), key = 'c:' + email, n = Number(cache.get(key) || 0);
  if (n >= MAX_CLAIMS_PER_EMAIL_PER_DAY) return { ok: false, error: 'limit' };
  cache.put(key, String(n + 1), 21600);
  const s = (v, max) => String(v == null ? '' : v).slice(0, max || 60);
  const pz = PRIZES[word], code = makeCode_(word);
  sheet_('Codes', CODE_HEADER).appendRow([code, new Date(), email, pz.name, pz.tier, pz.redeemFor, Number(d.score) || 0, Number(d.boost) || 0, !!d.marketingOptIn, s(d.store), s(d.src), s(d.session, 20), '']);
  sheet_('Leads', LEAD_HEADER).appendRow([new Date(), email, !!d.marketingOptIn, pz.name, pz.tier, code, Number(d.score) || 0, s((d.collected || []).join(' '), 120), !!d.collectionComplete, s(d.store), s(d.src), s(d.session, 20)]);
  let emailed = true;
  try { MailApp.sendEmail({ to: email, subject: `🎁 Your ${pz.name} from ${BRAND}: ${pz.redeemFor}`, name: FROM_NAME, htmlBody: emailHtml_(pz, code, !!d.collectionComplete) }); }
  catch (err) { emailed = false; }
  return { ok: true, code: code, emailed: emailed };
}

function findCode_(code) {
  const sh = sheet_('Codes', CODE_HEADER), last = sh.getLastRow();
  if (last < 2) return null;
  const codes = sh.getRange(2, 1, last - 1, 1).getValues();
  for (let i = 0; i < codes.length; i++) if (codes[i][0] === code) return { sh: sh, row: i + 2 };
  return null;
}
function check_(raw) {
  const code = raw.trim().toUpperCase().replace(/\s+/g, '');
  if (!wellFormed_(code)) return { ok: true, valid: false };
  const f = findCode_(code);
  if (!f) return { ok: true, valid: false, known: false };
  const row = f.sh.getRange(f.row, 1, 1, CODE_HEADER.length).getValues()[0];
  const at = row[12];
  return { ok: true, valid: true, code: code, word: code.split('-')[1], redeemed: !!at, redeemedAt: at ? new Date(at).toISOString() : '' };
}
function redeem_(raw) {
  const lock = LockService.getScriptLock(); lock.waitLock(5000);
  try {
    const c = check_(raw);
    if (!c.valid) return { ok: false, error: 'invalid' };
    if (c.redeemed) return { ok: false, error: 'already', redeemedAt: c.redeemedAt };
    const f = findCode_(c.code), now = new Date();
    f.sh.getRange(f.row, 13).setValue(now);
    logEvent_({ event: 'code_redeemed', prize: c.word, session: '' });
    return { ok: true, redeemedAt: now.toISOString() };
  } finally { lock.releaseLock(); }
}

function logEvent_(d) {
  const s = (v, max) => String(v == null ? '' : v).slice(0, max || 60);
  sheet_('Events', EVENT_HEADER).appendRow([new Date(), s(d.event), s(d.prize), s(d.tier), s(d.score), s(d.store), s(d.src), s(d.device), s(d.input), s(d.session, 20)]);
}

function emailHtml_(pz, code, complete) {
  const esc = v => String(v == null ? '' : v).slice(0, 200).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  return `<div style="font-family:Georgia,serif;background:#0b0b12;color:#f7f3ea;padding:36px 28px;text-align:center">
    <div style="letter-spacing:.35em;font-size:12px;color:#f3cf7a;text-transform:uppercase">${esc(BRAND)}</div>
    <h1 style="font-weight:normal;font-size:30px;margin:16px 0 6px">${esc(pz.name)}</h1>
    <div style="font-family:Arial,sans-serif;font-size:12px;letter-spacing:.2em;text-transform:uppercase;color:#f3cf7a">${esc(pz.tier)}</div>
    <p style="font-family:Arial,sans-serif;font-size:15px;line-height:1.5;color:#d8d2c4;margin:18px auto;max-width:420px">${esc(pz.reward)}</p>
    <p style="font-family:Arial,sans-serif;font-size:13px;letter-spacing:.18em;text-transform:uppercase;color:#f3cf7a;margin:0 0 6px">Redeem for</p>
    <p style="font-family:Arial,sans-serif;font-size:17px;font-weight:bold;margin:0 0 16px">${esc(pz.redeemFor)}</p>
    <div style="display:inline-block;border:1px dashed #f3cf7a;border-radius:12px;padding:14px 22px;font:700 22px monospace;letter-spacing:.08em">${esc(code)}</div>
    <p style="font-family:Arial,sans-serif;font-size:13px;color:#a8a290;margin-top:18px;line-height:1.5">In store: show this email at any counter before you pay.<br>Online: enter the code at checkout on ${esc(SITE)}.<br>One use per code. Valid until ${esc(VALID_UNTIL)}.</p>
    ${VOUCHER_PAGE ? `<p><a href="${esc(VOUCHER_PAGE + '?code=' + encodeURIComponent(code))}" style="font-family:Arial,sans-serif;color:#f3cf7a">Open my voucher</a></p>` : ''}
    ${complete ? '<p style="font-family:Arial,sans-serif;font-size:14px;color:#f3cf7a">🏆 Collection complete: you are entered into the Grand Prize draw.</p>' : ''}
  </div>`;
}

function sheet_(name, header) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(name);
  if (!sh) { sh = ss.insertSheet(name); sh.appendRow(header); sh.setFrozenRows(1); }
  return sh;
}

function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
