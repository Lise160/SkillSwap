/* SkillSwap – app-logica (prototype, draait volledig in de browser met localStorage). */
(function () {
  'use strict';

  const STORE_KEY = 'skillswap-v1';
  const YEAR_LIMIT = 25;          // max. aantal ruilen per jaar (zie politiek-juridische analyse)
  const WALK_KM = 3;              // tot deze afstand tonen we "loopafstand"
  const BIKE_KM = 8;              // tot deze afstand tonen we "fietsafstand"
  const HOUR_VALUE = 30;          // geschatte waarde van een uur dienst in euro's
  const PRICE = { maand: 3.99, jaar: 39.99 };

  const app = document.getElementById('app');
  const sheetRoot = document.getElementById('sheet');
  const toastRoot = document.getElementById('toast');

  /* ---------------- state ---------------- */
  function freshState() {
    return {
      onboarded: false,
      draft: { name: '', wijk: 'Centrum', offers: [], wants: [], plan: 'jaar', agree: false },
      me: null,
      swaps: [],
      chats: {},
      unread: {},
      notifications: [],
      ontdek: { q: '', group: null, sort: 'dichtbij' },
      filters: { cat: null, minRating: 0, maxKm: 10, verifiedOnly: false, eduOnly: false },
      homeTab: 'voor',
      swapsTab: 'lopend',
      boosts: 0,
      boostUntil: null,
      received: [],
      neg: {},       // lopende onderhandelingen per gebruiker
      agreed: {},    // in de chat al afgesproken extra's
    };
  }
  function load() {
    try { return JSON.parse(localStorage.getItem(STORE_KEY)); } catch (e) { return null; }
  }
  function save() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (e) { /* privé-modus */ }
  }
  let state = Object.assign(freshState(), load() || {});

  /* ---------------- helpers ---------------- */
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const uid = () => Math.random().toString(36).slice(2, 10);
  const cat = (k) => CATEGORIES[k] || { label: k, color: '#eee', effort: 1 };
  const userById = (id) => USERS.find((u) => u.id === id);
  const nl = (n, d = 1) => Number(n).toLocaleString('nl-NL', { minimumFractionDigits: d, maximumFractionDigits: d });
  const fmtKm = (km) => (km < 1 ? `${Math.round(km * 1000 / 50) * 50} m` : `${nl(km)} km`);
  const fmtDate = (iso) => new Date(iso).toLocaleDateString('nl-NL', { weekday: 'short', day: 'numeric', month: 'short' });
  const fmtTime = (iso) => new Date(iso).toLocaleTimeString('nl-NL', { hour: '2-digit', minute: '2-digit' });
  const daysFrom = (n) => { const d = new Date(); d.setDate(d.getDate() + n); d.setHours(12, 0, 0, 0); return d.toISOString(); };
  const euro = (n) => '€ ' + nl(n, 2);

  // Loopafstand (tot 3 km) of fietsafstand (tot 8 km)
  function distLabel(km) {
    if (km <= WALK_KM) return { label: 'Loopafstand', ic: 'walk' };
    if (km <= BIKE_KM) return { label: 'Fietsafstand', ic: 'fiets' };
    return null;
  }

  function dist(a, b) {
    const pa = WIJKEN[a] || [0, 0], pb = WIJKEN[b] || [0, 0];
    return Math.max(0.4, Math.hypot(pa[0] - pb[0], pa[1] - pb[1]));
  }

  function myRating() {
    if (!state.received.length) return null;
    return state.received.reduce((s, r) => s + r, 0) / state.received.length;
  }

  function swapsThisYear() {
    const y = new Date().getFullYear();
    return state.swaps.filter((s) => s.status !== 'geannuleerd' && new Date(s.created).getFullYear() === y).length;
  }

  /* ---------------- installeren als app ---------------- */
  let installPrompt = null;
  const isStandalone = () => window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const isIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const isIOSSafari = () => isIOS() && !/crios|fxios|edgios|gsa|instagram|fban|fbav/i.test(navigator.userAgent);
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); installPrompt = e; });
  window.addEventListener('appinstalled', () => { installPrompt = null; toast('SkillSwap staat op je beginscherm!'); });
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
  }

  /* ---------------- matching ---------------- */
  // Koppelen op basis van vier criteria uit het document:
  // vaardigheden, behoeften, woonregio en de tijd/moeite die een dienst kost.
  function matchInfo(u) {
    const me = state.me;
    const give = me.offers.filter((s) => u.wants.includes(s));   // wat ik kan geven dat zij zoeken
    const get = u.offers.filter((s) => me.wants.includes(s));    // wat zij bieden dat ik zoek
    const km = dist(me.wijk, u.wijk);
    let score = 10;   // startpunten (was 20; omlaag omdat reviews nu meer punten geven)
    if (get.length) score += 35 + Math.min(get.length - 1, 2) * 4;
    if (give.length) score += 25 + Math.min(give.length - 1, 2) * 3;
    score += Math.max(0, 12 - km * 2);
    score += (u.rating - 3.5) * 10;   // vanaf 3,5 ster krijg je punten erbij
    if (give.length && get.length) {
      const diff = Math.abs(cat(give[0]).effort - cat(get[0]).effort);
      score -= diff * 2;
    }
    const circle = !give.length && get.length ? findCircle(u) : null;
    if (circle) score += 12;
    return { give, get, km, circle, mutual: give.length > 0 && get.length > 0, score: Math.max(5, Math.min(99, Math.round(score))) };
  }

  // Ruilkring: jij helpt V, V helpt U, U helpt jou.
  function findCircle(u) {
    const me = state.me;
    const get = u.offers.find((s) => me.wants.includes(s));
    if (!get) return null;
    for (const v of USERS) {
      if (v.id === u.id) continue;
      const vGives = v.offers.find((s) => u.wants.includes(s));
      const iGive = me.offers.find((s) => v.wants.includes(s));
      if (vGives && iGive) return { via: v.id, vGives, iGive, get };
    }
    return null;
  }

  function rankedUsers(tab = state.homeTab) {
    const f = state.filters;
    let list = USERS.map((u) => ({ u, m: matchInfo(u) }))
      .filter(({ u, m }) => (m.get.length || m.give.length))
      .filter(({ u }) => !f.cat || u.offers.includes(f.cat))
      .filter(({ u }) => u.rating >= f.minRating)
      .filter(({ m }) => m.km <= f.maxKm)
      .filter(({ u }) => !f.verifiedOnly || (f.cat ? u.verified.includes(f.cat) : u.verified.length > 0))
      .filter(({ u }) => !f.eduOnly || !!u.education);
    if (tab === 'dichtbij') list.sort((a, b) => a.m.km - b.m.km);
    else if (tab === 'top') list.sort((a, b) => b.u.rating - a.u.rating);
    else list.sort((a, b) => b.m.score - a.m.score);
    return list;
  }

  /* ---------------- notificaties / chat ---------------- */
  function notify(text, link) {
    state.notifications.unshift({ id: uid(), text, link, t: new Date().toISOString(), read: false });
  }
  function addMsg(userId, from, text) {
    (state.chats[userId] = state.chats[userId] || []).push({ from, text, t: new Date().toISOString() });
    if (from !== 'me') state.unread[userId] = (state.unread[userId] || 0) + 1;
  }
  const unreadTotal = () => Object.values(state.unread).reduce((a, b) => a + b, 0);
  const unreadNotifs = () => state.notifications.filter((n) => !n.read).length;

  /* ---------------- UI bouwstenen ---------------- */
  function toast(text) {
    toastRoot.innerHTML = `<div class="toast">${esc(text)}</div>`;
    clearTimeout(toast._t);
    toast._t = setTimeout(() => (toastRoot.innerHTML = ''), 2800);
  }

  function header({ left = '', title = '', right = '' } = {}) {
    return `<header class="topbar">${left || '<span class="iconbtn ghost"></span>'}<div class="topbar-title">${title}</div>${right || '<span class="iconbtn ghost"></span>'}</header>`;
  }
  const backBtn = (href = '#/home') => `<a class="iconbtn" href="${href}" aria-label="Terug">${icon('back', 18)}</a>`;
  const bellBtn = () => {
    const n = unreadNotifs();
    return `<a class="iconbtn" href="#/notifications" aria-label="Meldingen">${icon('bell', 18)}${n ? `<span class="dot">${n}</span>` : ''}</a>`;
  };

  function nav(active) {
    const items = [
      ['home', 'Home', '#/home', 0],
      ['search', 'Ontdek', '#/ontdek', 0],
      ['swap', 'Ruilen', '#/swaps', state.swaps.filter((s) => s.status === 'gepland').length],
      ['chat', 'Berichten', '#/chats', unreadTotal()],
      ['user', 'Profiel', '#/profile', 0],
    ];
    return `<nav class="bottomnav">${items.map(([ic, label, href, badge]) =>
      `<a href="${href}" class="navitem ${active === ic ? 'active' : ''}" aria-label="${label}">
        <span class="navicon">${icon(ic, 20)}${badge ? `<span class="dot">${badge}</span>` : ''}</span>
        ${active === ic ? `<span class="navlabel">${label}</span>` : ''}
      </a>`).join('')}</nav>`;
  }

  const chip = (label, { active = false, action = '', attrs = '', ic = '' } = {}) =>
    `<button class="chip ${active ? 'active' : ''}" ${action ? `data-action="${action}"` : ''} ${attrs}>${ic ? icon(ic, 14) : ''}${esc(label)}</button>`;

  // Toont diensten per groep (Huis & tuin, Zorg & gezin, ...)
  function groupedChips(keys, render) {
    return Object.keys(GROUPS).map((g) => {
      const ks = keys.filter((k) => cat(k).group === g);
      return ks.length ? `<p class="group-label">${esc(GROUPS[g])}</p><div class="chips wrap">${ks.map(render).join('')}</div>` : '';
    }).join('');
  }

  const skillChip = (k, extra = '') => `<span class="tag" style="--c:${cat(k).color}">${icon(k, 13)}${esc(cat(k).label)}${extra}</span>`;

  function stars(n, size = 14) {
    let s = '';
    for (let i = 1; i <= 5; i++) s += `<span class="star ${i <= Math.round(n) ? 'on' : ''}">${starIcon(size, i <= Math.round(n))}</span>`;
    return `<span class="stars">${s}</span>`;
  }

  function screen(inner, { navActive = null, cls = '' } = {}) {
    return `<div class="screen ${cls}" id="screen">${inner}<div class="spacer"></div></div>${navActive ? nav(navActive) : ''}`;
  }

  /* ---------------- views ---------------- */

  function viewWelcome() {
    return `<div class="screen welcome" id="screen">
      <div class="welcome-inner">
        <div class="welcome-logo">${logoMark(96, '#D9F27E', '#9CC5A1')}</div>
        <h1 class="brand"><span>Skill</span>swap</h1>
        <p class="slogan">Voor wat, hoort wat</p>
        <p class="welcome-sub">Ruil je skills met mensen in je buurt.<br>Zonder geld, met elkaar.</p>
      </div>
      <div class="welcome-cta">
        <a class="btn lime big" href="#/onboarding/0">Aan de slag</a>
        ${isStandalone() ? '<p class="tiny">Start in Arnhem en omgeving</p>' : `<button class="install-link" data-action="install">${icon('upload', 16)} Installeer SkillSwap op je telefoon</button>`}
      </div>
    </div>`;
  }

  function viewOnboarding(step) {
    const d = state.draft;
    const dots = `<div class="dots">${[0, 1, 2, 3, 4].map((i) => `<span class="${i === step ? 'on' : ''}"></span>`).join('')}</div>`;
    const back = step === 0 ? backBtn('#/welcome') : backBtn(`#/onboarding/${step - 1}`);
    const allCats = Object.keys(CATEGORIES);
    let body = '', canNext = true, nextLabel = 'Volgende';

    if (step === 0) {
      canNext = d.name.trim().length > 1;
      body = `
        <div class="ob-illu" style="--c:#CFE3B5">${avatar({ name: 'jij', avatar: { bg: '#CFE3B5', skin: '#F2C9A8', hair: 'bun', hairColor: '#6B4A2F', shirt: '#163D2E' } }, 150, true)}</div>
        <h1 class="h1">Leuk dat je er bent!<br><em>Hoe heet je?</em></h1>
        <label class="field"><span>Voornaam</span>
          <input type="text" maxlength="24" placeholder="Bijv. Lise" value="${esc(d.name)}" data-model="draft.name" autocomplete="given-name"></label>
        <p class="label">In welke wijk woon je?</p>
        <div class="chips wrap">${Object.keys(WIJKEN).map((w) => chip(w, { active: d.wijk === w, action: 'set-wijk', attrs: `data-v="${w}"` })).join('')}</div>
        <p class="hint">${icon('info', 14)} Anderen zien alleen je wijk, nooit je adres.</p>`;
    }
    if (step === 1) {
      canNext = d.offers.length > 0;
      body = `
        <h1 class="h1">${esc(d.name || 'Hoi')}, <em>wat kun jij?</em></h1>
        <p class="sub">Kies de skills die je aan anderen wilt aanbieden. Je mag ook beginner zijn, oefenen mag!</p>
        ${groupedChips(allCats, (k) => chip(cat(k).label, { active: d.offers.includes(k), action: 'toggle-draft', attrs: `data-list="offers" data-v="${k}"`, ic: k }))}`;
    }
    if (step === 2) {
      canNext = d.wants.length > 0;
      body = `
        <h1 class="h1">Waar zoek jij <em>hulp bij?</em></h1>
        <p class="sub">Hierop zoeken we de beste ruilpartners in je buurt.</p>
        ${groupedChips(allCats.filter((k) => !d.offers.includes(k)), (k) => chip(cat(k).label, { active: d.wants.includes(k), action: 'toggle-draft', attrs: `data-list="wants" data-v="${k}"`, ic: k }))}`;
    }
    if (step === 3) {
      canNext = d.agree;
      body = `
        <h1 class="h1">Eerlijk <em>&amp; veilig</em> ruilen</h1>
        <div class="card soft" style="--c:#F9D3E3">
          <div class="card-ic">${icon('euro', 20)}</div>
          <div><b>Ruilen is ook verdienen</b><p>Er bestaat geen belastingvrij bedrag voor bijverdiensten. Verdien je ergens iets mee, geef het dan op bij de Belastingdienst.</p>
          <a class="link" href="https://www.belastingdienst.nl/" target="_blank" rel="noopener">Ga naar belastingdienst.nl ${icon('arrow', 12)}</a><p class="tiny-note">Zoek daar op ‘inkomsten uit overig werk’.</p></div>
        </div>
        <div class="card soft" style="--c:#F6DF85">
          <div class="card-ic">${icon('calendar', 20)}</div>
          <div><b>Max. ${YEAR_LIMIT} ruilen per jaar</b><p>Zo word je niet ongemerkt ondernemer volgens de KVK. We waarschuwen je ruim op tijd.</p></div>
        </div>
        <div class="card soft" style="--c:#CFE3B5">
          <div class="card-ic">${icon('shield', 20)}</div>
          <div><b>Gecheckte skills &amp; reviews</b><p>Laat je skills checken voor een vinkje. Na elke ruil beoordelen jullie elkaar. Iets niet in orde? Meld het in de app.</p></div>
        </div>
        <label class="check"><input type="checkbox" data-model="draft.agree" ${d.agree ? 'checked' : ''}><span>Ik ga akkoord met de gebruiksvoorwaarden en het privacybeleid</span></label>`;
    }
    if (step === 4) {
      nextLabel = 'Start met ruilen';
      body = `
        <h1 class="h1">Kies je <em>abonnement</em></h1>
        <p class="sub">Je betaalt alleen voor de app, nooit per ruil. Geen transactiekosten, geen punten.</p>
        <button class="plan ${d.plan === 'jaar' ? 'active' : ''}" data-action="set-plan" data-v="jaar">
          <span class="plan-badge">Bespaar 16%</span>
          <span class="plan-name">Jaar</span><span class="plan-price">${euro(PRICE.jaar)}<small> /jaar</small></span>
          <span class="plan-sub">Dat is ${euro(PRICE.jaar / 12)} per maand</span>
        </button>
        <button class="plan ${d.plan === 'maand' ? 'active' : ''}" data-action="set-plan" data-v="maand">
          <span class="plan-name">Maand</span><span class="plan-price">${euro(PRICE.maand)}<small> /maand</small></span>
          <span class="plan-sub">Maandelijks opzegbaar</span>
        </button>
        <p class="hint">${icon('info', 14)} Dit is een prototype: er wordt niets afgeschreven.</p>`;
    }

    return `<div class="screen onboarding" id="screen">
      ${header({ left: back, title: dots })}
      <div class="pad">${body}</div>
      <div class="spacer"></div>
    </div>
    <div class="sticky-cta"><button class="btn dark big" data-action="ob-next" data-step="${step}" ${canNext ? '' : 'disabled'}>${nextLabel} ${icon('arrow', 18)}</button></div>`;
  }

  function matchCard({ u, m }, big = false) {
    const c = cat(m.get[0] || u.offers[0]);
    return `<article class="match-card ${big ? 'big' : ''}">
      <a class="mc-head" href="#/user/${u.id}">
        ${avatar(u, 44)}
        <div class="mc-who"><b>${esc(u.name)}, ${u.age}</b><span>${icon('pin', 12)} ${esc(u.wijk)} · ${fmtKm(m.km)}</span></div>
        <span class="score-pill">${m.score}%</span>
      </a>
      <div class="chips scroll">${u.offers.map((k) => skillChip(k, u.verified.includes(k) ? ` <span class="vf">${icon('check', 11)}</span>` : '')).join('')}</div>
      <a class="mc-visual" href="#/user/${u.id}" style="--c:${c.color}">
        <div class="mc-illu">${avatar(u, big ? 210 : 170, true)}</div>
        <div class="mc-deal">
          ${m.get.length ? `<span class="deal"><small>Jij krijgt</small>${esc(cat(m.get[0]).label)}</span>` : ''}
          ${m.give.length ? `<span class="deal"><small>Jij geeft</small>${esc(cat(m.give[0]).label)}</span>` : m.circle ? `<span class="deal ring">${icon('circle3', 13)} Ruilkring</span>` : ''}
        </div>
        ${distLabel(m.km) ? `<span class="bike">${icon(distLabel(m.km).ic, 14)} ${distLabel(m.km).label}</span>` : ''}
        <span class="btn butter sm mc-cta">Bekijk <span class="cta-dot">${icon('arrow', 12)}</span></span>
      </a>
    </article>`;
  }

  function viewHome() {
    const me = state.me;
    const list = rankedUsers();
    const top = rankedUsers('voor')[0];
    const f = state.filters;
    const activeFilters = (f.cat ? 1 : 0) + (f.minRating ? 1 : 0) + (f.maxKm < 10 ? 1 : 0) + (f.verifiedOnly ? 1 : 0) + (f.eduOnly ? 1 : 0);
    const used = swapsThisYear();

    return screen(`
      ${header({
        left: `<a class="iconbtn" href="#/profile" aria-label="Profiel">${icon('menu', 18)}</a>`,
        title: `<button class="loc" data-action="city">Arnhem, Nederland ${icon('down', 14)}</button>`,
        right: bellBtn(),
      })}
      <div class="pad">
        <h1 class="hello">Hoi ${esc(me.name)},<br><em>wat ruil je vandaag?</em></h1>

        <div class="row-between">
          <div class="chips">
            ${chip('Voor jou', { active: state.homeTab === 'voor', action: 'home-tab', attrs: 'data-v="voor"' })}
            ${chip('Dichtbij', { active: state.homeTab === 'dichtbij', action: 'home-tab', attrs: 'data-v="dichtbij"' })}
            ${chip('Top', { active: state.homeTab === 'top', action: 'home-tab', attrs: 'data-v="top"' })}
          </div>
          <button class="iconbtn dark" data-action="open-filter" aria-label="Filters">${icon('filter', 16)}${activeFilters ? `<span class="dot">${activeFilters}</span>` : ''}</button>
        </div>

        <div class="cats scroll">
          ${me.wants.map((k) => `<button class="cat ${f.cat === k ? 'active' : ''}" data-action="quick-cat" data-v="${k}">
            <span class="cat-ic" style="--c:${cat(k).color}">${icon(k, 22)}</span><span>${esc(cat(k).label)}</span></button>`).join('')}
        </div>

        ${used >= YEAR_LIMIT - 5 ? `<div class="card soft warn" style="--c:#F6DF85"><div class="card-ic">${icon('info', 18)}</div><div><b>Je zit op ${used} van ${YEAR_LIMIT} ruilen dit jaar</b><p>Bijna aan de jaarlimiet. Zo voorkom je dat je ongemerkt ondernemer wordt.</p></div></div>` : ''}

        ${top && state.homeTab === 'voor' && !activeFilters ? `
        <div class="assist">
          <small>SkillSwap tip</small>
          <p><b>${esc(top.u.name)}</b> zoekt precies wat jij kunt. Jullie matchen voor <span class="hl">${top.m.score}%</span></p>
          <a class="btn dark sm" href="#/user/${top.u.id}">Bekijk match</a>
          <span class="assist-art">${icon('heart', 90)}</span>
        </div>` : ''}

        <div class="section-title"><h2>${state.homeTab === 'dichtbij' ? 'Dichtbij jou' : state.homeTab === 'top' ? 'Best beoordeeld' : 'Matches voor jou'}</h2><span class="muted">${list.length} mensen</span></div>
        ${list.length ? list.map((x, i) => matchCard(x, i === 0)).join('') : `
          <div class="empty">${icon('search', 36)}<p>Geen matches met deze filters.</p><button class="btn dark sm" data-action="reset-filters">Wis filters</button></div>`}
        <a class="all-link" href="#/ontdek"><span>${icon('search', 18)}</span><div><b>Bekijk iedereen</b><small>${USERS.length} mensen in en rond Arnhem, ook als ze (nog) geen match zijn</small></div>${icon('arrow', 18)}</a>
      </div>
    `, { navActive: 'home' });
  }

  // Ontdek: iedereen die beschikbaar is, ook mensen die geen match zijn
  function viewOntdek() {
    const o = state.ontdek = state.ontdek || { q: '', group: null, sort: 'dichtbij' };
    let list = USERS.map((u) => ({ u, m: matchInfo(u) }))
      .filter(({ u }) => !o.group || u.offers.some((k) => cat(k).group === o.group));
    if (o.sort === 'top') list.sort((a, b) => b.u.rating - a.u.rating);
    else if (o.sort === 'az') list.sort((a, b) => a.u.name.localeCompare(b.u.name));
    else list.sort((a, b) => a.m.km - b.m.km);
    const card = ({ u, m }) => {
      const search = [u.name, u.wijk, ...u.offers.map((k) => cat(k).label)].join(' ').toLowerCase();
      return `<a class="person" href="#/user/${u.id}" data-search="${esc(search)}">
        <div class="person-top" style="--c:${u.avatar.bg}">${avatar(u, 92, true)}
          ${m.get.length || m.give.length ? `<span class="person-match">${m.score}%</span>` : ''}</div>
        <div class="person-body">
          <b>${esc(u.name)}, ${u.age}${u.verified.length ? ` <span class="vf">${icon('check', 10)}</span>` : ''}</b>
          <span class="muted sm">${icon('pin', 11)} ${esc(u.wijk)} · ${fmtKm(m.km)}</span>
          <span class="person-rating">${starIcon(12, true)} ${nl(u.rating)}</span>
          <div class="person-skills">${u.offers.slice(0, 3).map((k) => `<span class="mini" style="--c:${cat(k).color}">${icon(k, 11)}${esc(cat(k).label)}</span>`).join('')}${u.offers.length > 3 ? `<span class="mini more">+${u.offers.length - 3}</span>` : ''}</div>
        </div></a>`;
    };
    return screen(`
      ${header({ title: 'Ontdek', right: bellBtn() })}
      <div class="pad">
        <h1 class="hello sm">Wie wonen er <em>bij jou in de buurt?</em></h1>
        <p class="sub">Kijk rustig rond. Hier staat iedereen, ook mensen die (nog) niet bij jouw skills passen.</p>
        <label class="search">${icon('search', 18)}<input id="ontdekSearch" type="search" placeholder="Zoek op naam, wijk of dienst" value="${esc(o.q)}" autocomplete="off"></label>
        <div class="chips scroll">${chip('Alle diensten', { active: !o.group, action: 'o-group', attrs: 'data-v=""' })}${Object.keys(GROUPS).map((g) => chip(GROUPS[g], { active: o.group === g, action: 'o-group', attrs: `data-v="${g}"` })).join('')}</div>
        <div class="section-title"><h2>${list.length} mensen</h2>
          <span class="sort">${[['dichtbij', 'Dichtbij'], ['top', 'Beste reviews'], ['az', 'A–Z']].map(([v, l]) => `<button class="${o.sort === v ? 'on' : ''}" data-action="o-sort" data-v="${v}">${l}</button>`).join('')}</span></div>
        <div class="people">${list.map(card).join('')}</div>
        <div class="empty" id="ontdekEmpty" hidden>${icon('search', 36)}<p>Niemand gevonden. Probeer een ander woord.</p></div>
      </div>
    `, { navActive: 'search' });
  }
  function filterOntdek() {
    const q = (state.ontdek.q || '').toLowerCase().trim();
    let n = 0;
    document.querySelectorAll('.person').forEach((el) => { const show = !q || el.dataset.search.includes(q); el.hidden = !show; if (show) n++; });
    const h = document.querySelector('.section-title h2'); if (h) h.textContent = `${n} mensen`;
    const e = document.getElementById('ontdekEmpty'); if (e) e.hidden = n > 0;
  }

  function viewUser(id) {
    const u = userById(id);
    if (!u) return viewHome();
    const m = matchInfo(u);
    const c = cat(m.get[0] || u.offers[0]);
    const via = m.circle ? userById(m.circle.via) : null;
    return `<div class="screen" id="screen">
      ${header({ left: backBtn(backTo), title: 'Profiel', right: `<button class="iconbtn" data-action="open-report" data-id="${u.id}" aria-label="Melden">${icon('flag', 16)}</button>` })}
      <div class="pad">
        <div class="hero" style="--c:${c.color}">
          <div class="hero-illu">${avatar(u, 250, true)}</div>
          <span class="hero-badge">${icon(m.get[0] || u.offers[0], 20)}</span>
          <span class="pill white">${icon('pin', 13)} ${esc(u.wijk)} · ${fmtKm(m.km)}</span>
          <div class="hero-actions">
            <a class="round butter" href="#/chat/${u.id}" aria-label="Bericht">${icon('chat', 18)}</a>
          </div>
        </div>

        <div class="name-row">
          <h1 class="bigname">${esc(u.name)}${u.verified.length ? ` <button class="vf big" data-action="about-check" data-id="${u.id}" aria-label="Wat betekent het vinkje?">${icon('check', 14)}</button>` : ''}</h1>
          <div class="rating">${stars(u.rating)}<span>${nl(u.rating)} · ${u.reviewCount} ruilen</span></div>
        </div>
        <div class="chips wrap">
          <span class="tag plain">${u.age} jaar</span>
          <span class="tag plain">Lid sinds ${u.since}</span>
          ${u.education ? `<span class="tag plain">${icon('bijles', 13)} ${esc(u.education)}</span>` : ''}
          ${distLabel(m.km) ? `<span class="tag plain">${icon(distLabel(m.km).ic, 13)} ${distLabel(m.km).label}</span>` : ''}
        </div>

        <div class="match-strip">
          <div><small>Match</small><b>${m.score}%</b></div>
          <div><small>Jij krijgt</small><b>${m.get.length ? esc(m.get.map((k) => cat(k).label).join(', ')) : '–'}</b></div>
          <div><small>Jij geeft</small><b>${m.give.length ? esc(m.give.map((k) => cat(k).label).join(', ')) : m.circle ? 'via ruilkring' : '–'}</b></div>
        </div>

        <h3 class="h3">Over ${esc(u.name)}</h3>
        <p class="body">${esc(u.bio)}</p>

        <h3 class="h3">Biedt aan</h3>
        <div class="list">
          ${u.offers.map((k) => `<div class="li"><span class="li-ic" style="--c:${cat(k).color}">${icon(k, 18)}</span>
            <div class="li-main"><b>${esc(cat(k).label)}</b><span>± ${nl(cat(k).effort)} uur per keer</span>${u.verified.includes(k) && u.proof && u.proof[k] ? `<span class="proof">${icon('check', 11)} ${esc(u.proof[k])}</span>` : ''}</div>
            ${u.verified.includes(k) ? `<button class="verified" data-action="about-check" data-id="${u.id}">${icon('shield', 14)} Gecheckt</button>` : `<span class="muted sm">Niet gecheckt</span>`}</div>`).join('')}
        </div>
        <button class="check-explain" data-action="about-check" data-id="${u.id}">${icon('info', 14)} Wat betekent ‘gecheckt’?</button>

        <h3 class="h3">Zoekt</h3>
        <div class="chips wrap">${u.wants.map((k) => skillChip(k, state.me.offers.includes(k) ? ` <span class="vf you">jij!</span>` : '')).join('')}</div>

        ${via ? `
        <h3 class="h3">${icon('circle3', 18)} Ruilkring mogelijk</h3>
        <div class="circle-card">
          <div class="cc-row">${avatar({ name: state.me.name, avatar: myAvatar() }, 34)}<span>Jij helpt <b>${esc(via.name)}</b> met ${esc(cat(m.circle.iGive).label.toLowerCase())}</span></div>
          <div class="cc-row">${avatar(via, 34)}<span>${esc(via.name)} helpt <b>${esc(u.name)}</b> met ${esc(cat(m.circle.vGives).label.toLowerCase())}</span></div>
          <div class="cc-row">${avatar(u, 34)}<span>${esc(u.name)} helpt <b>jou</b> met ${esc(cat(m.circle.get).label.toLowerCase())}</span></div>
          <p class="hint">${icon('tuin', 13)} Tip: een kring betekent meer reizen. Kies bij voorkeur mensen op loop- of fietsafstand.</p>
        </div>` : ''}

        <h3 class="h3">Beoordelingen</h3>
        ${u.reviews.map((r) => `<div class="review"><div class="review-top"><b>${esc(r.name)}</b>${stars(r.stars, 12)}</div><p>${esc(r.text)}</p></div>`).join('')}
      </div>
      <div class="spacer"></div>
    </div>
    <div class="sticky-cta">
      ${m.get.length ? `<a class="btn dark big" href="#/propose/${u.id}">${icon('swap', 18)} Stel ruil voor</a>` :
        `<a class="btn dark big" href="#/chat/${u.id}">${icon('chat', 18)} Stuur een bericht</a>`}
    </div>`;
  }

  // tijdelijke keuze op het voorstel-scherm
  let proposal = null;

  function viewPropose(id) {
    const u = userById(id);
    if (!u) return viewHome();
    const m = matchInfo(u);
    const via = m.circle ? userById(m.circle.via) : null;
    const giveOptions = m.give.length ? m.give : (m.circle ? [m.circle.iGive] : state.me.offers);
    if (!proposal || proposal.userId !== id) {
      proposal = { userId: id, give: giveOptions[0], get: m.get[0] || u.offers[0], day: 3, note: '' };
    }
    const p = proposal;
    const gH = cat(p.give).effort, rH = cat(p.get).effort;
    const total = gH + rH;
    const pct = Math.round((gH / total) * 100);
    const balanced = Math.abs(gH - rH) <= 1;
    const used = swapsThisYear();
    const days = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

    return `<div class="screen" id="screen">
      ${header({ left: backBtn(`#/user/${u.id}`), title: 'Ruilvoorstel' })}
      <div class="pad">
        <div class="swap-hero">
          <div class="sh-person">${avatar({ name: state.me.name, avatar: myAvatar() }, 64)}<b>Jij</b></div>
          <div class="sh-arrows">${icon('swap', 28)}</div>
          <div class="sh-person">${avatar(u, 64)}<b>${esc(u.name)}</b></div>
        </div>

        <p class="label">Jij krijgt van ${esc(u.name)}</p>
        <div class="chips wrap">${(m.get.length ? m.get : u.offers).map((k) => chip(cat(k).label, { active: p.get === k, action: 'p-get', attrs: `data-v="${k}"`, ic: k })).join('')}</div>

        <p class="label">${via ? `Jij geeft aan ${esc(via.name)} (ruilkring)` : `Jij geeft aan ${esc(u.name)}`}</p>
        <div class="chips wrap">${giveOptions.map((k) => chip(cat(k).label, { active: p.give === k, action: 'p-give', attrs: `data-v="${k}"`, ic: k })).join('')}</div>

        <div class="balance">
          <div class="balance-top"><b>Tijd &amp; moeite</b><span class="${balanced ? 'ok' : 'off'}">${balanced ? 'Eerlijke ruil' : 'Scheve verhouding'}</span></div>
          <div class="balance-bar"><span style="width:${pct}%"></span></div>
          <div class="balance-legend"><span>Jij geeft ± ${nl(gH)} uur</span><span>Je krijgt ± ${nl(rH)} uur</span></div>
          ${balanced ? '' : `<p class="hint">${icon('info', 13)} Spreek eventueel af dat de ander iets extra's doet, of ruil twee keer.</p>`}
        </div>

        <p class="label">Wanneer?</p>
        <div class="chips scroll">${days.map((n) => chip(fmtDate(daysFrom(n)), { active: p.day === n, action: 'p-day', attrs: `data-v="${n}"` })).join('')}</div>

        <label class="field"><span>Bericht (optioneel)</span>
          <textarea rows="3" maxlength="300" placeholder="Hoi ${esc(u.name)}! Zin om te ruilen?" data-model="proposal.note">${esc(p.note)}</textarea></label>

        <p class="hint">${icon('calendar', 13)} Dit wordt ruil ${used + 1} van max. ${YEAR_LIMIT} dit jaar.</p>
      </div>
      <div class="spacer"></div>
    </div>
    <div class="sticky-cta"><button class="btn dark big" data-action="send-proposal">${icon('send', 18)} Verstuur voorstel</button></div>`;
  }

  function statusTag(s) {
    const map = { voorgesteld: ['Voorgesteld', '#F6C7D9'], gepland: ['Gepland', '#BFD6EA'], afgerond: ['Afgerond', '#D9F27E'], geannuleerd: ['Geannuleerd', '#E6E1D8'] };
    const [l, c] = map[s] || [s, '#eee'];
    return `<span class="status" style="--c:${c}">${l}</span>`;
  }

  function viewSwaps() {
    const tab = state.swapsTab;
    const list = state.swaps
      .filter((s) => (tab === 'lopend' ? ['voorgesteld', 'gepland'].includes(s.status) : ['afgerond', 'geannuleerd'].includes(s.status)))
      .sort((a, b) => (tab === 'lopend' ? new Date(a.date) - new Date(b.date) : new Date(b.date) - new Date(a.date)));
    const used = swapsThisYear();
    return screen(`
      ${header({ title: 'Jouw ruilen', right: bellBtn() })}
      <div class="pad">
        <h1 class="hello sm">Hallo ${esc(state.me.name)}!</h1>
        <div class="limit-card">
          <div class="limit-top"><span>Ruilen dit jaar</span><b>${used} <small>/ ${YEAR_LIMIT}</small></b></div>
          <div class="progress"><span style="width:${Math.min(100, (used / YEAR_LIMIT) * 100)}%"></span></div>
        </div>
        <div class="chips">
          ${chip('Lopend', { active: tab === 'lopend', action: 'swaps-tab', attrs: 'data-v="lopend"' })}
          ${chip('Geschiedenis', { active: tab === 'klaar', action: 'swaps-tab', attrs: 'data-v="klaar"' })}
        </div>
        <div class="todo">
        ${list.length ? list.map((s) => {
          const u = userById(s.userId);
          const via = s.viaId ? userById(s.viaId) : null;
          return `<div class="todo-item">
            <div class="todo-main">
              ${s.neg ? `<a href="#/chat/${s.userId}" class="status" style="--c:#F6DF85">Onderhandelen ${icon('arrow', 11)}</a>` : statusTag(s.status)}
              <p><b>${esc(cat(s.get).label)}</b> van ${esc(u.name)}<br><span class="muted">in ruil voor ${esc(cat(s.give).label.toLowerCase())}${s.extra ? (s.extra === s.give ? ' (2×)' : ` + ${esc(cat(s.extra).label.toLowerCase())}`) : ''}${via ? ` (via ${esc(via.name)})` : ''}</span></p>
              <span class="muted sm">${icon('calendar', 12)} ${fmtDate(s.date)}${s.rating ? ` · ${stars(s.rating, 11)}` : ''}</span>
            </div>
            ${s.status === 'gepland' ? `<button class="todo-check" data-action="complete" data-id="${s.id}" aria-label="Afronden">${icon('check', 20)}</button>` : ''}
            ${s.status === 'voorgesteld' ? `<button class="todo-x" data-action="cancel-swap" data-id="${s.id}" aria-label="Annuleren">${icon('close', 16)}</button>` : ''}
            ${s.status === 'afgerond' ? `<span class="todo-done">${icon('check', 20)}</span>` : ''}
          </div>`;
        }).join('') : `<div class="empty">${icon('swap', 36)}<p>${tab === 'lopend' ? 'Nog geen lopende ruilen.' : 'Nog geen afgeronde ruilen.'}</p><a class="btn dark sm" href="#/home">Zoek een match</a></div>`}
        </div>
        ${Object.keys(state.chats).length ? `
        <div class="msg-card">
          <h4>Berichten</h4>
          ${Object.keys(state.chats).slice(0, 3).map((uid2) => {
            const last = state.chats[uid2][state.chats[uid2].length - 1];
            return `<a href="#/chat/${uid2}" class="msg-row"><span>${esc(userById(uid2).name)}: ${esc(last.text.slice(0, 34))}${last.text.length > 34 ? '…' : ''}</span><small>${fmtTime(last.t)}</small></a>`;
          }).join('')}
        </div>` : ''}
      </div>
    `, { navActive: 'swap' });
  }

  function viewChats() {
    const ids = Object.keys(state.chats).sort((a, b) => {
      const la = state.chats[a].at(-1).t, lb = state.chats[b].at(-1).t;
      return new Date(lb) - new Date(la);
    });
    return screen(`
      ${header({ title: 'Berichten', right: bellBtn() })}
      <div class="pad">
        ${ids.length ? `<div class="list">${ids.map((id) => {
          const u = userById(id); const last = state.chats[id].at(-1); const n = state.unread[id] || 0;
          return `<a class="li chat-li" href="#/chat/${id}">${avatar(u, 48)}
            <div class="li-main"><b>${esc(u.name)}</b><span>${last.from === 'me' ? 'Jij: ' : ''}${esc(last.text)}</span></div>
            <div class="li-end"><small>${fmtTime(last.t)}</small>${n ? `<span class="badge">${n}</span>` : ''}</div></a>`;
        }).join('')}</div>` : `<div class="empty">${icon('chat', 36)}<p>Nog geen berichten. Stuur iemand een berichtje vanaf zijn of haar profiel.</p><a class="btn dark sm" href="#/home">Naar matches</a></div>`}
      </div>
    `, { navActive: 'chat' });
  }

  function viewChat(id) {
    const u = userById(id);
    if (!u) return viewChats();
    state.unread[id] = 0; save();
    const msgs = state.chats[id] || [];
    return `<div class="screen chat" id="screen">
      ${header({ left: backBtn('#/chats'), title: `<a class="chat-title" href="#/user/${u.id}">${avatar(u, 30)} ${esc(u.name)}</a>`, right: `<button class="iconbtn" data-action="open-report" data-id="${u.id}" aria-label="Melden">${icon('flag', 16)}</button>` })}
      <div class="pad chat-body">
        <p class="safety">${icon('shield', 14)} Spreek de eerste keer af op een openbare plek of met iemand erbij. Deel nooit je bankgegevens.</p>
        ${msgs.map((msg) => `<div class="bubble ${msg.from === 'me' ? 'me' : ''}">${esc(msg.text)}<small>${fmtTime(msg.t)}</small></div>`).join('')}
        ${typing[u.id] ? `<div class="bubble typing"><span></span><span></span><span></span></div>` : ''}
      </div>
      <div class="spacer"></div>
    </div>
    <div class="composer-wrap">
    <div class="quick">${quickReplies(u.id).map((q) => `<button type="button" class="chip" data-action="quick-reply" data-id="${u.id}" data-v="${esc(q)}">${esc(q)}</button>`).join('')}</div>
    <form class="composer" data-form="chat" data-id="${u.id}">
      <input type="text" name="msg" placeholder="Typ een bericht…" autocomplete="off" maxlength="400">
      <button class="round dark" aria-label="Verstuur">${icon('send', 18)}</button>
    </form>
    </div>`;
  }

  function myAvatar() {
    return { bg: '#D9F27E', skin: '#F2C9A8', hair: 'bun', hairColor: '#6B4A2F', shirt: '#163D2E' };
  }

  function arcPath(cx, cy, r, a0, a1) {
    const rad = (a) => ((a - 90) * Math.PI) / 180;
    const x0 = cx + r * Math.cos(rad(a0)), y0 = cy + r * Math.sin(rad(a0));
    const x1 = cx + r * Math.cos(rad(a1)), y1 = cy + r * Math.sin(rad(a1));
    return `M${x0.toFixed(1)} ${y0.toFixed(1)}A${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1.toFixed(1)} ${y1.toFixed(1)}`;
  }

  // Ring zoals de "health score" uit de inspiratie: elk segment is een skill.
  function skillRing() {
    const skills = state.me.offers.slice(0, 8);
    const n = skills.length;
    const cx = 150, cy = 150, r = 112, gap = n > 1 ? 30 : 30;
    const seg = 360 / n;
    let arcs = '', icons = '';
    skills.forEach((k, i) => {
      const a0 = i * seg + gap / 2 - 20, a1 = (i + 1) * seg - gap / 2 - 20;
      arcs += `<path d="${arcPath(cx, cy, r, a0, a1)}" stroke="${cat(k).color}" stroke-width="36" stroke-linecap="round" fill="none"/>`;
      const mid = ((a0 + a1) / 2 - 90) * Math.PI / 180;
      const ix = cx + r * Math.cos(mid) - 11, iy = cy + r * Math.sin(mid) - 11;
      icons += `<g transform="translate(${ix.toFixed(1)} ${iy.toFixed(1)})" color="#14231C">${icon(k, 22)}</g>`;
    });
    const rt = myRating();
    return `<svg class="ring" viewBox="0 0 300 300" role="img" aria-label="Jouw skills en score">
      ${arcs}${icons}
      <text x="150" y="160" text-anchor="middle" class="ring-num">${rt ? nl(rt) : 'Nieuw'}</text>
      <text x="150" y="190" text-anchor="middle" class="ring-sub">${rt ? 'jouw score' : 'nog geen reviews'}</text>
    </svg>`;
  }

  function impact() {
    const done = state.swaps.filter((s) => s.status === 'afgerond');
    const hours = done.reduce((t, s) => t + cat(s.get).effort, 0);
    const saved = hours * HOUR_VALUE;
    const people = new Set(done.map((s) => s.userId)).size;
    const bikeKm = done.reduce((t, s) => t + (dist(state.me.wijk, userById(s.userId).wijk) <= BIKE_KM ? dist(state.me.wijk, userById(s.userId).wijk) * 2 : 0), 0);
    return { done: done.length, hours, saved, people, bikeKm };
  }

  function viewProfile() {
    const me = state.me;
    const im = impact();
    const used = swapsThisYear();
    const bars = [
      ['Uren', im.hours, 20, '#C9571E', nl(im.hours, 0)],
      ['Buren', im.people, 10, '#8FA83A', String(im.people)],
      ['Bespaard', im.saved, 500, '#E58AC6', '€' + nl(im.saved, 0)],
    ];
    const boostPrice = state.boosts < 5 ? 10 : state.boosts < 15 ? 8 : 5;
    const boosted = state.boostUntil && new Date(state.boostUntil) > new Date();
    const verif = me.verified || {};

    return screen(`
      ${header({ title: 'Jouw profiel', right: bellBtn() })}
      <div class="pad">
        ${skillRing()}
        <div class="profile-name">
          <h1>${esc(me.name)}</h1>
          <span class="muted">${icon('pin', 13)} ${esc(me.wijk)}, Arnhem</span>
        </div>
        <div class="action-row">
          <button class="btn dark" data-action="open-edit">${icon('edit', 16)} Bewerk skills</button>
          <button class="round" data-action="open-boost" aria-label="Boost">${icon('rocket', 18)}</button>
          <button class="round" data-action="invite" aria-label="Uitnodigen">${icon('gift', 18)}</button>
          <button class="round" data-action="share-impact" aria-label="Delen">${icon('share', 18)}</button>
        </div>

        <div class="assist">
          <small>Jaarlimiet</small>
          <p>Je hebt <b>${used} van de ${YEAR_LIMIT}</b> ruilen gebruikt dit jaar.${used >= YEAR_LIMIT - 5 ? ' <span class="hl">Bijna vol!</span>' : ''}</p>
          <div class="progress dark"><span style="width:${Math.min(100, (used / YEAR_LIMIT) * 100)}%"></span></div>
          <span class="assist-art">${icon('calendar', 90)}</span>
        </div>

        <div class="section-title"><h2>Jouw <em>impact</em></h2></div>
        <div class="bars">
          ${bars.map(([label, val, max, color, txt]) => {
            const h = Math.max(24, Math.min(100, (val / max) * 100));
            return `<div class="bar"><div class="bar-track"><div class="bar-fill" style="height:${h}%;--c:${color}"><span>${txt}</span></div></div><small>${label}</small></div>`;
          }).join('')}
        </div>
        <div class="points">
          <div class="points-top"><div><b>Geld bespaard</b><small>Op basis van ± ${euro(HOUR_VALUE)} per uur</small></div><span class="points-num">${euro(im.saved)}</span></div>
          <div class="points-grid">
            <div><small>Uren geruild</small><b>${nl(im.hours, 1)} u</b></div>
            <div><small>Gefietst i.p.v. auto</small><b>${nl(im.bikeKm, 1)} km</b></div>
            <div><small>Nieuwe buren</small><b>${im.people}</b></div>
          </div>
          <button class="btn orange big" data-action="share-impact">Deel je impact</button>
        </div>

        <div class="section-title"><h2>Mijn skills</h2><span class="muted">laat ze checken</span></div>
        <div class="list">
          ${me.offers.map((k) => {
            const st = verif[k];
            return `<div class="li"><span class="li-ic" style="--c:${cat(k).color}">${icon(k, 18)}</span>
              <div class="li-main"><b>${esc(cat(k).label)}</b><span>${st === 'ok' ? 'Gecheckt door SkillSwap' : st === 'pending' ? 'Wordt gecontroleerd…' : 'Nog niet gecheckt'}</span></div>
              ${st === 'ok' ? `<span class="verified">${icon('shield', 14)} Gecheckt</span>` : st === 'pending' ? `<span class="muted sm">Even geduld</span>` : `<button class="btn ghost sm" data-action="open-verify" data-v="${k}">Laat checken</button>`}</div>`;
          }).join('')}
        </div>
        <p class="label">Ik zoek hulp bij</p>
        <div class="chips wrap">${me.wants.map((k) => skillChip(k)).join('')}</div>

        <div class="section-title"><h2>Abonnement</h2></div>
        <div class="sub-card">
          <div><b>SkillSwap ${me.plan === 'jaar' ? 'Jaar' : 'Maand'}</b><span>${me.plan === 'jaar' ? euro(PRICE.jaar) + ' per jaar' : euro(PRICE.maand) + ' per maand'} · geen kosten per ruil</span></div>
          <button class="btn ghost sm" data-action="switch-plan">Wissel naar ${me.plan === 'jaar' ? 'maand' : 'jaar'}</button>
        </div>
        <div class="sub-card boost ${boosted ? 'on' : ''}">
          <div><b>${icon('rocket', 15)} Boost je aanbod</b><span>${boosted ? `Je staat bovenaan tot ${fmtDate(state.boostUntil)}` : `7 dagen bovenaan in de zoekresultaten · nu ${euro(boostPrice)}`}</span></div>
          <button class="btn dark sm" data-action="open-boost">${boosted ? 'Bekijk' : 'Boost'}</button>
        </div>

        <div class="section-title"><h2>Hulp &amp; veiligheid</h2></div>
        <div class="list menu">
          ${isStandalone() ? '' : `<button class="li" data-action="install">${icon('upload', 18)}<div class="li-main"><b>Installeer als app</b><span>Zet SkillSwap op je beginscherm</span></div>${icon('arrow', 16)}</button>`}
          <button class="li" data-action="about-check"><span class="vf">${icon('check', 11)}</span><div class="li-main"><b>Wat betekent het vinkje?</b><span>Skills die gecheckt zijn door SkillSwap</span></div>${icon('arrow', 16)}</button>
          <button class="li" data-action="support">${icon('headset', 18)}<div class="li-main"><b>Klantenservice</b><span>Klacht, probleem of idee? Wij helpen je.</span></div>${icon('arrow', 16)}</button>
          <a class="li" href="https://www.belastingdienst.nl/" target="_blank" rel="noopener">${icon('euro', 18)}<div class="li-main"><b>Belasting &amp; bijverdiensten</b><span>Wat moet je opgeven?</span></div>${icon('arrow', 16)}</a>
          <button class="li" data-action="terms">${icon('doc', 18)}<div class="li-main"><b>Gebruiksvoorwaarden</b><span>Afspraken voor eerlijk ruilen</span></div>${icon('arrow', 16)}</button>
          <button class="li" data-action="reset">${icon('refresh', 18)}<div class="li-main"><b>Demo opnieuw starten</b><span>Wist alle gegevens in deze browser</span></div>${icon('arrow', 16)}</button>
        </div>
        <p class="footer-note">${logoMark(22)} SkillSwap · Voor wat, hoort wat · Arnhem</p>
      </div>
    `, { navActive: 'user' });
  }

  function viewNotifications() {
    const list = state.notifications;
    const html = `<div class="screen" id="screen">
      ${header({ left: backBtn('#/home'), title: 'Meldingen' })}
      <div class="pad">
        ${list.length ? `<div class="list">${list.map((n) => `<a class="li notif ${n.read ? '' : 'unread'}" href="${n.link || '#/home'}">
          <span class="li-ic" style="--c:#D9F27E">${icon('bell', 16)}</span>
          <div class="li-main"><b>${esc(n.text)}</b><span>${fmtDate(n.t)} · ${fmtTime(n.t)}</span></div></a>`).join('')}</div>`
          : `<div class="empty">${icon('bell', 36)}<p>Geen meldingen.</p></div>`}
      </div><div class="spacer"></div></div>`;
    state.notifications.forEach((n) => (n.read = true)); save();
    return html;
  }

  /* ---------------- sheets ---------------- */
  function openSheet(inner) {
    sheetRoot.innerHTML = `<div class="sheet-backdrop" data-action="close-sheet"></div><div class="sheet" role="dialog" aria-modal="true"><div class="sheet-grip"></div>${inner}</div>`;
    sheetRoot.classList.add('open');
  }
  function closeSheet() { sheetRoot.classList.remove('open'); sheetRoot.innerHTML = ''; }

  function filterSheet() {
    const f = state.filters;
    openSheet(`
      <h2 class="sheet-title">Filters</h2>
      <p class="label">Welke dienst zoek je?</p>
      <div class="chips wrap">${chip('Alles', { active: !f.cat, action: 'f-cat', attrs: 'data-v=""' })}</div>${groupedChips(Object.keys(CATEGORIES), (k) => chip(cat(k).label, { active: f.cat === k, action: 'f-cat', attrs: `data-v="${k}"`, ic: k }))}
      <p class="label">Minimale score <b id="minR">${f.minRating ? nl(f.minRating) + '+' : 'alles'}</b></p>
      <input type="range" min="0" max="5" step="0.5" value="${f.minRating}" data-model="filters.minRating" data-out="minR">
      <p class="label">Maximale afstand <b id="maxK">${f.maxKm} km</b></p>
      <input type="range" min="1" max="10" step="1" value="${f.maxKm}" data-model="filters.maxKm" data-out="maxK">
      <label class="switch"><input type="checkbox" data-model="filters.verifiedOnly" ${f.verifiedOnly ? 'checked' : ''}><span>Alleen gecheckte skills</span></label>
      <label class="switch"><input type="checkbox" data-model="filters.eduOnly" ${f.eduOnly ? 'checked' : ''}><span>Alleen met opleiding of ervaring</span></label>
      <div class="sheet-actions"><button class="btn ghost" data-action="reset-filters">Wissen</button><button class="btn dark" data-action="apply-filters">Toon resultaten</button></div>
    `);
  }

  function reportSheet(id) {
    const u = userById(id);
    const reasons = ['Kwam niet opdagen', 'Dienst slecht uitgevoerd', 'Ongepast gedrag', 'Vraagt om geld of bankgegevens', 'Nepprofiel', 'Iets anders'];
    openSheet(`
      <h2 class="sheet-title">${esc(u.name)} melden</h2>
      <p class="sub">Je melding is anoniem. Ons team bekijkt hem binnen 24 uur.</p>
      <div class="list">${reasons.map((r, i) => `<label class="radio"><input type="radio" name="reason" value="${i}" ${i === 0 ? 'checked' : ''}><span>${r}</span></label>`).join('')}</div>
      <div class="sheet-actions"><button class="btn ghost" data-action="close-sheet">Annuleren</button><button class="btn dark" data-action="send-report">Verstuur melding</button></div>
    `);
  }

  function verifySheet(k) {
    openSheet(`
      <h2 class="sheet-title">Laat ${esc(cat(k).label.toLowerCase())} checken</h2>
      <p class="sub">Met een vinkje vertrouwen mensen je sneller. Upload een bewijs, bijvoorbeeld:</p>
      <ul class="bullets"><li>Diploma of certificaat</li><li>Foto's van eerder werk</li><li>Verklaring van een (oud-)werkgever</li></ul>
      <label class="upload">${icon('upload', 22)}<span>Kies een bestand</span><input type="file" accept="image/*,.pdf" data-action-change="verify-file"></label>
      <div class="sheet-actions"><button class="btn ghost" data-action="close-sheet">Later</button><button class="btn dark" data-action="send-verify" data-v="${k}">Verstuur</button></div>
    `);
  }

  function rateSheet(id) {
    const s = state.swaps.find((x) => x.id === id);
    const u = userById(s.userId);
    openSheet(`
      <h2 class="sheet-title">Hoe was je ruil met ${esc(u.name)}?</h2>
      <p class="sub">${esc(cat(s.get).label)} in ruil voor ${esc(cat(s.give).label.toLowerCase())}</p>
      <div class="rate" data-id="${id}">${[1, 2, 3, 4, 5].map((n) => `<button class="rate-star" data-action="rate" data-n="${n}" aria-label="${n} sterren">${starIcon(36, false)}</button>`).join('')}</div>
      <label class="field"><span>Review (optioneel)</span><textarea rows="3" id="reviewText" placeholder="Wat ging er goed?"></textarea></label>
      <div class="sheet-actions"><button class="btn ghost" data-action="close-sheet">Later</button><button class="btn dark" data-action="submit-rating" data-id="${id}" id="rateBtn" disabled>Afronden</button></div>
    `);
  }

  // Uitleg over het vinkje, met wat er bij deze persoon gecheckt is
  function checkSheet(u) {
    const checked = u ? u.verified : [];
    openSheet(`
      <h2 class="sheet-title"><span class="vf big">${icon('check', 14)}</span> Wat betekent het vinkje?</h2>
      <p class="sub">Een skill met een vinkje is <b>gecheckt door SkillSwap</b>. Zo weet je dat iemand echt kan wat hij of zij aanbiedt.</p>
      <div class="list">
        <div class="li">${icon('upload', 18)}<div class="li-main"><b>1. Bewijs uploaden</b><span>Een diploma, certificaat, verklaring van een werkgever of foto's van eerder werk.</span></div></div>
        <div class="li">${icon('search', 18)}<div class="li-main"><b>2. Controle door SkillSwap</b><span>Ons team bekijkt het bewijs binnen 2 werkdagen.</span></div></div>
        <div class="li">${icon('shield', 18)}<div class="li-main"><b>3. Vinkje erbij</b><span>Bij oppassen en zorg vragen we ook een VOG (Verklaring Omtrent het Gedrag).</span></div></div>
      </div>
      ${checked.length ? `
      <p class="label">Gecheckt bij ${esc(u.name)}</p>
      <div class="list">${checked.map((k) => `<div class="li"><span class="li-ic" style="--c:${cat(k).color}">${icon(k, 18)}</span><div class="li-main"><b>${esc(cat(k).label)}</b><span>${esc((u.proof && u.proof[k]) || 'Bewijs gecontroleerd')}</span></div><span class="verified">${icon('check', 13)}</span></div>`).join('')}</div>` : ''}
      <p class="hint">${icon('info', 13)} Geen vinkje? Dan kan iemand het nog steeds goed kunnen. Kijk dan naar de beoordelingen.</p>
      <div class="sheet-actions"><button class="btn ghost" data-action="goto-profile">Mijn skills laten checken</button><button class="btn dark" data-action="close-sheet">Duidelijk</button></div>
    `);
  }

  function editSheet() {
    const me = state.me;
    const all = Object.keys(CATEGORIES);
    openSheet(`
      <h2 class="sheet-title">Bewerk je skills</h2>
      <p class="label">Ik bied aan</p>
      ${groupedChips(all, (k) => chip(cat(k).label, { active: me.offers.includes(k), action: 'toggle-me', attrs: `data-list="offers" data-v="${k}"`, ic: k }))}
      <p class="label">Ik zoek hulp bij</p>
      ${groupedChips(all, (k) => chip(cat(k).label, { active: me.wants.includes(k), action: 'toggle-me', attrs: `data-list="wants" data-v="${k}"`, ic: k }))}
      <div class="sheet-actions"><button class="btn dark" data-action="close-edit">Klaar</button></div>
    `);
  }

  function boostSheet() {
    const price = state.boosts < 5 ? 10 : state.boosts < 15 ? 8 : 5;
    openSheet(`
      <h2 class="sheet-title">${icon('rocket', 20)} Boost je aanbod</h2>
      <p class="sub">Je skills staan 7 dagen bovenaan als iemand in jouw buurt zoekt. Hoe vaker je boost, hoe goedkoper.</p>
      <div class="tiers">
        <div class="tier ${state.boosts < 5 ? 'on' : ''}"><b>${euro(10)}</b><small>boost 1 t/m 5</small></div>
        <div class="tier ${state.boosts >= 5 && state.boosts < 15 ? 'on' : ''}"><b>${euro(8)}</b><small>boost 6 t/m 15</small></div>
        <div class="tier ${state.boosts >= 15 ? 'on' : ''}"><b>${euro(5)}</b><small>vanaf boost 16</small></div>
      </div>
      <p class="hint">${icon('info', 13)} Je hebt ${state.boosts}× geboost. Geboost aanbod wordt gemarkeerd als "Uitgelicht" (Digital Services Act).</p>
      <div class="sheet-actions"><button class="btn ghost" data-action="close-sheet">Annuleren</button><button class="btn dark" data-action="buy-boost">Boost voor ${euro(price)}</button></div>
    `);
  }

  function installSheet() {
    const step = (n, html) => `<div class="step"><span class="step-n">${n}</span><div>${html}</div></div>`;
    let body;
    if (isIOS() && !isIOSSafari()) {
      body = `<p class="sub">Op een iPhone kan dit alleen via <b>Safari</b>. Kopieer de link en open hem in Safari.</p>
        <button class="btn dark big" data-action="copy-link">Kopieer link</button>`;
    } else if (isIOS()) {
      body = `<p class="sub">In drie tikken staat SkillSwap als app op je beginscherm.</p>
        ${step(1, `Tik onderin op <span class="kbd">${icon('upload', 15)} Deel</span>`)}
        ${step(2, 'Scrol omlaag en kies <b>Zet op beginscherm</b>')}
        ${step(3, 'Tik rechtsboven op <b>Voeg toe</b>')}
        <div class="install-arrow">${icon('down', 26)}</div>`;
    } else {
      body = `<p class="sub">In twee tikken staat SkillSwap als app op je beginscherm.</p>
        ${step(1, `Tik rechtsboven op <span class="kbd">⋮</span>`)}
        ${step(2, 'Kies <b>App installeren</b> of <b>Toevoegen aan startscherm</b>')}`;
    }
    openSheet(`
      <div class="install-head"><img src="assets/icon-192.png" alt="" width="64" height="64"><div><b>SkillSwap</b><span>Voor wat, hoort wat</span></div></div>
      <h2 class="sheet-title">Installeer de app</h2>
      ${body}
      <p class="hint">${icon('info', 13)} Daarna open je SkillSwap met het icoontje, schermvullend en ook zonder internet.</p>
      <div class="sheet-actions"><button class="btn ghost" data-action="close-sheet">Sluiten</button></div>`);
  }

  function infoSheet(title, html) {
    openSheet(`<h2 class="sheet-title">${title}</h2>${html}<div class="sheet-actions"><button class="btn dark" data-action="close-sheet">Sluiten</button></div>`);
  }

  /* ---------------- acties ---------------- */
  function finishOnboarding() {
    const d = state.draft;
    state.me = { name: d.name.trim(), wijk: d.wijk, offers: d.offers.slice(), wants: d.wants.slice(), plan: d.plan, verified: {} };
    state.onboarded = true;
    seedDemo();
    save();
    location.hash = '#/home';
  }

  // Wat demo-geschiedenis zodat het prototype gevuld oogt.
  function seedDemo() {
    const me = state.me;
    const ranked = USERS.map((u) => ({ u, m: matchInfo(u) })).sort((a, b) => b.m.score - a.m.score);
    const pick = (u) => ({
      give: u.wants.find((s) => me.offers.includes(s)) || me.offers[0],
      get: u.offers.find((s) => me.wants.includes(s)) || u.offers[0],
    });
    const hist = [ranked[3], ranked[4]].filter(Boolean);
    hist.forEach(({ u }, i) => {
      state.swaps.push({ id: uid(), userId: u.id, ...pick(u), date: daysFrom(-20 + i * 9), created: daysFrom(-24 + i * 9), status: 'afgerond', rating: 5 });
      state.received.push(5);
    });
    const best = ranked[0].u;
    const p = pick(best);
    addMsg(best.id, 'them', `Hoi ${me.name}! Ik zag dat je ${cat(p.give).label.toLowerCase()} aanbiedt. Ik kan je helpen met ${cat(p.get).label.toLowerCase()}. Zin om te ruilen?`);
    notify(`Welkom bij SkillSwap, ${me.name}!`, '#/profile');
    notify(`${best.name} heeft je een bericht gestuurd`, `#/chat/${best.id}`);
  }

  function sendProposal() {
    const p = proposal;
    if (swapsThisYear() >= YEAR_LIMIT) {
      infoSheet('Jaarlimiet bereikt', `<p class="sub">Je hebt dit jaar al ${YEAR_LIMIT} keer geruild. Om te voorkomen dat je ongemerkt ondernemer wordt, kun je pas volgend jaar weer ruilen. <a class="link" href="https://www.kvk.nl/starten/moet-ik-mijn-bedrijf-inschrijven-bij-kvk/" target="_blank" rel="noopener">Lees meer bij de KVK</a></p>`);
      return;
    }
    const u = userById(p.userId);
    const m = matchInfo(u);
    const s = { id: uid(), userId: u.id, give: p.give, get: p.get, date: daysFrom(p.day), created: new Date().toISOString(), status: 'voorgesteld', viaId: !m.give.length && m.circle ? m.circle.via : null };
    state.swaps.push(s);
    addMsg(u.id, 'me', p.note.trim() || `Hoi ${u.name}! Zin om ${cat(p.get).label.toLowerCase()} te ruilen tegen ${cat(p.give).label.toLowerCase()} op ${fmtDate(s.date)}?`);
    state.unread[u.id] = 0;
    proposal = null;
    save();
    toast(`Voorstel verstuurd naar ${u.name}`);
    location.hash = '#/swaps';
    // Simulatie: de ander reageert na een paar seconden (accepteren, onderhandelen of een andere dag voorstellen).
    botTyping(u.id, 3200, () => botOnProposal(u, s));
  }

  /* ---------------- nep-gebruikers in de chat ----------------
     De voorbeeldgebruikers zijn geen echte mensen. Deze code laat ze
     zo echt mogelijk reageren: ze beantwoorden vragen, stellen soms een
     andere dag voor en onderhandelen als zij veel meer werk hebben. */
  const AVAILABLE = {
    nicolle: 'doordeweeks na mijn colleges, rond 16:00', tim: 'op zaterdag, doordeweeks werk ik in tuinen',
    youssef: 'op maandag (dan is de winkel dicht) of in de avond', sanne: 'op woensdagmiddag en in het weekend',
    lotte: 'elke dag behalve dinsdag', daan: 'na 18:00 of in het weekend', fatima: 'overdag, ik werk thuis',
    bram: 'op vrijdag en zaterdag', emma: 'na 17:30 of op zondag', kees: 'overdag en in de avond, ik ben met pensioen',
    mila: 'op donderdag en vrijdag', ahmed: 'in de ochtend, \'s middags geef ik les',
  };
  // Deze gebruikers hebben op de voorgestelde dag vaak geen tijd en vragen om een andere dag
  const BUSY = ['tim', 'fatima', 'ahmed', 'emma'];
  const EMO = ['😊', '👍', '🙌', '😄'];
  const lc = (k) => cat(k).label.toLowerCase();
  const hrs = (k) => `${nl(cat(k).effort, cat(k).effort % 1 ? 1 : 0)} uur`;
  const typing = {};            // wie is er aan het typen (wordt niet opgeslagen)
  const fallbackIdx = {};

  function say(u, text) {
    return u.emoji && !/[\u{1F300}-\u{1FAFF}]/u.test(text) ? `${text} ${EMO[text.length % EMO.length]}` : text;
  }
  function botTyping(id, ms, fn) {
    typing[id] = true;
    if (location.hash === `#/chat/${id}`) rerender(true);
    setTimeout(() => {
      typing[id] = false;
      fn();
      save();
      if (location.hash === `#/chat/${id}`) rerender(true);
      else { toast(`Nieuw bericht van ${userById(id).name}`); rerender(true); }
    }, ms);
  }
  const openSwap = (id) => state.swaps.filter((x) => x.userId === id && ['voorgesteld', 'gepland'].includes(x.status)).at(-1);
  // Wat zou deze persoon er graag nog bij willen? Iets anders wat ik kan, of anders hetzelfde nog een keer.
  function pickExtra(u, swap) {
    const other = state.me.offers.find((k) => u.wants.includes(k) && k !== swap.give);
    return other || swap.give;
  }
  const extraText = (extra, swap) => (extra === swap.give ? `${lc(extra)} twee keer doen` : `ook ${lc(extra)} doen`);

  function planSwap(u, sw, msg) {
    sw.status = 'gepland'; sw.neg = false;
    delete state.neg[u.id];
    addMsg(u.id, 'them', say(u, msg));
    notify(`${u.name} heeft jullie ruil ingepland`, '#/swaps');
  }

  // Reactie op een ruilvoorstel
  function botOnProposal(u, sw) {
    if (!sw || sw.status !== 'voorgesteld') return;
    const gap = cat(sw.get).effort - cat(sw.give).effort;   // > 0: de ander heeft meer werk
    const agreed = state.agreed[u.id];
    if (agreed) {
      sw.extra = agreed; delete state.agreed[u.id];
      return planSwap(u, sw, `Top, precies zoals we hadden afgesproken! Tot ${fmtDate(sw.date)}`);
    }
    if (gap >= 1.5) {
      const extra = pickExtra(u, sw);
      sw.neg = true;
      state.neg[u.id] = { stage: 'extra', swapId: sw.id, extra, tries: 0 };
      addMsg(u.id, 'them', say(u, `Hoi ${state.me.name}! Leuk voorstel. Maar eerlijk is eerlijk: ${lc(sw.get)} kost mij zo'n ${hrs(sw.get)} en ${lc(sw.give)} ongeveer ${hrs(sw.give)}. Zou je ${extraText(extra, sw)}? Dan is het voor ons allebei eerlijk.`));
      notify(`${u.name} wil onderhandelen over je voorstel`, `#/chat/${u.id}`);
      return;
    }
    if (BUSY.includes(u.id) && !sw.moved) {
      const day = Math.round((new Date(sw.date) - new Date()) / 864e5) + 2;
      sw.neg = true;
      state.neg[u.id] = { stage: 'day', swapId: sw.id, day };
      addMsg(u.id, 'them', say(u, `Hoi! Ik wil graag ruilen, maar ${fmtDate(sw.date)} lukt mij helaas niet. Ik kan meestal ${AVAILABLE[u.id]}. Kan het ook op ${fmtDate(daysFrom(day))}?`));
      notify(`${u.name} stelt een andere dag voor`, `#/chat/${u.id}`);
      return;
    }
    if (gap <= -1.5) return planSwap(u, sw, `Wat aardig! Eigenlijk is dat meer werk voor jou dan voor mij. Ik heb je voorstel geaccepteerd, en ik neem iets lekkers mee. Tot ${fmtDate(sw.date)}!`);
    planSwap(u, sw, `Top, ik heb je voorstel geaccepteerd! Tot ${fmtDate(sw.date)}`);
  }

  const YES = /\b(ja+|jep|yes|ok[eé]?|prima|akkoord|deal|goed|top|doen|afgesproken|past|zeker|natuurlijk|graag)\b/;
  const NO = /\b(nee+|nope|liever niet|te ?veel|niet|anders|kan niet|geen)\b/;

  // Antwoord op een chatbericht
  function botReply(u, text) {
    const t = text.toLowerCase();
    const n = state.neg[u.id];
    const sw = n ? state.swaps.find((x) => x.id === n.swapId) : null;

    // 1. Er loopt een onderhandeling
    if (n && n.stage === 'extra') {
      const extraName = !n.extra ? '' : sw ? extraText(n.extra, sw) : `ook ${lc(n.extra)} doen`;
      if (NO.test(t)) {
        n.tries++;
        if (n.tries === 1) {
          const small = state.me.offers.find((k) => cat(k).effort <= 1 && k !== (sw && sw.give));
          n.extra = small || null;
          return small
            ? `Hmm, dat snap ik. Wat als je er dan iets kleins bij doet, bijvoorbeeld ${lc(small)}? Dan wil ik het wel doen.`
            : `Oké, ik wil je wel tegemoetkomen. Dan doen we het deze keer zo, maar de volgende keer doe jij iets extra's. Afgesproken?`;
        }
        if (sw) { sw.status = 'geannuleerd'; sw.neg = false; }
        delete state.neg[u.id];
        return `Dan laat ik het deze keer even schieten, sorry! Het wordt voor mij gewoon te veel werk. Misschien kunnen we iets anders ruilen dat meer in balans is?`;
      }
      if (YES.test(t)) {
        if (!sw) { state.agreed[u.id] = n.extra; delete state.neg[u.id]; return `Super! Stuur je een ruilvoorstel via de knop op mijn profiel? Dan accepteer ik het meteen.`; }
        sw.extra = n.extra; sw.status = 'gepland'; sw.neg = false;
        delete state.neg[u.id];
        notify(`${u.name} heeft jullie ruil ingepland`, '#/swaps');
        return `Deal! Dan zie ik je ${fmtDate(sw.date)}. Ik heb het ingepland.`;
      }
      return n.extra ? `Dus wat denk je, wil je ${extraName}? Dan hebben we een deal.` : 'Dus deze keer zo, en de volgende keer doe jij iets extra\'s. Is dat goed?';
    }
    if (n && n.stage === 'day') {
      if (NO.test(t)) {
        if (sw) { sw.moved = true; sw.status = 'gepland'; sw.neg = false; }
        delete state.neg[u.id];
        notify(`${u.name} heeft jullie ruil ingepland`, '#/swaps');
        return `Oké, ik ga mijn afspraak verzetten. Dan houden we gewoon ${sw ? fmtDate(sw.date) : 'de dag die jij voorstelde'}!`;
      }
      if (YES.test(t)) {
        if (sw) { sw.date = daysFrom(n.day); sw.moved = true; sw.status = 'gepland'; sw.neg = false; }
        delete state.neg[u.id];
        notify(`${u.name} heeft jullie ruil ingepland`, '#/swaps');
        return `Fijn, dan zie ik je op ${fmtDate(daysFrom(n.day))}!`;
      }
      return `Past ${fmtDate(daysFrom(n.day))} jou? Laat maar weten.`;
    }

    // 2. Gewone vragen
    const cur = openSwap(u.id);
    const mentioned = Object.keys(CATEGORIES).find((k) => t.includes(lc(k)) || (k.length > 2 && new RegExp(`\\b${k}\\b`).test(t)));
    if (/geld|betal|euro|€|kost|prijs/.test(t)) return 'Bij SkillSwap betalen we niet met geld, we ruilen tijd. Daarom vind ik het wel fijn als het ongeveer evenveel werk is.';
    if (/ervaring|diploma|kun je (dat|het) (wel|goed)|goed in|gecheckt|bewijs/.test(t)) {
      const k = u.verified[0];
      return k ? `Ja hoor! ${u.proof && u.proof[k] ? u.proof[k] + '. ' : ''}Mijn ${lc(k)} is ook gecheckt door SkillSwap, dat zie je aan het vinkje.`
        : `Ik heb nog geen vinkje, maar wel ervaring: ${u.education || 'ik doe het al jaren'}. Kijk ook even naar mijn beoordelingen!`;
    }
    if (/waar|adres|locatie|bij jou|bij mij|afspreken/.test(t)) return `Zullen we de eerste keer afspreken op een openbare plek in ${u.wijk}? Daarna kan ik ook bij je langskomen.`;
    if (/wanneer|welke dag|tijd|morgen|weekend|maandag|dinsdag|woensdag|donderdag|vrijdag|zaterdag|zondag|avond|middag|ochtend/.test(t)) {
      return cur ? `We hadden ${fmtDate(cur.date)} afgesproken. Ik kan meestal ${AVAILABLE[u.id]}.` : `Ik kan meestal ${AVAILABLE[u.id]}. Wat past jou?`;
    }
    if (mentioned && !/ruil/.test(t)) {
      if (u.offers.includes(mentioned)) return `${cat(mentioned).label}? Daar kan ik je zeker mee helpen. Het kost meestal zo'n ${hrs(mentioned)}.`;
      if (u.wants.includes(mentioned)) return `Oh, ${lc(mentioned)} zoek ik juist! Kun jij dat? Dan kunnen we misschien ruilen.`;
      return `${cat(mentioned).label} kan ik helaas niet. Maar misschien kan iemand anders in de app je helpen!`;
    }
    if (/ruil|deal|voorstel|samen|helpen/.test(t)) {
      const get = u.offers.find((k) => state.me.wants.includes(k)) || u.offers[0];
      const give = state.me.offers.find((k) => u.wants.includes(k));
      if (!give) return `Ik zoek eigenlijk ${u.wants.slice(0, 2).map(lc).join(' of ')}. Misschien kunnen we een ruilkring maken met iemand anders?`;
      const gap = cat(get).effort - cat(give).effort;
      if (gap >= 1.5) {
        const fake = { give };
        const extra = pickExtra(u, fake);
        state.neg[u.id] = { stage: 'extra', swapId: null, extra, tries: 0 };
        return `Leuk! Ik kan je helpen met ${lc(get)}. Maar dat kost mij zo'n ${hrs(get)}, en ${lc(give)} ongeveer ${hrs(give)}. Zou je ${extraText(extra, fake)}?`;
      }
      return `Leuk! Ik help jou met ${lc(get)} en jij mij met ${lc(give)}? Stuur maar een ruilvoorstel via de knop op mijn profiel.`;
    }
    if (/^(hoi|hey|hallo|hi|hee|goedemorgen|goedemiddag|goedenavond|yo)\b/.test(t)) return `Hoi ${state.me.name}! Leuk dat je me een berichtje stuurt. Waar kan ik je mee helpen?`;
    if (/bedankt|dank je|dankjewel|thanks|merci/.test(t)) return 'Graag gedaan! Ik vond het leuk.';
    if (/tot (dan|straks|zaterdag|morgen)|doei|later/.test(t)) return 'Tot dan!';
    const fb = [
      'Dat klinkt goed! Zullen we het via een ruilvoorstel vastleggen?',
      `Ik woon in ${u.wijk}, dus dat is lekker dichtbij.`,
      'Goede vraag! Wat zou jij het fijnst vinden?',
      'Leuk! Heb je verder nog vragen?',
    ];
    fallbackIdx[u.id] = ((fallbackIdx[u.id] ?? -1) + 1) % fb.length;
    return fb[fallbackIdx[u.id]];
  }

  // Snelle antwoordknoppen onder de chat
  function quickReplies(id) {
    const n = state.neg[id];
    if (n && n.stage === 'extra') {
      const sw = state.swaps.find((x) => x.id === n.swapId) || { give: null };
      const yes = n.extra ? (n.extra === sw.give ? 'Oké, ik doe het twee keer' : `Oké, ik doe ook ${lc(n.extra)}`) : 'Afgesproken!';
      return [yes, 'Nee, dat vind ik te veel'];
    }
    if (n && n.stage === 'day') return ['Ja, die dag past', 'Nee, liever de oude dag'];
    return ['Wanneer kun je?', 'Heb je hier ervaring mee?', 'Waar spreken we af?'];
  }

  function sendChat(id, text) {
    addMsg(id, 'me', text); state.unread[id] = 0; save(); rerender(true);
    const u = userById(id);
    botTyping(id, 1200 + Math.min(1800, text.length * 25), () => addMsg(id, 'them', say(u, botReply(u, text))));
  }


  const actions = {
    'set-wijk': (el) => { state.draft.wijk = el.dataset.v; save(); rerender(); },
    'toggle-draft': (el) => {
      const l = state.draft[el.dataset.list], v = el.dataset.v, i = l.indexOf(v);
      i >= 0 ? l.splice(i, 1) : l.push(v);
      if (el.dataset.list === 'offers') state.draft.wants = state.draft.wants.filter((w) => w !== v);
      save(); rerender();
    },
    'set-plan': (el) => { state.draft.plan = el.dataset.v; save(); rerender(); },
    'ob-next': (el) => {
      const step = +el.dataset.step;
      if (step >= 4) finishOnboarding();
      else location.hash = `#/onboarding/${step + 1}`;
    },
    'home-tab': (el) => { state.homeTab = el.dataset.v; save(); rerender(); },
    'quick-cat': (el) => { state.filters.cat = state.filters.cat === el.dataset.v ? null : el.dataset.v; save(); rerender(); },
    'open-filter': () => filterSheet(),
    'o-group': (el) => { state.ontdek.group = el.dataset.v || null; save(); rerender(); },
    'o-sort': (el) => { state.ontdek.sort = el.dataset.v; save(); rerender(); },
    'quick-reply': (el) => { if (!typing[el.dataset.id]) sendChat(el.dataset.id, el.dataset.v); },
    'about-check': (el) => checkSheet(el.dataset.id ? userById(el.dataset.id) : null),
    'f-cat': (el) => { state.filters.cat = el.dataset.v || null; save(); filterSheet(); },
    'apply-filters': () => { closeSheet(); save(); rerender(); },
    'reset-filters': () => { state.filters = freshState().filters; save(); closeSheet(); rerender(); },
    'city': () => toast('SkillSwap start in Arnhem. Andere steden volgen zodra hier genoeg ruilers zijn!'),
    'close-sheet': () => closeSheet(),
    'goto-profile': () => { closeSheet(); location.hash = '#/profile'; },
    'install': async () => {
      if (installPrompt) {
        installPrompt.prompt();
        const { outcome } = await installPrompt.userChoice;
        installPrompt = null;
        if (outcome === 'accepted') toast('SkillSwap wordt geïnstalleerd…');
      } else installSheet();
    },
    'copy-link': async () => {
      try { await navigator.clipboard.writeText(location.href.split('#')[0]); toast('Link gekopieerd. Plak hem in Safari.'); } catch (e) { toast(location.href.split('#')[0]); }
    },
    'open-report': (el) => reportSheet(el.dataset.id),
    'send-report': () => { closeSheet(); toast('Bedankt! We bekijken je melding binnen 24 uur.'); },
    'p-get': (el) => { proposal.get = el.dataset.v; rerender(); },
    'p-give': (el) => { proposal.give = el.dataset.v; rerender(); },
    'p-day': (el) => { proposal.day = +el.dataset.v; rerender(); },
    'send-proposal': () => sendProposal(),
    'swaps-tab': (el) => { state.swapsTab = el.dataset.v; save(); rerender(); },
    'cancel-swap': (el) => {
      const s = state.swaps.find((x) => x.id === el.dataset.id);
      if (s) { s.status = 'geannuleerd'; save(); toast('Voorstel geannuleerd'); rerender(); }
    },
    'complete': (el) => rateSheet(el.dataset.id),
    'rate': (el) => {
      const n = +el.dataset.n;
      el.parentElement.dataset.n = n;
      el.parentElement.querySelectorAll('.rate-star').forEach((b, i) => {
        b.classList.toggle('on', i < n);
        b.innerHTML = starIcon(36, i < n);
      });
      document.getElementById('rateBtn').disabled = false;
    },
    'submit-rating': (el) => {
      const s = state.swaps.find((x) => x.id === el.dataset.id);
      const n = +(document.querySelector('.rate').dataset.n || 5);
      s.status = 'afgerond'; s.rating = n;
      state.received.push(5); // simulatie: de ander beoordeelt jou ook
      closeSheet(); save();
      toast('Ruil afgerond. Bedankt voor je review!');
      rerender();
    },
    'open-verify': (el) => verifySheet(el.dataset.v),
    'send-verify': (el) => {
      const k = el.dataset.v;
      state.me.verified[k] = 'pending'; save(); closeSheet(); rerender();
      toast('Bewijs verstuurd! We controleren het zo snel mogelijk.');
      setTimeout(() => {
        state.me.verified[k] = 'ok';
        notify(`Je skill ${cat(k).label.toLowerCase()} is gecheckt ✓`, '#/profile');
        save(); rerender();
      }, 4000);
    },
    'open-edit': () => editSheet(),
    'toggle-me': (el) => {
      const list = el.dataset.list, other = list === 'offers' ? 'wants' : 'offers';
      const l = state.me[list], v = el.dataset.v, i = l.indexOf(v);
      if (i >= 0) { if (l.length > 1) l.splice(i, 1); else toast('Kies er minstens één'); }
      else { l.push(v); state.me[other] = state.me[other].filter((x) => x !== v); if (!state.me[other].length) state.me[other].push(Object.keys(CATEGORIES).find((c) => !l.includes(c))); }
      save(); editSheet();
    },
    'close-edit': () => { closeSheet(); rerender(); },
    'open-boost': () => boostSheet(),
    'buy-boost': () => {
      state.boosts += 1; state.boostUntil = daysFrom(7);
      save(); closeSheet(); rerender();
      toast('Je aanbod staat 7 dagen bovenaan (demo, er is niets betaald)');
    },
    'switch-plan': () => {
      state.me.plan = state.me.plan === 'jaar' ? 'maand' : 'jaar'; save(); rerender();
      toast(`Abonnement gewijzigd naar ${state.me.plan} (demo)`);
    },
    'invite': async () => {
      const code = 'SWAP-' + state.me.name.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 5) + '26';
      const text = `Ruil je skills met mij op SkillSwap! Gebruik mijn code ${code}. Als je een ruil afrondt, kom ik hoger in de zoekresultaten.`;
      infoSheet(`${icon('gift', 20)} Nodig een vriend uit`, `<p class="sub">Vrienden wonen vaak dichtbij, zo groeit SkillSwap in jouw buurt. Rondt je vriend een ruil af? Dan krijg jij voorrang in de zoekresultaten.</p><div class="code">${code}</div>`);
      try { if (navigator.share) await navigator.share({ title: 'SkillSwap', text }); else await navigator.clipboard.writeText(text); } catch (e) { /* geannuleerd */ }
    },
    'share-impact': async () => {
      const im = impact();
      const text = `Via SkillSwap heb ik al ${im.done} keer geruild, ${nl(im.hours, 1)} uur hulp gekregen en ${euro(im.saved)} bespaard. Voor wat, hoort wat!`;
      try {
        if (navigator.share) await navigator.share({ title: 'Mijn SkillSwap-impact', text });
        else { await navigator.clipboard.writeText(text); toast('Gekopieerd! Plak het in je story.'); }
      } catch (e) { /* geannuleerd */ }
    },
    'support': () => infoSheet(`${icon('headset', 20)} Klantenservice`, `<p class="sub">We helpen je graag bij een klacht, een probleem met een ruil of een verbeterpunt.</p><div class="list"><div class="li">${icon('chat', 18)}<div class="li-main"><b>Chat met ons</b><span>Ma t/m za, 9:00 – 21:00</span></div></div><div class="li">${icon('doc', 18)}<div class="li-main"><b>support@skillswap.nl</b><span>Reactie binnen 24 uur</span></div></div></div>`),
    'terms': () => infoSheet('Gebruiksvoorwaarden (kort)', `<ul class="bullets"><li>Je ruilt dienst tegen dienst. Geld vragen voor een ruil is niet toegestaan.</li><li>Kom je afspraak na. Kun je niet? Laat het minimaal 24 uur van tevoren weten.</li><li>Zet alleen skills op je profiel die je echt beheerst, of geef aan dat je beginner bent.</li><li>Maximaal ${YEAR_LIMIT} ruilen per persoon per jaar.</li><li>Je moet 18 jaar of ouder zijn.</li><li>Verdien je ergens geld mee? Geef dat op bij de Belastingdienst.</li></ul>`),
    'reset': () => {
      if (confirm('Weet je zeker dat je opnieuw wilt beginnen? Al je demo-gegevens worden gewist.')) {
        localStorage.removeItem(STORE_KEY); state = freshState(); location.hash = '#/welcome'; route();
      }
    },
  };

  /* ---------------- events ---------------- */
  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-action]');
    if (!el || !actions[el.dataset.action]) return;
    e.preventDefault();
    actions[el.dataset.action](el, e);
  });

  document.addEventListener('input', (e) => {
    const el = e.target;
    if (el.id === 'ontdekSearch') { state.ontdek.q = el.value; save(); filterOntdek(); return; }
    const model = el.dataset && el.dataset.model;
    if (!model) return;
    const [root, key] = model.split('.');
    const target = root === 'proposal' ? proposal : state[root];
    if (!target) return;
    let v = el.type === 'checkbox' ? el.checked : el.type === 'range' ? +el.value : el.value;
    target[key] = v;
    if (el.dataset.out) {
      const out = document.getElementById(el.dataset.out);
      if (out) out.textContent = key === 'maxKm' ? `${v} km` : v ? nl(v) + '+' : 'alles';
    }
    if (root !== 'proposal') save();
    // Knop "Volgende" in onboarding live (de)activeren zonder het invoerveld te verliezen.
    if (root === 'draft') {
      const btn = document.querySelector('[data-action="ob-next"]');
      if (btn) btn.disabled = key === 'name' ? state.draft.name.trim().length < 2 : key === 'agree' ? !state.draft.agree : btn.disabled;
    }
  });

  document.addEventListener('change', (e) => {
    if (e.target.matches('[data-action-change="verify-file"]') && e.target.files[0]) {
      e.target.closest('.upload').querySelector('span').textContent = e.target.files[0].name;
    }
  });

  document.addEventListener('submit', (e) => {
    const form = e.target.closest('[data-form="chat"]');
    if (!form) return;
    e.preventDefault();
    const input = form.querySelector('input');
    const text = input.value.trim();
    if (!text) return;
    input.value = '';
    sendChat(form.dataset.id, text);
  });

  /* ---------------- router ---------------- */
  function render(html, keepScroll = false) {
    const prev = document.getElementById('screen');
    const top = keepScroll && prev ? prev.scrollTop : 0;
    app.innerHTML = html;
    const scr = document.getElementById('screen');
    if (scr) {
      if (scr.classList.contains('chat')) scr.scrollTop = scr.scrollHeight;
      else scr.scrollTop = top;
    }
  }

  function route(keepScroll = false) {
    const [page, arg] = location.hash.replace(/^#\/?/, '').split('/');
    if (!keepScroll) closeSheet();
    if (!state.onboarded) {
      if (page === 'onboarding') return render(viewOnboarding(Math.min(4, Math.max(0, +arg || 0))), keepScroll);
      return render(viewWelcome());
    }
    const views = {
      home: viewHome,
      ontdek: viewOntdek,
      user: () => viewUser(arg),
      propose: () => viewPropose(arg),
      swaps: viewSwaps,
      chats: viewChats,
      chat: () => viewChat(arg),
      profile: viewProfile,
      notifications: viewNotifications,
    };
    if (!views[page]) { if (location.hash !== '#/home') location.hash = '#/home'; return render(viewHome()); }
    if (page === 'home' || page === 'ontdek') backTo = `#/${page}`;
    render(views[page](), keepScroll);
    if (page === 'ontdek') filterOntdek();
  }
  let backTo = '#/home';   // waar de terugknop op een profiel naartoe gaat
  function rerender() { route(true); }

  window.addEventListener('hashchange', () => route(false));
  route();
})();
