let lang = 'th';

// utils 
const t = (th, en) => lang === 'th' ? th : en;
const el = id => document.getElementById(id);
const icon = (name, size = 15) => `<i class="ti ${name}" style="font-size:${size}px;"></i>`;

// LANG TOGGLE 
function toggleLang() {
  lang = lang === 'th' ? 'en' : 'th';
  el('langBtn').textContent = lang === 'th' ? 'EN' : 'TH';
  document.querySelector('html').lang = lang;

  // i18n elements
  document.querySelectorAll('.i18n').forEach(e => {
    const val = e.dataset[lang];
    if (val !== undefined) e.textContent = val;
  });

  // re-render dynamic sections
  renderHero();
  renderHighlights();
  renderAbout();
  renderFacts();
  renderWorks(currentTab);
  renderVarietyHub();
  renderThefireHub();
  renderSocial();
  renderContact();
  renderUpcoming();
  renderSchedule();
  renderShortcuts();
  renderEventGallery();
  renderShowHub();
  renderThefirePreview();
  renderVlog();
  renderSertist();
  renderBNK48();
}

// MOBILE MENU
function toggleMenu() {
  el('mobileMenu').classList.toggle('open');
}

// NAV SCROLL 
window.addEventListener('scroll', () => {
  el('nav').classList.toggle('scrolled', window.scrollY > 20);
});

// HERO 
function renderHero() {
  el('heroTag').textContent  = t(SU.role_th, SU.role_en);
  el('heroName').textContent = t(SU.name_th, SU.name_en);
  el('heroAgency').textContent = '';
  // ปรับขนาดชื่อตามภาษา — ไทยยาวกว่า ใช้ font เล็กกว่า
  el('heroName').style.fontSize = lang === 'th'
    ? 'clamp(28px, 6vw, 56px)'
    : 'clamp(36px, 8vw, 80px)';
  const tagChips = SU.tags.map(tag => `<span class="chip">${tag}</span>`).join('');
  el('heroChips').innerHTML = tagChips;
}

// ABOUT 
function renderAbout() {
  // name_info grid
  const nameItems = (SU.name_info || []).map(n => `
    <div class="about-item fade-in">
      <div class="about-label">${t(n.label_th, n.label_en)}</div>
      <div class="about-val">${t(n.value_th, n.value_en)}</div>
    </div>`).join('');
  el('aboutGrid').innerHTML = nameItems;

  // bio
  el('bioText').textContent = t(SU.bio_th, SU.bio_en);

  // timeline
  const tlEl = document.getElementById('timelineContent');
  if (tlEl && SU.timeline) {
    tlEl.innerHTML = SU.timeline.map(item => `
      <div class="tl-item fade-in">
        <div class="tl-dot"></div>
        <div class="tl-year">${item.year}</div>
        <div class="tl-text">${t(item.th, item.en)}</div>
      </div>`).join('');
  }

  el('factsTitle').textContent = t(`Facts เกี่ยวกับ ${SU.name_th}`, `Facts about ${SU.name_en}`);
  initFadeIn();
}

// FACTS 
function renderFacts() {
  el('factsGrid').innerHTML = SU.facts.map(f => `
    <div class="fact-card fade-in">
      <div class="fact-icon"><i class="ti ${f.icon}"></i></div>
      <div class="fact-text">${t(f.th, f.en)}</div>
    </div>
  `).join('');
  initFadeIn();
}

// Shared pagination dots — windowed so it never overflows on mobile.
// Always shows first page, last page, and up to 1 page on each side of the
// current page; everything else collapses into a "…" marker.
function renderPageDots(current, total, makeOnClick) {
  if (total <= 1) return '';
  const delta = 1;
  const items = [];
  for (let i = 1; i <= total; i++) {
    if (i === 1 || i === total || (i >= current - delta && i <= current + delta)) items.push(i);
  }
  let html = '';
  let prev = 0;
  items.forEach(i => {
    if (prev && i - prev > 1) html += `<span class="page-dot-ellipsis">···</span>`;
    html += `<span class="page-dot ${i === current ? 'active' : ''}" onclick="${makeOnClick(i)}"></span>`;
    prev = i;
  });
  return html;
}

// WORKS 
let currentTab = 'all';
let currentPage = 1;
const WORKS_PER_PAGE = 6;
const workCategories = [
  { key: 'all',    th: 'ทั้งหมด',    en: 'All' },
  { key: 'series', th: 'Series',     en: 'Series' },
  { key: 'movie',  th: 'ภาพยนตร์',   en: 'Movies' },
  { key: 'mv',     th: 'MV',         en: 'MV' },
  { key: 'bnk48',  th: 'BNK48 Song', en: 'BNK48 Song' },
  { key: 'variety', th: 'รายการ',    en: 'Variety' },
  { key: 'awards', th: 'รางวัล',      en: 'Awards' },
  { key: 'other',  th: 'อื่น ๆ',      en: 'Other' },
];
const workIcons = { series:'ti-device-tv', movie:'ti-movie', mv:'ti-music', bnk48:'ti-music', variety:'ti-microphone-2', other:'ti-photo' };

function renderWorkTabs() {
  el('workTabs').innerHTML = workCategories.map(c => `
    <button class="work-tab ${currentTab === c.key ? 'active' : ''}" onclick="switchTab('${c.key}')">
      ${t(c.th, c.en)}
    </button>
  `).join('');
}

function switchTab(key) {
  if (key === 'variety') {
    scrollToVarietyHub();
    return;
  }
  currentTab = key;
  currentPage = 1;
  renderWorks(key);
}

function getFilteredWorks(tab) {
  return tab === 'all'
    ? SU.works.slice().sort((a, b) => {
        const dateA = a.date ? new Date(a.date).getTime() : (parseInt(a.year) || 0);
        const dateB = b.date ? new Date(b.date).getTime() : (parseInt(b.year) || 0);
        return dateB - dateA;
      })
    : tab === 'variety'
      ? (SU.variety || []).slice().sort((a, b) => (parseInt(b.year) || 0) - (parseInt(a.year) || 0))
      : SU.works.filter(w => w.category === tab);
}

function renderWorks(tab) {
  renderWorkTabs();
  const filtered = getFilteredWorks(tab);
  // awards tab
  if (tab === 'awards') {
    const paginationEl = el('workPagination');
    if (paginationEl) paginationEl.style.display = 'none';
    if (!SU.awards || SU.awards.length === 0) {
      el('workGrid').innerHTML = `<p style="color:var(--gray-400);font-size:13px;">${t('ยังไม่มีข้อมูลรางวัล','No awards data yet')}</p>`;
      return;
    }
    el('workGrid').style.display = 'block';
    el('workGrid').innerHTML = `<div class="awards-list">${SU.awards.map(a => `
      <div class="award-card fade-in">
        <div class="award-icon"><i class="ti ${a.icon}"></i></div>
        <div class="award-info">
          <div class="award-title">${t(a.title_th, a.title_en)}</div>
          <div class="award-event">${t(a.event_th, a.event_en)}</div>
        </div>
        <div class="award-year">${a.year}</div>
      </div>
    `).join('')}</div>`;
    initFadeIn();
    return;
  }
  el('workGrid').style.display = '';

  const totalPages = Math.ceil(filtered.length / WORKS_PER_PAGE);
  if (currentPage > totalPages) currentPage = 1;
  const start = (currentPage - 1) * WORKS_PER_PAGE;
  const paged = filtered.slice(start, start + WORKS_PER_PAGE);

  // pagination bar
  const paginationEl = document.getElementById('workPagination');
  if (paginationEl) {
    if (totalPages > 1) {
      const dots = renderPageDots(currentPage, totalPages, i => `goPage(${i})`);
      paginationEl.innerHTML = `
        <span class="page-info">${start+1}–${Math.min(start+WORKS_PER_PAGE, filtered.length)} ${t('จาก','of')} ${filtered.length} ${t('ผลงาน','works')}</span>
        <div class="page-controls">
          <div class="page-dots">${dots}</div>
          <button class="page-btn" onclick="goPage(${currentPage-1})" ${currentPage===1?'disabled':''}>‹</button>
          <button class="page-btn" onclick="goPage(${currentPage+1})" ${currentPage===totalPages?'disabled':''}>›</button>
        </div>`;
      paginationEl.style.display = 'flex';
    } else {
      paginationEl.style.display = 'none';
    }
  }

  el('workGrid').innerHTML = paged.length === 0
    ? `<p style="color:var(--gray-400);font-size:13px;grid-column:1/-1;">TBC</p>`
    : paged.map(w => {
      const ico = workIcons[w.category] || 'ti-photo';
      const imgHtml = w.image
        ? `<img src="${w.image}" alt="${t(w.title_th, w.title_en)}" onerror="this.style.display='none'" />`
        : `<i class="ti ${ico}" style="position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);font-size:30px;color:var(--red);opacity:0.35;"></i>`;
      const playBtn = w.youtube_url
        ? `<div class="work-play"><div class="work-play-btn"><i class="ti ti-player-play"></i></div></div>`
        : '';
      // badge นักร้อง/นักแสดง
      const badgeHtml = w.role
        ? `<span class="work-role-badge ${w.role}">${w.role === 'singer' ? t('นักร้อง','Singer') : t('นักแสดง','Actress')}</span>`
        : '';
      // ปุ่ม spin-off และ platform
      const spinBtns = (w.spinoffs || []).map(s =>
        `<a class="work-extra-btn spin" href="${s.url}" target="_blank" rel="noopener" onclick="event.stopPropagation()">
          <i class="ti ti-movie" style="font-size:10px;"></i> ${t(s.title_th, s.title_en)}
        </a>`).join('');
      const platformBtns = (w.platforms || []).map(p =>
        `<a class="work-extra-btn ${p.name.toLowerCase().includes('netflix') ? 'netflix' : 'platform'}" href="${p.url}" target="_blank" rel="noopener" onclick="event.stopPropagation()">
          <i class="ti ${p.name.toLowerCase().includes('netflix') ? 'ti-brand-netflix' : 'ti-player-play'}" style="font-size:10px;"></i> ${p.name}
        </a>`).join('');
      const extraRow = (spinBtns || platformBtns) ? `<div class="work-extra-btns">${spinBtns}${platformBtns}</div>` : '';
      const hubToggleBtn = w.hub_link ? `
        <button class="work-hub-toggle ${thefireHubOpen ? 'open' : ''}" onclick="event.stopPropagation(); toggleThefireHub();">
          <i class="ti ti-chevron-right"></i>
          <span class="hub-toggle-label">${thefireHubOpen ? t('ซ่อนคอนเทนต์', 'Hide content') : t('ดูเนื้อหาทั้งหมด', 'View all content for this title')}</span>
        </button>` : '';

      const imgWrapper = w.youtube_url
        ? `<a href="${w.youtube_url}" target="_blank" rel="noopener" style="display:block;"><div class="work-img">${imgHtml}${playBtn}${badgeHtml}</div></a>`
        : `<div class="work-img">${imgHtml}${playBtn}${badgeHtml}</div>`;
      const cardInner = `
        ${imgWrapper}
        <div class="work-info">
          <div class="work-title">${t(w.title_th, w.title_en)}</div>
          <div class="work-year">${w.year}</div>
          ${extraRow}
          ${hubToggleBtn}
        </div>`;

      return `<div class="work-card fade-in">${cardInner}</div>`;
    }).join('');
  initFadeIn();
}

// VARIETY HUB — "รายการ" tab opens this instead of filtering the main grid.
// Shows an era picker first (collapsed / no cards), then an expanded hub
// with featured clips + scrollable category tabs for the chosen era.
let varietyEra = null; // 'bnk48' | 'actress' | null (null = picker state)
let varietyTab = 'all';
let varietyPage = 1;
const VARIETY_PER_PAGE = 6;

const varietyCategories = {
    bnk48: [
    { key: 'all',           th: 'ทั้งหมด',               en: 'All' },
    { key: 'bnk48_live',    th: 'BNK48 Live',           en: 'BNK48 Live' },
    { key: 'bnk48_show',    th: 'BNK48 Show',           en: 'BNK48 Show' },
    { key: 'bnk48_victory', th: 'BNK48 Victory',        en: 'BNK48 Victory' },
    { key: 'ii_ne_japan',   th: 'ii ne JAPAN',          en: 'ii ne JAPAN' },
    { key: 'brand_live',    th: 'Brand Content / Live', en: 'Brand Content / Live' },
    { key: 'game_show',     th: 'Game Show',            en: 'Game Show' },
    { key: 'performance',   th: 'Performance',          en: 'Performance' },
    { key: 'bnk_content',   th: 'BNK48 Content',        en: 'BNK48 Content' },
    { key: 'bnk48_theska',  th: 'BNK48 x The Ska',      en: 'BNK48 x The Ska' },
    { key: 'interview',     th: 'สัมภาษณ์',              en: 'Interview' },
    { key: 'other',         th: 'อื่นๆ',                  en: 'Other' },
  ],
  actress: [
    { key: 'all',          th: 'ทั้งหมด',                     en: 'All' },
    { key: 'on_pop',       th: 'On Pop',                      en: 'On Pop' },
    { key: 'star_journey', th: 'Star Journey by Popcycle',    en: 'Star Journey by Popcycle' },
    { key: 'interview',    th: 'สัมภาษณ์',                    en: 'Interview' },
    { key: 'game_show',    th: 'เกมโชว์',                     en: 'Game Show' },
    { key: 'live',         th: 'ไลฟ์',                        en: 'Live' },
    { key: 'brand_promo',  th: 'Brand Content / Live',        en: 'Brand Content / Live' },
    { key: 'collab',       th: 'คอลแลป',                      en: 'Collab' },
    { key: 'activity',     th: 'กิจกรรม',                     en: 'Activity' },
  ],
};

