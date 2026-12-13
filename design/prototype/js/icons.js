/* ============ 简账 · 自绘图标集 ============
 * 分类图标：48 viewBox，双色手绘风（粉彩填充 + 深色圆描边 + 白色高光）
 * UI 图标：24 viewBox，单色圆头描边，同一套手绘语言
 * 全部路径为本项目手工绘制，不依赖任何现成图标库
 */
"use strict";

function ledgerAvatarSVG(id) {
  return `<svg viewBox="18 18 72 72" aria-hidden="true">
    <defs>
      <linearGradient id="${id}-forest" x2="100%" y2="100%">
        <stop stop-color="var(--mark-forest)"/>
        <stop offset="1" stop-color="var(--mark-pine)"/>
      </linearGradient>
      <linearGradient id="${id}-gold" gradientUnits="userSpaceOnUse" x1="34" y1="33" x2="48" y2="72">
        <stop stop-color="var(--mark-champagne)"/>
        <stop offset="1" stop-color="var(--mark-brass)"/>
      </linearGradient>
    </defs>
    <circle cx="54" cy="54" r="36" fill="url(#${id}-forest)"/>
    <path fill="url(#${id}-gold)" d="M34 38L54 30V59L34 67Z"/>
    <path fill="var(--fill-soft)" d="M58 36L74 30V55C74 64 70 69 62 71L34 78V72L52 65Q58 62.6 58 56Z"/>
  </svg>`;
}


