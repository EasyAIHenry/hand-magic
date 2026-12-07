/**
 * Gift Magic backend: Google Apps Script web app.
 * - Saves every email (lead) to a "Leads" sheet and emails the visitor their prize code.
 * - Saves game events (sessions, gifts opened, prizes, code copies) to an "Events" sheet,
 *   with the ?store= and ?src= tags from the game link, so each store / QR code / channel can be measured.
 *
 * Set up (about 5 minutes):
 *  1. Create a Google Sheet (e.g. "Gift Magic – Maison Noël"). Extensions → Apps Script.
 *  2. Paste this whole file into Code.gs. Change BRAND and FROM_NAME below. Save.
 *  3. Deploy → New deployment → type "Web app". Execute as: Me. Who has access: Anyone. Deploy, allow access.
 *  4. Copy the web-app URL (ends in /exec) into CONFIG.endpoint at the top of gift/index.html.
 * Emails are sent from the Google account that deploys it (Gmail limit: about 100/day on a free account,
 * 1,500/day on Workspace). For a real campaign, swap MailApp for the brand's email service.
 */
const BRAND = 'Maison Noël';
const FROM_NAME = 'Maison Noël';
const MAX_EMAILS_PER_ADDRESS_PER_DAY = 5;
const VOUCHER_PAGE = '';   // e.g. 'https://your-site.netlify.app/redeem.html' (links in emails only ever point here)

function doPost(e) {
  try {
    const d = JSON.parse(e.postData.contents);
    if (d.type === 'event') { logEvent_(d); return json_({ ok: true }); }
    if (d.type === 'lead') return json_(saveLead_(d));
    return json_({ ok: false, error: 'unknown type' });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  }
}

function doGet() { return json_({ ok: true, service: 'gift-magic' }); }

function saveLead_(d) {
  const email = String(d.email || '').trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || email.length > 120) return { ok: false, error: 'bad email' };
  const cache = CacheService.getScriptCache(), key = 'n:' + email, n = Number(cache.get(key) || 0);
  if (n >= MAX_EMAILS_PER_ADDRESS_PER_DAY) return { ok: false, error: 'limit' };
  cache.put(key, String(n + 1), 21600);
  const s = (v, max) => String(v == null ? '' : v).slice(0, max || 120);
  sheet_('Leads', ['Time', 'Email', 'Marketing opt-in', 'Prize', 'Tier', 'Code', 'Collected', 'Collection complete', 'Gifts opened', 'Store', 'Source', 'Session'])
    .appendRow([new Date(), email, !!d.marketingOptIn, s(d.prize), s(d.tier), s(d.code, 40), s((d.collected || []).join(' ')), !!d.collectionComplete, Number(d.giftsOpened) || 0, s(d.store), s(d.src), s(d.session, 20)]);
  MailApp.sendEmail({ to: email, subject: `🎁 Your ${s(d.prize)} from ${BRAND}`, name: FROM_NAME, htmlBody: emailHtml_(d) });
  return { ok: true };
}

function logEvent_(d) {
  const s = (v, max) => String(v == null ? '' : v).slice(0, max || 60);
  sheet_('Events', ['Time', 'Event', 'Prize', 'Tier', 'Store', 'Source', 'Device', 'Input', 'Session'])
    .appendRow([new Date(), s(d.event), s(d.prize), s(d.tier), s(d.store), s(d.src), s(d.device), s(d.input), s(d.session, 20)]);
}

function emailHtml_(d) {
  const esc = v => String(v == null ? '' : v).slice(0, 200).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  return `<div style="font-family:Georgia,serif;background:#0b0b12;color:#f7f3ea;padding:36px 28px;text-align:center">
    <div style="letter-spacing:.35em;font-size:12px;color:#f3cf7a;text-transform:uppercase">${esc(BRAND)}</div>
    <h1 style="font-weight:normal;font-size:30px;margin:16px 0 6px">${esc(d.prize)}</h1>
    <div style="font-family:Arial,sans-serif;font-size:12px;letter-spacing:.2em;text-transform:uppercase;color:#f3cf7a">${esc(d.tier)}</div>
    <p style="font-family:Arial,sans-serif;font-size:15px;line-height:1.5;color:#d8d2c4;margin:18px auto;max-width:420px">${esc(d.reward)}</p>
    <p style="font-family:Arial,sans-serif;font-size:13px;letter-spacing:.18em;text-transform:uppercase;color:#f3cf7a;margin:0 0 6px">Redeem for</p>
    <p style="font-family:Arial,sans-serif;font-size:17px;font-weight:bold;margin:0 0 16px">${esc(d.redeemFor)}</p>
    <div style="display:inline-block;border:1px dashed #f3cf7a;border-radius:12px;padding:14px 22px;font:700 22px monospace;letter-spacing:.08em">${esc(d.code)}</div>
    <p style="font-family:Arial,sans-serif;font-size:13px;color:#a8a290;margin-top:18px">In store: show this email at the counter before you pay. Online: enter the code at checkout. One use per code, valid until ${esc(d.validUntil)}.</p>
    ${VOUCHER_PAGE ? `<p><a href="${esc(VOUCHER_PAGE + '?code=' + encodeURIComponent(String(d.code || '').slice(0, 40)))}" style="font-family:Arial,sans-serif;color:#f3cf7a">Open my voucher</a></p>` : ''}
    ${d.collectionComplete ? '<p style="font-family:Arial,sans-serif;font-size:14px;color:#f3cf7a">🏆 Collection complete: you are entered into the Grand Prize draw.</p>' : ''}
  </div>`;
}

function sheet_(name, header) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(name);
  if (!sh) { sh = ss.insertSheet(name); sh.appendRow(header); sh.setFrozenRows(1); }
  return sh;
}

function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