const varietyHubText = {
  bnk48: {
    title_th: 'รายการช่วง BNK48',
    title_en: 'Variety Appearances — BNK48 Period',
    sub_th: '2017 - 2022',
    sub_en: '2017 - 2022',
    desc_th: 'ออกรายการในช่วงที่ยังเป็นสมาชิก BNK48',
    desc_en: "Namneung's variety appearances during her time as a BNK48 member.",
  },
  actress: {
    title_th: 'รายการช่วงนักแสดง',
    title_en: 'Variety Appearances — Acting Period',
    sub_th: '2023 – ปัจจุบัน',
    sub_en: '2023 – Present',
    desc_th: 'ออกรายการในช่วงการทำงานด้านการแสดง',
    desc_en: "Namneung's variety appearances during her acting career.",
  },
};

function isVarietyEra(era, year) {
  const y = parseInt(year) || 0;
  return era === 'bnk48' ? y < 2023 : y >= 2023;
}

function getVarietyEraItems(era) {
  return (SU.variety || []).filter(v => isVarietyEra(era, v.year));
}

function getFilteredVariety(era, tab) {
  const items = getVarietyEraItems(era).slice().sort((a, b) =>
    (parseInt(b.year) || 0) - (parseInt(a.year) || 0) || (Number(b.ep) || 0) - (Number(a.ep) || 0));
  return tab === 'all' ? items : items.filter(v => v.type === tab);
}

function scrollToVarietyHub() {
  const wrap = el('varietyHubWrap');
  if (wrap) wrap.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function selectVarietyEra(era) {
  varietyEra = era;
  varietyTab = 'all';
  varietyPage = 1;
  renderVarietyHub();
}

function changeVarietyEra() {
  varietyEra = null;
  renderVarietyHub();
}

function switchVarietyTab(key) {
  varietyTab = key;
  varietyPage = 1;
  renderVarietyHub();
}

function goVarietyPage(page) {
  const filtered = getFilteredVariety(varietyEra, varietyTab);
  const totalPages = Math.ceil(filtered.length / VARIETY_PER_PAGE);
  if (page < 1 || page > totalPages) return;
  varietyPage = page;
  renderVarietyHub();
}

// ชื่อการ์ดตอนของรายการ: ถ้าไม่ใส่ title เอง ระบบสร้าง "On Pop EP.X | แขกรับเชิญ: ชื่อแขก" ให้
function epCardTitle(w) {
  const own = t(w.title_th, w.title_en);
  if (own) return own;
  if (w.ep === undefined || w.ep === null || w.ep === '') return '';
  const guest = t(w.guest_th, w.guest_en || w.guest_th);
  const name = (w.show_name || 'On Pop') + ' EP.' + w.ep;
  return guest ? `${name} | ${guest}` : name;
}

function varietyCardHtml(w) {
  const imgHtml = w.image
    ? `<img src="${w.image}" alt="${epCardTitle(w)}" onerror="this.style.display='none'" />`
    : `<i class="ti ti-microphone-2" style="position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);font-size:30px;color:var(--red);opacity:0.35;"></i>`;
  const playBtn = w.youtube_url
    ? `<div class="work-play"><div class="work-play-btn"><i class="ti ti-player-play"></i></div></div>`
    : '';
  const featuredBadge = w.featured
    ? `<span class="variety-featured-badge">${t('แนะนำ', 'Featured')}</span>`
    : '';
  const imgWrapper = w.youtube_url
    ? `<a href="${w.youtube_url}" target="_blank" rel="noopener" style="display:block;"><div class="work-img">${imgHtml}${playBtn}${featuredBadge}</div></a>`
    : `<div class="work-img">${imgHtml}${playBtn}${featuredBadge}</div>`;
  const cardTitle = epCardTitle(w);
  const watchBtns = (w.watch_platforms || []).filter(x => x.url && x.url.startsWith('http')).map((x, i) => `
      <a class="${i === 0 ? 'ucard-btn' : 'ucard-btn-outline'}" href="${x.url}" target="_blank" rel="noopener">
        <i class="ti ti-player-play"></i> ${x.name}
      </a>`).join('');
  return `<div class="work-card fade-in">
    ${imgWrapper}
    <div class="work-info">
      <div class="work-title">${cardTitle}</div>
      <div class="work-year">${w.year}</div>
      ${watchBtns ? `<div class="variety-card-btns">${watchBtns}</div>` : ''}
    </div>
  </div>`;
}

function varietyPickerHtml() {
  return `
    <div class="hub-head" style="margin-bottom:4px;"><span class="hub-title">${t('รายการ', 'Variety')}</span></div>
    <div class="hub-desc" style="margin-bottom:14px;">${t('เลือกช่วงเวลาที่อยากดู', 'Choose which era to view')}</div>
    <div class="variety-picker-btns">
      <button class="variety-picker-btn" onclick="selectVarietyEra('bnk48')">
        <i class="ti ti-music"></i>
        <span>
          <span class="wp-btn-main">${t('2017 - 2022', '2017 - 2022')}</span>
          <span class="wp-btn-sub">${t('BNK48', 'BNK48')}</span>
        </span>
      </button>
      <button class="variety-picker-btn" onclick="selectVarietyEra('actress')">
        <i class="ti ti-movie"></i>
        <span>
          <span class="wp-btn-main">${t('2023 - ปัจจุบัน', '2023 - Present')}</span>
          <span class="wp-btn-sub">${t('นักแสดง', 'Actress')}</span>
        </span>
      </button>
    </div>`;
}

function renderVarietyHub() {
  const wrap = el('varietyHubWrap');
  if (!wrap) return;

  if (!varietyEra) {
    wrap.innerHTML = varietyPickerHtml();
    return;
  }

  const eraItems = getVarietyEraItems(varietyEra);
  const eraText = varietyHubText[varietyEra];

  // featured strip — only shown if there's at least 1 featured clip in this era
  const featured = eraItems.filter(v => v.featured);
  const featuredHtml = featured.length ? `
    <div class="variety-featured">
      <div class="variety-featured-label"><i class="ti ti-star"></i> ${t('คลิปที่ไม่ควรพลาด', "Don't-miss Clips")}</div>
      <div class="work-grid">${featured.map(varietyCardHtml).join('')}</div>
    </div>` : '';

  // category tabs — only show categories that actually have items for this era
  const cats = varietyCategories[varietyEra].filter(c =>
    c.key === 'all' || eraItems.some(v => v.type === c.key)
  );
  const tabsHtml = `<div class="variety-tabs">${cats.map(c => `
    <button class="work-tab ${varietyTab === c.key ? 'active' : ''}" onclick="switchVarietyTab('${c.key}')">
      ${t(c.th, c.en)}
    </button>
  `).join('')}</div>`;

  const hubLinkHtml = (varietyTab === 'on_pop' && showHubEnabled()) ? `
    <div class="variety-hublink">
      <i class="ti ti-microphone-2"></i> ${t('น้ำหนึ่งเป็นพิธีกรรายการนี้', 'Namneung hosts this show')} ·
      <button type="button" onclick="openShowHub('works')">${t('ดูคอนเทนต์ On Pop ทั้งหมด', 'See all On Pop content')} →</button>
    </div>` : '';

  const filtered = getFilteredVariety(varietyEra, varietyTab);
  const totalPages = Math.ceil(filtered.length / VARIETY_PER_PAGE);
  if (varietyPage > totalPages) varietyPage = 1;
  const start = (varietyPage - 1) * VARIETY_PER_PAGE;
  const paged = filtered.slice(start, start + VARIETY_PER_PAGE);

  const gridHtml = paged.length === 0
    ? `<p style="color:var(--gray-400);font-size:13px;grid-column:1/-1;">TBC</p>`
    : paged.map(varietyCardHtml).join('');

  let paginationHtml = '';
  if (totalPages > 1) {
    const dots = renderPageDots(varietyPage, totalPages, i => `goVarietyPage(${i})`);
    paginationHtml = `
      <div class="work-pagination" style="display:flex;">
        <span class="page-info">${start+1}–${Math.min(start+VARIETY_PER_PAGE, filtered.length)} ${t('จาก','of')} ${filtered.length} ${t('รายการ','clips')}</span>
        <div class="page-controls">
          <div class="page-dots">${dots}</div>
          <button class="page-btn" onclick="goVarietyPage(${varietyPage-1})" ${varietyPage===1?'disabled':''}>‹</button>
          <button class="page-btn" onclick="goVarietyPage(${varietyPage+1})" ${varietyPage===totalPages?'disabled':''}>›</button>
        </div>
      </div>`;
  }

  wrap.innerHTML = `
    <div class="hub-head">
      <span class="hub-title">${t(eraText.title_th, eraText.title_en)}</span>
      <span class="hub-sub">${t(eraText.sub_th, eraText.sub_en)}</span>
      <button class="hub-switch-btn" onclick="changeVarietyEra()"><i class="ti ti-arrows-exchange"></i> ${t('เปลี่ยนช่วงเวลา', 'Switch Period')}</button>
    </div>
    <div class="hub-desc">${t(eraText.desc_th, eraText.desc_en)}</div>
    ${featuredHtml}
    ${tabsHtml}
    ${hubLinkHtml}
    <div class="work-grid">${gridHtml}</div>
    ${paginationHtml}
  `;
  initFadeIn();
}

// SOCIAL
function renderSocial() {
  const s = SU.social;

  const hashX = SU.hashtags_x.map(h =>
    `<a class="soc-tag" href="https://x.com/search?q=%23${h}" target="_blank"># ${h}</a>`
  ).join('');

  const hashTT = SU.hashtags_tiktok.map(h =>
    `<a class="soc-tag" href="https://www.tiktok.com/search?q=%23${h}" target="_blank"># ${h}</a>`
  ).join('');

  el('socialGrid').innerHTML = `
    <a class="soc-card" href="${s.instagram_main.url}" target="_blank">
      <div class="soc-top">
        <div class="soc-icon">${icon('ti-brand-instagram')}</div>
        <div class="soc-info">
          <div class="soc-name">Instagram</div>
          <div class="soc-handle">${s.instagram_main.handle}</div>
        </div>
        <div class="soc-badges"><span class="soc-badge">${t('หลัก','Main')}</span></div>
      </div>
    </a>
    <a class="soc-card" href="${s.instagram_daily.url}" target="_blank">
      <div class="soc-top">
        <div class="soc-icon">${icon('ti-brand-instagram')}</div>
        <div class="soc-info">
          <div class="soc-name">Instagram</div>
          <div class="soc-handle">${s.instagram_daily.handle}</div>
        </div>
        <div class="soc-badges"><span class="soc-badge gray">${t('ชีวิตประจำวัน','Daily life')}</span></div>
      </div>
    </a>
    <a class="soc-card" href="${s.facebook.url}" target="_blank">
      <div class="soc-top">
        <div class="soc-icon">${icon('ti-brand-facebook')}</div>
        <div class="soc-info">
          <div class="soc-name">Facebook</div>
          <div class="soc-handle">${s.facebook.handle}</div>
        </div>
      </div>
    </a>
    <a class="soc-card" href="${s.youtube.url}" target="_blank">
      <div class="soc-top">
        <div class="soc-icon">${icon('ti-brand-youtube')}</div>
        <div class="soc-info">
          <div class="soc-name">YouTube</div>
          <div class="soc-handle">${s.youtube.handle}</div>
        </div>
      </div>
    </a>
    <div class="soc-card">
      <div class="soc-top">
        <div class="soc-icon">${icon('ti-brand-x')}</div>
        <div class="soc-info">
          <div class="soc-name">X (Twitter)</div>
          <div class="soc-handle">${s.x.handle}</div>
        </div>
        <div class="soc-badges">
          <a href="${s.x.url}" target="_blank" class="soc-badge" style="text-decoration:none;">${t('เปิดแอค','Profile')}</a>
        </div>
      </div>
      <div class="soc-tags">
        ${hashX}
      </div>
    </div>
    <div class="soc-card">
      <div class="soc-top">
        <div class="soc-icon">${icon('ti-brand-tiktok')}</div>
        <div class="soc-info">
          <div class="soc-name">TikTok</div>
          <div class="soc-handle">${s.tiktok.handle}</div>
        </div>
        <div class="soc-badges">
          <a href="${s.tiktok.url}" target="_blank" class="soc-badge" style="text-decoration:none;">${t('เปิดแอค','Profile')}</a>
        </div>
      </div>
      <div class="soc-tags">
        ${hashTT}
      </div>
    </div>
  `;
}

// CONTACT 
function renderContact() {
  const b = SU.booking;
  const c = SU.collab;

  el('contactContent').innerHTML = `
    <div class="cbox">
      <div class="cbox-head">
        <div class="cbox-htitle">${t('ติดต่องาน', 'Contact')}</div>
        <div class="cbox-hdesc">${t(b.desc_th, b.desc_en)}</div>
      </div>
      <div class="cbox-body">
        <div class="crow">${t('อีเมล','Email')} : <strong>${b.email}</strong></div>
        <div class="crow">Line : <strong>${b.line}</strong></div>
        <div class="crow">Tel : <strong>${b.tel}</strong></div>
        <a href="mailto:${b.email}" class="send-btn">${icon('ti-mail',14)} ${t('ส่งอีเมลติดต่อ','Send Email')}</a>
        <div class="agency-social-label">${t('โซเชียลต้นสังกัด :','Agency Social :')}</div>
        <div class="agency-soc-row">
          <a class="agency-soc" href="${b.agency_ig.url}" target="_blank">${icon('ti-brand-instagram',14)} ${b.agency_ig.handle}</a>
          <a class="agency-soc" href="${b.agency_x.url}" target="_blank">${icon('ti-brand-x',14)} ${b.agency_x.handle}</a>
        </div>
      </div>
    </div>

    <div class="collab-box">
      <div class="collab-head">
        <div class="collab-htitle">SERTIST 🎬</div>
        <div class="collab-hdesc">${t(c.desc_th, c.desc_en)}</div>
      </div>
      <div class="collab-body">
        <div class="crow">${t('อีเมล','Email')} : <strong>${c.email}</strong></div>
        ${c.tel ? `<div class="crow">Tel : <strong>${c.tel}</strong></div>` : ''}
        <div style="font-size:11px;color:var(--gray-400);margin-top:4px;">${t('โซเชียล :','Social :')}</div>
        <div class="collab-soc-row">
          <a class="agency-soc" href="${c.social.youtube.url}" target="_blank">${icon('ti-brand-youtube',14)} ${c.social.youtube.handle}</a>
          <a class="agency-soc" href="${c.social.tiktok.url}" target="_blank">${icon('ti-brand-tiktok',14)} ${c.social.tiktok.handle}</a>
          <a class="agency-soc" href="${c.social.instagram.url}" target="_blank">${icon('ti-brand-instagram',14)} ${c.social.instagram.handle}</a>
          ${c.social.facebook ? `<a class="agency-soc" href="${c.social.facebook.url}" target="_blank">${icon('ti-brand-facebook',14)} ${c.social.facebook.handle}</a>` : ''}
        </div>
      </div>
    </div>
  `;
}

// FADE IN OBSERVER
function initFadeIn() {
  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visible'); obs.unobserve(e.target); } });
  }, { threshold: 0.1 });
  document.querySelectorAll('.fade-in:not(.visible)').forEach(el => obs.observe(el));
}