/* ---------- 分类图标（s = 描边深色, f = 填充粉彩） ---------- */
const CAT_ICONS = {
  delivery: (s, f) => `
    <path d="M5 18h25v17H5zM30 23h7l6 7v5H30zM5 18v-5a3 3 0 0 1 3-3h19a3 3 0 0 1 3 3v5Z" stroke="${s}" fill="${f}" stroke-width="2.4"/>
    <path d="M16 35a4.5 4.5 0 1 1-9 0 4.5 4.5 0 0 1 9 0ZM40 35a4.5 4.5 0 1 1-9 0 4.5 4.5 0 0 1 9 0Z" stroke="${s}" fill="#fff" stroke-width="2.4"/>
    <path d="M12 24h10m-3-3 3 3-3 3" stroke="${s}" stroke-width="2.4"/>
    <path class="hl" d="M10 14h7" stroke="#fff" stroke-width="2.4"/>`,
  coffee: (s, f) => `
    <path d="M33 19h4a6 6 0 0 1 0 12h-6M8 39h29M15 11c-3-3 3-4 0-7m9 7c-3-3 3-4 0-7" stroke="${s}" stroke-width="2.4"/>
    <path d="M7 16h27v7a13.5 13.5 0 0 1-27 0Z" stroke="${s}" fill="${f}" stroke-width="2.4"/>
    <path class="hl" d="M12 22q0 6 5 8" stroke="#fff" stroke-width="2.4"/>`,
  paw: (s, f) => `
    <path d="M24 21c-6 0-15 10-13 15s8 2 13 2 11 3 13-2-7-15-13-15ZM21 11a3.5 5 0 1 1-7 0 3.5 5 0 1 1 7 0ZM34 11a3.5 5 0 1 1-7 0 3.5 5 0 1 1 7 0ZM12 21a3.5 4.5 0 1 1-7 0 3.5 4.5 0 1 1 7 0ZM43 21a3.5 4.5 0 1 1-7 0 3.5 4.5 0 1 1 7 0Z" stroke="${s}" fill="${f}" stroke-width="2.4"/>
    <path class="hl" d="M17 33q1-4 5-6" stroke="#fff" stroke-width="2.4"/>`,
  train: (s, f) => `
    <path d="M10 14Q10 6 18 6h12q8 0 8 8v16q0 6-6 6H16q-6 0-6-6Z" stroke="${s}" fill="${f}" stroke-width="2.4"/>
    <path d="M14 14h20v10H14Z" stroke="${s}" fill="#fff" stroke-width="2.4"/>
    <path d="M16 30h2m12 0h2M18 36l-5 6m17-6 5 6M24 14v10" stroke="${s}" stroke-width="2.4"/>
    <path class="hl" d="M20 10h8" stroke="#fff" stroke-width="2.4"/>`,
  shirt: (s, f) => `
    <path d="M17 8a7 7 0 0 0 14 0l6 2 7 11-7 4-2-3v17H13V22l-2 3-7-4 7-11Z" stroke="${s}" fill="${f}" stroke-width="2.4"/>
    <path d="M25 21h6v4l-3 2-3-2Z" stroke="${s}" fill="#fff" stroke-width="2.4"/>
    <path class="hl" d="M17 21v8" stroke="#fff" stroke-width="2.4"/>`,
  travel: (s, f) => `
    <path d="M19 14V8q0-3 3-3h4q3 0 3 3v6M16 38v4m16-4v4" stroke="${s}" stroke-width="2.4"/>
    <path d="M9 19q0-5 5-5h20q5 0 5 5v15q0 5-5 5H14q-5 0-5-5Z" stroke="${s}" fill="${f}" stroke-width="2.4"/>
    <path d="M17 14v25m14-25v25" stroke="${s}" stroke-width="2.4"/>
    <path class="hl" d="M22 19v6" stroke="#fff" stroke-width="2.4"/>`,
  backup: (s, f) => `
    <path d="M14 36a10 10 0 0 1-1-20 12 12 0 0 1 23 3 8.6 8.6 0 0 1-1 17Z" stroke="${s}" fill="${f}" stroke-width="2.4"/>
    <path d="M24 30V18m-6 6 6-6 6 6" stroke="${s}" stroke-width="2.4"/>
    <path class="hl" d="M9 26q0-4 4-5" stroke="#fff" stroke-width="2.4"/>`,
  /* 餐饮 · 一碗热汤 */
  food: (s, f) => `
    <path d="M17.5 6.5c-1.6 2 1.6 3.4 0 5.4" fill="none" stroke="${s}" stroke-width="2.2" opacity=".65"/>
    <path d="M27 5c-1.6 2 1.6 3.4 0 5.4" fill="none" stroke="${s}" stroke-width="2.2" opacity=".65"/>
    <path d="M7 19.5h34c-.3 9.5-7 16.5-17 16.5S7.3 29 7 19.5Z" fill="${f}" stroke="${s}" stroke-width="2.4"/>
    <path class="hl" d="M12.5 24c.8 3.8 3.4 6.8 6.8 8.2" fill="none" stroke="#fff" stroke-width="2.4" opacity=".9"/>
    <path d="M19 36.5 18 40h12l-1-3.5" fill="${f}" stroke="${s}" stroke-width="2.4"/>`,
  /* 交通 · 小汽车 */
  car: (s, f) => `
    <path d="M12.5 22l2.8-6.6c.5-1.3 1.6-2.1 3-2.1h11.4c1.4 0 2.5.8 3 2.1l2.8 6.6" fill="${f}" stroke="${s}" stroke-width="2.4"/>
    <path d="M17.5 15.5h13l1.8 5h-16.6Z" fill="#fff" stroke="${s}" stroke-width="2"/>
    <path d="M5 29.5c0-4.8 3.8-7.5 8.5-7.5h21c4.7 0 8.5 2.7 8.5 7.5v4.3c0 1.2-.9 2.2-2.1 2.2H7.1c-1.2 0-2.1-1-2.1-2.2Z" fill="${f}" stroke="${s}" stroke-width="2.4"/>
    <circle cx="13.5" cy="35.5" r="4" fill="#fff" stroke="${s}" stroke-width="2.4"/>
    <circle cx="34.5" cy="35.5" r="4" fill="#fff" stroke="${s}" stroke-width="2.4"/>
    <circle cx="13.5" cy="35.5" r="1.2" fill="${s}"/><circle cx="34.5" cy="35.5" r="1.2" fill="${s}"/>
    <circle cx="39" cy="27.5" r="1.5" fill="${s}"/>`,
  /* 购物 · 手提袋 */
  bag: (s, f) => `
    <path d="M9.5 16h29l-2.3 21.5a3 3 0 0 1-3 2.7H14.8a3 3 0 0 1-3-2.7Z" fill="${f}" stroke="${s}" stroke-width="2.4"/>
    <path d="M17.5 20v-5.5a6.5 6.5 0 0 1 13 0V20" fill="none" stroke="${s}" stroke-width="2.4"/>
    <path d="M24 33.5s-5.2-3.3-5.2-6.6c0-1.9 1.5-3.1 3.1-3.1 1.1 0 2.1.7 2.1 1.5 0-.8 1-1.5 2.1-1.5 1.6 0 3.1 1.2 3.1 3.1 0 3.3-5.2 6.6-5.2 6.6Z" fill="#fff" stroke="${s}" stroke-width="2"/>`,
  /* 居家 · 小房子 */
  house: (s, f) => `
    <path d="M10 21v16.5a2.5 2.5 0 0 0 2.5 2.5h23a2.5 2.5 0 0 0 2.5-2.5V21" fill="${f}" stroke="${s}" stroke-width="2.4"/>
    <path d="M5.5 23 24 7.5 42.5 23" fill="none" stroke="${s}" stroke-width="2.6"/>
    <path d="M20 40v-8a4 4 0 0 1 8 0v8" fill="#fff" stroke="${s}" stroke-width="2.2"/>
    <circle cx="24" cy="24.5" r="2.4" fill="#fff" stroke="${s}" stroke-width="2"/>`,
  /* 娱乐 · 游戏手柄 */
  gamepad: (s, f) => `
    <path d="M14.5 15.5h19c6 0 9.5 5.3 9.5 11.3 0 4.2-2.1 7.2-5.2 7.2-2.6 0-4.1-2.1-5.6-4.2H15.8c-1.5 2.1-3 4.2-5.6 4.2-3.1 0-5.2-3-5.2-7.2 0-6 3.5-11.3 9.5-11.3Z" fill="${f}" stroke="${s}" stroke-width="2.4"/>
    <path d="M14 21.5v7M10.5 25h7" fill="none" stroke="${s}" stroke-width="2.4"/>
    <circle cx="31.5" cy="22.5" r="1.9" fill="${s}"/>
    <circle cx="36" cy="27" r="1.9" fill="#fff" stroke="${s}" stroke-width="1.8"/>`,
  /* 医疗 · 急救箱 */
  medical: (s, f) => `
    <rect x="5" y="15.5" width="38" height="24.5" rx="3.5" fill="${f}" stroke="${s}" stroke-width="2.4"/>
    <path d="M18 15.5v-2.8a3 3 0 0 1 3-3h6a3 3 0 0 1 3 3v2.8" fill="none" stroke="${s}" stroke-width="2.4"/>
    <path d="M24 21.5v12.5M17.8 27.8h12.4" fill="none" stroke="#fff" stroke-width="4.4"/>`,
  /* 教育 · 摊开的书 */
  book: (s, f) => `
    <path d="M24 12.5c-3.2-2.6-8.2-3.7-16-3.7v26.7c7.8 0 12.8 1.1 16 3.7" fill="${f}" stroke="${s}" stroke-width="2.4"/>
    <path d="M24 12.5c3.2-2.6 8.2-3.7 16-3.7v26.7c-7.8 0-12.8 1.1-16 3.7" fill="${f}" stroke="${s}" stroke-width="2.4"/>
    <path d="M24 12.5v26.7" fill="none" stroke="${s}" stroke-width="2.2"/>
    <path d="M12.5 17.5c3.2.1 6 .6 8 1.4M12.5 23.5c3.2.1 6 .6 8 1.4" fill="none" stroke="${s}" stroke-width="2" opacity=".5"/>`,
  /* 人情 · 礼物盒 */
  gift: (s, f) => `
    <path d="M11 25.5h26v12a2.5 2.5 0 0 1-2.5 2.5h-21a2.5 2.5 0 0 1-2.5-2.5Z" fill="${f}" stroke="${s}" stroke-width="2.4"/>
    <rect x="8" y="19" width="32" height="6.5" rx="1.5" fill="${f}" stroke="${s}" stroke-width="2.4"/>
    <path d="M24 19v21" fill="none" stroke="${s}" stroke-width="2.2"/>
    <path d="M24 19c-7.5 0-9.8-2.8-9.8-5.2 0-2.2 1.8-3.5 3.8-3.5 3 0 6 3.8 6 8.7Zm0 0c7.5 0 9.8-2.8 9.8-5.2 0-2.2-1.8-3.5-3.8-3.5-3 0-6 3.8-6 8.7Z" fill="#fff" stroke="${s}" stroke-width="2.2"/>`,
  /* 其他支出 · 包裹 */
  parcel: (s, f) => `
    <path d="M8 14.5 24 7l16 7.5v19L24 41 8 33.5Z" fill="${f}" stroke="${s}" stroke-width="2.4"/>
    <path d="M8 14.5l16 7 16-7M24 21.5V41" fill="none" stroke="${s}" stroke-width="2.2"/>
    <path class="hl" d="M15.5 11l16 7.2" fill="none" stroke="#fff" stroke-width="3"/>`,
  /* 工资 · 公文包 */
  briefcase: (s, f) => `
    <rect x="4" y="17.5" width="40" height="21.5" rx="3.5" fill="${f}" stroke="${s}" stroke-width="2.4"/>
    <path d="M18 17.5v-3.7a3 3 0 0 1 3-3h6a3 3 0 0 1 3 3v3.7" fill="none" stroke="${s}" stroke-width="2.4"/>
    <path d="M4 25.5h15M29 25.5h15" fill="none" stroke="${s}" stroke-width="2" opacity=".5"/>
    <rect x="20" y="23" width="8" height="6" rx="1.5" fill="#fff" stroke="${s}" stroke-width="2.2"/>`,
  /* 奖金 · 奖章 */
  medal: (s, f) => `
    <path d="M13.5 5.5h9.2l-4 12.5-5.2-3.2Z" fill="${f}" stroke="${s}" stroke-width="2.2"/>
    <path d="M34.5 5.5h-9.2l4 12.5 5.2-3.2Z" fill="${f}" stroke="${s}" stroke-width="2.2"/>
    <circle cx="24" cy="29.5" r="11.5" fill="${f}" stroke="${s}" stroke-width="2.4"/>
    <path d="M24 23.5l2 4 4.4.7-3.2 3.1.8 4.4-4-2.1-4 2.1.8-4.4-3.2-3.1 4.4-.7Z" fill="#fff" stroke="${s}" stroke-width="1.8"/>`,
  /* 理财 · 金币与涨势 */
  invest: (s, f) => `
    <circle cx="19.5" cy="30" r="12" fill="${f}" stroke="${s}" stroke-width="2.4"/>
    <path d="M14.5 24.5l5 6 5-6M19.5 30.5v7M15.5 33h8" fill="none" stroke="${s}" stroke-width="2.2"/>
    <path d="M28 19.5 38.5 9M38.5 9H31M38.5 9v7.5" fill="none" stroke="${s}" stroke-width="2.6"/>`,
  /* 兼职 · 时钟 */
  clock: (s, f) => `
    <circle cx="24" cy="26.5" r="14" fill="${f}" stroke="${s}" stroke-width="2.4"/>
    <path d="M24 18.5v8l5.5 3.8" fill="none" stroke="${s}" stroke-width="2.4"/>
    <path d="M19.5 7.5h9M24 7.5v5" fill="none" stroke="${s}" stroke-width="2.4"/>
    <path class="hl" d="M13.5 26.5a10.5 10.5 0 0 1 4-8.2" fill="none" stroke="#fff" stroke-width="2.2" opacity=".9"/>`,
  /* 其他收入 · 钱包加号 */
  "wallet-plus": (s, f) => `
    <path d="M6 15.5c0-3 2.2-5 5.2-5H34v5" fill="${f}" stroke="${s}" stroke-width="2.4"/>
    <path d="M6 15.5h30a4 4 0 0 1 4 4V35a4 4 0 0 1-4 4H10a4 4 0 0 1-4-4Z" fill="${f}" stroke="${s}" stroke-width="2.4"/>
    <circle cx="32.5" cy="26.5" r="2" fill="${s}"/>
    <circle cx="37.5" cy="36" r="8" fill="#fff" stroke="${s}" stroke-width="2.2"/>
    <path d="M37.5 32.5v7M34 36h7" fill="none" stroke="${s}" stroke-width="2.2"/>`,
  /* 预算 · 靶心 */
  target: (s, f) => `
    <circle cx="24" cy="24" r="16" fill="${f}" stroke="${s}" stroke-width="2.4"/>
    <circle cx="24" cy="24" r="8.5" fill="#fff" stroke="${s}" stroke-width="2.2"/>
    <circle cx="24" cy="24" r="2.6" fill="${s}"/>
    <path d="M35 13l6-6M41 7l.2 4.2M41 7l-4.2-.2" fill="none" stroke="${s}" stroke-width="2.2"/>`,
  /* 图表 · 分离的饼 */
  pie: (s, f) => `
    <circle cx="22.5" cy="26.5" r="15" fill="${f}" stroke="${s}" stroke-width="2.4"/>
    <path d="M27 21V7.5A14.5 14.5 0 0 1 40.5 21Z" fill="#fff" stroke="${s}" stroke-width="2.4"/>
    <path class="hl" d="M13 26.5a9.5 9.5 0 0 1 5-8.4" fill="none" stroke="#fff" stroke-width="2.2" opacity=".9"/>`,
  /* 手册 · 书签书 */
  manual: (s, f) => `
    <path d="M10 8.5h24.5a3 3 0 0 1 3 3v25a3 3 0 0 1-3 3H13.5a3.5 3.5 0 0 1-3.5-3.5Z" fill="${f}" stroke="${s}" stroke-width="2.4"/>
    <path d="M15.5 8.5v31" fill="none" stroke="${s}" stroke-width="2.2"/>
    <path d="M25 8.5v10l3.2-2.6 3.2 2.6v-10" fill="#fff" stroke="${s}" stroke-width="2"/>
    <path d="M10 36a3.5 3.5 0 0 1 3.5-3.5h24" fill="none" stroke="${s}" stroke-width="2.2"/>`,
  /* 导出 · 托盘下载 */
  export: (s, f) => `
    <path d="M8 29v8.5a3 3 0 0 0 3 3h26a3 3 0 0 0 3-3V29l-5-9H13Z" fill="${f}" stroke="${s}" stroke-width="2.4"/>
    <path d="M8 29h10l2.5 4h7l2.5-4h10" fill="none" stroke="${s}" stroke-width="2.2"/>
    <path d="M24 6.5v15M17 15l7 7 7-7" fill="none" stroke="${s}" stroke-width="2.6"/>`,
  /* 设置 · 齿轮 */
  gear: (s, f) => `
    <circle cx="24" cy="24" r="10.5" fill="${f}" stroke="${s}" stroke-width="2.4"/>
    <circle cx="24" cy="24" r="4" fill="#fff" stroke="${s}" stroke-width="2.2"/>
    <g stroke="${s}" stroke-width="3.4">
      <path d="M24 8.5v4M24 35.5v4M8.5 24h4M35.5 24h4M13 13l2.9 2.9M32.1 32.1 35 35M35 13l-2.9 2.9M15.9 32.1 13 35"/>
    </g>`,
  /* 今天 · 日历 */
  calendar: (s, f) => `
    <rect x="7" y="10" width="34" height="30" rx="4" fill="${f}" stroke="${s}" stroke-width="2.4"/>
    <path d="M16 6v8M32 6v8M7 20h34" fill="none" stroke="${s}" stroke-width="2.4"/>
    <circle cx="24" cy="30" r="2.6" fill="${s}"/>`,
  /* 本周 · 周历 */
  week: (s, f) => `
    <rect x="7" y="10" width="34" height="30" rx="4" fill="${f}" stroke="${s}" stroke-width="2.4"/>
    <path d="M16 6v8M32 6v8M7 20h34" fill="none" stroke="${s}" stroke-width="2.4"/>
    <path d="M14 27h20M14 33h12" fill="none" stroke="${s}" stroke-width="2.4"/>`,
  /* 本年 · 年历 */
  yen: (s, f) => `
    <rect x="7" y="10" width="34" height="30" rx="4" fill="${f}" stroke="${s}" stroke-width="2.4"/>
    <path d="M16 6v8M32 6v8M7 20h34" fill="none" stroke="${s}" stroke-width="2.4"/>
    <path d="M18.5 24.5l5.5 6.5 5.5-6.5M24 31v7M19.5 34.5h9" fill="none" stroke="${s}" stroke-width="2.2"/>`,
  /* 账户 · 钱包 */
  wallet: (s, f) => `
    <path d="M6 15.5c0-3 2.2-5 5.2-5H34v5" fill="${f}" stroke="${s}" stroke-width="2.4"/>
    <path d="M6 15.5h30a4 4 0 0 1 4 4V35a4 4 0 0 1-4 4H10a4 4 0 0 1-4-4Z" fill="${f}" stroke="${s}" stroke-width="2.4"/>
    <path d="M40 22.5h-7a4 4 0 0 0 0 8h7" fill="#fff" stroke="${s}" stroke-width="2.2"/>
    <circle cx="33.5" cy="26.5" r="1.6" fill="${s}"/>`,
};

