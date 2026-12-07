/* Gift Magic brand settings: shared by the game (index.html) and the voucher / redeem page (redeem.html).
   White-label a new brand by editing this one file. */
window.GIFT_CONFIG = {
  brand: 'Maison Noël',                 // shown on the start screen, HUD, voucher and emails
  site: 'maisonnoel.example',           // mock online shop shown in the redeem steps
  codePrefix: 'NOEL',
  endpoint: '',                         // Google Apps Script web-app URL (see backend/Code.gs). Empty = demo mode: nothing is sent
  boxColor: [0.78, 0.05, 0.13],         // gift box (RGB 0-1)
  ribbonColor: [1.0, 0.8, 0.42],        // ribbon + bow
  maxGifts: 0,                          // gifts per visitor per day, 0 = unlimited
  collectGoal: 5,
  grandPrize: 'a limited-edition holiday trunk',
  validUntil: '31 Dec 2026',
  howToRedeem: [
    'In store: show this voucher at any counter before you pay.',
    'Online: enter the code in the promo box at checkout on {site}.',
    'One use per code. Valid until {validUntil}.',
  ],
  // code: the word inside every voucher code, e.g. NOEL-CROWN-7KQ2X (it tells staff what the code is for)
  prizes: [
    { id: 'cane',    code: 'CANE',  name: 'Candy Cane',       icon: '🍬', tier: 'Common',    odds: 40,  redeemFor: 'Signature gift wrapping',
      reward: 'Complimentary signature gift wrapping on your next purchase.' },
    { id: 'globe',   code: 'GLOBE', name: 'Snow Globe',       icon: '🔮', tier: 'Uncommon',  odds: 30,  redeemFor: 'Deluxe sample set',
      reward: 'A deluxe sample set with your next purchase.' },
    { id: 'bell',    code: 'BELL',  name: 'Golden Bell',      icon: '🔔', tier: 'Rare',      odds: 18,  redeemFor: 'Personal engraving',
      reward: 'Complimentary personal engraving or monogramming on any piece.' },
    { id: 'star',    code: 'STAR',  name: 'Crystal Star',     icon: '🌟', tier: 'Epic',      odds: 9,   redeemFor: 'Private styling appointment',
      reward: 'A 45-minute private styling appointment, with champagne.' },
    { id: 'crown',   code: 'CROWN', name: 'Royal Crown',      icon: '👑', tier: 'Legendary', odds: 2.5, redeemFor: 'Early access + welcome gift',
      reward: 'Early access to the new collection, plus a gift on arrival.' },
    { id: 'diamond', code: 'GEM',   name: 'Midnight Diamond', icon: '💎', tier: 'Secret',    odds: 0.5, redeemFor: 'Private soirée invitation (+1)',
      reward: "An invitation for two to the Maison's private Christmas soirée.", secret: true },
  ],
};
window.GIFT_TIERS = {
  Common:    { css: '#dfe6ee', rgb: [0.85, 0.9, 0.97] },
  Uncommon:  { css: '#6ee7c8', rgb: [0.4, 0.95, 0.78] },
  Rare:      { css: '#6aa8ff', rgb: [0.42, 0.65, 1.0] },
  Epic:      { css: '#c58cff', rgb: [0.78, 0.55, 1.0] },
  Legendary: { css: '#ffc94a', rgb: [1.0, 0.8, 0.3] },
  Secret:    { css: '#ff7ac2', rgb: [1.0, 0.5, 0.8] },
};
/* Voucher codes: PREFIX-PRIZE-XXXX + 1 check letter, so the redeem page can tell a real code from a typo
   without a server. (Mock only: a real campaign should issue and track codes on a server.) */
window.GIFT_CODES = (() => {
  const A = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  const check = s => { let h = 7; for (const ch of s) h = (h * 31 + ch.charCodeAt(0)) % 99991; return A[h % A.length]; };
  return {
    make(prize) {
      const cfg = window.GIFT_CONFIG, rnd = crypto.getRandomValues(new Uint32Array(4));
      const body = `${cfg.codePrefix}-${prize.code}-${[...rnd].map(v => A[v % A.length]).join('')}`;
      return body + check(body);
    },
    read(code) {
      const cfg = window.GIFT_CONFIG, c = String(code || '').trim().toUpperCase().replace(/\s+/g, '');
      const m = c.match(/^([A-Z0-9]+)-([A-Z]+)-([A-Z0-9]{5})$/);
      if (!m || m[1] !== cfg.codePrefix) return { ok: false, code: c };
      const prize = cfg.prizes.find(p => p.code === m[2]);
      const body = c.slice(0, -1);
      return { ok: !!prize && check(body) === c.slice(-1), prize, code: c };
    },
  };
})();