// INIT
function init() {
  renderHighlights();
  renderUpcoming();
  renderVlog();
  renderSertist();
  renderBNK48();
  renderHero();
  renderAbout();
  renderFacts();
  renderWorks('all');
  renderVarietyHub();
  renderThefireHub();
  renderSocial();
  renderContact();
  renderUpcoming();
  renderSchedule();
  renderShortcuts();
  renderEventGallery();
  renderShowHub();
  renderThefirePreview();
  initFadeIn();
}

document.addEventListener('DOMContentLoaded', init);

// HIGHLIGHT — เลื่อนแนวนอน, ลิงก์ออกไปเปิดคลิปจริงที่ TikTok / Facebook
function renderHighlights() {
  const wrap = el('highlight');
  const list = SU.highlights || [];
  if (!wrap) return;

  if (list.length === 0) {
    wrap.style.display = 'none';
    return;
  }
  wrap.style.display = '';

  const platformIcon = { tiktok: 'ti-brand-tiktok', facebook: 'ti-brand-facebook' };
  const platformLabel = { tiktok: 'TikTok', facebook: 'Facebook' };

  el('highlightTrack').innerHTML = list.map(h => `
    <a class="highlight-card fade-in" href="${h.url}" target="_blank" rel="noopener">
      <div class="highlight-img">
        ${h.image
          ? `<img src="${h.image}" alt="${t(h.title_th, h.title_en)}" onerror="this.style.display='none'" />`
          : `<i class="ti ti-player-play"></i>`}
        <span class="highlight-badge">
          <i class="ti ${platformIcon[h.platform] || 'ti-external-link'}"></i>
          ${platformLabel[h.platform] || h.platform || ''}
        </span>
        <div class="highlight-title">${t(h.title_th, h.title_en)}</div>
      </div>
    </a>
  `).join('');
  initFadeIn();

  const prevBtn = document.querySelector('.highlight-nav-prev');
  const nextBtn = document.querySelector('.highlight-nav-next');
  const showNav = list.length > 1;
  if (prevBtn) prevBtn.style.display = showNav ? '' : 'none';
  if (nextBtn) nextBtn.style.display = showNav ? '' : 'none';

  bindHighlightScroll();
  requestAnimationFrame(updateHighlightNavState);
}

// เลื่อนแถบไฮไลท์ทีละ 1 การ์ดเมื่อกดลูกศร
function highlightGo(dir) {
  const track = el('highlightTrack');
  if (!track) return;
  const card = track.querySelector('.highlight-card');
  const gapPx = parseFloat(getComputedStyle(track).columnGap || getComputedStyle(track).gap || '10') || 10;
  const step = card ? card.getBoundingClientRect().width + gapPx : track.clientWidth * 0.5;
  track.scrollBy({ left: dir * step, behavior: 'smooth' });
}

function updateHighlightNavState() {
  const track = el('highlightTrack');
  const prevBtn = document.querySelector('.highlight-nav-prev');
  const nextBtn = document.querySelector('.highlight-nav-next');
  if (!track || !prevBtn || !nextBtn) return;
  const maxScroll = track.scrollWidth - track.clientWidth - 2;
  prevBtn.disabled = track.scrollLeft <= 2;
  nextBtn.disabled = track.scrollLeft >= maxScroll;
}

let highlightScrollBound = false;
function bindHighlightScroll() {
  if (highlightScrollBound) return;
  const track = el('highlightTrack');
  if (!track) return;
  let scrollTimeout;
  track.addEventListener('scroll', () => {
    clearTimeout(scrollTimeout);
    scrollTimeout = setTimeout(updateHighlightNavState, 80);
  });
  highlightScrollBound = true;
}

// แนะนำ (เดิมชื่อ Upcoming)
const upcomingCategories = [
  { key: 'all',     th: 'ทั้งหมด',       en: 'All' },
  { key: 'series',  th: 'ซีรีส์ / ละคร', en: 'Series' },
  { key: 'mv',      th: 'MV / เพลง',     en: 'MV / Music' },
  { key: 'content', th: 'คอนเทนต์',     en: 'Content' },
  { key: 'event',   th: 'กิจกรรม',      en: 'Event' },
  { key: 'other',   th: 'อื่น ๆ',        en: 'Other' },
];
let upcomingTab = 'all';
let upcomingIndex = 0;
let upcomingFiltered = [];
let upcomingScrollBound = false;

function renderUpcomingFilter() {
  const availableCats = new Set(['all', ...SU.upcoming.map(u => u.category)]);
  el('upcomingFilter').innerHTML = upcomingCategories.map(c => {
    const hasData = availableCats.has(c.key);
    return `<button class="ufilter ${upcomingTab === c.key ? 'active' : ''} ${!hasData ? 'disabled' : ''}"
      ${hasData ? `onclick="switchUpcoming('${c.key}')"` : 'disabled'}
      style="${!hasData ? 'opacity:0.35;cursor:not-allowed;' : ''}">
      ${t(c.th, c.en)}
    </button>`;
  }).join('');
}

function switchUpcoming(key) {
  upcomingTab = key;
  upcomingIndex = 0;
  renderUpcoming();
  renderVlog();
  renderSertist();
  renderBNK48();
}

