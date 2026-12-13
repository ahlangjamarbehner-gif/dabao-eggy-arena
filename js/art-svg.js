// 高定潮玩图鉴 · 零 Emoji 定制矢量插画与游戏级图标引擎 (v2.0)
// 包含：24 位超燃蛋仔专属萌系立绘头像 + 全套装备卡/超燃技/属性/导航精致 SVG 图标
window.EGGY_ART = (() => {
  'use strict';

  // ==================== 1. 精致 UI 线性图标（零 Emoji） ====================
  const UI_ICONS = {
    heroes: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3c4.2 0 7 4.4 7 9.6C19 17.5 16 21 12 21s-7-3.5-7-8.4C5 7.4 7.8 3 12 3z"/><circle cx="9.6" cy="12" r="1" fill="currentColor" stroke="none"/><circle cx="14.4" cy="12" r="1" fill="currentColor" stroke="none"/><path d="M10.2 14.8c.5.6 1.1.9 1.8.9s1.3-.3 1.8-.9"/></svg>`,
    cards: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="4" width="11" height="15" rx="2.4"/><path d="M9 4V3a1 1 0 0 1 1-1h8a2 2 0 0 1 2 2v13a1 1 0 0 1-1 1h-1"/><path d="M10.5 9.2l1.2 2.3 2.3 1.2-2.3 1.2-1.2 2.3-1.2-2.3-2.3-1.2 2.3-1.2z" fill="currentColor" stroke="none"/></svg>`,
    guide: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><polygon points="15.5,8.5 13.5,13.5 8.5,15.5 10.5,10.5" fill="currentColor" stroke="none"/></svg>`,
    duo: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20s-7-4.5-8.6-8.6C2.2 8.2 4.6 5 7.9 5c1.8 0 3.3 1 4.1 2.4C12.8 6 14.3 5 16.1 5c3.3 0 5.7 3.2 4.5 6.4C19 15.5 12 20 12 20z"/></svg>`,
    search: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="11" cy="11" r="6.8"/><path d="M20 20l-4.2-4.2"/></svg>`,
    moon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20.2 14.5A8.2 8.2 0 0 1 9.5 3.8a8.5 8.5 0 1 0 10.7 10.7z"/></svg>`,
    sun: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.2M12 19.3v2.2M4.9 4.9l1.6 1.6M17.5 17.5l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.9 19.1l1.6-1.6M17.5 6.5l1.6-1.6"/></svg>`,
    star: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M12 3.2l2.6 5.4 5.9.8-4.3 4.2 1 5.9-5.2-2.8-5.2 2.8 1-5.9-4.3-4.2 5.9-.8z"/></svg>`,
    starFill: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 3.2l2.6 5.4 5.9.8-4.3 4.2 1 5.9-5.2-2.8-5.2 2.8 1-5.9-4.3-4.2 5.9-.8z"/></svg>`,
    spark: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l2.2 6.8L21 11l-6.8 2.2L12 20l-2.2-6.8L3 11l6.8-2.2z"/></svg>`,
    shield: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M12 3l7.5 3v5.4c0 4.6-3.1 8.4-7.5 9.6-4.4-1.2-7.5-5-7.5-9.6V6L12 3z"/></svg>`,
    sword: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 4.5l5 5-9.8 9.8-4.2.7.7-4.2z"/><path d="M12 7l5 5"/><path d="M5 14l5 5"/></svg>`,
    check: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.6 4.6L19.5 7.2"/></svg>`,
    reset: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12a8 8 0 1 0 2.3-5.6L4 8.7"/><path d="M4 4v4.7h4.7"/></svg>`,
    trophy: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7 4h10v5a5 5 0 0 1-10 0V4z"/><path d="M7 6H4v2a3 3 0 0 0 3 3M17 6h3v2a3 3 0 0 1-3 3M12 14v5M8.5 19h7"/></svg>`,
    ban: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="12" cy="12" r="8.5"/><path d="M6.2 6.2l11.6 11.6"/></svg>`,
    arrow: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>`,
    download: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11M7.5 11.5L12 16l4.5-4.5M5 19.5h14"/></svg>`,
    upload: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 16V5M7.5 9.5L12 5l4.5 4.5M5 19.5h14"/></svg>`
  };

  function uiIcon(name, cls = 'ui-svg') {
    const svg = UI_ICONS[name] || UI_ICONS.spark;
    return `<span class="${cls}" aria-hidden="true">${svg}</span>`;
  }

  // ==================== 2. 游戏级高定装备 / 超燃技 / 属性矢量图标 ====================
  function renderItemIcon(key, size = 36) {
    const map = {
      // 超燃技
      flash: { bg: ['#FFE082', '#F59E0B'], fg: '#FFFDF5', art: `<path d="M27 8L14 23h9l-4 13 15-16h-9z" fill="#FFFDF5"/><path d="M11 16h5M9 21h4" stroke="#FFFDF5" stroke-width="2.2" stroke-linecap="round" opacity=".75"/>` },
      weak: { bg: ['#C4B5FD', '#7C3AED'], fg: '#FFF', art: `<circle cx="22" cy="22" r="10" stroke="#FFF" stroke-width="2.4" fill="none" opacity=".85"/><path d="M22 14v13M17 22l5 5 5-5" stroke="#FFF" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>` },
      heal: { bg: ['#6EE7B7', '#059669'], fg: '#FFF', art: `<rect x="18.5" y="11" width="7" height="22" rx="2.5" fill="#FFF"/><rect x="11" y="18.5" width="22" height="7" rx="2.5" fill="#FFF"/>` },
      cleanse: { bg: ['#93C5FD', '#2563EB'], fg: '#FFF', art: `<path d="M22 9l3.2 8.8L34 21l-8.8 3.2L22 33l-3.2-8.8L10 21l8.8-3.2z" fill="#FFF"/><circle cx="22" cy="21" r="12" stroke="#FFF" stroke-width="1.6" stroke-dasharray="3 3" fill="none" opacity=".7"/>` },
      shield: { bg: ['#86EFAC', '#16A34A'], fg: '#FFF', art: `<path d="M22 9l11 4.2v8.2c0 6.5-4.5 11.4-11 13.4-6.5-2-11-6.9-11-13.4v-8.2z" fill="#FFF" fill-opacity=".22" stroke="#FFF" stroke-width="2.4" stroke-linejoin="round"/><path d="M22 14v15M16 20h12" stroke="#FFF" stroke-width="2.2" stroke-linecap="round"/>` },
      sprint: { bg: ['#7DD3FC', '#0284C7'], fg: '#FFF', art: `<path d="M11 27c5-2 8-6 10-13 2 4 6 6 12 6-4 4-6 8-7 12-5-2-10-2-15-5z" fill="#FFF"/><path d="M10 15h8M8 20h6" stroke="#FFF" stroke-width="2.2" stroke-linecap="round" opacity=".8"/>` },

      // 装备与彩卡
      bloodblade: { bg: ['#FDA4AF', '#BE123C'], art: `<path d="M31 10c-9 3-16 11-18 20l4 3c7-3 14-10 17-19z" fill="#FFF"/><path d="M12 28l4 4M10 34l4-4" stroke="#FFE4E6" stroke-width="2.6" stroke-linecap="round"/><circle cx="27" cy="16" r="2.2" fill="#FDA4AF"/>` },
      icearmor: { bg: ['#BAE6FD', '#0369A1'], art: `<path d="M22 10l10 4v7c0 6-4 10-10 12-6-2-10-6-10-12v-7z" fill="#FFF" fill-opacity=".2" stroke="#FFF" stroke-width="2.2"/><path d="M22 14v14M16 18l12 6M28 18l-12 6" stroke="#FFF" stroke-width="2" stroke-linecap="round"/>` },
      firerobe: { bg: ['#FDBA74', '#C2410C'], art: `<path d="M22 9c4 5 9 8 9 14.5a9 9 0 0 1-18 0c0-3.5 1.8-6.4 4-8.8 0 2.4 1.3 3.8 2.8 4.4-.5-3.8.7-7.4 2.2-10.1z" fill="#FFF"/><path d="M22 20c2 2.4 4 4.2 4 6.5a4 4 0 0 1-8 0c0-2.3 2-4.1 4-6.5z" fill="#FDBA74"/>` },
      cloak: { bg: ['#A5F3FC', '#0E7490'], art: `<path d="M15 12h14l4 20-11-4-11 4z" fill="#FFF" fill-opacity=".22" stroke="#FFF" stroke-width="2.2" stroke-linejoin="round"/><path d="M22 12v16M17 17h10" stroke="#FFF" stroke-width="2" stroke-linecap="round"/>` },
      jacket: { bg: ['#CBD5E1', '#334155'], art: `<path d="M14 12l4-2h8l4 2 3 6-4 2v13H15V20l-4-2z" fill="#FFF" fill-opacity=".22" stroke="#FFF" stroke-width="2.2" stroke-linejoin="round"/><path d="M22 10v23M16 19h12" stroke="#FFF" stroke-width="1.8" opacity=".85"/>` },
      arm: { bg: ['#FDE68A', '#B45309'], art: `<path d="M13 28l7-14h7l4 6-5 4 3 6H13z" fill="#FFF" fill-opacity=".25" stroke="#FFF" stroke-width="2.2" stroke-linejoin="round"/><circle cx="22" cy="19" r="2.5" fill="#FFF"/><path d="M12 14l4 2M32 13l-3 2" stroke="#FFF" stroke-width="2" stroke-linecap="round"/>` },
      axe: { bg: ['#FCD34D', '#D97706'], art: `<path d="M14 33L30 11" stroke="#FFF" stroke-width="3" stroke-linecap="round"/><path d="M22 12c5-2 10 0 12 5-3 3-7 5-11 4z" fill="#FFF"/><path d="M26 23l5-3-2 6" stroke="#FEF08A" stroke-width="2" stroke-linecap="round"/>` },
      doubleorb: { bg: ['#F0ABFC', '#7E22CE'], art: `<circle cx="17" cy="24" r="7" fill="#FFF" fill-opacity=".28" stroke="#FFF" stroke-width="2.2"/><circle cx="27" cy="18" r="7" fill="#FFF" fill-opacity=".88"/><circle cx="17" cy="24" r="3" fill="#FFF"/>` },
      outsider: { bg: ['#93C5FD', '#4F46E5'], art: `<circle cx="22" cy="16" r="5" fill="#FFF"/><path d="M13 31c1.5-5.5 5-8 9-8s7.5 2.5 9 8" stroke="#FFF" stroke-width="2.4" stroke-linecap="round" fill="none"/><path d="M8 16h5M31 16h5M9 22h4" stroke="#E0E7FF" stroke-width="2" stroke-linecap="round"/>` },
      crit: { bg: ['#F9A8D4', '#DB2777'], art: `<path d="M22 8l3.5 8.5L34 15l-5.5 7 5.5 7-8.5-1.5L22 36l-3.5-8.5L10 29l5.5-7L10 15l8.5 1.5z" fill="#FFF"/>` },
      magiccrit: { bg: ['#A5B4FC', '#4338CA'], art: `<polygon points="22,8 33,22 22,36 11,22" fill="#FFF" fill-opacity=".25" stroke="#FFF" stroke-width="2.2"/><polygon points="22,14 28,22 22,30 16,22" fill="#FFF"/>` },
      cdr: { bg: ['#DDD6FE', '#6D28D9'], art: `<path d="M14 10h16M14 34h16M16 10c0 7 6 9 6 12s-6 5-6 12M28 10c0 7-6 9-6 12s6 5 6 12" stroke="#FFF" stroke-width="2.2" stroke-linecap="round" fill="none"/><circle cx="22" cy="28" r="2.2" fill="#FFF"/>` },
      speedpow: { bg: ['#FDBA74', '#E11D48'], art: `<path d="M13 31l16-19M19 31l12-14" stroke="#FFF" stroke-width="2.6" stroke-linecap="round"/><path d="M12 18c4-5 11-7 18-5" stroke="#FEF08A" stroke-width="2.2" stroke-linecap="round" fill="none"/>` },
      multishot: { bg: ['#FBCFE8', '#C026D3'], art: `<path d="M11 22h22M26 16l7 6-7 6" stroke="#FFF" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path d="M13 14l14-2M13 30l14 2" stroke="#FFF" stroke-width="2" stroke-linecap="round" opacity=".8"/>` },
      revive: { bg: ['#FEF08A', '#CA8A04'], art: `<path d="M22 34c0-10 4-19 11-23-3 10-7 17-11 23zM22 34c0-10-4-19-11-23 3 10 7 17 11 23z" fill="#FFF" fill-opacity=".9"/><circle cx="22" cy="13" r="3" fill="#FFF"/>` },
      pen: { bg: ['#FCA5A5', '#DC2626'], art: `<path d="M12 32L31 13M23 12h9v9" stroke="#FFF" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path d="M16 17l11 11" stroke="#FFF" stroke-width="2" stroke-dasharray="3 3" opacity=".8"/>` },
      mpen: { bg: ['#93C5FD', '#1D4ED8'], art: `<path d="M12 31L29 14" stroke="#FFF" stroke-width="2.6" stroke-linecap="round"/><circle cx="29" cy="14" r="4.5" fill="#FFF"/><path d="M22 10l12 12" stroke="#DBEAFE" stroke-width="1.8" stroke-dasharray="2.5 2.5"/>` },
      crown: { bg: ['#FDE68A', '#D97706'], art: `<path d="M10 29L12 15l6.5 5.5L22 12l3.5 8.5L32 15l2 14z" fill="#FFF"/><rect x="11" y="30.5" width="22" height="3" rx="1.5" fill="#FFF"/>` },
      atk: { bg: ['#FCA5A5', '#E11D48'], art: `<path d="M14 30L30 14M22 12l10 10M11 27l6 6" stroke="#FFF" stroke-width="2.6" stroke-linecap="round"/>` },
      ap: { bg: ['#93C5FD', '#2563EB'], art: `<circle cx="22" cy="17" r="6" fill="#FFF" fill-opacity=".3" stroke="#FFF" stroke-width="2.2"/><path d="M22 23v11M16 28h12" stroke="#FFF" stroke-width="2.4" stroke-linecap="round"/>` },
      // 2026 新增游戏内真实装备与功能卡图标
      crossbow: { bg: ['#FDA4AF', '#E11D48'], art: `<path d="M11 22h22M26 16l7 6-7 6" stroke="#FFF" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path d="M22 11c5 3 5 19 0 22" stroke="#FFE4E6" stroke-width="2.4" fill="none" stroke-linecap="round"/>` },
      pulseknife: { bg: ['#FDE047', '#EA580C'], art: `<path d="M12 31l18-18 3 3-13 17z" fill="#FFF"/><path d="M13 18l5-4-2 6 5-3" stroke="#FEF9C3" stroke-width="2" fill="none" stroke-linecap="round"/>` },
      mace: { bg: ['#CBD5E1', '#B91C1C'], art: `<path d="M13 32l11-11" stroke="#FFF" stroke-width="3" stroke-linecap="round"/><circle cx="27" cy="17" r="7" fill="#FFF"/><path d="M27 7v4M37 17h-4M34 10l-3 3M20 10l3 3" stroke="#FEE2E2" stroke-width="2" stroke-linecap="round"/>` },
      reactor: { bg: ['#93C5FD', '#4338CA'], art: `<circle cx="22" cy="22" r="5" fill="#FFF"/><ellipse cx="22" cy="22" rx="13" ry="5.5" stroke="#FFF" stroke-width="1.9" fill="none" transform="rotate(35 22 22)"/><ellipse cx="22" cy="22" rx="13" ry="5.5" stroke="#FFF" stroke-width="1.9" fill="none" transform="rotate(-35 22 22)"/>` },
      furnace: { bg: ['#C4B5FD', '#9333EA'], art: `<rect x="13" y="13" width="18" height="19" rx="4" fill="#FFF" fill-opacity=".22" stroke="#FFF" stroke-width="2.2"/><path d="M22 17c3 3 5 5 5 8a5 5 0 0 1-10 0c0-3 2-5 5-8z" fill="#FFF"/>` },
      sensor: { bg: ['#6EE7B7', '#0284C7'], art: `<circle cx="22" cy="25" r="4" fill="#FFF"/><path d="M15 20a10 10 0 0 1 14 0M11 15a16 16 0 0 1 22 0" stroke="#FFF" stroke-width="2.2" fill="none" stroke-linecap="round"/><path d="M22 29v5" stroke="#FFF" stroke-width="2.4" stroke-linecap="round"/>` },
      hoodie: { bg: ['#86EFAC', '#15803D'], art: `<path d="M14 14l4-3h8l4 3 3 7-4 2v10H15V23l-4-2z" fill="#FFF" fill-opacity=".24" stroke="#FFF" stroke-width="2.2" stroke-linejoin="round"/><path d="M22 17v9M18 21.5h8" stroke="#FFF" stroke-width="2.2" stroke-linecap="round"/>` },
      airbag: { bg: ['#FDE68A', '#0D9488'], art: `<rect x="10" y="12" width="24" height="20" rx="9" fill="#FFF" fill-opacity=".26" stroke="#FFF" stroke-width="2.3"/><path d="M16 22h12M22 16v12" stroke="#FFF" stroke-width="2.2" stroke-linecap="round"/>` },
      watercalm: { bg: ['#C4B5FD', '#6D28D9'], art: `<path d="M22 10c5 7 9 11 9 16a9 9 0 0 1-18 0c0-5 4-9 9-16z" fill="#FFF" fill-opacity=".25" stroke="#FFF" stroke-width="2.2"/><path d="M16 27c2-2 4-2 6 0s4 2 6 0" stroke="#FFF" stroke-width="2" fill="none" stroke-linecap="round"/>` },
      law: { bg: ['#93C5FD', '#1D4ED8'], art: `<path d="M22 10v23M13 16h18M15 33h14" stroke="#FFF" stroke-width="2.2" stroke-linecap="round"/><path d="M12 24l3-8 3 8a3 3 0 0 1-6 0zM26 24l3-8 3 8a3 3 0 0 1-6 0z" fill="#FFF"/>` },
      kick: { bg: ['#F9A8D4', '#9333EA'], art: `<path d="M12 27l10-9 10 3-4 8-8-2-5 4z" fill="#FFF"/><path d="M27 14l5-3M30 19l4-1" stroke="#FEF08A" stroke-width="2" stroke-linecap="round"/>` }
    };
    const item = map[key] || map.crown;
    const uid = `gi_${key}_${Math.random().toString(36).slice(2, 7)}`;
    return `
      <svg viewBox="0 0 44 44" width="${size}" height="${size}" class="game-item-svg" aria-hidden="true">
        <defs>
          <linearGradient id="${uid}" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="${item.bg[0]}"/>
            <stop offset="100%" stop-color="${item.bg[1]}"/>
          </linearGradient>
        </defs>
        <rect x="2" y="2" width="40" height="40" rx="12" fill="url(#${uid})"/>
        <rect x="3" y="3" width="38" height="38" rx="11" fill="none" stroke="rgba(255,255,255,0.45)" stroke-width="1.5"/>
        <path d="M6 12C12 6 24 5 38 11" stroke="rgba(255,255,255,0.35)" stroke-width="2" fill="none" stroke-linecap="round"/>
        ${item.art}
      </svg>
    `;
  }

  // ==================== 3. 超燃蛋仔立绘头像渲染（优先使用网易官网真实 3D 透明立绘） ====================
  function renderHeroPortrait(hero, size = 64) {
    if (hero && hero.officialImg) {
      const src = size <= 44 && hero.officialAva ? hero.officialAva : hero.officialImg;
      return `<img src="${src}" alt="${hero.name}" width="${size}" height="${size}" loading="lazy" class="hero-official-img ${size <= 44 ? 'is-ava' : ''}" style="width:${size}px;height:${size}px;" />`;
    }
    const uid = `hp_${hero.id}_${Math.random().toString(36).slice(2, 7)}`;
    const [c1, c2] = hero.grad;
    const bodyCol = hero.bodyColor || c1;
    const bodyCol2 = hero.bodyColor2 || c2;
    const acc = hero.accessory || 'crown';

    // 头部专属配饰与特征（让每位蛋仔一眼就能认出来！）
    const accessories = {
      crown: `<path d="M26 24l2-10 6 5 6-7 6 7 6-5 2 10z" fill="#FFD166" stroke="#FFF" stroke-width="1.8" stroke-linejoin="round"/><circle cx="40" cy="10" r="2.4" fill="#FF6B8B"/>`,
      glasses: `<rect x="24" y="37" width="13" height="9" rx="3.5" fill="rgba(255,255,255,0.35)" stroke="#1E293B" stroke-width="2"/><rect x="43" y="37" width="13" height="9" rx="3.5" fill="rgba(255,255,255,0.35)" stroke="#1E293B" stroke-width="2"/><path d="M37 41h6" stroke="#1E293B" stroke-width="2"/><rect x="52" y="48" width="16" height="19" rx="3" fill="#38BDF8" stroke="#FFF" stroke-width="1.8" transform="rotate(-12 60 57)"/>`,
      flameSword: `<path d="M26 21c4-6 10-8 14-12 4 4 10 6 14 12-5-2-9-1-14 1-5-2-9-3-14-1z" fill="#FF595E" stroke="#FFF" stroke-width="1.6"/><path d="M58 24l10-10-2 15-8 8z" fill="#FDE047" stroke="#FFF" stroke-width="1.6"/>`,
      bandana: `<path d="M20 33c6-3 34-3 40 0v6c-6-2-34-2-40 0z" fill="#1F2937"/><circle cx="40" cy="36" r="2.6" fill="#F59E0B"/><path d="M57 35l11-4-3 7z" fill="#1F2937"/>`,
      clover: `<circle cx="35" cy="16" r="5" fill="#34D399" stroke="#FFF" stroke-width="1.5"/><circle cx="45" cy="16" r="5" fill="#34D399" stroke="#FFF" stroke-width="1.5"/><circle cx="40" cy="11" r="5" fill="#6EE7B7" stroke="#FFF" stroke-width="1.5"/><path d="M40 18v7" stroke="#059669" stroke-width="2.2" stroke-linecap="round"/><path d="M57 46l12-14" stroke="#FDE68A" stroke-width="2.5" stroke-linecap="round"/><circle cx="69" cy="32" r="4" fill="#F472B6"/>`,
      ribbonBow: `<path d="M27 17c-5-4-9 2-4 6l12 2zM53 17c5-4 9 2 4 6l-12 2z" fill="#FF85B3" stroke="#FFF" stroke-width="1.6"/><circle cx="40" cy="22" r="4" fill="#FF4D8D" stroke="#FFF" stroke-width="1.5"/>`,
      spoon: `<circle cx="33" cy="18" r="5" fill="#FFF" stroke="#E2E8F0" stroke-width="1.5"/><circle cx="47" cy="18" r="5" fill="#FFF" stroke="#E2E8F0" stroke-width="1.5"/><path d="M57 52l12-20" stroke="#38BDF8" stroke-width="3.2" stroke-linecap="round"/><ellipse cx="69" cy="29" rx="5.5" ry="7.5" fill="#FFF" stroke="#38BDF8" stroke-width="2" transform="rotate(24 69 29)"/>`,
      knight: `<ellipse cx="40" cy="14" rx="14" ry="4" fill="none" stroke="#FDE047" stroke-width="2.8"/><path d="M23 26c4-9 30-9 34 0" fill="#FFF7ED" stroke="#F59E0B" stroke-width="2"/><path d="M62 12v44" stroke="#F59E0B" stroke-width="3" stroke-linecap="round"/><polygon points="62,6 67,16 57,16" fill="#FDE047" stroke="#FFF" stroke-width="1.4"/>`,
      goggles: `<rect x="23" y="23" width="14" height="9" rx="4.5" fill="#334155" stroke="#FBBF24" stroke-width="2"/><rect x="43" y="23" width="14" height="9" rx="4.5" fill="#334155" stroke="#FBBF24" stroke-width="2"/><path d="M37 27h6" stroke="#FBBF24" stroke-width="2"/><circle cx="64" cy="54" r="7.5" fill="#1E293B" stroke="#FF577F" stroke-width="2"/><path d="M67 47l4-5" stroke="#FDE047" stroke-width="2.2" stroke-linecap="round"/>`,
      bearHook: `<circle cx="24" cy="23" r="8" fill="#8B5CF6" stroke="#FFF" stroke-width="1.8"/><circle cx="56" cy="23" r="8" fill="#8B5CF6" stroke="#FFF" stroke-width="1.8"/><circle cx="24" cy="23" r="4" fill="#DDD6FE"/><circle cx="56" cy="23" r="4" fill="#DDD6FE"/><path d="M62 56V32c0-5 8-5 8 0" fill="none" stroke="#F472B6" stroke-width="3.4" stroke-linecap="round"/>`,
      bearGift: `<circle cx="24" cy="23" r="8" fill="#E9A8D8" stroke="#FFF" stroke-width="1.8"/><circle cx="56" cy="23" r="8" fill="#E9A8D8" stroke="#FFF" stroke-width="1.8"/><rect x="54" y="48" width="16" height="14" rx="3" fill="#FBBF24" stroke="#FFF" stroke-width="1.6"/><path d="M62 48v14M54 55h16" stroke="#FF6B8B" stroke-width="2.2"/>`,
      devil: `<path d="M24 25l-5-13 12 6zM56 25l5-13-12 6z" fill="#7C3AED" stroke="#FFF" stroke-width="1.6" stroke-linejoin="round"/>`,
      ghost: `<path d="M22 24l4-9 6 6 8-9 8 9 6-6 4 9" fill="none" stroke="#818CF8" stroke-width="2.5" stroke-linejoin="round"/><circle cx="64" cy="24" r="6" fill="rgba(255,255,255,0.9)" stroke="#818CF8" stroke-width="1.5"/>`,
      drumstick: `<circle cx="26" cy="21" r="6.5" fill="#FB923C" stroke="#FFF" stroke-width="1.6"/><circle cx="54" cy="21" r="6.5" fill="#FB923C" stroke="#FFF" stroke-width="1.6"/><ellipse cx="64" cy="40" rx="7" ry="10" fill="#EA580C" stroke="#FFF" stroke-width="1.6" transform="rotate(20 64 40)"/><path d="M60 49l-3 8" stroke="#FFF" stroke-width="3.4" stroke-linecap="round"/>`,
      handbag: `<circle cx="26" cy="21" r="6" fill="#FF85A1" stroke="#FFF" stroke-width="1.6"/><circle cx="54" cy="21" r="6" fill="#FF85A1" stroke="#FFF" stroke-width="1.6"/><rect x="54" y="48" width="16" height="13" rx="3" fill="#F472B6" stroke="#FFF" stroke-width="1.6"/><path d="M58 48c0-4 8-4 8 0" fill="none" stroke="#FFF" stroke-width="2"/>`,
      mic: `<path d="M22 26c4-9 32-9 36 0l8 2-44 2z" fill="#4C1D95" stroke="#FFF" stroke-width="1.6"/><rect x="24" y="37" width="32" height="8" rx="4" fill="#1E1B4B" stroke="#F472B6" stroke-width="1.6"/><circle cx="64" cy="44" r="5" fill="#E9D5FF" stroke="#7C3AED" stroke-width="1.8"/><path d="M64 49v11" stroke="#4C1D95" stroke-width="3" stroke-linecap="round"/>`,
      brush: `<circle cx="25" cy="22" r="7" fill="#FBBF24" stroke="#FFF" stroke-width="1.6"/><circle cx="55" cy="22" r="7" fill="#FBBF24" stroke="#FFF" stroke-width="1.6"/><path d="M57 56l12-22" stroke="#92400E" stroke-width="3" stroke-linecap="round"/><path d="M68 33c3-4 6-3 5 2s-5 4-5-2z" fill="#FB7185"/>`,
      police: `<path d="M22 25l5-10h26l5 10z" fill="#312E81" stroke="#FFF" stroke-width="1.6"/><circle cx="40" cy="19" r="3" fill="#FBBF24"/><path d="M19 25h42" stroke="#1E1B4B" stroke-width="3" stroke-linecap="round"/>`,
      lightning: `<path d="M30 12l-5 12h8l-4 10 13-14h-8l5-8z" fill="#38BDF8" stroke="#FFF" stroke-width="1.6" stroke-linejoin="round"/><path d="M58 18l9 9-9 9" fill="none" stroke="#FDE047" stroke-width="2.6" stroke-linecap="round"/>`,
      bubbles: `<circle cx="24" cy="16" r="5.5" fill="#A5F3FC" stroke="#FFF" stroke-width="1.5"/><circle cx="40" cy="11" r="6.5" fill="#FDE68A" stroke="#FFF" stroke-width="1.5"/><circle cx="56" cy="16" r="5.5" fill="#FBCFE8" stroke="#FFF" stroke-width="1.5"/>`,
      fox: `<path d="M22 28l3-16 11 10zM58 28l-3-16-11 10z" fill="#FFF" stroke="#F472B6" stroke-width="1.8" stroke-linejoin="round"/><circle cx="64" cy="48" r="6" fill="#FDE047" stroke="#FFF" stroke-width="1.6"/>`,
      hammer: `<path d="M33 21c2-8 7-11 7-11s5 3 7 11c-4-2-10-2-14 0z" fill="#FB923C" stroke="#FFF" stroke-width="1.6"/><rect x="56" y="28" width="15" height="10" rx="3" fill="#EF4444" stroke="#FFF" stroke-width="1.6"/><path d="M63 38v18" stroke="#92400E" stroke-width="3" stroke-linecap="round"/>`,
      kangaroo: `<ellipse cx="27" cy="16" rx="4.5" ry="10" fill="#FB923C" stroke="#FFF" stroke-width="1.6" transform="rotate(-14 27 16)"/><ellipse cx="53" cy="16" rx="4.5" ry="10" fill="#FB923C" stroke="#FFF" stroke-width="1.6" transform="rotate(14 53 16)"/>`,
      tanuki: `<circle cx="25" cy="22" r="7.5" fill="#78350F" stroke="#FFF" stroke-width="1.6"/><circle cx="55" cy="22" r="7.5" fill="#78350F" stroke="#FFF" stroke-width="1.6"/><ellipse cx="32" cy="42" rx="6.5" ry="5" fill="rgba(120,53,15,0.28)"/><ellipse cx="48" cy="42" rx="6.5" ry="5" fill="rgba(120,53,15,0.28)"/>`
    };

    const isDarkFace = hero.id === 'danxiaohei';
    const eyeFill = isDarkFace ? '#FEF08A' : '#2D2320';
    const cheekFill = isDarkFace ? 'rgba(255,130,160,0.42)' : 'rgba(255,120,150,0.48)';

    return `
      <svg viewBox="0 0 80 80" width="${size}" height="${size}" class="hero-portrait-svg" aria-hidden="true">
        <defs>
          <linearGradient id="${uid}_bg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="${c1}" stop-opacity="0.24"/>
            <stop offset="100%" stop-color="${c2}" stop-opacity="0.42"/>
          </linearGradient>
          <radialGradient id="${uid}_body" cx="38%" cy="32%" r="65%">
            <stop offset="0%" stop-color="${bodyCol}"/>
            <stop offset="100%" stop-color="${bodyCol2}"/>
          </radialGradient>
        </defs>
        <rect x="2" y="2" width="76" height="76" rx="22" fill="url(#${uid}_bg)"/>
        <rect x="2.75" y="2.75" width="74.5" height="74.5" rx="21.25" fill="none" stroke="rgba(201,147,75,0.38)" stroke-width="1.5"/>
        <!-- 地面柔影 -->
        <ellipse cx="40" cy="68" rx="19" ry="4.5" fill="rgba(30,24,38,0.14)"/>
        <!-- 圆润高光蛋仔身体 -->
        <ellipse cx="40" cy="44" rx="22" ry="23" fill="url(#${uid}_body)" stroke="rgba(255,255,255,0.88)" stroke-width="2.2"/>
        <!-- 瓷感左上高光 -->
        <path d="M25 36c1.8-6 6-10 11.5-11.2" stroke="rgba(255,255,255,0.68)" stroke-width="3.2" stroke-linecap="round" fill="none"/>
        <!-- 腮红 -->
        <ellipse cx="27.5" cy="47.5" rx="4.2" ry="2.6" fill="${cheekFill}"/>
        <ellipse cx="52.5" cy="47.5" rx="4.2" ry="2.6" fill="${cheekFill}"/>
        <!-- 灵动双眼 -->
        <ellipse cx="32.5" cy="42" rx="3" ry="4.1" fill="${eyeFill}"/>
        <ellipse cx="47.5" cy="42" rx="3" ry="4.1" fill="${eyeFill}"/>
        <circle cx="33.5" cy="40.6" r="1.2" fill="#FFF"/>
        <circle cx="48.5" cy="40.6" r="1.2" fill="#FFF"/>
        <!-- 微笑 -->
        <path d="M36.5 47.5c1 1.8 2.2 2.4 3.5 2.4s2.5-.6 3.5-2.4" fill="none" stroke="${eyeFill}" stroke-width="2" stroke-linecap="round"/>
        <!-- 专属配饰与武器 -->
        ${accessories[acc] || accessories.crown}
      </svg>
    `;
  }

  return {
    uiIcon,
    renderItemIcon,
    renderHeroPortrait
  };
})();
