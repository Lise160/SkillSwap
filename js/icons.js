/* SkillSwap – iconen (eigen lijn-iconen, 24x24) en geïllustreerde avatars */

const ICON_PATHS = {
  // interface
  home: '<path d="M3.5 10.5 12 4l8.5 6.5V20a1 1 0 0 1-1 1H15v-6H9v6H4.5a1 1 0 0 1-1-1z"/>',
  swap: '<path d="M4 8h14l-4-4"/><path d="M20 16H6l4 4"/>',
  chat: '<path d="M4 5h16v11H9l-5 4z"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-6 8-6s8 2 8 6"/>',
  bell: '<path d="M6 16v-5a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>',
  filter: '<path d="M4 5h16l-6 8v6l-4-2v-4z"/>',
  back: '<path d="M15 5l-7 7 7 7"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h10"/>',
  pin: '<path d="M12 21s7-6.5 7-12a7 7 0 0 0-14 0c0 5.5 7 12 7 12z"/><circle cx="12" cy="9" r="2.5"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  close: '<path d="M6 6l12 12M18 6 6 18"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  down: '<path d="M6 9l6 6 6-6"/>',
  flag: '<path d="M5 21V4h11l-2 4 2 4H5"/>',
  send: '<path d="M4 12 20 4l-6 16-3-7z"/>',
  calendar: '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/>',
  clock: '<circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/>',
  gift: '<rect x="4" y="9" width="16" height="11" rx="1"/><path d="M3 9h18M12 9v11M12 9c-2-4-6-4-6-1.5S10 9 12 9c2 0 6 1 6-1.5S14 5 12 9"/>',
  rocket: '<path d="M12 15l-3-3c1.5-5 5-8 10-8 0 5-3 8.5-8 10z"/><path d="M9 12H5l2-3h4M12 15v4l3-2v-4"/><circle cx="15" cy="9" r="1.4"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7.5v.5"/>',
  share: '<circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="M8.2 10.8 15.8 7.2M8.2 13.2l7.6 3.6"/>',
  headset: '<path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="3" y="13" width="4" height="6" rx="1.5"/><rect x="17" y="13" width="4" height="6" rx="1.5"/>',
  doc: '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 12h6M9 16h6"/>',
  euro: '<path d="M17 6.5A6 6 0 1 0 17 17.5M5 10h8M5 14h8"/>',
  refresh: '<path d="M20 11a8 8 0 0 0-14.5-4.5L4 8M4 4v4h4M4 13a8 8 0 0 0 14.5 4.5L20 16M20 20v-4h-4"/>',
  upload: '<path d="M12 16V4M7 9l5-5 5 5M4 16v4h16v-4"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',
  edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>',
  heart: '<path d="M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.4 4.3 4.3 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z"/>',
  circle3: '<circle cx="12" cy="5.5" r="2.5"/><circle cx="5.5" cy="17" r="2.5"/><circle cx="18.5" cy="17" r="2.5"/><path d="M10.5 7.8 7 14.6M8 17h8M17 14.6l-3.5-6.8"/>',

  // categorieën
  tuin: '<path d="M5 19c0-9 6-14 15-14 0 9-5 15-14 15"/><path d="M5 19l8-8"/>',
  oppas: '<circle cx="12" cy="13.5" r="6"/><circle cx="7" cy="7" r="2.2"/><circle cx="17" cy="7" r="2.2"/><circle cx="10" cy="12.5" r=".6"/><circle cx="14" cy="12.5" r=".6"/><path d="M10.5 16q1.5 1.2 3 0"/>',
  haar: '<circle cx="6" cy="7" r="2.6"/><circle cx="6" cy="17" r="2.6"/><path d="M8.2 8.6 20 18M8.2 15.4 20 6"/>',
  nagels: '<rect x="8" y="10" width="8" height="10" rx="2"/><path d="M10.5 10V4.5h3V10"/>',
  klussen: '<path d="M13 4.5l6.5 6.5-2.5 2.5L10.5 7z"/><path d="M12 8.5 3.5 17l3 3L15 11.5"/>',
  fiets: '<circle cx="6" cy="16" r="3.5"/><circle cx="18" cy="16" r="3.5"/><path d="M6 16l4-8h5l3 8M10 8l3.5 8M13.5 5h3"/>',
  schoonmaak: '<path d="M12 3v6M9 6h6M18 12v6M15 15h6M6 13v6M3 16h6"/>',
  koken: '<path d="M3 12h14v3a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4z"/><path d="M17 13.5h4M8 4.5c0 2 2 2 2 4M12 4.5c0 2 2 2 2 4"/>',
  bijles: '<path d="M4 5h6a2 2 0 0 1 2 2v13a2 2 0 0 0-2-2H4z"/><path d="M20 5h-6a2 2 0 0 0-2 2v13a2 2 0 0 1 2-2h6z"/>',
  it: '<rect x="5" y="5.5" width="14" height="9.5" rx="1"/><path d="M3 18.5h18"/>',
  verhuizen: '<path d="M3 8l9-4 9 4v9l-9 4-9-4z"/><path d="M3 8l9 4 9-4M12 12v9"/>',
  foto: '<path d="M4 8h4l2-3h4l2 3h4v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
  hond: '<circle cx="7" cy="10" r="1.8"/><circle cx="10.5" cy="6.5" r="1.8"/><circle cx="14.5" cy="6.5" r="1.8"/><circle cx="18" cy="10" r="1.8"/><path d="M8 17c0-3 2-5.5 4-5.5s4 2.5 4 5.5c0 2.5-2 3-4 3s-4-.5-4-3z"/>',
  naaien: '<path d="M5 19 18 6"/><circle cx="19" cy="5" r="1.5"/><path d="M5 19c3 0 3-4 6-4s3 4 6 4"/>',
  schilderen: '<rect x="4" y="4" width="13" height="5" rx="1"/><path d="M17 6.5h3v5h-8v3"/><rect x="10.8" y="14.5" width="2.4" height="6" rx="1"/>',
  planten: '<path d="M7 14h10l-1.5 7h-7z"/><path d="M12 14V9M12 9c0-3-2-5-5-5 0 3 2 5 5 5zM12 9c0-3 2-5 5-5 0 3-2 5-5 5z"/>',
  ramen: '<rect x="4" y="3.5" width="16" height="17" rx="1"/><path d="M12 3.5v17M4 12h16M7 7l2-2M15 15l2-2"/>',
  meubels: '<path d="M5 10h14v5H5zM7 15v5M17 15v5M7 10V5h10v5"/>',
  interieur: '<path d="M9 3h6l3 7H6z"/><path d="M12 10v8M8 21h8"/>',
  huisdier: '<path d="M5 9l2-5 3 3h4l3-3 2 5v5a7 7 0 0 1-14 0z"/><circle cx="9.5" cy="12" r=".7"/><circle cx="14.5" cy="12" r=".7"/><path d="M11 15.5h2l-1 1z"/>',
  boodschappen: '<path d="M3 4h2.5l2 11h11l2-8H6.5"/><circle cx="9" cy="19" r="1.5"/><circle cx="17" cy="19" r="1.5"/>',
  gezelschap: '<path d="M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.4 4.3 4.3 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z"/><path d="M8.5 11.5h7"/>',
  makeup: '<rect x="9" y="11" width="6" height="10" rx="1"/><path d="M10 11V6l4-3v8"/>',
  vlechten: '<path d="M12 3c-3 3 3 4 0 7s3 4 0 7 0 4 0 4"/><path d="M9 3c0 2 6 2 6 0"/>',
  bakken: '<path d="M4 14h16v6H4z"/><path d="M4 14c0-3 3-4 8-4s8 1 8 4M12 10V6M12 6c-1-1-1-2 0-3 1 1 1 2 0 3z"/>',
  mealprep: '<rect x="3" y="8" width="18" height="12" rx="2"/><path d="M12 8v12M3 14h9M8 4l1 4M16 4l-1 4"/>',
  taal: '<path d="M4 5h11v8H9l-4 3v-3H4z"/><path d="M15 9h5v8h-1v3l-4-3h-4v-2"/>',
  muziek: '<path d="M9 18V5l11-2v13"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/>',
  sport: '<path d="M3 10v4M6 7v10M18 7v10M21 10v4M6 12h12"/>',
  sollicitatie: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M3 12h18"/>',
  telefoon: '<rect x="7" y="3" width="10" height="18" rx="2"/><path d="M11 18h2"/>',
  website: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M6 6.5h.5M8.5 6.5H9M9 13l-2 2 2 2M15 13l2 2-2 2"/>',
  video: '<rect x="3" y="6" width="13" height="12" rx="2"/><path d="M16 10.5l5-3v9l-5-3z"/>',
  ontwerp: '<path d="M12 3l3 8-3 10-3-10z"/><circle cx="12" cy="11" r="1.3"/><path d="M5 21h14"/>',
  socials: '<rect x="4" y="4" width="16" height="16" rx="5"/><circle cx="12" cy="12" r="3.8"/><path d="M16.5 7.5h.5"/>',
  elektronica: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9V18h7v-4.1A6 6 0 0 0 12 3z"/>',
  auto: '<path d="M4 16v-4l2-5h12l2 5v4z"/><circle cx="7.5" cy="16.5" r="1.8"/><circle cx="16.5" cy="16.5" r="1.8"/><path d="M4 12h16"/>',
  vervoer: '<path d="M12 21s7-6.5 7-12a7 7 0 0 0-14 0c0 5.5 7 12 7 12z"/><path d="M9 9h6M13 7l2 2-2 2"/>',
  administratie: '<path d="M4 7h6l2 2h8v10H4z"/><path d="M8 14h8"/>',
  belasting: '<rect x="5" y="3" width="14" height="18" rx="1.5"/><path d="M8 7h8M8 11h2M12 11h2M8 15h2M12 15h2M16 11v4"/>',
  vertalen: '<path d="M4 6h9M8.5 4v2M11 6c-1 4-4 7-7 8M6 9c1.5 2.5 4 4 6 4.5"/><path d="M13 20l4-9 4 9M14.5 17h5"/>',
  teksten: '<path d="M5 4h10l4 4v12H5z"/><path d="M8 11h8M8 14h5M9 18l2 1.5 4-4"/>',
  walk: '<circle cx="13" cy="4.5" r="1.8"/><path d="M11 21l1.5-6 2.5 2.5V21M8.5 12.5l2-4.5 3.5 1 2 3M10.5 8l2 7"/>',
};