function renderUpcoming() {
  el('upcomingTitle').textContent = t('แนะนำ', 'Recommended');
  renderUpcomingFilter();

  if (!SU.upcoming || SU.upcoming.length === 0) {
    el('upcomingGrid').innerHTML = `<div class="upcoming-empty">${t('ยังไม่มีงานที่กำลังจะมา', 'No upcoming projects yet')}</div>`;
    if (el('upcomingNav')) el('upcomingNav').innerHTML = '';
    return;
  }

  upcomingFiltered = upcomingTab === 'all'
    ? SU.upcoming
    : SU.upcoming.filter(u => u.category === upcomingTab);

  if (upcomingFiltered.length === 0) {
    el('upcomingGrid').innerHTML = `<div class="upcoming-empty">${t('ไม่มีงานในหมวดนี้', 'No upcoming projects in this category')}</div>`;
    if (el('upcomingNav')) el('upcomingNav').innerHTML = '';
    return;
  }

  if (upcomingIndex >= upcomingFiltered.length) upcomingIndex = 0;

  el('upcomingGrid').innerHTML = upcomingFiltered.map((u, i) => {
    if (u.type === 'product') {
      return `
        <div class="upcoming-card fade-in">
          <div class="ucard-topbar">
            <div class="ucard-dot-label">
              <div class="ucard-dot"></div>
              ${t(u.badge_th, u.badge_en)}
            </div>
            <div class="ucard-premiere">${t(u.premiere_th, u.premiere_en)}</div>
          </div>
          <div class="ucard-video">
            <div class="ucard-thumb" style="background-image:url('${u.image}');background-size:cover;background-position:center;"></div>
          </div>
          <div class="ucard-info">
            <div class="ucard-title">${t(u.title_th, u.title_en)}</div>
            <div class="ucard-meta">
              <span>${u.price || ''}</span>
              <span class="ucard-meta-dot">·</span>
              <span>${u.platform || ''}</span>
            </div>
            ${u.desc_th ? `<p class="ucard-desc">${t(u.desc_th, u.desc_en)}</p>` : ''}
            <div class="ucard-btn-row">
              ${u.buy_url ? `<a class="ucard-btn" href="${u.buy_url}" target="_blank" rel="noopener">
                <i class="ti ti-shopping-cart"></i>
                ${t('สั่งซื้อทาง LINE SHOP', 'Order via LINE SHOP')}
              </a>` : ''}
            </div>
          </div>
        </div>
      `;
    }

    if (u.type === 'event') {
      const slides = (u.images || []).filter(Boolean); // หลายรูป (images: [...]) = สไลด์ · รูปเดียวใช้ image เหมือนเดิม
      const rows = [
        u.premiere_th ? ['ti-calendar-event', t(u.premiere_th, u.premiere_en)] : null,
        u.venue_th ? ['ti-map-pin', t(u.venue_th, u.venue_en)] : null,
        u.ticket_sale_th ? ['ti-ticket', t(u.ticket_sale_th, u.ticket_sale_en)] : null,
        u.price ? ['ti-coin', u.price] : null,
      ].filter(Boolean).map(([ic, tx]) => `
        <div class="ucard-event-row"><i class="ti ${ic}"></i><span>${tx}</span></div>`).join('');
      const ticketBtns = (u.ticket_urls || []).filter(x => x.url && x.url.startsWith('http')).map(x => `
        <a class="ucard-btn" href="${x.url}" target="_blank" rel="noopener">
          <i class="ti ti-ticket"></i> ${t('ซื้อบัตร', 'Buy tickets')} · ${x.name}
        </a>`).join('');
      const infoBtn = u.info_url && u.info_url.startsWith('http') ? `
        <a class="ucard-btn-outline" href="${u.info_url}" target="_blank" rel="noopener">
          ${t('ดูรายละเอียดเพิ่มเติม', 'More details')} <i class="ti ti-external-link"></i>
        </a>` : '';
      return `
        <div class="upcoming-card fade-in">
          <div class="ucard-topbar">
            <div class="ucard-dot-label">
              <div class="ucard-dot"></div>
              ${t(u.badge_th, u.badge_en)}
            </div>
            ${u.platform ? `<div class="ucard-premiere">${u.platform}</div>` : ''}
          </div>
          <div class="ucard-video">
            ${slides.length > 1 ? ucardSliderHtml(slides, t(u.title_th, u.title_en)) : `<div class="ucard-thumb" ${u.image || slides[0] ? `style="background-image:url('${u.image || slides[0]}');background-size:contain;background-repeat:no-repeat;background-position:center;background-color:#3d1015;"` : ''}>
              ${u.image || slides[0] ? '' : `<i class="ti ti-calendar-event" style="font-size:36px;color:rgba(255,255,255,0.35);"></i>`}
            </div>`}
          </div>
          <div class="ucard-info">
            <div class="ucard-title">${t(u.title_th, u.title_en)}</div>
            <div class="ucard-event-rows">${rows}</div>
            ${u.desc_th ? `<p class="ucard-desc">${t(u.desc_th, u.desc_en)}</p>` : ''}
            ${(ticketBtns || infoBtn) ? `<div class="ucard-btn-row">${ticketBtns}${infoBtn}</div>` : ''}
          </div>
        </div>
      `;
    }

    if (u.type === 'show') {
      const watchList = (u.watch_platforms || []).filter(x => x.url && x.url.startsWith('http'));
      const mainBtn = watchList.length ? `
        <a class="ucard-btn" href="${watchList[0].url}" target="_blank" rel="noopener">
          <i class="ti ti-player-play"></i> ${t('ดูทาง', 'Watch on')} ${watchList[0].name}
        </a>` : '';
      const subBtns = watchList.slice(1).map(x => `
        <a class="ucard-btn-outline" href="${x.url}" target="_blank" rel="noopener">${x.name}</a>`).join('');
      const hubBtn = showHubEnabled() ? `
        <button class="ucard-btn-hub small" onclick="openShowHub()">
          ${t('ดูทุกตอน', 'All episodes')} <i class="ti ti-chevron-right"></i>
        </button>` : '';
      const ap = u.app || {};
      const appLinks = [
        ap.ios     ? `<a href="${ap.ios}" target="_blank" rel="noopener">App Store</a>` : '',
        ap.android ? `<a href="${ap.android}" target="_blank" rel="noopener">Google Play</a>` : '',
        ap.web     ? `<a href="${ap.web}" target="_blank" rel="noopener">${t('ดูในเว็บ', 'Watch on web')}</a>` : '',
      ].filter(Boolean).join('');
      const appStrip = appLinks ? `
        <div class="ucard-app"><span>${t('โหลดแอป Ch7ON', 'Get the Ch7ON app')}:</span>${appLinks}</div>` : '';
      const nextText = u.next_th ? t(u.next_th, u.next_en || u.next_th) : nextEpisodeText();
      const nextBox = nextText ? `
        <div class="ucard-next"><i class="ti ti-calendar-event"></i> ${nextText}</div>` : '';
      const metaBits = [
        u.premiere_th ? `<span><i class="ti ti-calendar-event"></i> ${t(u.premiere_th, u.premiere_en)}</span>` : '',
        u.platform ? `<span><i class="ti ti-device-tv"></i> ${u.platform}</span>` : '',
      ].filter(Boolean).join('<span class="ucard-meta-dot">·</span>');
      return `
        <div class="upcoming-card fade-in">
          <div class="ucard-topbar">
            <div class="ucard-dot-label">
              <div class="ucard-dot"></div>
              ${t(u.badge_th, u.badge_en)}
            </div>
            ${u.pill_th ? `<div class="ucard-premiere">${t(u.pill_th, u.pill_en)}</div>` : ''}
          </div>
          <div class="ucard-video">
            <div class="ucard-thumb" ${u.image ? `style="background-image:url('${u.image}');background-size:contain;background-repeat:no-repeat;background-position:center;background-color:#3d1015;"` : ''}>
              ${u.image ? '' : `<i class="ti ti-microphone-2" style="font-size:36px;color:rgba(255,255,255,0.35);"></i>`}
            </div>
          </div>
          <div class="ucard-info">
            <div class="ucard-title">${t(u.title_th, u.title_en)}</div>
            ${metaBits ? `<div class="ucard-meta">${metaBits}</div>` : ''}
            ${u.desc_th ? `<p class="ucard-desc">${t(u.desc_th, u.desc_en)}</p>` : ''}
            ${nextBox}
            ${mainBtn ? `<div class="ucard-main-row">${mainBtn}</div>` : ''}
            ${(subBtns || hubBtn) ? `<div class="ucard-sub-row">${subBtns}${hubBtn}</div>` : ''}
            ${appStrip}
          </div>
        </div>
      `;
    }

    if (u.type === 'placeholder') {
      return `
        <div class="upcoming-card fade-in">
          <div class="ucard-topbar">
            <div class="ucard-dot-label">
              <div class="ucard-dot"></div>
              ${t(u.badge_th, u.badge_en)}
            </div>
          </div>
          <div class="ucard-video">
            <div class="ucard-thumb">
              <div class="ucard-thumb-label">${t(u.desc_th, u.desc_en)}</div>
            </div>
          </div>
          <div class="ucard-info">
            <div class="ucard-title">${t(u.title_th, u.title_en)}</div>
          </div>
        </div>
      `;
    }

    const _now2 = new Date();
    const _airDate2 = u.air_date ? new Date(u.air_date) : null;
    const isOnAir = !!(_airDate2 && _now2 >= _airDate2);
    const hasVideo = u.youtube_id && u.youtube_id.trim() !== '';
    const videoBlock = hasVideo
      ? `<div class="ucard-video">
          <iframe src="https://www.youtube.com/embed/${u.youtube_id}?rel=0&modestbranding=1"
            title="${t(u.title_th, u.title_en)}" allowfullscreen loading="lazy"></iframe>
        </div>`
      : `<div class="ucard-video">
          <div class="ucard-thumb" onclick="this.style.display='none'">
            <div class="ucard-play"><i class="ti ti-player-play"></i></div>
            <div class="ucard-thumb-label">${t('วิดีโอจะอัปเดตเร็วๆ นี้','Video coming soon')}</div>
          </div>
        </div>`;

    return `
      <div class="upcoming-card fade-in">
        <div class="ucard-topbar ${isOnAir ? 'onair' : ''}">
          <div class="ucard-dot-label">
            <div class="ucard-dot"></div>
            ${isOnAir ? t('กำลังออนแอร์', 'On Air Now') : t(u.badge_th, u.badge_en)}
          </div>
          ${isOnAir
            ? `<span class="ucard-onair-badge">On Air</span>`
            : `<div class="ucard-premiere">${t(u.premiere_th, u.premiere_en)}</div>`
          }
        </div>
        ${videoBlock}
        <div class="ucard-info">
          <div class="ucard-title">${t(u.title_th, u.title_en)}</div>
          <div class="ucard-meta">
            <span>${u.category === 'mv' ? t('ศิลปิน : ', 'Artist: ') : t('บทบาท : ', 'Role: ')}${t(u.role_th, u.role_en)}</span>
            <span class="ucard-meta-dot">·</span>
            <span>${u.platform}</span>
            <span class="ucard-meta-dot">·</span>
            <span>${t(u.premiere_th, u.premiere_en)}</span>
          </div>
          ${u.desc_th ? `<p class="ucard-desc">${t(u.desc_th, u.desc_en)}</p>` : ''}
          <div class="ucard-btn-row">
            ${u.youtube_url ? `<a class="ucard-btn" href="${u.youtube_url}" target="_blank" rel="noopener">
              <i class="ti ti-brand-youtube"></i>
              ${t('ดูบน YouTube', 'Watch on YouTube')}
            </a>` : ''}
            ${isOnAir && u.watch_platforms
              ? u.watch_platforms.filter(p => p.url).map(p =>
                  `<a class="ucard-btn-outline" href="${p.url}" target="_blank" rel="noopener">${p.name}</a>`
                ).join('')
              : ''}
            ${u.listen_platforms
              ? u.listen_platforms.filter(p => p.url).map(p =>
                  `<a class="ucard-btn-outline" href="${p.url}" target="_blank" rel="noopener">${p.name}</a>`
                ).join('')
              : ''}
          </div>
          ${u.hub_link ? `<a class="ucard-hub-link" href="javascript:void(0)" onclick="scrollToThefireHub()">
            <i class="ti ti-arrow-right"></i> ${t('ดูคอนเทนต์ทั้งหมดของเรื่องนี้', 'View all content for this title')}
          </a>` : ''}
        </div>
      </div>
    `;
  }).join('');

  renderUpcomingNav();
  bindUpcomingScroll();
  initFadeIn();

  const track = el('upcomingGrid');
  requestAnimationFrame(() => {
    track.scrollTo({ left: upcomingIndex * track.clientWidth, behavior: 'auto' });
  });
}

// VLOG
function renderVlog() {
  const v = SU.vlog;
  if (!v) return;
  const thumbs = v.videos.map(vid => {
    const url = vid.youtube_id
      ? `https://www.youtube.com/watch?v=${vid.youtube_id}`
      : '#';
    const bg = vid.thumb
      ? `<img src="${vid.thumb}" alt="${t(vid.title_th, vid.title_en)}" onerror="this.parentElement.style.background='linear-gradient(135deg,#1a0a0a,#3d1010)'">`
      : '';
    return `
      <a class="yt-card" href="${url}" target="_blank" rel="noopener">
        <div class="yt-thumb" style="background:linear-gradient(135deg,#1a0a0a,#3d1010);">
          ${bg}
          <div class="yt-play"><i class="ti ti-player-play"></i></div>
        </div>
        <div class="yt-label">${t(vid.title_th, vid.title_en)}</div>
      </a>`;
  }).join('');

  document.getElementById('vlogContent').innerHTML = `
    <a class="channel-row" href="${v.channel_url}" target="_blank" rel="noopener">
      <div class="ch-dot"></div>
      <div class="ch-name">${v.channel_name}</div>
      <div class="ch-link"><i class="ti ti-brand-youtube" style="font-size:14px;"></i> ${t('ไปที่ช่อง','Go to channel')} ↗</div>
    </a>
    <div class="yt-grid">${thumbs}</div>
  `;
}


// SERTIST 
function renderSertist() {
  const s = SU.sertist;
  if (!s) return;
  const thumbs = s.videos.map((vid, i) => {
    const colors = [
      'linear-gradient(135deg,#1a150a,#3d300a)',
      'linear-gradient(135deg,#0a1a15,#0a3d30)',
      'linear-gradient(135deg,#150a1a,#300a3d)'
    ];
    const url = vid.youtube_id ? `https://www.youtube.com/watch?v=${vid.youtube_id}` : '#';
    const bg = vid.thumb ? `<img src="${vid.thumb}" alt="${t(vid.title_th, vid.title_en)}" onerror="this.parentElement.style.background='${colors[i%3]}'">` : '';
    const playlistBtn = vid.playlist_url
      ? `<a class="yt-playlist-btn" href="${vid.playlist_url}" target="_blank" rel="noopener" onclick="event.stopPropagation()">
          <i class="ti ti-list" style="font-size:10px;"></i> ${t('ดู Playlist','View Playlist')}
         </a>`
      : '';
    return `
      <div class="yt-card-wrap">
        <a class="yt-card" href="${url}" target="_blank" rel="noopener">
          <div class="yt-thumb" style="background:${colors[i%3]};">
            ${bg}
            <div class="yt-play"><i class="ti ti-player-play"></i></div>
          </div>
          <div class="yt-bottom">
            <div class="yt-label">${t(vid.title_th, vid.title_en)}</div>
            ${playlistBtn}
          </div>
        </a>
      </div>`;
  }).join('');

  document.getElementById('sertistContent').innerHTML = `
    <p class="sec-desc-box">${t(s.desc_th, s.desc_en)}</p>
    <a class="channel-row" href="${s.channel_url}" target="_blank" rel="noopener">
      <div class="ch-dot"></div>
      <div class="ch-name">${s.channel_name}</div>
      <div class="ch-link"><i class="ti ti-brand-youtube" style="font-size:14px;"></i> ${t('ไปที่ช่อง','Go to channel')} ↗</div>
    </a>
    <div class="yt-grid">${thumbs}</div>
  `;
}


// BNK48 
let currentMV = 0;
function renderBNK48() {
  const b = SU.bnk48;
  if (!b) return;
  renderMVPlayer(0);
}

