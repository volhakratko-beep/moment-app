// Drawings
export const G = '#0B4A35';
export const hills = (sunY) => `<circle cx="256" cy="${sunY}" r="30" fill="#F2B661"/>
  <path d="M0 96C60 58 120 66 180 88S290 104 342 74V150H0Z" fill="#A9C9AE"/>
  <path d="M0 118C70 92 130 122 200 114S300 92 342 104V150H0Z" fill="#5E9C7E"/>
  <path d="M0 140C80 116 190 146 342 124V150H0Z" fill="${G}"/>`;
export const pic = (inner, bg='#FBE6CB') => `<svg viewBox="0 0 342 140" aria-hidden="true"><rect width="342" height="150" fill="${bg}"/>${inner}</svg>`;
export const ART = {
  bowl:`<g fill="none" stroke="#D9A066" stroke-width="5" stroke-linecap="round"><path d="M148 48q-8-9 0-18t0-16M172 48q-8-9 0-18t0-16M196 48q-8-9 0-18t0-16"/></g>
    <ellipse cx="171" cy="124" rx="96" ry="7" fill="#E9CDA6"/><path d="M95 64H247C247 102 215 122 171 122S95 102 95 64Z" fill="${G}"/><path d="M200 119C229 112 247 94 247 64H226C226 92 217 108 200 119Z" fill="#083a2a"/><ellipse cx="171" cy="64" rx="76" ry="11" fill="#FFF8EC"/><ellipse cx="171" cy="66" rx="62" ry="7" fill="#F3DDB8"/>`,
  egg:`<ellipse cx="171" cy="124" rx="110" ry="7" fill="#E9CDA6"/><path d="M84 54h70l-9 62q-1 6-7 6h-38q-6 0-7-6Z" fill="#fff"/><path d="M87 76h64l-3 24H90Z" fill="#5E9C7E"/><rect x="79" y="46" width="80" height="12" rx="6" fill="${G}"/>
    <path d="M222 28c22 0 36 34 36 58s-14 37-36 37-36-13-36-37 14-58 36-58Z" fill="#fff"/><circle cx="222" cy="88" r="20" fill="#F2B661"/><circle cx="216" cy="82" r="5" fill="#FAD79F"/>`,
  path:hills(42)+`<path d="M150 150C150 132 214 130 196 116S158 104 186 93" fill="none" stroke="#FFF3DC" stroke-width="9" stroke-linecap="round"/><path d="M66 112V84" stroke="#083a2a" stroke-width="5"/><circle cx="66" cy="70" r="21" fill="${G}"/><path d="M288 104V84" stroke="#083a2a" stroke-width="5"/><circle cx="288" cy="74" r="15" fill="${G}"/>`,
  sun:hills(38),
  glass:`<ellipse cx="171" cy="126" rx="80" ry="7" fill="#E9CDA6"/><path d="M132 26h78l-9 98h-60Z" fill="#fff"/><path d="M135.500 58h71l-6 66h-59Z" fill="#8CC3CF"/><path d="M190 58h16.500l-6 66h-16Z" fill="#6FAAB8"/><path d="M132 26h78l-9 98h-60Z" fill="none" stroke="${G}" stroke-width="4" stroke-linejoin="round"/><path d="M214 14 188 92" stroke="#D9A066" stroke-width="6" stroke-linecap="round"/>`,
  moon:`<rect width="342" height="150" fill="#24584A"/><circle cx="238" cy="48" r="28" fill="#F7E3B5"/><circle cx="250" cy="40" r="24" fill="#24584A"/><g fill="#F7E3B5"><circle cx="70" cy="34" r="2.500"/><circle cx="124" cy="22" r="2"/><circle cx="168" cy="52" r="2.500"/><circle cx="296" cy="26" r="2"/></g><path d="M0 104C60 74 130 84 190 98S300 104 342 84V150H0Z" fill="#5E9C7E"/><path d="M0 126C90 104 190 134 342 112V150H0Z" fill="${G}"/>`,
};
export const ICON = {
  back:'<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 12H4M11 5l-7 7 7 7"/></svg>',
  today:'<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M18.7 5.3l-1.4 1.4M6.7 17.3l-1.4 1.4"/></svg>',
  trends:'<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 17l5-6 5 4 8-9M3 21h18"/></svg>',
  leaf:'<svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 19C3 9 10 4 20 4c1 10-5 17-15 15Z" fill="#5E9C7E"/><path d="M4 21 14 10" stroke="#0B4A35" stroke-width="2" stroke-linecap="round"/></svg>',
  cal:'<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#0B4A35" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15.5" rx="4" fill="#fff"/><path d="M4 10h16M8 3v4M16 3v4"/></svg>',
};
/* One small picture per answer, drawn from its level 0-4 */
export function glyph(id, n) {
  const s = `fill="none" stroke="${G}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"`;
  let d;
  if (id === 'nausea') { const c = 29 - n * 3.5;
    d = `<circle cx="20" cy="20" r="17" fill="${['#CFE5CF','#E0E8C0','#F6E3B0','#F5CFA0','#EDB495'][n]}"/><path d="M12.5 ${25 + n * .6}Q20 ${c + 4} 27.5 ${25 + n * .6}" ${s}/><circle cx="14" cy="16.5" r="2.1" fill="${G}"/><circle cx="26" cy="16.5" r="2.1" fill="${G}"/>`; }
  if (id === 'appetite') d = `<circle cx="20" cy="20" r="16.5" fill="#fff" stroke="${G}" stroke-width="2.4"/><circle cx="20" cy="20" r="${[2, 4.5, 7, 9.5, 12][n]}" fill="#F2B661"/>`;
  if (id === 'energy') d = `<rect x="3" y="11" width="31" height="18" rx="5" fill="#fff" stroke="${G}" stroke-width="2.4"/><path d="M37.5 17v6" ${s}/><rect x="6.5" y="14.5" width="${[3, 8, 13, 18.5, 24][n]}" height="11" rx="2" fill="#5E9C7E"/>`;
  if (id === 'water') { const y = 33 - n * 6;
    d = `<path d="M9 5h22l-3 30H12Z" fill="#fff"/>${n ? `<path d="M${9 + (y - 5) / 10} ${y}H${31 - (y - 5) / 10}L28 35H12Z" fill="#8CC3CF"/>` : ''}<path d="M9 5h22l-3 30H12Z" ${s}/>`; }
  return `<svg width="40" height="40" viewBox="0 0 40 40" aria-hidden="true">${d}</svg>`;
}

