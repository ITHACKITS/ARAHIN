/* ==========================================================================
   ARAHIN Official Brand Assets — Logo "Tumpuk" & 14 GSM Wayfinding Symbols
   Strictly derived from docs/brand/logo/ and docs/brand/simbol/ + Figma GSM
   - Zero border-radius, slightly irregular cut plates, bold Kertas (#F4EDE0)
     foreground, max 1 Kunyit (#F0B232) accent.
   - Plate rules: Biru Lorong (#22468C) for all facilities, Bata (#D2532B)
     ONLY for Tujuan, Daun (#276B3B) ONLY for Keluar Darurat.
   ========================================================================== */

window.ARAHIN_ICONS = {
  // Official Lockup Terang (for Biru Lorong / Biru 900 headers)
  lockupTerang: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 376 120" width="116" height="37" role="img" aria-label="ARAHIN">
    <path fill="#F4EDE0" d="M10.6 80.4 L84.8 79.2 L85.6 107 L10 107.6 Z"/>
    <path fill="#D2532B" d="M38.4 54.6 L108.2 55.6 L107.4 80.6 L37.8 80.2 Z"/>
    <path fill="#F0B232" d="M22.8 31.6 L70.2 29.4 L70.8 55.2 L23.2 55 Z"/>
    <rect x="88" y="47.6" width="10" height="8.4" fill="#D2532B"/>
    <path d="M60 29.8 V13.8 M60 15.4 L72 17.6 M64 16.1 L63.8 12.4 M68 16.8 L67.8 13.6" stroke="#F4EDE0" stroke-width="2" stroke-linecap="round" fill="none"/>
    <path fill="#22468C" d="M40.6 55.4 L40.6 45.6 C40.6 40.4 43.2 37.6 46.8 37.6 C50.4 37.6 53 40.4 53 45.6 L53 55.4 Z"/>
    <path d="M20 96 H74 V68 H46.8 V54" stroke="#22468C" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
    <circle cx="20" cy="96" r="3.6" fill="#22468C"/>
    <g transform="translate(134 40) scale(0.07956104252400549)">
      <path fill="#F4EDE0" d="M14 729H193L202 615H281L290 729H468L369 0H112ZM226 324 237 144H244L257 324L270 484H213Z M525 729H704V468H718L782 729H972L877 418C929 381 962 316 962 232C962 90 888 0 758 0H525ZM721 148C754 148 775 168 775 210V256C775 298 758 324 721 324H704V148Z M1008 729H1187L1196 615H1275L1284 729H1462L1363 0H1106ZM1220 324 1231 144H1238L1251 324L1264 484H1207Z M1519 729H1698V438H1770V729H1949V0H1770V290H1698V0H1519Z"/>
      <g transform="translate(2012 0)">
        <path fill="#F0B232" d="M25 729H376V581H290V148H376V0H25V148H111V581H25Z M444 729H611V387H616L625 433L689 729H894V0H727V353H722L709 295L646 0H444Z"/>
      </g>
    </g>
  </svg>`,

  // Official Lockup Utama (for Kertas / Putih surfaces)
  lockupUtama: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 376 120" width="116" height="37" role="img" aria-label="ARAHIN">
    <path fill="#22468C" d="M10.6 80.4 L84.8 79.2 L85.6 107 L10 107.6 Z"/>
    <path fill="#D2532B" d="M38.4 54.6 L108.2 55.6 L107.4 80.6 L37.8 80.2 Z"/>
    <path fill="#F0B232" d="M22.8 31.6 L70.2 29.4 L70.8 55.2 L23.2 55 Z"/>
    <rect x="88" y="47.6" width="10" height="8.4" fill="#D2532B"/>
    <path d="M60 29.8 V13.8 M60 15.4 L72 17.6 M64 16.1 L63.8 12.4 M68 16.8 L67.8 13.6" stroke="#22468C" stroke-width="2" stroke-linecap="round" fill="none"/>
    <path fill="#F4EDE0" d="M40.6 55.4 L40.6 45.6 C40.6 40.4 43.2 37.6 46.8 37.6 C50.4 37.6 53 40.4 53 45.6 L53 55.4 Z"/>
    <path d="M20 96 H74 V68 H46.8 V54" stroke="#F4EDE0" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
    <circle cx="20" cy="96" r="3.6" fill="#F4EDE0"/>
    <g transform="translate(134 40) scale(0.07956104252400549)">
      <path fill="#22468C" d="M14 729H193L202 615H281L290 729H468L369 0H112ZM226 324 237 144H244L257 324L270 484H213Z M525 729H704V468H718L782 729H972L877 418C929 381 962 316 962 232C962 90 888 0 758 0H525ZM721 148C754 148 775 168 775 210V256C775 298 758 324 721 324H704V148Z M1008 729H1187L1196 615H1275L1284 729H1462L1363 0H1106ZM1220 324 1231 144H1238L1251 324L1264 484H1207Z M1519 729H1698V438H1770V729H1949V0H1770V290H1698V0H1519Z"/>
      <g transform="translate(2012 0)">
        <path fill="#D2532B" d="M25 729H376V581H290V148H376V0H25V148H111V581H25Z M444 729H611V387H616L625 433L689 729H894V0H727V353H722L709 295L646 0H444Z"/>
      </g>
    </g>
  </svg>`,

  // Official Tumpuk Mark Only
  logoTumpuk: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="32" height="32" role="img" aria-label="Logo Tumpuk ARAHIN">
    <path fill="#22468C" d="M10.6 80.4 L84.8 79.2 L85.6 107 L10 107.6 Z"/>
    <path fill="#D2532B" d="M38.4 54.6 L108.2 55.6 L107.4 80.6 L37.8 80.2 Z"/>
    <path fill="#F0B232" d="M22.8 31.6 L70.2 29.4 L70.8 55.2 L23.2 55 Z"/>
    <rect x="88" y="47.6" width="10" height="8.4" fill="#D2532B"/>
    <path d="M60 29.8 V13.8 M60 15.4 L72 17.6 M64 16.1 L63.8 12.4 M68 16.8 L67.8 13.6" stroke="#22468C" stroke-width="2" stroke-linecap="round" fill="none"/>
    <path fill="#F4EDE0" d="M40.6 55.4 L40.6 45.6 C40.6 40.4 43.2 37.6 46.8 37.6 C50.4 37.6 53 40.4 53 45.6 L53 55.4 Z"/>
    <path d="M20 96 H74 V68 H46.8 V54" stroke="#F4EDE0" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
    <circle cx="20" cy="96" r="3.6" fill="#F4EDE0"/>
  </svg>`,

  // 14 Official GSM Wayfinding Symbols (slightly irregular 0px-radius plates)
  symbols: {
    'anda-di-sini': {
      plate: '#22468C',
      cut: 'M9.2 11.4 L110.8 9.4 L109.4 110.6 L10.8 109.2 Z',
      inner: `<circle cx="60" cy="60" r="32" fill="#F0B232"/><circle cx="60" cy="60" r="15" fill="#22468C"/><circle cx="60" cy="60" r="7" fill="#F4EDE0"/>`
    },
    'tujuan': {
      plate: '#D2532B', // Bata ONLY for Tujuan
      cut: 'M10.8 9.6 L110.4 11.2 L109.2 110.4 L9.4 109.0 Z',
      inner: `<path fill="#F4EDE0" d="M36 96 V54 C36 38 46 28 60 28 C74 28 84 38 84 54 V96 Z"/><circle cx="60" cy="66" r="9" fill="#D2532B"/>`
    },
    'lift': {
      plate: '#22468C',
      cut: 'M9.6 10.8 L110.6 9.2 L109.6 110.8 L10.4 109.4 Z',
      inner: `<path fill="#F4EDE0" d="M30 23 L90 22 L91 97 L29 98 Z"/><path fill="#22468C" d="M60 32 L75 52 H45 Z"/><path fill="#22468C" d="M60 88 L45 68 H75 Z"/>`
    },
    'tangga': {
      plate: '#22468C',
      cut: 'M10.6 9.4 L110.2 11.0 L109.0 110.6 L9.6 109.2 Z',
      inner: `<path fill="#F4EDE0" d="M22 97 V78 H42 V60 H62 V42 H82 V24 H98 V97 Z"/><path d="M24 70 L84 22" stroke="#F0B232" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`
    },
    'eskalator': {
      plate: '#22468C',
      cut: 'M9.4 11.0 L110.6 9.6 L109.4 110.4 L10.6 109.0 Z',
      inner: `<path fill="#F4EDE0" d="M20 96 H40 L84 48 H100 V30 H78 L34 78 H20 Z"/><path fill="#F0B232" d="M28 50 L50 28 L54 50 Z"/>`
    },
    'akses': {
      plate: '#22468C',
      cut: 'M10.4 9.8 L110.8 11.2 L109.2 110.2 L9.4 109.4 Z',
      inner: `<circle cx="54" cy="27" r="9" fill="#F4EDE0"/><path d="M54 42 V66 H74 L82 88" stroke="#F4EDE0" stroke-width="9" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path d="M40 62 A20 20 0 1 0 68 86" stroke="#F4EDE0" stroke-width="7" stroke-linecap="butt" stroke-linejoin="round" fill="none"/>`
    },
    'toilet': {
      plate: '#22468C',
      cut: 'M9.6 11.2 L110.4 9.4 L109.6 110.6 L10.2 109.2 Z',
      inner: `<circle cx="39" cy="29" r="8" fill="#F4EDE0"/><path fill="#F4EDE0" d="M31 42 H47 V94 H31 Z"/><circle cx="81" cy="29" r="8" fill="#F4EDE0"/><path fill="#F4EDE0" d="M74 41 H88 L97 76 H88 V94 H74 V76 H65 Z"/><path d="M60 26 V94" stroke="#F0B232" stroke-width="3" stroke-linecap="butt" stroke-linejoin="round" fill="none"/>`
    },
    'mushola': {
      plate: '#22468C',
      cut: 'M10.6 9.6 L110.4 11.0 L109.2 110.6 L9.6 109.2 Z',
      inner: `<path fill-rule="evenodd" fill="#F4EDE0" d="M28 97 V70 C28 52 42 41 60 38 C78 41 92 52 92 70 V97 Z M51 97 V80 C51 74 55 70 60 70 C65 70 69 74 69 80 V97 Z"/><circle cx="60" cy="24" r="9" fill="#F0B232"/><circle cx="64" cy="21" r="8" fill="#22468C"/>`
    },
    'keluar': {
      plate: '#276B3B', // Daun ONLY for Keluar Darurat (ISO 7010)
      cut: 'M9.4 10.8 L110.8 9.4 L109.4 110.6 L10.6 109.4 Z',
      inner: `<path d="M62 26 H92 V96 H62" stroke="#F4EDE0" stroke-width="8" stroke-linecap="butt" stroke-linejoin="miter" fill="none"/><path d="M22 61 H66" stroke="#F4EDE0" stroke-width="10" stroke-linecap="butt" stroke-linejoin="round" fill="none"/><path fill="#F4EDE0" d="M60 45 L80 61 L60 77 Z"/>`
    },
    'info': {
      plate: '#22468C',
      cut: 'M10.6 9.4 L110.4 11.2 L109.2 110.4 L9.6 109.0 Z',
      inner: `<circle cx="60" cy="30" r="10" fill="#F0B232"/><path fill="#F4EDE0" d="M48 48 H67 V84 H74 V96 H46 V84 H53 V60 H48 Z"/>`
    },
    'suara': {
      plate: '#22468C',
      cut: 'M9.6 11.0 L110.6 9.6 L109.4 110.6 L10.4 109.2 Z',
      inner: `<path fill="#F4EDE0" d="M48 34 C48 26 53 21 60 21 C67 21 72 26 72 34 V56 C72 64 67 69 60 69 C53 69 48 64 48 56 Z"/><path d="M36 54 C36 70 46 80 60 80 C74 80 84 70 84 54" stroke="#F4EDE0" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path d="M60 80 V96 M46 97 H74" stroke="#F4EDE0" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`
    },
    'pindai': {
      plate: '#22468C',
      cut: 'M10.4 9.6 L110.8 11.0 L109.2 110.4 L9.4 109.2 Z',
      inner: `<path d="M24 42 V24 H42 M78 24 H96 V42 M96 78 V96 H78 M42 96 H24 V78" stroke="#F4EDE0" stroke-width="7" stroke-linecap="square" stroke-linejoin="miter" fill="none"/><path fill="#F0B232" d="M42 42 H56 V56 H42 Z"/><path fill="#F4EDE0" d="M64 42 H78 V56 H64 Z"/><path fill="#F4EDE0" d="M42 64 H56 V78 H42 Z"/><path fill="#F0B232" d="M66 66 H76 V76 H66 Z"/>`
    },
    'kamera-ar': {
      plate: '#22468C',
      cut: 'M9.6 11.2 L110.6 9.4 L109.4 110.8 L10.6 109.2 Z',
      inner: `<path fill="#F4EDE0" d="M22 40 L42 39 L48 30 H72 L78 39 L98 40 V88 L22 89 Z"/><circle cx="60" cy="62" r="17" fill="#22468C"/><path fill="#F0B232" d="M60 50 L70 66 H50 Z"/>`
    },
    'lantai': {
      plate: '#22468C',
      cut: 'M10.6 9.6 L110.4 11.2 L109.0 110.4 L9.6 109.0 Z',
      inner: `<path fill="#F4EDE0" d="M22 74 L80 73 L81 94 L21 95 Z"/><path fill="#D2532B" d="M40 50 L98 51 L97 71 L39 70 Z"/><path fill="#F0B232" d="M28 26 L76 25 L77 47 L27 48 Z"/>`
    }
  }
};

window.gsmSymbol = function gsmSymbol(name, size = 28, label = '') {
  const sym = window.ARAHIN_ICONS.symbols[name] || window.ARAHIN_ICONS.symbols['info'];
  const aria = label ? `role="img" aria-label="${label}"` : `aria-hidden="true"`;
  return `<span class="gsm-symbol" style="width:${size}px;height:${size}px;"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="${size}" height="${size}" ${aria}><path fill="${sym.plate}" d="${sym.cut}"/>${sym.inner}</svg></span>`;
};