function renderMVPlayer(idx) {
  const b = SU.bnk48;
  const mv = b.mvs[idx];
  currentMV = idx;

  const videoBlock = mv.youtube_id
    ? `<iframe src="https://www.youtube.com/embed/${mv.youtube_id}?rel=0&modestbranding=1"
        title="${t(mv.title_th, mv.title_en)}" allowfullscreen loading="lazy"></iframe>`
    : `<div class="mv-screen-placeholder">
        <div class="mv-big-play"><i class="ti ti-player-play"></i></div>
       </div>`;

  const tabs = b.mvs.map((m, i) => `
    <div class="mv-song-tab ${i === idx ? 'active' : ''}" onclick="renderMVPlayer(${i})">
      ${t(m.title_th, m.title_en)}
    </div>`).join('');

  const iam = b.iam48;
  const iamPhotos = iam.images.map(img => `
    <div class="iam-photo ${img.src ? 'iam-photo-zoom' : ''}" ${img.src ? `onclick="openLightbox('${img.src}', '${(img.alt || '').replace(/'/g, "\\'")}')"` : ''}>
      ${img.src
        ? `<img src="${img.src}" alt="${img.alt}">`
        : `<div class="iam-photo-placeholder"><i class="ti ti-photo" style="font-size:28px;color:rgba(255,255,255,0.1);"></i></div>`}
    </div>`);

  const iamVideo = iam.video_id
    ? `<iframe src="https://www.youtube.com/embed/${iam.video_id}?rel=0&modestbranding=1&disablekb=0&fs=0" allowfullscreen loading="lazy"></iframe>`
    : `<div class="iam-video-placeholder"><div class="iam-vid-play"><i class="ti ti-player-play"></i></div></div>`;

  document.getElementById('bnk48Content').innerHTML = `
    <p class="sec-desc-box">${t(b.desc_th, b.desc_en)}</p>
    <div class="mv-player">
      <div class="mv-screen">
        ${videoBlock}
        <div class="mv-screen-bar">
          <span class="mv-now-label">${t(mv.title_th, mv.title_en)}</span>
          ${mv.youtube_url ? `<a class="mv-yt-btn" href="${mv.youtube_url}" target="_blank" rel="noopener"><i class="ti ti-brand-youtube" style="font-size:13px;"></i> ${t('ดูบน YouTube','Watch on YouTube')}</a>` : ''}
        </div>
      </div>
      <div class="mv-song-tabs">${tabs}</div>
    </div>

    <div class="iam-sub">
      <div class="iam-sub-head"><div class="iam-sub-dot"></div><div class="iam-sub-title">iAM48</div></div>
      <p class="iam-sub-desc">${t(iam.desc_th, iam.desc_en)}</p>
      <div class="iam-layout">
        ${iamPhotos[0] || ''}
        <div class="iam-video">${iamVideo}</div>
        ${iamPhotos[1] || ''}
      </div>
      <p class="iam-app-desc">${t(
        'คุณสามารถโหลดแอปเพื่อย้อนดูความน่ารักเพิ่มเติมได้ โดยไปที่ช่องค้นหาและพิมพ์ Namneung จะสามารถย้อนดูไลฟ์เก่าๆ รูป วิดีโอ ข้อความน่ารักๆ ได้',
        'Download the app to revisit more adorable moments. Search for Namneung to find old lives, photos, videos, and sweet messages.'
      )}</p>
      <div class="app-btns">
        <a class="app-btn" href="${iam.ios_url}" target="_blank" rel="noopener">
          <i class="ti ti-brand-apple"></i> App Store
        </a>
        <a class="app-btn" href="${iam.android_url}" target="_blank" rel="noopener">
          <i class="ti ti-brand-google-play"></i> Google Play
        </a>
      </div>
    </div>
  `;
}

function goPage(page) {
  const filtered = getFilteredWorks(currentTab);
  const totalPages = Math.ceil(filtered.length / WORKS_PER_PAGE);
  if (page < 1 || page > totalPages) return;
  currentPage = page;
  renderWorks(currentTab);
}

// ──────────────────────────────────────────────
// THE FIRE — CONTENT HUB
// ──────────────────────────────────────────────
const HUB_PER_PAGE = 3;
const hubPage = { ost: 1, content: 1, reactions: 1, spots: 1, promo: 1, ratingads: 1 };
let hubTab = 'all';
let thefireHubOpen = false;

// ซีรีย์จบแล้ว — ไม่โชว์ hub อัตโนมัติ ต้องกดปุ่มที่การ์ดผลงานก่อน
function toggleThefireHub(forceOpen) {
  const wrap = el('thefireHubWrap');
  if (!wrap) return;
  thefireHubOpen = typeof forceOpen === 'boolean' ? forceOpen : !thefireHubOpen;
  wrap.classList.toggle('open', thefireHubOpen);
  document.querySelectorAll('.work-hub-toggle').forEach(btn => {
    btn.classList.toggle('open', thefireHubOpen);
    const label = btn.querySelector('.hub-toggle-label');
    if (label) label.textContent = thefireHubOpen
      ? t('ซ่อนคอนเทนต์', 'Hide content')
      : t('ดูคอนเทนต์ดีเทลทั้งหมดเกี่ยวกับซีรีย์', 'View all content for this title');
  });
  renderThefirePreview();
  if (thefireHubOpen) {
    requestAnimationFrame(() => wrap.scrollIntoView({ behavior: 'smooth', block: 'start' }));
  }
}

function renderThefireHub() {
  const hub = SU.thefire_hub;
  if (!hub) return;

  const wrap = el('thefireHub');
  if (!wrap) return;

  const hasPromo = hub.promo && hub.promo.length > 0;
  const hasRatingAds = hub.ratingads && hub.ratingads.length > 0;

  const hubCategories = [
    { key: 'all',       th: 'ทั้งหมด',      en: 'All' },
    { key: 'ost',       th: 'OST',          en: 'OST' },
    { key: 'content',   th: 'คอนเทนต์',     en: 'Content' },
    { key: 'reactions', th: 'รีแอคชั่น',    en: 'Reactions' },
    { key: 'spots',     th: 'Spot',         en: 'Spot' },
    ...(hasPromo ? [{ key: 'promo', th: 'โปรโมท', en: 'Promo' }] : []),
    { key: 'posters',   th: 'โปสเตอร์',     en: 'Posters' },
    ...(hasRatingAds ? [{ key: 'ratingads', th: 'เรตติงและโฆษณา', en: 'Rating and Advertising' }] : []),
  ];

  const tabsHtml = hubCategories.map(c => `
    <button class="hub-tab ${hubTab === c.key ? 'active' : ''}" onclick="switchHubTab('${c.key}')">
      ${t(c.th, c.en)}
    </button>
  `).join('');

  const showSection = key => hubTab === 'all' || hubTab === key;

  let bodyHtml = '';

  if (showSection('ost'))       bodyHtml += renderHubSection('ost',       '🎵', t('OST', 'OST'), true);
  if (showSection('content'))   bodyHtml += renderHubSection('content',   '📝', t('คอนเทนต์', 'Content'), false);
  if (showSection('reactions')) bodyHtml += renderHubSection('reactions', '🎬', t('รีแอคชั่น', 'Reactions'), false);
  if (showSection('spots'))     bodyHtml += renderHubSection('spots',     '📅', t('Spot รายตอน', 'Episode Spots'), false);
  if (hasPromo && showSection('promo')) bodyHtml += renderHubSection('promo', '📢', t('โปรโมท', 'Promote'), false);
  if (showSection('posters'))   bodyHtml += renderPosterSection();
  if (hasRatingAds && showSection('ratingads')) bodyHtml += renderRatingAdsSection();

  wrap.innerHTML = `
    <div class="hub-head">
      <span class="hub-title">${t(hub.title_th, hub.title_en)}</span>
    </div>
    <div class="hub-desc">${t(hub.desc_th, hub.desc_en)}</div>
    <div class="hub-tabs">${tabsHtml}</div>
    ${bodyHtml}
  `;
  initFadeIn();
}

function switchHubTab(key) {
  hubTab = key;
  renderThefireHub();
}

function hubCardHtml(item) {
  const title = t(item.title_th, item.title_en) || 'TBC';
  const hasLink = !!item.youtube_url;
  const imgInner = item.image
    ? `<img src="${item.image}" alt="${title}" onerror="this.style.display='none'" />`
    : `<i class="ti ${hasLink ? 'ti-player-play' : 'ti-clock'}" style="position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);font-size:22px;color:var(--red);opacity:0.3;"></i>`;
  const playOverlay = hasLink
    ? `<div class="work-play"><div class="work-play-btn" style="width:32px;height:32px;"><i class="ti ti-player-play" style="font-size:13px;"></i></div></div>`
    : '';

  // thumbnail is the only clickable <a> — spotify link lives outside it so we never nest <a> inside <a>
  const thumbHtml = hasLink
    ? `<a class="hub-thumb-link" href="${item.youtube_url}" target="_blank" rel="noopener"><div class="hub-thumb">${imgInner}${playOverlay}</div></a>`
    : `<div class="hub-thumb">${imgInner}${playOverlay}</div>`;

  const spotifyHtml = item.spotify_url
    ? `<a class="work-extra-btn platform" href="${item.spotify_url}" target="_blank" rel="noopener"><i class="ti ti-brand-spotify" style="font-size:10px;"></i> Spotify</a>`
    : '';

  return `
    <div class="hub-card fade-in">
      ${thumbHtml}
      <div class="hub-card-info">
        <div class="hub-card-title">${title}</div>
        ${spotifyHtml}
      </div>
    </div>`;
}

function renderHubSection(key, emoji, label, showSpotify) {
  const hub = SU.thefire_hub;
  const items = hub[key] || [];

  if (items.length === 0) {
    return `
      <div class="hub-label">${emoji} ${label}</div>
      <div class="hub-grid3">
        <div class="hub-card hub-card-empty"><div class="hub-card-title">TBC</div></div>
        <div class="hub-card" style="visibility:hidden;"></div>
        <div class="hub-card" style="visibility:hidden;"></div>
      </div>`;
  }

  const totalPages = Math.ceil(items.length / HUB_PER_PAGE);
  if (hubPage[key] > totalPages) hubPage[key] = 1;
  const start = (hubPage[key] - 1) * HUB_PER_PAGE;
  const paged = items.slice(start, start + HUB_PER_PAGE);

  // fill empty slots so grid stays 3-wide
  const fillers = Array.from({ length: HUB_PER_PAGE - paged.length }, () => `<div class="hub-card" style="visibility:hidden;"></div>`).join('');

  const cardsHtml = paged.map(hubCardHtml).join('') + fillers;

  const paginationHtml = totalPages > 1 ? `
    <div class="hub-pagination">
      <span class="page-info">${start + 1}–${Math.min(start + HUB_PER_PAGE, items.length)} ${t('จาก', 'of')} ${items.length}</span>
      <div class="page-controls">
        <div class="page-dots">${renderPageDots(hubPage[key], totalPages, i => `goHubPage('${key}', ${i})`)}</div>
        <button class="page-btn" onclick="goHubPage('${key}', ${hubPage[key]-1})" ${hubPage[key]===1?'disabled':''}>‹</button>
        <button class="page-btn" onclick="goHubPage('${key}', ${hubPage[key]+1})" ${hubPage[key]===totalPages?'disabled':''}>›</button>
      </div>
    </div>` : '';

  return `
    <div class="hub-label">${emoji} ${label}</div>
    <div class="hub-grid3">${cardsHtml}</div>
    ${paginationHtml}`;
}

function goHubPage(key, page) {
  const hub = SU.thefire_hub;
  const items = hub[key] || [];
  const totalPages = Math.ceil(items.length / HUB_PER_PAGE);
  if (page < 1 || page > totalPages) return;
  hubPage[key] = page;
  renderThefireHub();
}

// Poster rotation (3 fixed images, no pagination — just rotate position)
let posterOrder = [0, 1, 2];

function renderPosterSection() {
  const posters = (SU.thefire_hub.posters || []).slice(0, 3);

  if (posters.length === 0) {
    return `
      <div class="hub-label">🖼️ ${t('โปสเตอร์', 'Posters')}</div>
      <div class="hub-grid3">
        <div class="hub-card hub-card-empty"><div class="hub-card-title">TBC</div></div>
        <div class="hub-card" style="visibility:hidden;"></div>
        <div class="hub-card" style="visibility:hidden;"></div>
      </div>`;
  }

  const ordered = posterOrder.filter(i => i < posters.length).map(i => posters[i]);
  // if fewer than 3 posters, just show them statically without arrows
  const showArrows = posters.length === 3;

  const cardsHtml = ordered.map(p => `
    <div class="hub-card poster-card-item fade-in">
      <div class="hub-thumb poster-thumb" ${p.image ? `onclick="openLightbox('${p.image}', '${(t(p.title_th, p.title_en) || '').replace(/'/g, "\\'")}')"` : ''}>
        ${p.image
          ? `<img src="${p.image}" alt="${t(p.title_th, p.title_en)}" onerror="this.style.display='none'" />`
          : `<i class="ti ti-photo" style="position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);font-size:22px;color:var(--red);opacity:0.3;"></i>`}
      </div>
    </div>`).join('');

  const arrowsHtml = showArrows ? `
    <div class="arrow-btn" onclick="rotatePoster(-1)"><i class="ti ti-chevron-left"></i></div>
  ` : '';
  const arrowsHtmlRight = showArrows ? `
    <div class="arrow-btn" onclick="rotatePoster(1)"><i class="ti ti-chevron-right"></i></div>
  ` : '';

  return `
    <div class="hub-label">🖼️ ${t('โปสเตอร์', 'Posters')}</div>
    <div class="poster-row">
      ${arrowsHtml}
      <div class="hub-grid3" style="flex:1;">${cardsHtml}</div>
      ${arrowsHtmlRight}
    </div>`;
}

function rotatePoster(dir) {
  if (dir === 1) {
    posterOrder.push(posterOrder.shift());
  } else {
    posterOrder.unshift(posterOrder.pop());
  }
  renderThefireHub();
}

function renderRatingAdsSection() {
  const hub = SU.thefire_hub;
  const items = hub.ratingads || [];
  const key = 'ratingads';

  if (items.length === 0) {
    return `
      <div class="hub-label">📊 ${t('เรตติงและโฆษณา', 'Rating and Advertising')}</div>
      <div class="hub-grid3">
        <div class="hub-card hub-card-empty"><div class="hub-card-title">TBC</div></div>
        <div class="hub-card" style="visibility:hidden;"></div>
        <div class="hub-card" style="visibility:hidden;"></div>
      </div>`;
  }

  const totalPages = Math.ceil(items.length / HUB_PER_PAGE);
  if (hubPage[key] > totalPages) hubPage[key] = 1;
  const start = (hubPage[key] - 1) * HUB_PER_PAGE;
  const paged = items.slice(start, start + HUB_PER_PAGE);

  const fillers = Array.from({ length: HUB_PER_PAGE - paged.length }, () => `<div class="hub-card" style="visibility:hidden;"></div>`).join('');

  const cardsHtml = paged.map(p => `
    <div class="hub-card poster-card-item fade-in">
      <div class="hub-thumb poster-thumb" ${p.image ? `onclick="openLightbox('${p.image}', '${(t(p.title_th, p.title_en) || '').replace(/'/g, "\\'")}')"` : ''}>
        ${p.image
          ? `<img src="${p.image}" alt="${t(p.title_th, p.title_en)}" onerror="this.style.display='none'" />`
          : `<i class="ti ti-photo" style="position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);font-size:22px;color:var(--red);opacity:0.3;"></i>`}
      </div>
    </div>`).join('') + fillers;

  const paginationHtml = totalPages > 1 ? `
    <div class="hub-pagination">
      <span class="page-info">${start + 1}–${Math.min(start + HUB_PER_PAGE, items.length)} ${t('จาก', 'of')} ${items.length}</span>
      <div class="page-controls">
        <div class="page-dots">${renderPageDots(hubPage[key], totalPages, i => `goHubPage('${key}', ${i})`)}</div>
        <button class="page-btn" onclick="goHubPage('${key}', ${hubPage[key]-1})" ${hubPage[key]===1?'disabled':''}>‹</button>
        <button class="page-btn" onclick="goHubPage('${key}', ${hubPage[key]+1})" ${hubPage[key]===totalPages?'disabled':''}>›</button>
      </div>
    </div>` : '';

  return `
    <div class="hub-label">📊 ${t('เรตติงและโฆษณา', 'Rating and Advertising')}</div>
    <div class="hub-grid3">${cardsHtml}</div>
    ${paginationHtml}`;
}

function renderUpcomingNav() {
  const navEl = el('upcomingNav');
  if (!navEl) return;
  if (upcomingFiltered.length <= 1) { navEl.innerHTML = ''; return; }
  const dots = upcomingFiltered.map((_, i) =>
    `<button class="updot ${i === upcomingIndex ? 'active' : ''}" aria-label="${t('ไปข้อที่ ', 'Go to ')}${i + 1}" onclick="upcomingGoTo(${i})"></button>`
  ).join('');
  navEl.innerHTML = `
    <button class="upcoming-nav-btn" onclick="upcomingGo(-1)" ${upcomingIndex === 0 ? 'disabled' : ''} aria-label="${t('ก่อนหน้า', 'Previous')}"><i class="ti ti-chevron-left"></i></button>
    <div class="upcoming-dots">${dots}</div>
    <button class="upcoming-nav-btn" onclick="upcomingGo(1)" ${upcomingIndex === upcomingFiltered.length - 1 ? 'disabled' : ''} aria-label="${t('ถัดไป', 'Next')}"><i class="ti ti-chevron-right"></i></button>
  `;
}

function upcomingGoTo(i) {
  upcomingIndex = i;
  const track = el('upcomingGrid');
  track.scrollTo({ left: i * track.clientWidth, behavior: 'smooth' });
  renderUpcomingNav();
}

function upcomingGo(dir) {
  const next = upcomingIndex + dir;
  if (next < 0 || next >= upcomingFiltered.length) return;
  upcomingGoTo(next);
}

function bindUpcomingScroll() {
  if (upcomingScrollBound) return;
  const track = el('upcomingGrid');
  if (!track) return;
  let scrollTimeout;
  track.addEventListener('scroll', () => {
    clearTimeout(scrollTimeout);
    scrollTimeout = setTimeout(() => {
      if (!track.clientWidth) return;
      const idx = Math.round(track.scrollLeft / track.clientWidth);
      if (idx !== upcomingIndex && idx >= 0 && idx < upcomingFiltered.length) {
        upcomingIndex = idx;
        renderUpcomingNav();
      }
    }, 100);
  });
  upcomingScrollBound = true;
}

function scrollToThefireHub() {
  toggleThefireHub(true);
}

// ── Lightbox (คลิกรูปเพื่อดูขยาย — ใช้กับโปสเตอร์ / เรตติ้งและโฆษณา) ──
// LIGHTBOX — กดรูปเพื่อขยาย · ส่ง list + index เพื่อให้เลื่อนซ้าย/ขวาได้ (ปุ่ม, ←/→, ปัด)
let lbList = [];
let lbIndex = 0;

function openLightbox(src, caption, list, index) {
  const multi = Array.isArray(list) && list.length > 1;
  lbList = multi ? list : [{ src, caption }];
  lbIndex = multi ? (index || 0) : 0;

  let box = el('imgLightbox');
  if (!box) {
    box = document.createElement('div');
    box.id = 'imgLightbox';
    box.className = 'img-lightbox';
    box.innerHTML = `
      <button class="img-lightbox-close" onclick="closeLightbox()" aria-label="Close"><i class="ti ti-x"></i></button>
      <button class="img-lightbox-nav prev" onclick="lightboxGo(-1)" aria-label="Previous"><i class="ti ti-chevron-left"></i></button>
      <img id="imgLightboxImg" src="" alt="" />
      <button class="img-lightbox-nav next" onclick="lightboxGo(1)" aria-label="Next"><i class="ti ti-chevron-right"></i></button>
      <div class="img-lightbox-caption" id="imgLightboxCaption"></div>
    `;
    box.addEventListener('click', (e) => { if (e.target === box) closeLightbox(); });
    let startX = 0;
    box.addEventListener('touchstart', (e) => { startX = e.touches[0].clientX; }, { passive: true });
    box.addEventListener('touchend', (e) => {
      const dx = e.changedTouches[0].clientX - startX;
      if (Math.abs(dx) > 50) lightboxGo(dx < 0 ? 1 : -1);
    });
    document.body.appendChild(box);
  }
  renderLightbox();
  box.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function renderLightbox() {
  const box = el('imgLightbox');
  const item = lbList[lbIndex];
  if (!box || !item) return;
  el('imgLightboxImg').src = item.src;
  el('imgLightboxCaption').textContent =
    (item.caption || '') + (lbList.length > 1 ? `  (${lbIndex + 1}/${lbList.length})` : '');
  box.classList.toggle('single', lbList.length <= 1);
}

function lightboxGo(dir) {
  if (lbList.length <= 1) return;
  lbIndex = (lbIndex + dir + lbList.length) % lbList.length;
  renderLightbox();
}

function closeLightbox() {
  const box = el('imgLightbox');
  if (!box) return;
  box.classList.remove('open');
  document.body.style.overflow = '';
}

document.addEventListener('keydown', (e) => {
  const box = el('imgLightbox');
  if (!box || !box.classList.contains('open')) return;
  if (e.key === 'Escape') closeLightbox();
  if (e.key === 'ArrowLeft') lightboxGo(-1);
  if (e.key === 'ArrowRight') lightboxGo(1);
});

// ════════════════════════════════════════════════════════════════
// EVENT GALLERY — ภาพจากอีเว้นท์ (ใต้การ์ดในแนะนำ · ซ่อนเองถ้า event_gallery ว่าง)
// ════════════════════════════════════════════════════════════════
let evgIndex = 0;
let evgView = 'home';

function getEventGallery() {
  return (SU.event_gallery || []).filter(ev => ev.photos && ev.photos.length);
}

function parseDmy(x) {
  const m = String(x || '').match(/(\d{1,2})\/(\d{1,2})\/(\d{4})/);
  return m ? new Date(+m[3], +m[2] - 1, +m[1]) : new Date(0);
}

// view: 'home' (3 งานล่าสุด) | 'all' (แยกตามปี) | 'album' (รูปในงาน)
function renderEventGallery() {
  const wrap = el('eventGalleryWrap');
  if (!wrap) return;
  const events = getEventGallery();
  if (events.length === 0) { wrap.innerHTML = ''; wrap.hidden = true; return; }
  wrap.hidden = false;

  const sorted = events.map((e, i) => ({ e, i, d: parseDmy(e.date_th) })).sort((a, b) => b.d - a.d);
  const card = ({ e, i }) => `
    <button class="alb-card" onclick="evgSelect(${i})">
      <span class="alb-cover"><img src="${e.cover || e.photos[0].src}" alt="" loading="lazy" onerror="this.style.display='none'" /></span>
      <span class="alb-info"><b>${t(e.name_th, e.name_en)}</b>${t(e.date_th || '', e.date_en || '')}</span>
    </button>`;
  const head = btn => `
    <div class="facts-head">
      <div class="sec-line"></div>
      <h3 class="sec-title">${t('ภาพ จาก JUST NAMNEUNG', 'Photo by JUST NAMNEUNG')}</h3>
      ${btn || ''}
    </div>`;
  const back = `<button class="hub-switch-btn" onclick="evgShow('home')">← ${t('กลับ', 'Back')}</button>`;

  if (evgView === 'home') {
    const more = sorted.length > 3
      ? `<button class="hub-switch-btn" onclick="evgShow('all')">${t('ดูทั้งหมด', 'View all')} →</button>` : '';
    wrap.innerHTML = head(more) + `<div class="alb-grid">${sorted.slice(0, 3).map(card).join('')}</div>`;
    return;
  }

  if (evgView === 'all') {
    const years = [...new Set(sorted.map(x => x.d.getFullYear()))];
    wrap.innerHTML = head(back) + years.map(y => `
      <div class="hub-label">${t(y + 543, y)}</div>
      <div class="alb-grid">${sorted.filter(x => x.d.getFullYear() === y).map(card).join('')}</div>`).join('');
    return;
  }

  const ev = events[evgIndex] || events[0];
  const meta = [
    ev.date_th  ? ['ti-calendar-event', t(ev.date_th, ev.date_en)] : null,
    ev.place_th ? ['ti-map-pin', t(ev.place_th, ev.place_en)] : null,
    ['ti-photo', `${ev.photos.length} ${t('รูป', 'photos')}`],
  ].filter(Boolean).map(([ic, tx]) => `<span><i class="ti ${ic}"></i> ${tx}</span>`).join('');
  const tiles = ev.photos.map((p, i) => `
    <button class="evg-tile" onclick="evgOpen(${i})" aria-label="${t('ขยายรูปที่ ', 'Enlarge photo ')}${i + 1}">
      <img src="${p.src}" alt="${p.alt || ''}" loading="lazy" onerror="this.style.display='none'" />
      <span class="evg-zoom"><i class="ti ti-zoom-in"></i></span>
    </button>`).join('');

  wrap.innerHTML = head(back) + `
    <div class="alb-title">${t(ev.name_th, ev.name_en)}</div>
    <div class="evg-meta">${meta}</div>
    <div class="evg-strip-wrap">
      <button class="evg-arrow l" onclick="evgSlide(-1)" aria-label="${t('เลื่อนไปซ้าย', 'Scroll left')}" disabled><i class="ti ti-chevron-left"></i></button>
      <div class="evg-strip" id="evgStrip" onscroll="evgArrows()">${tiles}</div>
      <button class="evg-arrow r" onclick="evgSlide(1)" aria-label="${t('เลื่อนไปขวา', 'Scroll right')}"><i class="ti ti-chevron-right"></i></button>
    </div>`;
  requestAnimationFrame(evgArrows);
}

function evgShow(view) { evgView = view; renderEventGallery(); }
function evgSelect(i) { evgIndex = i; evgShow('album'); }

function evgSlide(dir) {
  const strip = el('evgStrip');
  if (strip) strip.scrollBy({ left: dir * strip.clientWidth * 0.9, behavior: 'smooth' });
}

function evgArrows() {
  const strip = el('evgStrip');
  if (!strip) return;
  const l = document.querySelector('.evg-arrow.l');
  const r = document.querySelector('.evg-arrow.r');
  if (l) l.disabled = strip.scrollLeft < 4;
  if (r) r.disabled = strip.scrollLeft + strip.clientWidth >= strip.scrollWidth - 4;
}

function evgOpen(i) {
  const ev = getEventGallery()[evgIndex];
  if (!ev) return;
  const name = t(ev.name_th, ev.name_en);
  const list = ev.photos.map(p => ({ src: p.src, caption: name + (p.alt ? ' · ' + p.alt : '') }));
  openLightbox(list[i].src, list[i].caption, list, i);
}

window.addEventListener('resize', evgArrows);

// ════════════════════════════════════════════════════════════════
// SHOW HUB — ฮับรายการพิธีกร (แยกจากแนะนำ · เปิดจากปุ่มบนการ์ด · ข้อมูลใน SU.show_hub)
// ════════════════════════════════════════════════════════════════
const SHOW_HUB_PER_PAGE = 3;
let showHubOpen = false;
let showHubEp = 'all';
let showHubTab = 'all';
const showHubPage = { episodes: 1, highlights: 1, promo: 1, social: 1 };
const showHubSections = [
  { key: 'episodes',   th: 'รายการเต็ม',              en: 'Full Episodes' },
  { key: 'highlights', th: 'Short Videos', en: 'Short Videos' },
  { key: 'promo',      th: 'โปรโมท',                  en: 'Promo' },
  { key: 'social',     th: 'รูปจากโซเชียลของรายการ',   en: 'Posts from the show' },
];

function showHubEnabled() { return !!(SU.show_hub && SU.show_hub.enabled); }

// ดึงภาพปกจากลิงก์ YouTube อัตโนมัติ (ใช้เมื่อไม่ได้ใส่ image)
function ytThumb(url) {
  const m = (url || '').match(/(?:youtu\.be\/|[?&]v=|\/live\/|\/shorts\/|\/embed\/)([\w-]{11})/);
  return m ? `https://img.youtube.com/vi/${m[1]}/hqdefault.jpg` : '';
}