function catIconSVG(key, s, f, cls = "") {
  const body = (CAT_ICONS[key] || CAT_ICONS.parcel)(s, f);
  return `<svg class="${cls}" viewBox="0 0 48 48" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
}

/* ---------- UI 图标（24 viewBox · currentColor 描边） ---------- */
const UI_ICONS = {
  home: '<path d="M3 10.6q0-1.4 1.1-2.3l6-5a3 3 0 0 1 3.8 0l6 5Q21 9.2 21 10.6V18a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3ZM9 16h6"/>',
  receipt: '<path d="M5 6a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v15l-3.5-2-3.5 2-3.5-2L5 21ZM9 8h6m-6 5h4"/>',
  pie: '<path d="M10 3.3A9 9 0 1 0 20.7 14H10ZM14 3a9 9 0 0 1 7 7h-7Z"/>',
  user: '<path d="M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM4 19.5C4 16 7.5 14 12 14s8 2 8 5.5Q20 21 18.5 21h-13Q4 21 4 19.5Z"/>',
  check: '<path d="m5 12 4.5 4.5L19 7"/>',
  plus: '<path d="M5.5 12h13M12 5.5v13"/>',
  x: '<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>',
  "chevron-left": '<path d="M14.5 5.5 8 12l6.5 6.5"/>',
  "chevron-right": '<path d="M9.5 5.5 16 12l-6.5 6.5"/>',
  "arrow-left": '<path d="M19 12H5.5M11 5.5 4.5 12l6.5 6.5"/>',
  search: '<circle cx="10.8" cy="10.8" r="6.3"/><path d="M19.5 19.5l-4.2-4.2"/>',
  sort: '<path d="M7.5 4.5v15m0 0-3.2-3.2M7.5 19.5l3.2-3.2M16.5 19.5v-15m0 0-3.2 3.2M16.5 4.5l3.2 3.2"/>',
  "calendar-day": '<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M8 3v4M16 3v4M3.5 10h17"/><circle cx="12" cy="15" r="1.4" fill="currentColor" stroke="none"/>',
  "calendar-week": '<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M8 3v4M16 3v4M3.5 10h17M7.5 14.5h9M7.5 17.5h5.5"/>',
  "calendar-yen": '<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M8 3v4M16 3v4M3.5 10h17M9.5 13l2.5 3 2.5-3M12 16v3M10 17.5h4"/>',
  eye: '<path d="M2.4 11.1C4.6 7.6 8 5.5 12 5.5s7.4 2.1 9.6 5.6a1.7 1.7 0 0 1 0 1.8C19.4 16.4 16 18.5 12 18.5s-7.4-2.1-9.6-5.6a1.7 1.7 0 0 1 0-1.8Z"/><circle cx="12" cy="12" r="3" fill="currentColor" stroke="none"/>',
  "eye-off": '<path d="M2.5 8.5C4.7 12.2 8 14 12 14s7.3-1.8 9.5-5.5M6 12.4l-1.8 2.5M12 14v3.2M18 12.4l1.8 2.5"/>',
  backspace: '<path d="M9.3 5.5H19a1.8 1.8 0 0 1 1.8 1.8v9.4a1.8 1.8 0 0 1-1.8 1.8H9.3L3 12Z"/><path d="m12 9.5 5 5M17 9.5l-5 5"/>',
  download: '<path d="M12 3.5v11M7.5 10.5l4.5 4.5 4.5-4.5M4.5 16.5v2.5a1.8 1.8 0 0 0 1.8 1.8h11.4a1.8 1.8 0 0 0 1.8-1.8v-2.5"/>',
  trash: '<path d="M4.5 6.5h15M9.5 6V4.8a1.5 1.5 0 0 1 1.5-1.5h2a1.5 1.5 0 0 1 1.5 1.5V6M6.5 6.5l.8 12.6a1.8 1.8 0 0 0 1.8 1.7h5.8a1.8 1.8 0 0 0 1.8-1.7l.8-12.6M10 10.5v6M14 10.5v6"/>',
  info: '<circle cx="12" cy="12" r="8.8"/><path d="M12 11v5.5"/><circle cx="12" cy="7.8" r="1.1" fill="currentColor" stroke="none"/>',
  alert: '<path d="M12 3.5 21.5 20h-19Z"/><path d="M12 9.5v4.5"/><circle cx="12" cy="17" r="1" fill="currentColor" stroke="none"/>',
  pen: '<path d="m14.5 5.5 4 4L8 20l-4.6 1L4.5 16.4Z"/><path d="m12.5 7.5 4 4"/>',
  copy: '<rect x="8.5" y="8.5" width="12" height="12" rx="2"/><path d="M15.5 5.5v-1a1.8 1.8 0 0 0-1.8-1.8H5.3a1.8 1.8 0 0 0-1.8 1.8v8.4a1.8 1.8 0 0 0 1.8 1.8h1"/>',
  sparkle: '<path d="M12 4.5 13.8 10 19.5 12l-5.7 2L12 19.5 10.2 14 4.5 12l5.7-2Z"/>',
  target: '<circle cx="12" cy="12" r="8.8"/><circle cx="12" cy="12" r="4.6"/><circle cx="12" cy="12" r="1" fill="currentColor" stroke="none"/>',
  book: '<path d="M5 4.5h11a2.5 2.5 0 0 1 2.5 2.5v13H7.5A2.5 2.5 0 0 1 5 17.5Z"/><path d="M5 17.5A2.5 2.5 0 0 1 7.5 15h11"/>',
  sprout: '<path d="M12 20.5v-8"/><path d="M12 12.5C12 8.5 9 6.5 4.5 6.5c0 4.5 3 6 7.5 6Z"/><path d="M12 10.5c0-3.2 2.4-4.8 6-4.8 0 3.6-2.4 4.8-6 4.8"/>',
  pointer: '<path d="m9 9 5 11.5 1.7-5 5-1.7Z"/><path d="M7.2 2.5 8 5.2M5.2 8l-2.7-.8M13.5 4.5 11.7 6.3M6.3 11.7 4.5 13.5"/>',
  chart: '<path d="M4 4v16h16"/><path d="M8.5 16v-4M13 16V7.5M17.5 16v-6"/>',
  "trend-up": '<path d="m4 16.5 5.5-5.5 3.5 3.5 7-7.5"/><path d="M15 7h5v5"/>',
  "trend-down": '<path d="m4 7.5 5.5 5.5 3.5-3.5 7 7.5"/><path d="M15 17h5v-5"/>',
  filter: '<path d="M4 6h16M7 12h10M10 18h4"/>',
};

function uiIcon(name, cls = "") {
  return `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${UI_ICONS[name] || ""}</svg>`;
}

/* ---------- 空状态插画 · 纸飞机与云 ---------- */
function emptyArtSVG() {
  return `<svg viewBox="0 0 120 120" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <circle cx="60" cy="62" r="42" fill="#ffe4d1"/>
    <ellipse cx="38" cy="84" rx="16" ry="5.5" fill="#fff" opacity=".85"/>
    <ellipse cx="76" cy="90" rx="20" ry="6" fill="#fff" opacity=".7"/>
    <ellipse cx="82" cy="40" rx="11" ry="4" fill="#fff" opacity=".8"/>
    <path d="M26 62 92 34 66 86l-8.5-17.5Z" fill="#ffd9c4" stroke="#e2653a" stroke-width="2.6"/>
    <path d="M57.5 68.5 92 34" stroke="#e2653a" stroke-width="2.4"/>
    <path d="M57.5 68.5v13l7-6.5" fill="#ffc4a3" stroke="#e2653a" stroke-width="2.4"/>
    <path d="M30 44c3-2.5 6.5-2.5 9 0M88 60c2.5-2 5.5-2 8 0" stroke="#f0a184" stroke-width="2.2"/>
  </svg>`;
}