function icon(name, size = 20, extra = '') {
  const p = ICON_PATHS[name] || ICON_PATHS.info;
  return `<svg class="ico" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${extra}>${p}</svg>`;
}

function starIcon(size = 14, filled = true) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.2l2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 17l-5.4 2.9 1.1-6.1-4.5-4.2 6.1-.8z" fill="${filled ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>`;
}

/* Geïllustreerde avatar (vlakke stijl, zoals de inspiratie-illustraties). */
function avatar(u, size = 48, bare = false) {
  const a = u.avatar || { bg: '#CFE3CF', skin: '#F2C9A8', hair: 'short', hairColor: '#5A3E2B', shirt: '#163D2E' };
  const ink = '#14231C';
  let back = '', front = '';
  switch (a.hair) {
    case 'long':
      back = `<path d="M31 44c-2-24 40-24 38 0l2 26c-6 3-11-4-11-14H40c0 10-5 17-11 14z" fill="${a.hairColor}"/>`;
      front = `<path d="M33 40c1-17 33-17 34 0-7-8-22-10-34 0z" fill="${a.hairColor}"/>`;
      break;
    case 'bun':
      back = `<circle cx="50" cy="19" r="8" fill="${a.hairColor}"/>`;
      front = `<path d="M32.5 41c-1-19 36-19 35 0-6-9-26-10-35 0z" fill="${a.hairColor}"/>`;
      break;
    case 'curly':
      front = [[36, 32], [43, 26], [50, 24], [57, 26], [64, 32], [34, 39], [66, 39]]
        .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7" fill="${a.hairColor}"/>`).join('');
      break;
    case 'scarf':
      back = `<path d="M28 46c-3-28 47-28 44 0l3 28H25z" fill="${a.hairColor}"/>`;
      front = `<path d="M33 36c3-13 31-13 34 0-9-4-25-4-34 0z" fill="${a.hairColor}"/>`;
      break;
    default: // short
      front = `<path d="M32.5 41c-2-21 37-21 35 0-5-9-28-11-35 0z" fill="${a.hairColor}"/>`;
  }
  const body = `
    ${back}
    <path d="M14 101c0-24 16-34 36-34s36 10 36 34z" fill="${a.shirt}"/>
    <rect x="43.5" y="55" width="13" height="14" rx="5" fill="${a.skin}"/>
    <ellipse cx="50" cy="43" rx="17" ry="19" fill="${a.skin}"/>
    ${front}
    <circle cx="43.5" cy="45" r="1.8" fill="${ink}"/>
    <circle cx="56.5" cy="45" r="1.8" fill="${ink}"/>
    <circle cx="40" cy="51" r="3" fill="#F08FA8" opacity=".35"/>
    <circle cx="60" cy="51" r="3" fill="#F08FA8" opacity=".35"/>
    <path d="M45.5 52.5q4.5 3.5 9 0" fill="none" stroke="${ink}" stroke-width="1.8" stroke-linecap="round"/>`;
  if (bare) {
    return `<svg class="avatar-bare" viewBox="0 0 100 100" width="${size}" height="${size}" aria-hidden="true">${body}</svg>`;
  }
  const id = 'c' + Math.random().toString(36).slice(2, 8);
  return `<svg class="avatar" viewBox="0 0 100 100" width="${size}" height="${size}" role="img" aria-label="${u.name}">
    <defs><clipPath id="${id}"><circle cx="50" cy="50" r="50"/></clipPath></defs>
    <g clip-path="url(#${id})"><rect width="100" height="100" fill="${a.bg}"/>${body}</g></svg>`;
}

/* Logo: S van twee pijlen (naar het SkillSwap-logo uit het document). */
// Logo: twee buren die samen een S vormen (de een geeft, de ander krijgt iets terug)
function logoMark(size = 40, a = '#163D2E', b = '#6E9B78') {
  return `<svg width="${size}" height="${size}" viewBox="11 11 78 78" aria-hidden="true">
    <path d="M63 30C55 22 32 23 32 38c0 10 10 12 18 12" fill="none" stroke="${a}" stroke-width="13" stroke-linecap="round"/>
    <circle cx="78" cy="21" r="7.5" fill="${a}"/>
    <path d="M37 70c8 8 31 7 31-8 0-10-10-12-18-12" fill="none" stroke="${b}" stroke-width="13" stroke-linecap="round"/>
    <circle cx="22" cy="79" r="7.5" fill="${b}"/>
  </svg>`;
}