function showHubEps() {
  const hub = SU.show_hub || {};
  const set = new Set();
  showHubSections.forEach(s => (hub[s.key] || []).forEach(it => { if (it.ep !== undefined && it.ep !== null && it.ep !== '') set.add(Number(it.ep)); }));
  return [...set].sort((a, b) => b - a);
}

function showHubItems(key) {
  const hub = SU.show_hub || {};
  return (hub[key] || [])
    .filter(it => showHubEp === 'all' || String(it.ep) === showHubEp)
    .slice()
    .sort((a, b) => (Number(b.ep) || 0) - (Number(a.ep) || 0));
}

function showHubCardHtml(key, it, lastEp) {
  const title = epCardTitle({ ...it, show_name: (SU.show_hub && SU.show_hub.title_th) ? (SU.show_hub.short_name || 'On Pop') : 'On Pop' }) || 'TBC';
  const url = it.url || '';
  const isVideo = key !== 'social';
  const img = it.image || ytThumb(url);
  const imgInner = img
    ? `<img src="${img}" alt="${title}" loading="lazy" onerror="this.style.display='none'" />`
    : `<i class="ti ${isVideo ? 'ti-player-play' : 'ti-photo'}" style="position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);font-size:22px;color:var(--red);opacity:0.3;"></i>`;
  const play = isVideo && url
    ? `<div class="work-play"><div class="work-play-btn" style="width:32px;height:32px;"><i class="ti ti-player-play" style="font-size:13px;"></i></div></div>`
    : '';
  const tagL = (it.ep !== undefined && it.ep !== null && it.ep !== '') ? `<span class="sh-tag">EP.${it.ep}</span>` : '';
  let tagR = '';
  if (key === 'episodes' && it.ep && Number(it.ep) === lastEp) tagR = `<span class="sh-tag sh-tag-r">${t('ล่าสุด', 'Latest')}</span>`;
  if (key === 'social' && it.platform) tagR = `<span class="sh-tag sh-tag-r">${it.platform} <i class="ti ti-external-link"></i></span>`;
  const thumb = `<div class="hub-thumb ${key === 'social' ? 'sh-sq' : ''}">${imgInner}${play}${tagL}${tagR}</div>`;
  const linked = url ? `<a class="hub-thumb-link" href="${url}" target="_blank" rel="noopener">${thumb}</a>` : thumb;
  const sub = it.date_th ? `<div class="sh-card-sub">${t(it.date_th, it.date_en)}</div>` : '';
  return `
    <div class="hub-card">
      ${linked}
      <div class="hub-card-info"><div class="hub-card-title">${title}</div>${sub}</div>
    </div>`;
}

