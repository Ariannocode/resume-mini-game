import { escapeHtml } from '../config/security.js';

export function renderOgCardSvg(profile, lang = 'en') {
  const isFa = lang === 'fa';
  const name = escapeHtml(isFa ? profile.display_name_fa : profile.display_name_en);
  const headline = escapeHtml(isFa ? profile.headline_fa : profile.headline_en);
  const dirAttr = isFa ? 'rtl' : 'ltr';

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="#0D1117"/>
  <rect x="28" y="28" width="1144" height="574" fill="#161E2E" stroke="#2EE6D6" stroke-width="4"/>
  <rect x="44" y="44" width="1112" height="542" fill="#090D14" stroke="#2E3D59" stroke-width="2"/>
  <!-- Pixel Grid Accents -->
  <rect x="72" y="72" width="16" height="16" fill="#2EE6D6"/>
  <rect x="96" y="72" width="16" height="16" fill="#34D399"/>
  <rect x="120" y="72" width="16" height="16" fill="#FFB020"/>
  <!-- Pixel Server Turret Emblem -->
  <g transform="translate(880, 175) scale(12)">
    <rect x="4" y="1" width="8" height="2" fill="#2EE6D6"/>
    <rect x="2" y="3" width="12" height="4" fill="#1E293B"/>
    <rect x="1" y="7" width="14" height="6" fill="#2E3D59"/>
    <rect x="3" y="9" width="2" height="2" fill="#34D399"/>
    <rect x="7" y="9" width="2" height="2" fill="#2EE6D6"/>
    <rect x="11" y="9" width="2" height="2" fill="#FFB020"/>
    <rect x="0" y="13" width="16" height="2" fill="#4B638E"/>
  </g>
  <text x="80" y="150" fill="#2EE6D6" font-family="monospace" font-size="24" font-weight="bold">PACKET HERO // DEVELOPER PORTFOLIO</text>
  <text x="${isFa ? 820 : 80}" y="275" direction="${dirAttr}" text-anchor="${isFa ? 'end' : 'start'}" fill="#EBF1F8" font-family="sans-serif" font-size="60" font-weight="bold">${name}</text>
  <text x="${isFa ? 820 : 80}" y="345" direction="${dirAttr}" text-anchor="${isFa ? 'end' : 'start'}" fill="#8D9DB6" font-family="sans-serif" font-size="30">${headline}</text>
  <rect x="80" y="430" width="280" height="54" fill="#161E2E" stroke="#34D399" stroke-width="3"/>
  <text x="106" y="465" fill="#34D399" font-family="monospace" font-size="22" font-weight="bold">STATUS: 200 OK</text>
  <rect x="384" y="430" width="320" height="54" fill="#161E2E" stroke="#FFB020" stroke-width="3"/>
  <text x="410" y="465" fill="#FFB020" font-family="monospace" font-size="22" font-weight="bold">ARCADE: PACKET HERO</text>
</svg>`;
}
