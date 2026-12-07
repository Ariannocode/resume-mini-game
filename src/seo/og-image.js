import { SITE_CONFIG, THEME_PALETTES } from '../../site.config.js';
import { escapeHtml } from '../config/security.js';

export function renderOgCardSvg(profile, lang = 'en') {
  const isFa = lang === 'fa';
  const name = escapeHtml(isFa ? profile.display_name_fa : profile.display_name_en);
  const headline = escapeHtml(isFa ? profile.headline_fa : profile.headline_en);
  const dirAttr = isFa ? 'rtl' : 'ltr';
  const themeKey = SITE_CONFIG.themes.includes(profile?.active_theme)
    ? profile.active_theme
    : SITE_CONFIG.defaultTheme;
  const pal = THEME_PALETTES[themeKey] || THEME_PALETTES.cyber;

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="${pal.bg}"/>
  <rect x="28" y="28" width="1144" height="574" fill="${pal.surface}" stroke="${pal.primary}" stroke-width="4"/>
  <rect x="44" y="44" width="1112" height="542" fill="${pal.bg}" stroke="${pal.border}" stroke-width="2"/>
  <!-- Pixel Grid Accents -->
  <rect x="72" y="72" width="16" height="16" fill="${pal.primary}"/>
  <rect x="96" y="72" width="16" height="16" fill="${pal.secondary}"/>
  <rect x="120" y="72" width="16" height="16" fill="${pal.danger}"/>
  <!-- Pixel </> Emblem -->
  <g transform="translate(860, 170) scale(14)">
    <rect x="0" y="0" width="16" height="16" fill="${pal.surface}"/>
    <rect x="4" y="4" width="2" height="2" fill="${pal.primary}"/>
    <rect x="2" y="6" width="2" height="2" fill="${pal.primary}"/>
    <rect x="0" y="8" width="2" height="2" fill="${pal.primary}"/>
    <rect x="2" y="10" width="2" height="2" fill="${pal.primary}"/>
    <rect x="4" y="12" width="2" height="2" fill="${pal.primary}"/>
    <rect x="8" y="3" width="2" height="2" fill="${pal.secondary}"/>
    <rect x="7" y="5" width="2" height="3" fill="${pal.secondary}"/>
    <rect x="6" y="8" width="2" height="3" fill="${pal.secondary}"/>
    <rect x="5" y="11" width="2" height="2" fill="${pal.secondary}"/>
    <rect x="10" y="4" width="2" height="2" fill="${pal.primary}"/>
    <rect x="12" y="6" width="2" height="2" fill="${pal.primary}"/>
    <rect x="14" y="8" width="2" height="2" fill="${pal.primary}"/>
    <rect x="12" y="10" width="2" height="2" fill="${pal.primary}"/>
    <rect x="10" y="12" width="2" height="2" fill="${pal.primary}"/>
  </g>
  <text x="80" y="150" fill="${pal.secondary}" font-family="monospace" font-size="24" font-weight="bold">BUG NINJA // DEVELOPER PORTFOLIO</text>
  <text x="${isFa ? 820 : 80}" y="275" direction="${dirAttr}" text-anchor="${isFa ? 'end' : 'start'}" fill="${pal.ink}" font-family="sans-serif" font-size="60" font-weight="bold">${name}</text>
  <text x="${isFa ? 820 : 80}" y="345" direction="${dirAttr}" text-anchor="${isFa ? 'end' : 'start'}" fill="${pal.muted}" font-family="sans-serif" font-size="30">${headline}</text>
  <rect x="80" y="430" width="280" height="54" fill="${pal.surface}" stroke="${pal.primary}" stroke-width="3"/>
  <text x="106" y="465" fill="${pal.primary}" font-family="monospace" font-size="22" font-weight="bold">STATUS: 200 OK</text>
  <rect x="384" y="430" width="330" height="54" fill="${pal.surface}" stroke="${pal.danger}" stroke-width="3"/>
  <text x="410" y="465" fill="${pal.danger}" font-family="monospace" font-size="22" font-weight="bold">ARCADE: BUG NINJA</text>
  <!-- Mini Pixel Red Bug Badge -->
  <g transform="translate(744, 433) scale(3)">
    <rect x="3" y="0" width="1" height="1" fill="${pal.danger}"/>
    <rect x="12" y="0" width="1" height="1" fill="${pal.danger}"/>
    <rect x="4" y="1" width="1" height="1" fill="${pal.danger}"/>
    <rect x="11" y="1" width="1" height="1" fill="${pal.danger}"/>
    <rect x="5" y="2" width="6" height="1" fill="${pal.danger}"/>
    <rect x="4" y="3" width="8" height="1" fill="${pal.danger}"/>
    <rect x="2" y="4" width="12" height="1" fill="${pal.danger}"/>
    <rect x="4" y="4" width="2" height="1" fill="#7F1D1D"/>
    <rect x="10" y="4" width="2" height="1" fill="#7F1D1D"/>
    <rect x="1" y="5" width="14" height="1" fill="${pal.danger}"/>
    <rect x="4" y="5" width="2" height="1" fill="${pal.ink}"/>
    <rect x="10" y="5" width="2" height="1" fill="${pal.ink}"/>
    <rect x="1" y="6" width="14" height="4" fill="${pal.danger}"/>
    <rect x="3" y="10" width="10" height="2" fill="${pal.danger}"/>
    <rect x="1" y="12" width="2" height="1" fill="${pal.danger}"/>
    <rect x="5" y="12" width="2" height="1" fill="${pal.danger}"/>
    <rect x="9" y="12" width="2" height="1" fill="${pal.danger}"/>
    <rect x="13" y="12" width="2" height="1" fill="${pal.danger}"/>
  </g>
  <text x="80" y="542" fill="${pal.muted}" font-family="monospace" font-size="20">EDGE SSR // BILINGUAL FA + EN // SLASH THE BUGS</text>
</svg>`;
}