function showHubSectionHtml(sec, lastEp) {
  if (showHubTab !== 'all' && showHubTab !== sec.key) return '';
  const items = showHubItems(sec.key);
  if (items.length === 0) return '';

  const totalPages = Math.ceil(items.length / SHOW_HUB_PER_PAGE);
  if (showHubPage[sec.key] > totalPages) showHubPage[sec.key] = 1;
  const page = showHubPage[sec.key];
  const start = (page - 1) * SHOW_HUB_PER_PAGE;
  const paged = items.slice(start, start + SHOW_HUB_PER_PAGE);
  const fillers = Array.from({ length: SHOW_HUB_PER_PAGE - paged.length }, () => `<div class="hub-card" style="visibility:hidden;"></div>`).join('');

  const pagination = totalPages > 1 ? `
    <div class="hub-pagination">
      <span class="page-info">${start + 1}–${Math.min(start + SHOW_HUB_PER_PAGE, items.length)} ${t('จาก', 'of')} ${items.length}</span>
      <div class="page-controls">
        <div class="page-dots">${renderPageDots(page, totalPages, i => `goShowHubPage('${sec.key}', ${i})`)}</div>
        <button class="page-btn" onclick="goShowHubPage('${sec.key}', ${page - 1})" ${page === 1 ? 'disabled' : ''}>‹</button>
        <button class="page-btn" onclick="goShowHubPage('${sec.key}', ${page + 1})" ${page === totalPages ? 'disabled' : ''}>›</button>
      </div>
    </div>` : '';

  return `
    <div class="hub-label">${t(sec.th, sec.en)}</div>
    <div class="hub-grid3">${paged.map(it => showHubCardHtml(sec.key, it, lastEp)).join('')}${fillers}</div>
    ${pagination}`;
}

function renderShowHub() {
  const wrap = el('showHubWrap');
  if (!wrap) return;
  if (!showHubEnabled()) { wrap.innerHTML = ''; wrap.hidden = true; renderOnpopPreview(); return; }
  wrap.hidden = !showHubOpen;

  const hub = SU.show_hub;
  const eps = showHubEps();
  const lastEp = Math.max(0, ...(hub.episodes || []).map(it => Number(it.ep) || 0));
  const avail = showHubSections.filter(s => (hub[s.key] || []).length > 0);
  if (showHubTab !== 'all' && !avail.some(s => s.key === showHubTab)) showHubTab = 'all';
  if (showHubEp !== 'all' && !eps.includes(Number(showHubEp))) showHubEp = 'all';

  const annAlt = hub.announce && hub.announce.image ? (t(hub.announce.caption_th, hub.announce.caption_en) || '') : '';
  const announce = hub.announce && hub.announce.image ? `
    <figure class="sh-feat-fig">
      <div class="sh-ann-bar">
        ${showAnnounceOpen ? '' : `<button class="sh-ann-thumb" onclick="toggleShowAnnounce()" aria-label="${t('ดูรูปประกาศเต็ม', 'View full announcement')}">
          <img src="${hub.announce.image}" alt="${annAlt}" onerror="this.style.display='none'" />
        </button>`}
        <div class="sh-ann-text">
          <b>${t('ภาพประกาศพิธีกร', 'Host announcement')}</b>
          ${hub.announce.caption_th ? `<small>${t(hub.announce.caption_th, hub.announce.caption_en)}</small>` : ''}
        </div>
        <button class="sh-ann-toggle" onclick="toggleShowAnnounce()">${showAnnounceOpen ? t('ซ่อนรูป', 'Hide image') : t('ดูรูปเต็ม', 'View image')}</button>
      </div>
      ${showAnnounceOpen ? `<button class="sh-feat" onclick="openShowAnnounce()" aria-label="${t('ขยายภาพประกาศ', 'Enlarge announcement')}">
        <img src="${hub.announce.image}" alt="${annAlt}" onerror="this.style.display='none'" />
        <span class="sh-feat-zoom"><i class="ti ti-zoom-in"></i></span>
      </button>` : ''}
    </figure>` : '';

  const watch = (hub.watch || []).filter(w => w.url).map(w => `
    <a class="sh-watch" href="${w.url}" target="_blank" rel="noopener">
      <span class="sh-watch-ico"><i class="ti ${w.icon || 'ti-device-tv'}"></i></span>
      <span><b>${w.name}</b>${w.sub_th ? `<small>${t(w.sub_th, w.sub_en)}</small>` : ''}</span>
    </a>`).join('');

  const epChips = eps.length > 1 ? `
    <div class="sh-label-sm">${t('เลือกตอน', 'Choose episode')}</div>
    <div class="hub-tabs sh-scroll">
      <button class="hub-tab ${showHubEp === 'all' ? 'active' : ''}" onclick="showHubSetEp('all')">${t('ทุกตอน', 'All episodes')}</button>
      ${eps.map(e => `<button class="hub-tab ${showHubEp === String(e) ? 'active' : ''}" onclick="showHubSetEp('${e}')">EP.${e}</button>`).join('')}
    </div>` : '';

  const tabs = avail.length > 1 ? `
    <div class="hub-tabs sh-scroll">
      <button class="hub-tab ${showHubTab === 'all' ? 'active' : ''}" onclick="showHubSetTab('all')">${t('ทั้งหมด', 'All')}</button>
      ${avail.map(s => `<button class="hub-tab ${showHubTab === s.key ? 'active' : ''}" onclick="showHubSetTab('${s.key}')">${t(s.th, s.en)}</button>`).join('')}
    </div>` : '';

  wrap.innerHTML = `
    <div class="sh-top">
      <div>
        <div class="hub-head">
          <span class="hub-title">${t(hub.title_th, hub.title_en)}</span>
        </div>
        <div class="hub-desc">${t(hub.desc_th, hub.desc_en)}</div>
      </div>
      <button class="sh-close" onclick="closeShowHub()">${t('ซ่อน', 'Hide')}</button>
    </div>
    ${announce}
    ${watch ? `<div class="sh-watch-row">${watch}</div>` : ''}
    ${epChips}
    ${tabs}
    ${showHubSections.map(s => showHubSectionHtml(s, lastEp)).join('')}`;
  renderOnpopPreview();
}

function showHubSetEp(k) {
  showHubEp = k;
  Object.keys(showHubPage).forEach(x => { showHubPage[x] = 1; });
  renderShowHub();
}
function showHubSetTab(k) { showHubTab = k; renderShowHub(); }
function goShowHubPage(key, page) { showHubPage[key] = page; renderShowHub(); }

let showHubFrom = 'upcoming';
let showAnnounceOpen = false;
function toggleShowAnnounce() { showAnnounceOpen = !showAnnounceOpen; renderShowHub(); }
function openShowHub(from) {
  if (!showHubEnabled()) return;
  const wrap = el('showHubWrap');
  if (!wrap) return;
  showHubFrom = from || 'upcoming';
  showHubOpen = true;
  renderShowHub();
  requestAnimationFrame(() => wrap.scrollIntoView({ behavior: 'smooth', block: 'start' }));
}

function closeShowHub() {
  showHubOpen = false;
  renderShowHub();
  const sec = el(showHubFrom === 'works' ? 'varietyHubWrap' : showHubFrom === 'preview' ? 'onpopPreview' : 'upcoming');
  if (sec) sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function openShowAnnounce() {
  const a = SU.show_hub && SU.show_hub.announce;
  if (a && a.image) openLightbox(a.image, t(a.caption_th, a.caption_en));
}

// ════════════════════════════════════════════════════════════════
// SCHEDULE — ตารางงานรายเดือน (ข้อมูลใน SU.schedule)
// ════════════════════════════════════════════════════════════════
let schMonth = null;   // "2026-12"
let schPick = null;    // งานที่กดดูรายละเอียด
let schList = [];

const pad2 = n => String(n).padStart(2, '0');
const isoDate = d => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
const fromIso = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d || 1); };
const fmtDate = (d, opt) => d.toLocaleDateString(lang === 'th' ? 'th-TH' : 'en-GB', opt);

function weeklyItem(w, date) {
  const iso = isoDate(date);
  const hub = SU.show_hub || {};
  // ถ้ามีตอนนี้ใน show_hub.episodes (วันตรงกัน) ใช้เลขตอน แขก และลิงก์ของตอนนั้น
  const ep = w.title === hub.short_name
    ? (hub.episodes || []).find(e => isoDate(parseDmy(e.date_th)) === iso) : null;
  const g = (w.guests || {})[iso] || (ep ? { th: ep.guest_th, en: ep.guest_en } : null);
  return {
    date: iso,
    title: ep ? `${w.title} EP.${ep.ep}` : w.title,
    time: w.time,
    guest: g ? t(g.th, g.en || g.th) : '',
    watch_url: (ep && ep.url) || w.watch_url,
    weekly: true,
  };
}

function scheduleItems(month) {
  const sc = SU.schedule || {};
  const first = fromIso(month + '-01');
  const out = [];
  (sc.weekly || []).forEach(w => {
    for (let d = new Date(first); d.getMonth() === first.getMonth(); d.setDate(d.getDate() + 1)) {
      const iso = isoDate(d);
      if (d.getDay() === w.weekday && iso >= w.from && !(w.skip || []).includes(iso)) out.push(weeklyItem(w, d));
    }
  });
  (sc.events || []).filter(e => e.date.startsWith(month)).forEach(e => out.push({ ...e, title: t(e.title_th, e.title_en || e.title_th) }));
  return out.sort((a, b) => a.date.localeCompare(b.date));
}

// กล่อง "ตอนถัดไป" บนการ์ด On Pop
function nextEpisodeText() {
  const w = ((SU.schedule || {}).weekly || [])[0];
  if (!w) return '';
  const d = new Date();
  for (let i = 0; i < 60; i++, d.setDate(d.getDate() + 1)) {
    const iso = isoDate(d);
    if (d.getDay() !== w.weekday || iso < w.from || (w.skip || []).includes(iso)) continue;
    const it = weeklyItem(w, d);
    const when = fmtDate(d, { weekday: 'short', day: 'numeric', month: 'short' });
    return `${t('ตอนถัดไป', 'Next episode')}: <b>${when}</b>${it.time ? ' · ' + it.time : ''}<br>${t('แขกรับเชิญ', 'Guest')}: ${it.guest || t('รอประกาศ', 'TBA')}`;
  }
  return '';
}

function scheduleMonths() {
  const sc = SU.schedule;
  const now = isoDate(new Date()).slice(0, 7);
  const all = [now,
    ...(sc.weekly || []).map(w => w.from.slice(0, 7)),
    ...(sc.events || []).map(e => e.date.slice(0, 7)),
    ...Object.keys(sc.posts || {})].sort();
  const nextM = fromIso(now + '-01'); nextM.setMonth(nextM.getMonth() + 1);
  const last = [all[all.length - 1], isoDate(nextM).slice(0, 7)].sort()[1];
  const list = [];
  for (let d = fromIso(all[0] + '-01'); isoDate(d).slice(0, 7) <= last; d.setMonth(d.getMonth() + 1)) list.push(isoDate(d).slice(0, 7));
  return list;
}

const SCH_TYPES = {
  'รายการ':     ['Show',        'show'],
  'ไลฟ์':        ['Live',        'live'],
  'ออกอีเว้นท์':  ['Event',       'event'],
  'แฟนมีต':      ['Fan Meeting', 'fanmeet'],
  'วันเกิด':      ['Birthday',    'birthday'],
  'ถ่ายงาน':     ['Shoot',       'shoot'],
  'สเปเชียล':    ['Special',     'special'],
  'งานปิด':      ['Private',     'private'],
};
function schTypeHtml(type) {
  const x = SCH_TYPES[type];
  return x ? `<span class="sch-type ${x[1]}">${t(type, x[0])}</span>` : '';
}

function renderSchedule() {
  const wrap = el('schedule');
  if (!wrap || !SU.schedule) return;
  const sc = SU.schedule;
  const months = scheduleMonths();
  if (!schMonth) schMonth = isoDate(new Date()).slice(0, 7);
  const idx = months.indexOf(schMonth);
  const today = isoDate(new Date());
  schList = scheduleItems(schMonth);

  const head = `
    <div class="facts-head">
      <div class="sec-line"></div>
      <h3 class="sec-title">${t('ตารางงาน', 'Schedule')}</h3>
    </div>
    <div class="sch-updated">${t('อัปเดตล่าสุด', 'Last updated')} ${fmtDate(fromIso(sc.updated), { day: 'numeric', month: 'short', year: 'numeric' })}</div>`;

  if (schPick !== null && schList[schPick]) {
    wrap.innerHTML = head + scheduleDetailHtml(schList[schPick], today);
    return;
  }

  const monthDate = fromIso(schMonth + '-01');
  const post = (sc.posts || {})[schMonth];
  const agency = SU.booking && SU.booking.agency_x && SU.booking.agency_x.url;
  const agencyX = agency || 'https://x.com/incent2015';
  const postLabel = post
    ? t('ประกาศตารางงาน ', 'Official schedule: ') + fmtDate(monthDate, { month: 'short' })
    : t('ติดตามประกาศจากค่าย', 'Agency announcements');

  const rows = schList.map((it, i) => {
    const d = fromIso(it.date);
    const past = it.date < today;
    const sub = [it.guest ? `${t('แขก', 'Guest')}: ${it.guest}` : '', it.time || '', it.weekly ? '' : t(it.place_th || '', it.place_en || it.place_th || '')]
      .filter(Boolean).join(' · ') || fmtDate(d, { weekday: 'long' });
    return `
      <button class="sch-row ${past ? 'is-past' : ''}" onclick="schOpen(${i})">
        <span class="sch-date"><b>${d.getDate()}</b>${fmtDate(d, { month: 'short' })}</span>
        <span class="sch-main">${schTypeHtml(it.type)}<b>${it.title}</b><small>${sub}</small></span>
        ${past ? `<span class="sch-done">${t('จบแล้ว', 'Ended')}</span>` : ''}
        <i class="ti ti-chevron-right"></i>
      </button>`;
  }).join('');

  wrap.innerHTML = head + `
    <a class="sch-post" href="${post || agencyX}" target="_blank" rel="noopener">${postLabel} (X) ↗</a>
    <div class="sch-month">
      <button onclick="schGo(-1)" aria-label="${t('เดือนก่อนหน้า', 'Previous month')}" ${idx <= 0 ? 'disabled' : ''}>‹</button>
      <b>${fmtDate(monthDate, { month: 'long', year: 'numeric' })}</b>
      <button onclick="schGo(1)" aria-label="${t('เดือนถัดไป', 'Next month')}" ${idx >= months.length - 1 ? 'disabled' : ''}>›</button>
    </div>
    <div class="sch-list">${rows || `<div class="upcoming-empty">${t('รอค่ายประกาศตารางงาน', 'Waiting for the agency announcement')}</div>`}</div>`;
}

function scheduleDetailHtml(it, today) {
  const past = it.date < today;
  const album = getEventGallery().findIndex(e => it.album && e.id === it.album);
  const blocks = [
    it.time ? [t('เวลา', 'Time'), it.time] : null,
    it.weekly ? [t('แขกรับเชิญ', 'Guest'), it.guest || t('รอประกาศ', 'TBA')] : null,
    it.place_th ? [t('สถานที่', 'Venue'), t(it.place_th, it.place_en || it.place_th)] : null,
    it.meetup_th ? [t('รวมพล', 'Meet-up'), t(it.meetup_th, it.meetup_en || it.meetup_th)] : null,
    it.note_th ? [t('รายละเอียดการติดตาม', 'Details'), t(it.note_th, it.note_en || it.note_th)] : null,
  ].filter(Boolean).map(([k, v]) => `<div class="sch-block"><b>${k}</b><div>${v}</div></div>`).join('');

  return `
    <button class="sch-back" onclick="schClose()">← ${t('กลับ', 'Back')}</button>
    <div class="sch-when">${fmtDate(fromIso(it.date), { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</div>
    <div class="alb-title">${it.title}</div>
    ${blocks}
    ${it.tags ? `<div class="soc-tags">${it.tags.map(x => `<a class="soc-tag" href="https://x.com/search?q=${encodeURIComponent(x)}" target="_blank" rel="noopener">${x}</a>`).join('')}</div>` : ''}
    <div class="sch-actions">
      ${it.watch_url ? `<a class="ucard-btn" href="${it.watch_url}" target="_blank" rel="noopener"><i class="ti ti-player-play"></i> ${past ? t('ดูย้อนหลัง', 'Watch replay') : t('ลิงก์ดูงานนี้', 'Watch')}</a>` : ''}
      ${it.info_url ? `<a class="ucard-btn-outline" href="${it.info_url}" target="_blank" rel="noopener">${t('ดูรายละเอียดเพิ่มเติม', 'More details')} <i class="ti ti-external-link"></i></a>` : ''}
      ${album >= 0 ? `<button class="ucard-btn-hub" onclick="schAlbum(${album})"><i class="ti ti-photo"></i> ${t('ดูภาพจากงานนี้', 'See photos')}</button>` : ''}
    </div>`;
}

function schGo(dir) {
  const months = scheduleMonths();
  const next = months[months.indexOf(schMonth) + dir];
  if (next) { schMonth = next; schPick = null; renderSchedule(); }
}
function schOpen(i) { schPick = i; renderSchedule(); }
function schClose() { schPick = null; renderSchedule(); }
function schAlbum(i) {
  evgSelect(i);
  el('eventGalleryWrap').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// ปุ่มลัดไป On Pop / โซ่รักอัคนี
function renderShortcuts() {
  const wrap = el('shortcutRow');
  if (!wrap) return;
  const fire = SU.thefire_hub;
  wrap.innerHTML = `
    ${showHubEnabled() ? `<button class="shortcut main" onclick="openShowHub()"><b>On Pop →</b><small>${t('ทุกตอน และ Short Videos', 'Episodes and short videos')}</small></button>` : ''}
    ${fire ? `<button class="shortcut" onclick="toggleThefireHub(true)"><b>${t('โซ่รักอัคนี', 'The Fire')} →</b><small>${t('OST โปสเตอร์ คอนเทนต์', 'OST, posters, content')}</small></button>` : ''}`;
}
// ════════════════════════════════════════════════════════════════
// ตัวอย่าง On Pop / โซ่รักอัคนี (อยู่ใต้ส่วน "รายการ" ในหมวดผลงาน)
// ════════════════════════════════════════════════════════════════
function renderOnpopPreview() {
  const wrap = el('onpopPreview');
  if (!wrap) return;
  const eps = showHubEnabled() ? (SU.show_hub.episodes || []) : [];
  if (eps.length === 0 || showHubOpen) { wrap.hidden = true; return; }
  const sorted = eps.slice().sort((a, b) => (Number(b.ep) || 0) - (Number(a.ep) || 0));
  const lastEp = Math.max(...eps.map(e => Number(e.ep) || 0));
  el('onpopPreviewDesc').textContent = t('รายการที่น้ำหนึ่งเป็นพิธีกร ดูตอนเต็ม คลิปสั้น และโปรโมท', 'The show hosted by Namneung — full episodes, short videos and promos');
  el('onpopPreviewGrid').innerHTML = sorted.slice(0, 3).map(it => showHubCardHtml('episodes', it, lastEp)).join('');
  const opLink = `<a href="javascript:void(0)" onclick="openShowHub('preview')">${t('ดูตอนทั้งหมด', 'View all episodes')} →</a>`;
  el('onpopPreviewLink').innerHTML = opLink;
  el('onpopPreviewBtn').innerHTML = opLink;
  wrap.hidden = false;
  initFadeIn();
}

function renderThefirePreview() {
  const wrap = el('thefirePreview');
  if (!wrap) return;
  const hub = SU.thefire_hub;
  const items = hub ? (hub.ost || []).concat(hub.content || []).slice(0, 3) : [];
  if (items.length === 0) { wrap.hidden = true; return; }
  el('thefirePreviewDesc').textContent = t('ซีรีย์ที่น้ำหนึ่งแสดง ดู OST โปสเตอร์ และคอนเทนต์ต่างๆ ของเรื่อง', 'The series Namneung stars in — OST, posters and more content');
  const grid = el('thefirePreviewGrid');
  grid.hidden = thefireHubOpen;
  grid.innerHTML = items.map(hubCardHtml).join('');
  const fireLink = thefireHubOpen
    ? `<a href="javascript:void(0)" onclick="toggleThefireHub(false)">${t('ซ่อนคอนเทนต์', 'Hide content')} ↑</a>`
    : `<a href="javascript:void(0)" onclick="toggleThefireHub(true)">${t('ดูคอนเทนต์ทั้งหมดของซีรีย์', 'View all content')} →</a>`;
  el('thefirePreviewLink').innerHTML = fireLink;
  el('thefirePreviewBtn').innerHTML = fireLink;
  wrap.hidden = false;
  initFadeIn();
}

// ════════════════════════════════════════════════════════════════
// สไลด์รูปในการ์ดงาน (event ที่ใส่ images: [รูป1, รูป2, ...])
// ════════════════════════════════════════════════════════════════
function ucardSliderHtml(imgs, label) {
  const alt = String(label || '').replace(/"/g, '&quot;');
  return `
    <div class="ucard-slider" data-i="0" data-n="${imgs.length}">
      <div class="ucard-slides">
        ${imgs.map((src, i) => `<div class="ucard-slide" role="img" aria-label="${alt} (${i + 1}/${imgs.length})" style="background-image:url('${src}')"></div>`).join('')}
      </div>
      <button class="ucard-sl-btn prev" onclick="ucardSlide(this, -1)" aria-label="${t('รูปก่อนหน้า', 'Previous image')}"><i class="ti ti-chevron-left"></i></button>
      <button class="ucard-sl-btn next" onclick="ucardSlide(this, 1)" aria-label="${t('รูปถัดไป', 'Next image')}"><i class="ti ti-chevron-right"></i></button>
      <span class="ucard-sl-count">1 / ${imgs.length}</span>
      <div class="ucard-sl-dots">
        ${imgs.map((_, i) => `<button class="${i === 0 ? 'on' : ''}" onclick="ucardSlideTo(this, ${i})" aria-label="${t('รูปที่', 'Image')} ${i + 1}"></button>`).join('')}
      </div>
    </div>`;
}

function ucardSlideTo(btn, i) {
  const box = btn.closest('.ucard-slider');
  if (!box) return;
  const n = Number(box.dataset.n) || 1;
  const k = (i + n) % n;
  box.dataset.i = k;
  box.querySelector('.ucard-slides').style.transform = `translateX(-${k * 100}%)`;
  box.querySelector('.ucard-sl-count').textContent = `${k + 1} / ${n}`;
  box.querySelectorAll('.ucard-sl-dots button').forEach((d, j) => d.classList.toggle('on', j === k));
}

function ucardSlide(btn, dir) {
  const box = btn.closest('.ucard-slider');
  if (box) ucardSlideTo(btn, (Number(box.dataset.i) || 0) + dir);
}

// ปัดนิ้วซ้าย/ขวาบนสไลด์
(function () {
  let sx = null, sy = null;
  document.addEventListener('touchstart', (e) => {
    if (!e.target.closest || !e.target.closest('.ucard-slider')) { sx = null; return; }
    sx = e.touches[0].clientX; sy = e.touches[0].clientY;
  }, { passive: true });
  document.addEventListener('touchend', (e) => {
    if (sx === null) return;
    const box = e.target.closest && e.target.closest('.ucard-slider');
    const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
    sx = null;
    if (!box || Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy)) return;
    ucardSlide(box.querySelector('.ucard-sl-btn'), dx < 0 ? 1 : -1);
  }, { passive: true });
})();
