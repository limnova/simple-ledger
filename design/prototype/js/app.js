/* ============ 简账原型 · 应用逻辑 ============ */
"use strict";

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

/* ---------- 分类（自绘双色图标 + 语义色） ---------- */
const CATS = {
  expense: [
    { key: "food",      name: "餐饮", icon: "food",        color: "#e2653a", fill: "#ffd9c4" },
    { key: "transport", name: "交通", icon: "car",         color: "#e9932f", fill: "#ffe0c2" },
    { key: "shopping",  name: "购物", icon: "bag",         color: "#d4548c", fill: "#ffd3e6" },
    { key: "housing",   name: "居家", icon: "house",       color: "#4a7de0", fill: "#cfe0ff" },
    { key: "fun",       name: "娱乐", icon: "gamepad",     color: "#9a6bde", fill: "#e6d9ff" },
    { key: "medical",   name: "医疗", icon: "medical",     color: "#2fa47a", fill: "#c9f0dd" },
    { key: "edu",       name: "教育", icon: "book",        color: "#2aa79b", fill: "#c6ece5" },
    { key: "social",    name: "人情", icon: "gift",        color: "#e5484d", fill: "#ffd2d3" },
    { key: "other-out", name: "其他", icon: "parcel",      color: "#8a8794", fill: "#e8e6ee" },
  ],
  income: [
    { key: "salary",    name: "工资", icon: "briefcase",   color: "#e2653a", fill: "#ffd9c4" },
    { key: "bonus",     name: "奖金", icon: "medal",       color: "#e9932f", fill: "#ffe0c2" },
    { key: "invest",    name: "理财", icon: "invest",      color: "#4a7de0", fill: "#cfe0ff" },
    { key: "sidejob",   name: "兼职", icon: "clock",       color: "#2aa79b", fill: "#c6ece5" },
    { key: "other-in",  name: "其他", icon: "wallet-plus", color: "#ef5b2e", fill: "#ffd9c9" },
  ],
};
const catOf = (type, key) => CATS[type].find((c) => c.key === key) || CATS[type][CATS[type].length - 1];
const catIcon = (c) => catIconSVG(c.icon, c.color, c.fill);

/* ---------- 金额（分）与隐私打码 ---------- */
const fmt = (c) => (c / 100).toLocaleString("zh-CN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const fmtShort = (c) => {
  const y = c / 100;
  if (Math.abs(y) >= 10000) return (y / 10000).toFixed(2).replace(/\.?0+$/, "") + "万";
  return y.toLocaleString("zh-CN", y % 1 ? { minimumFractionDigits: 2, maximumFractionDigits: 2 } : { maximumFractionDigits: 0 });
};
const MASK = "••••";
const maskHTML = (cls = "") => `<span class="amt-mask${cls ? " " + cls : ""}" aria-label="金额已隐藏"><i aria-hidden="true"></i><i aria-hidden="true"></i><i aria-hidden="true"></i><i aria-hidden="true"></i></span>`;
const money = (c) => (store && store.privacy ? MASK : fmt(c));
const moneyShort = (c) => (store && store.privacy ? MASK : fmtShort(c));
const moneyHTML = (c, prefix = "", cls = "") => (store && store.privacy ? maskHTML(cls) : prefix + fmt(c));
const moneyShortHTML = (c, prefix = "", cls = "") => (store && store.privacy ? maskHTML(cls) : prefix + fmtShort(c));

const pad = (n) => String(n).padStart(2, "0");
const dstr = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const NOW = new Date();
const TODAY = dstr(NOW);
const CUR_MONTH = { y: NOW.getFullYear(), m: NOW.getMonth() + 1 };
const WEEK = ["周日", "周一", "周二", "周三", "周四", "周五", "周六"];
const mondayOf = (d) => { const x = new Date(d); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return x; };
const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };

/* ---------- 存储 & 示例数据 ---------- */
const LS_KEY = "jz-proto-v1";
let store;

function mulberry32(a) {
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function seedRecords() {
  const rnd = mulberry32(20261203);
  const pick = (arr) => arr[Math.floor(rnd() * arr.length)];
  const amt = (min, max) => Math.round((min + rnd() * (max - min)) / 10) * 10;
  const recs = [];
  let n = 0;
  const push = (y, m, d, type, cat, amount, note) => {
    const date = `${y}-${pad(m)}-${pad(d)}`;
    recs.push({ id: "seed-" + n, type, cat, amount, date, note, ts: new Date(y, m - 1, d, 12, 0, n++ % 60).getTime() });
  };
  const notes = {
    breakfast: ["楼下包子铺", "煎饼果子", "豆浆油条", "便利店早餐"],
    lunch: ["公司楼下午餐", "麻辣烫", "老乡鸡", "牛肉面", "轻食沙拉"],
    dinner: ["和同事聚餐", "海底捞", "烧烤", "家里做饭买菜", "日料放题"],
    coffee: ["瑞幸咖啡", "星巴克拿铁", "蜜雪冰城"],
    transport: ["地铁通勤", "打车回家", "公交", "共享单车月卡"],
    shopping: ["淘宝日用品", "京东买数码配件", "优衣库", "拼多多水果", "山姆采购"],
    fun: ["电影《沙丘 3》", "Steam 游戏", "KTV", "视频会员", "剧本杀"],
    medical: ["感冒药", "牙科复查", "维生素"],
    edu: ["极客时间专栏", "买书《置身事内》", "英语口语课"],
    social: ["同事结婚红包", "朋友生日礼物", "给爸妈买礼物"],
    "other-out": ["快递费", "打印资料", "理发"],
    sidejob: ["周末外包结算", "闲鱼卖二手", "稿费"],
  };
  for (let off = 11; off >= 0; off--) {
    const base = new Date(NOW.getFullYear(), NOW.getMonth() - off, 1);
    const y = base.getFullYear(), m = base.getMonth() + 1;
    const dim = new Date(y, m, 0).getDate();
    const last = off === 0 ? NOW.getDate() : dim;
    push(y, m, 1, "expense", "housing", 260000, "房租");
    if (last >= 2) push(y, m, 2, "income", "sidejob", amt(380000, 460000), "外包项目结算");
    if (last >= 10) push(y, m, 10, "income", "salary", 1280000, `${m}月工资`);
    if (last >= 15) push(y, m, 15, "income", "invest", amt(20000, 60000), "基金收益");
    if (last >= 20) push(y, m, 20, "expense", "edu", amt(6900, 19900), pick(notes.edu));
    if (last >= 22 && rnd() < 0.8) push(y, m, 22, "income", "bonus", amt(50000, 150000), "项目奖金");
    for (let d = 1; d <= last; d++) {
      const wd = new Date(y, m - 1, d).getDay();
      const weekend = wd === 0 || wd === 6;
      if (rnd() < 0.6) push(y, m, d, "expense", "food", amt(500, 1500), pick(notes.breakfast));
      if (rnd() < 0.85) push(y, m, d, "expense", "food", amt(1500, 3800), pick(notes.lunch));
      if (rnd() < 0.7) push(y, m, d, "expense", "food", amt(2000, weekend ? 9800 : 5800), pick(notes.dinner));
      if (rnd() < 0.3) push(y, m, d, "expense", "food", amt(900, 3200), pick(notes.coffee));
      if (!weekend && rnd() < 0.8) push(y, m, d, "expense", "transport", amt(400, 2600), pick(notes.transport));
      if (weekend && rnd() < 0.45) push(y, m, d, "expense", "fun", amt(2500, 12800), pick(notes.fun));
      if (rnd() < 0.13) push(y, m, d, "expense", "shopping", amt(3900, 32900), pick(notes.shopping));
      if (rnd() < 0.04) push(y, m, d, "expense", "medical", amt(1500, 15800), pick(notes.medical));
      if (rnd() < 0.05) push(y, m, d, "expense", "social", amt(10000, 60000), pick(notes.social));
      if (rnd() < 0.06) push(y, m, d, "expense", "other-out", amt(1000, 6800), pick(notes["other-out"]));
      if (rnd() < 0.06) push(y, m, d, "income", "sidejob", amt(20000, 80000), pick(notes.sidejob));
    }
  }
  push(NOW.getFullYear(), NOW.getMonth() + 1, NOW.getDate(), "expense", "food", 1600, "楼下包子铺");
  return recs;
}

function defaultStore() {
  return {
    records: seedRecords(),
    budgets: { total: 350000, cats: { food: 120000, transport: 30000, shopping: 60000, fun: 30000 } },
    privacy: false,
  };
}
function load() {
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (raw) {
      store = JSON.parse(raw);
      if (!Array.isArray(store.records) || !store.budgets) throw 0;
      if (typeof store.privacy !== "boolean") store.privacy = false;
      return;
    }
  } catch (e) { /* 损坏则重建 */ }
  store = defaultStore();
  save();
}
function save() { try { localStorage.setItem(LS_KEY, JSON.stringify(store)); } catch (e) { /* 隐私模式忽略 */ } }

/* ---------- 视图状态 ---------- */
const view = {
  tab: "home",
  month: { ...CUR_MONTH },
  typeFilter: "all",
  catFilter: null,
  search: "",
  sort: "time",
  rpt: { mode: "week", type: "expense", weekStart: mondayOf(NOW), month: { ...CUR_MONTH }, year: NOW.getFullYear() },
};
const monthKey = (mo) => `${mo.y}-${pad(mo.m)}`;
const monthLabel = (mo) => `${mo.y}年${mo.m}月`;
const monthRecords = (mo) => store.records.filter((r) => r.date.startsWith(monthKey(mo)));
const rangeRecords = (a, b) => store.records.filter((r) => r.date >= a && r.date <= b);
const sum = (recs, type) => recs.filter((r) => r.type === type).reduce((a, r) => a + r.amount, 0);

/* ---------- Toast ---------- */
let toastTimer = null, undoPayload = null;
function toast(text, undoFn = null, ms = 2600) {
  const t = $("#toast");
  $("#toast-text").textContent = text;
  undoPayload = undoFn;
  $("#toast-undo").classList.toggle("hidden", !undoFn);
  t.classList.remove("hidden");
  t.style.animation = "none"; void t.offsetWidth; t.style.animation = "";
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { t.classList.add("hidden"); undoPayload = null; }, undoFn ? 5000 : ms);
}
$("#toast-undo").addEventListener("click", () => {
  if (undoPayload) { undoPayload(); undoPayload = null; }
  $("#toast").classList.add("hidden");
  clearTimeout(toastTimer);
});

/* ---------- 面板 / 子页管理 ---------- */
let openSheetId = null;
function syncInert() {
  const locked = !!openSheetId || !$("#confirm-box").classList.contains("hidden");
  const sub = $("#budget-page").classList.contains("show");
  $$(".screens, .tabbar").forEach((el) => { el.inert = locked || sub; });
  $("#budget-page").inert = locked || !sub;
}
function openSheet(id) {
  closeSheets(false);
  openSheetId = id;
  $("#" + id).classList.add("show");
  $("#scrim").classList.add("show");
  syncInert();
}
function closeSheets(hideScrim = true) {
  $$(".sheet").forEach((s) => s.classList.remove("show"));
  openSheetId = null;
  if (hideScrim) $("#scrim").classList.remove("show");
  syncInert();
}
$("#scrim").addEventListener("click", () => { closeSheets(); hideConfirm(); });

function openBudgetPage() {
  renderBudget();
  $("#budget-page").classList.add("show");
  $("#budget-page").setAttribute("aria-hidden", "false");
  syncInert();
}
function closeBudgetPage() {
  $("#budget-page").classList.remove("show");
  $("#budget-page").setAttribute("aria-hidden", "true");
  syncInert();
}
$("#budget-back").addEventListener("click", closeBudgetPage);

/* ---------- 确认框 ---------- */
let confirmCb = null;
function askConfirm(title, text, cb) {
  $("#cb-title").textContent = title;
  $("#cb-text").textContent = text;
  confirmCb = cb;
  $("#confirm-box").classList.remove("hidden");
  $("#scrim").classList.add("show");
  syncInert();
}
function hideConfirm() {
  $("#confirm-box").classList.add("hidden");
  confirmCb = null;
  if (!openSheetId) $("#scrim").classList.remove("show");
  syncInert();
}
$("#cb-cancel").addEventListener("click", hideConfirm);
$("#cb-ok").addEventListener("click", () => { const cb = confirmCb; hideConfirm(); if (cb) cb(); });

/* ---------- Tab 切换 ---------- */
function switchTab(name) {
  view.tab = name;
  $$(".tab").forEach((t) => t.classList.toggle("active", t.dataset.tab === name));
  $$(".screen").forEach((s) => s.classList.toggle("active", s.id === "screen-" + name));
  if (name === "reports") { positionRptInk(); renderReports(); }
}
$$(".tab").forEach((t) => t.addEventListener("click", () => switchTab(t.dataset.tab)));

/* ---------- 金额隐藏 ---------- */
function syncEyeIcons() {
  const name = store.privacy ? "eye-off" : "eye";
  ["#privacy-toggle", "#privacy-toggle-2"].forEach((sel) => {
    const b = $(sel);
    b.innerHTML = `<span data-icon="${name}">${uiIcon(name)}</span>`;
    b.setAttribute("aria-label", store.privacy ? "显示金额" : "隐藏金额");
  });
}
function togglePrivacy() {
  store.privacy = !store.privacy;
  save(); syncEyeIcons(); renderAll();
  toast(store.privacy ? "金额已隐藏" : "金额已显示");
}
$("#privacy-toggle").addEventListener("click", togglePrivacy);
$("#privacy-toggle-2").addEventListener("click", togglePrivacy);

/* ---------- 首页 ---------- */
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
function setMoney(el, cents, maskCls = "") {
  const from = +(el.dataset.v || 0);
  el.dataset.v = cents;
  if (el._raf) cancelAnimationFrame(el._raf);
  if (store.privacy) { el.innerHTML = maskHTML(maskCls); return; }
  if (reduceMotion.matches || from === cents) { el.textContent = fmt(cents); return; }
  const t0 = performance.now(), dur = 550;
  const step = (t) => {
    const p = Math.min((t - t0) / dur, 1), e = 1 - Math.pow(1 - p, 3);
    el.textContent = fmt(Math.round(from + (cents - from) * e));
    if (p < 1) el._raf = requestAnimationFrame(step); else el._raf = null;
  };
  el._raf = requestAnimationFrame(step);
}
function sparkBars(el, vals) {
  const max = Math.max(...vals, 1);
  el.innerHTML = vals.map((v, i) => `<i class="${i === vals.length - 1 && v ? "hot" : ""}" style="height:${Math.max(8, (v / max) * 100)}%"></i>`).join("");
}
function renderHome() {
  const recs = monthRecords(CUR_MONTH);
  const out = sum(recs, "expense"), inc = sum(recs, "income");
  const h = NOW.getHours();
  $("#home-greet").textContent = `${h < 5 ? "夜深了" : h < 11 ? "早上好" : h < 13 ? "中午好" : h < 18 ? "下午好" : "晚上好"}，记账人`;
  $("#home-date").textContent = `${NOW.getFullYear()}年${NOW.getMonth() + 1}月${NOW.getDate()}日 · ${WEEK[NOW.getDay()]}`;
  $("#hero-month-label").textContent = "本月结余（元）";
  setMoney($("#home-month-bal"), inc - out, "lg");
  setMoney($("#home-month-in"), inc);
  setMoney($("#home-month-out"), out);
  const ratio = inc ? Math.min(100, (out / inc) * 100) : 0;
  $("#hero-ratio-fill").style.width = ratio + "%";
  $(".hero-ratio").classList.toggle("hidden", !inc);
  $(".hero-ratio").style.visibility = store.privacy ? "hidden" : "visible";
  $("#hero-ratio-text").textContent = inc ? `支出占收入 ${Math.round((out / inc) * 100)}%` : "本月暂无收入";

  /* 预算横幅 */
  const total = store.budgets.total || 0;
  const remain = total - out;
  const daysLeft = new Date(CUR_MONTH.y, CUR_MONTH.m, 0).getDate() - NOW.getDate() + 1;
  if (!total) {
    $("#banner-text").textContent = "设置预算，让每一笔都心中有数";
    $("#banner-go").innerHTML = `去设置${uiIcon("chevron-right")}`;
  } else if (remain < 0) {
    $("#banner-text").innerHTML = `本月预算已超 ${moneyShortHTML(-remain, "¥")}，注意控制节奏`;
    $("#banner-go").innerHTML = `查看${uiIcon("chevron-right")}`;
  } else {
    $("#banner-text").innerHTML = `本月预算剩余 ${moneyShortHTML(remain, "¥")}，日均还可花 ${moneyShortHTML(Math.floor(remain / daysLeft), "¥")}`;
    $("#banner-go").innerHTML = `查看${uiIcon("chevron-right")}`;
  }

  /* 今天 / 本周 / 本年 */
  const ws = mondayOf(NOW), we = addDays(ws, 6);
  const todayRecs = store.records.filter((r) => r.date === TODAY);
  const weekRecs = rangeRecords(dstr(ws), dstr(we));
  const yearRecs = store.records.filter((r) => r.date.startsWith(String(NOW.getFullYear())));
  $("#today-in").innerHTML = moneyHTML(sum(todayRecs, "income"));
  $("#today-out").innerHTML = moneyHTML(sum(todayRecs, "expense"));
  $("#week-in").innerHTML = moneyHTML(sum(weekRecs, "income"));
  $("#week-out").innerHTML = moneyHTML(sum(weekRecs, "expense"));
  $("#year-in").innerHTML = moneyShortHTML(sum(yearRecs, "income"));
  $("#year-out").innerHTML = moneyShortHTML(sum(yearRecs, "expense"));
  const dayOut = (ds) => sum(store.records.filter((r) => r.date === ds && r.type === "expense"), "expense");
  const sparks = {
    today: Array.from({ length: 7 }, (_, index) => dayOut(dstr(addDays(NOW, index - 6)))),
    week: Array.from({ length: 7 }, (_, index) => dayOut(dstr(addDays(ws, index)))),
    year: Array.from({ length: 12 }, (_, index) => sum(yearRecs.filter(record => +record.date.slice(5, 7) === index + 1), "expense")),
  };
  const showSparks = Object.values(sparks).some(values => values.some(value => value > 0));
  Object.entries(sparks).forEach(([period, values]) => {
    const element = $(`#spark-${period}`);
    element.classList.toggle("hidden", !showSparks);
    if (showSparks) sparkBars(element, values);
  });

  /* 本月每日支出折线 */
  $("#home-empty").classList.toggle("hidden", recs.length > 0);
  $("#home-line").closest(".card").classList.toggle("hidden", !out);
  $("#home-out-rank").closest(".card").classList.toggle("hidden", !recs.length);
  $("#home-in-rank").closest(".card").classList.toggle("hidden", !recs.length);
  const dim = new Date(CUR_MONTH.y, CUR_MONTH.m, 0).getDate();
  const daily = Array.from({ length: dim }, () => 0);
  recs.filter((r) => r.type === "expense").forEach((r) => { daily[+r.date.slice(8) - 1] += r.amount; });
  const labs = daily.map((_, i) => `${pad(CUR_MONTH.m)}.${pad(i + 1)}`);
  if (out) lineChart($("#home-line"), daily, labs, "#16a394", "支出", NOW.getDate() - 1, out / NOW.getDate());

  /* 分类支出排行 */
  const outRecs = recs.filter((r) => r.type === "expense");
  $("#home-out-count").textContent = outRecs.length;
  $("#home-out-total").innerHTML = moneyHTML(out);
  const byOut = rankByCat(outRecs);
  const outEl = $("#home-out-rank");
  if (!byOut.length) {
    outEl.innerHTML = `<div class="rank-empty">本月还没有支出记录，点底部圆钮记一笔</div>`;
  } else {
    outEl.innerHTML = byOut.slice(0, 5).map(([key, val], i) => {
      const c = catOf("expense", key);
      const n = outRecs.filter((r) => r.cat === key).length;
      const pct = out ? (val / out) * 100 : 0;
      return `<button class="hr-item" data-cat="${key}">
        <span class="hr-idx">${i + 1}</span>
        <span class="hr-ic">${catIcon(c)}</span>
        <span class="hr-main"><span class="hr-head"><b>${c.name}</b><span class="hr-cnt">${n} 笔</span></span><span class="hr-bar"><span style="width:${pct}%;background:${c.color}"></span></span></span>
        <span class="hr-amt">${moneyHTML(val)}</span>
      </button>`;
    }).join("");
    $$(".hr-item", outEl).forEach((el) => el.addEventListener("click", () => drillToRecords("expense", el.dataset.cat, CUR_MONTH)));
  }

  /* 分类收入（与分类支出统一视觉结构） */
  const inRecs = recs.filter((r) => r.type === "income");
  $("#home-in-count").textContent = inRecs.length;
  $("#home-in-total").innerHTML = moneyHTML(inc);
  const byIn = rankByCat(inRecs);
  const inEl = $("#home-in-rank");
  if (!byIn.length) {
    inEl.innerHTML = `<div class="rank-empty">本月还没有收入记录</div>`;
  } else {
    inEl.innerHTML = byIn.map(([key, val], i) => {
      const c = catOf("income", key);
      const n = inRecs.filter((r) => r.cat === key).length;
      const pct = inc ? (val / inc) * 100 : 0;
      return `<button class="hr-item" data-cat="${key}">
        <span class="hr-idx">${i + 1}</span>
        <span class="hr-ic">${catIcon(c)}</span>
        <span class="hr-main"><span class="hr-head"><b>${c.name}</b><span class="hr-cnt">${n} 笔</span></span><span class="hr-bar"><span style="width:${pct}%;background:${c.color}"></span></span></span>
        <span class="hr-amt c-in">${moneyHTML(val)}</span>
      </button>`;
    }).join("");
    $$(".hr-item", inEl).forEach((el) => el.addEventListener("click", () => drillToRecords("income", el.dataset.cat, CUR_MONTH)));
  }
}
function rankByCat(recs) {
  const m = new Map();
  recs.forEach((r) => m.set(r.cat, (m.get(r.cat) || 0) + r.amount));
  return [...m.entries()].sort((a, b) => b[1] - a[1]);
}
function drillToRecords(type, cat, mo) {
  view.month = { ...mo };
  view.typeFilter = type;
  view.catFilter = cat;
  view.search = ""; $("#search-input").value = "";
  closeBudgetPage();
  switchTab("records"); renderRecords();
  $("#screen-records").scrollTop = 0;
}

$("#budget-banner").addEventListener("click", openBudgetPage);
$("#home-out-more").addEventListener("click", () => { view.rpt.mode = "month"; view.rpt.month = { ...CUR_MONTH }; view.rpt.type = "expense"; switchTab("reports"); });
$("#home-avatar").addEventListener("click", () => switchTab("me"));
$$(".trio-tile").forEach((b) => b.addEventListener("click", () => {
  const go = b.dataset.go;
  if (go === "today") {
    view.month = { ...CUR_MONTH }; view.typeFilter = "all"; view.catFilter = null;
    switchTab("records"); renderRecords();
    $("#screen-records").scrollTop = 0;
  } else if (go === "week") {
    view.rpt.mode = "week"; view.rpt.weekStart = mondayOf(NOW);
    switchTab("reports"); renderReports();
  } else {
    view.rpt.mode = "year"; view.rpt.year = NOW.getFullYear();
    switchTab("reports"); renderReports();
  }
}));
$("#help-close").addEventListener("click", () => closeSheets());

/* ---------- 通用折线图（含引导线 + 气泡） ---------- */
function lineChart(el, vals, labs, color, word, initIdx = 0, avg = 0) {
  const W = Math.max(280, Math.round(el.clientWidth || 340)), H = 184, L = 12, R = 12, T = 30, B = 26;
  const n = vals.length;
  const max = Math.max(...vals, 1);
  const iw = W - L - R, ih = H - T - B;
  const step = iw / Math.max(n - 1, 1);
  const pts = vals.map((v, i) => [L + i * step, T + ih - (v / max) * ih]);
  const path = pts.map((p, i) => (i ? "L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1)).join(" ");
  const gid = "lg-" + el.id;
  const ay = T + ih - (Math.min(avg, max) / max) * ih;
  const avgLabelY = Math.max(T + 12, ay - 5);
  const avgLs = store && store.privacy ? ' letter-spacing="1.5"' : "";
  const avgMark = avg > 0 ? `<line x1="${L}" x2="${W - R}" y1="${ay}" y2="${ay}" stroke="${color}" stroke-opacity="0.45" stroke-width="1" stroke-dasharray="5 4"/><text x="${W - R}" y="${avgLabelY}" font-size="11.5" fill="${color}" fill-opacity="0.85" text-anchor="end" font-family="Barlow Semi Condensed, Noto Sans SC, sans-serif"${avgLs}>日均 ${moneyShort(Math.round(avg))}</text>` : "";
  const axisIdx = [];
  const maxTicks = n <= 7 ? n : Math.min(7, Math.max(4, Math.floor(iw / 46)));
  const every = Math.max(Math.ceil((n - 1) / Math.max(maxTicks - 1, 1)), 1);
  for (let i = 0; i < n; i += every) axisIdx.push(i);
  if (n > 1) {
    const last = axisIdx[axisIdx.length - 1];
    if (last !== n - 1) {
      if (n - 1 - last < Math.ceil(every * 0.6)) axisIdx[axisIdx.length - 1] = n - 1;
      else axisIdx.push(n - 1);
    }
  }
  el.innerHTML = `
    <svg viewBox="0 0 ${W} ${H}">
      <defs><linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="${color}" stop-opacity="0.22"/><stop offset="1" stop-color="${color}" stop-opacity="0"/>
      </linearGradient></defs>
      ${[0.25, 0.55, 0.85].map((f) => `<line x1="${L}" x2="${W - R}" y1="${T + ih * f}" y2="${T + ih * f}" stroke="#eceae4" stroke-width="1" stroke-dasharray="3 4"/>`).join("")}
      ${avgMark}
      <path d="${path} L${L + iw} ${T + ih} L${L} ${T + ih} Z" fill="url(#${gid})"/>
      <path d="${path}" fill="none" stroke="${color}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
      <line class="lc-guide" x1="0" x2="0" y1="${T - 8}" y2="${T + ih}" stroke="#c9c4b8" stroke-width="1"/>
      <circle class="lc-c" r="4.5" fill="${color}" stroke="#fff" stroke-width="2"/>
      ${axisIdx.map((i) => {
        const anchor = i === 0 ? "start" : i === n - 1 ? "end" : "middle";
        return `<text x="${pts[i][0]}" y="${H - 5}" font-size="11.5" fill="#7e7a89" text-anchor="${anchor}" font-family="Barlow Semi Condensed, sans-serif">${labs[i]}</text>`;
      }).join("")}
    </svg>
    <div class="lc-tip"></div>`;
  const svg = $("svg", el), guide = $(".lc-guide", el), dot = $(".lc-c", el), tip = $(".lc-tip", el);
  const select = (i) => {
    i = Math.max(0, Math.min(n - 1, i));
    const [x, y] = pts[i];
    guide.setAttribute("x1", x); guide.setAttribute("x2", x);
    dot.setAttribute("cx", x); dot.setAttribute("cy", y);
    tip.innerHTML = `<span class="lc-dot" style="background:${color}"></span>${word} <b>${moneyHTML(vals[i])}</b>`;
    tip.style.left = (x / W) * 100 + "%";
    tip.style.top = `calc(${(y / H) * 100}% - 10px)`;
    const half = tip.offsetWidth / 2;
    const px = (x / W) * el.clientWidth;
    if (px - half < 0) tip.style.transform = `translate(${half - px}px, -100%)`;
    else if (px + half > el.clientWidth) tip.style.transform = `translate(${el.clientWidth - px - half}px, -100%)`;
    else tip.style.transform = "translate(-50%, -100%)";
  };
  const idxFromEvent = (e) => {
    const rect = svg.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * W;
    return Math.round((x - L) / step);
  };
  svg.addEventListener("pointermove", (e) => select(idxFromEvent(e)));
  svg.addEventListener("click", (e) => select(idxFromEvent(e)));
  select(initIdx);
}

/* ---------- 流水页 ---------- */
function shiftMonth(delta) {
  let { y, m } = view.month;
  m += delta;
  if (m < 1) { m = 12; y--; }
  if (m > 12) { m = 1; y++; }
  if (y > CUR_MONTH.y || (y === CUR_MONTH.y && m > CUR_MONTH.m)) { toast("还没到这个月哦"); return; }
  view.month = { y, m };
  renderRecords();
}
$$(".circ-btn[data-month]").forEach((b) => b.addEventListener("click", () => shiftMonth(+b.dataset.month)));
$("#search-input").addEventListener("input", (e) => { view.search = e.target.value.trim(); renderRecords(); });
$("#sort-btn").addEventListener("click", () => {
  view.sort = view.sort === "time" ? "amount" : "time";
  $("#sort-label").textContent = view.sort === "time" ? "最新" : "金额";
  renderRecords();
});
$$("#chip-row .chip[data-type]").forEach((c) => c.addEventListener("click", () => {
  view.typeFilter = c.dataset.type;
  renderRecords();
}));
$("#chip-cat").addEventListener("click", () => { view.catFilter = null; renderRecords(); });
$("#empty-add").addEventListener("click", () => openRecordSheet());
$("#home-empty-add").addEventListener("click", () => openRecordSheet());

function filteredRecords() {
  let recs = monthRecords(view.month);
  if (view.typeFilter !== "all") recs = recs.filter((r) => r.type === view.typeFilter);
  if (view.catFilter) recs = recs.filter((r) => r.cat === view.catFilter && r.type === view.typeFilter);
  if (view.search) {
    const q = view.search.toLowerCase();
    recs = recs.filter((r) => (r.note || "").toLowerCase().includes(q) || catOf(r.type, r.cat).name.includes(q));
  }
  recs.sort(view.sort === "time"
    ? (a, b) => b.date.localeCompare(a.date) || b.ts - a.ts
    : (a, b) => b.amount - a.amount);
  return recs;
}

function billItemHTML(r) {
  const c = catOf(r.type, r.cat);
  const sign = r.type === "expense" ? "-" : "+";
  return `<div class="bill-swipe" data-id="${r.id}">
    <div class="swipe-actions">
      <button class="sw-edit" data-act="edit" aria-label="编辑${c.name}账单">编辑</button>
      <button class="sw-del" data-act="del" aria-label="删除${c.name}账单">删除</button>
    </div>
    <button class="bill-item" data-id="${r.id}">
      <span class="bi-icon">${catIcon(c)}</span>
      <span class="bi-main">
        <span class="bi-cat">${c.name}</span>
        ${r.note ? `<span class="bi-note">${esc(r.note)}</span>` : ""}
      </span>
      <span class="bi-amount ${r.type === "expense" ? "out" : "in"}">${moneyHTML(r.amount, sign)}</span>
    </button>
  </div>`;
}

/* 左滑露出 编辑/删除 */
let openSwipeEl = null;
function closeSwipes() {
  if (openSwipeEl) { openSwipeEl.classList.remove("open"); openSwipeEl = null; }
}
document.addEventListener("pointerdown", (e) => {
  if (openSwipeEl && !openSwipeEl.contains(e.target)) closeSwipes();
});
function attachSwipe(wrap) {
  const item = $(".bill-item", wrap);
  let active = false, decided = false, drag = false, sx = 0, sy = 0, dx = 0, base = 0;
  wrap.addEventListener("pointerdown", (e) => {
    if (e.target.closest(".swipe-actions")) return;
    delete wrap.dataset.suppress;
    active = true; decided = false; drag = false;
    sx = e.clientX; sy = e.clientY; dx = 0;
    base = wrap.classList.contains("open") ? -132 : 0;
  });
  wrap.addEventListener("pointermove", (e) => {
    if (!active) return;
    const mx = e.clientX - sx, my = e.clientY - sy;
    if (!decided) {
      if (Math.abs(mx) > 12 && Math.abs(mx) > Math.abs(my)) {
        decided = true; drag = true;
        wrap.classList.add("dragging");
        try { wrap.setPointerCapture(e.pointerId); } catch (_) {}
        if (openSwipeEl && openSwipeEl !== wrap) closeSwipes();
      } else if (Math.abs(my) > 12) { decided = true; }
    }
    if (drag) {
      dx = Math.max(-132, Math.min(0, base + mx));
      item.style.transform = `translateX(${dx}px)`;
    }
  });
  const finish = (cancel) => {
    if (!active) return;
    active = false;
    if (drag) {
      wrap.classList.remove("dragging");
      item.style.transform = "";
      if (!cancel && dx < -50) { wrap.classList.add("open"); openSwipeEl = wrap; }
      else { wrap.classList.remove("open"); if (openSwipeEl === wrap) openSwipeEl = null; }
      if (Math.abs(dx - base) > 8) wrap.dataset.suppress = "1";
    }
    drag = false;
  };
  wrap.addEventListener("pointerup", () => finish(false));
  wrap.addEventListener("pointercancel", () => finish(true));
}

function dayLabel(dateStr) {
  const [y, m, d] = dateStr.split("-").map(Number);
  const dt = new Date(y, m - 1, d);
  const diff = Math.round((new Date(TODAY) - dt) / 86400000);
  const prefix = diff === 0 ? "今天 · " : diff === 1 ? "昨天 · " : "";
  return `${prefix}${m}月${d}日 ${WEEK[dt.getDay()]}`;
}

let flashId = null;
function renderRecords() {
  const mo = view.month;
  const all = monthRecords(mo);
  const out = sum(all, "expense"), inc = sum(all, "income");
  const isCur = mo.y === CUR_MONTH.y && mo.m === CUR_MONTH.m;
  $("#rec-month-label").textContent = monthLabel(mo);
  $("#rec-out-label").textContent = `${isCur ? "本月" : mo.m + "月"}支出（元）`;
  $("#rec-in-label").textContent = `${isCur ? "本月" : mo.m + "月"}收入（元）`;
  setMoney($("#rec-today-out"), sum(store.records.filter((r) => r.date === TODAY), "expense"), "lg");
  $("#rec-month-out").innerHTML = moneyHTML(out);
  $("#rec-month-in").innerHTML = moneyHTML(inc);

  $$("#chip-row .chip[data-type]").forEach((c) => c.classList.toggle("active", c.dataset.type === view.typeFilter));
  const catChip = $("#chip-cat");
  if (view.catFilter && view.typeFilter !== "all") {
    catChip.innerHTML = catOf(view.typeFilter, view.catFilter).name + uiIcon("x");
    catChip.classList.remove("hidden");
  } else {
    catChip.classList.add("hidden");
    if (view.typeFilter === "all") view.catFilter = null;
  }

  const recs = filteredRecords();
  const listEl = $("#bill-list");
  $("#list-empty").classList.toggle("hidden", recs.length > 0);

  let html = "";
  if (view.sort === "time") {
    const groups = new Map();
    recs.forEach((r) => { if (!groups.has(r.date)) groups.set(r.date, []); groups.get(r.date).push(r); });
    let gi = 0;
    for (const [date, items] of groups) {
      const dOut = sum(items, "expense"), dIn = sum(items, "income");
      const parts = [];
      if (dOut) parts.push(`支 ${moneyHTML(dOut)}`);
      if (dIn) parts.push(`收 ${moneyHTML(dIn)}`);
      html += `<div class="day-group" style="animation-delay:${Math.min(gi++ * 40, 300)}ms">
        <div class="day-head"><b>${dayLabel(date)}</b><span class="day-sum">${parts.join(" · ")}</span></div>
        <div class="day-card">${items.map(billItemHTML).join("")}</div>
      </div>`;
    }
  } else if (recs.length) {
    html = `<div class="day-group"><div class="day-head"><b>按金额从高到低</b><span class="day-sum">${recs.length} 笔</span></div>
      <div class="day-card">${recs.map(billItemHTML).join("")}</div></div>`;
  }
  listEl.innerHTML = html;
  $$(".bill-swipe", listEl).forEach((wrap) => {
    const el = $(".bill-item", wrap);
    if (el.dataset.id === flashId) el.classList.add("flash");
    el.addEventListener("click", () => {
      if (wrap.classList.contains("open")) { closeSwipes(); return; }
      if (wrap.dataset.suppress) { delete wrap.dataset.suppress; return; }
      openDetail(el.dataset.id);
    });
    $(".sw-edit", wrap).addEventListener("click", () => {
      closeSwipes();
      const r = store.records.find((x) => x.id === wrap.dataset.id);
      if (r) openRecordSheet(r);
    });
    $(".sw-del", wrap).addEventListener("click", () => { closeSwipes(); deleteRecord(wrap.dataset.id); });
    attachSwipe(wrap);
  });
  flashId = null;
}

/* ---------- 详情 / 删除 ---------- */
let detailId = null;
function openDetail(id) {
  const r = store.records.find((x) => x.id === id);
  if (!r) return;
  detailId = id;
  const c = catOf(r.type, r.cat);
  $("#ds-icon").innerHTML = catIcon(c);
  $("#ds-catname").textContent = c.name;
  const amtEl = $("#ds-amount");
  amtEl.innerHTML = moneyHTML(r.amount, (r.type === "expense" ? "-" : "+") + "¥", "lg");
  amtEl.classList.toggle("in", r.type === "income");
  $("#ds-type").textContent = r.type === "expense" ? "支出" : "收入";
  $("#ds-date").textContent = dayLabel(r.date);
  $("#ds-note").textContent = r.note || "—";
  openSheet("detail-sheet");
}
$("#ds-close").addEventListener("click", () => closeSheets());
$("#ds-edit").addEventListener("click", () => {
  const r = store.records.find((x) => x.id === detailId);
  if (r) openRecordSheet(r);
});
$("#ds-delete").addEventListener("click", () => deleteRecord(detailId));
function deleteRecord(id) {
  const idx = store.records.findIndex((x) => x.id === id);
  if (idx < 0) return;
  const [removed] = store.records.splice(idx, 1);
  save(); closeSheets(); renderAll();
  toast(`已删除「${catOf(removed.type, removed.cat).name} ${store.privacy ? MASK : "¥" + fmt(removed.amount)}」`, () => {
    store.records.splice(Math.min(idx, store.records.length), 0, removed);
    save(); flashId = removed.id; renderAll(); toast("已恢复这笔账单");
  });
}
$("#ds-copy").addEventListener("click", () => {
  const r = store.records.find((x) => x.id === detailId);
  if (r) openRecordSheet(r, true);
});

/* ---------- 记账面板 ---------- */
const rs = { mode: "add", editId: null, type: "expense", cat: "food", amountStr: "0" };

function renderCatGrid() {
  $("#cat-grid").innerHTML = CATS[rs.type].map((c) => `
    <button class="cat-btn ${c.key === rs.cat ? "sel" : ""}" data-cat="${c.key}" style="--cat-c:${c.color}">
      <span class="ci" style="${c.key === rs.cat ? `background:${c.fill}` : ""}">${catIcon(c)}</span>
      <span>${c.name}</span>
    </button>`).join("");
  $$("#cat-grid .cat-btn").forEach((b) => b.addEventListener("click", () => {
    rs.cat = b.dataset.cat;
    renderCatGrid();
  }));
  renderSuggest();
}
function renderSuggest() {
  const seen = new Set(), notes = [];
  [...store.records].sort((a, b) => b.ts - a.ts).forEach((r) => {
    if (r.type === rs.type && r.cat === rs.cat && r.note && !seen.has(r.note)) { seen.add(r.note); notes.push(r.note); }
  });
  const el = $("#rs-suggest");
  el.classList.toggle("hidden", notes.length === 0);
  el.innerHTML = notes.slice(0, 4).map((n) => `<button type="button">${esc(n)}</button>`).join("");
  $$("button", el).forEach((b) => b.addEventListener("click", () => { $("#rs-note").value = b.textContent; }));
}
function renderDateChips() {
  const cur = $("#rs-date").value;
  $$("#rs-dates .date-chip").forEach((c) => {
    const d = new Date(NOW); d.setDate(d.getDate() - +c.dataset.d);
    c.classList.toggle("active", dstr(d) === cur);
  });
}
$$("#rs-dates .date-chip").forEach((c) => c.addEventListener("click", () => {
  const d = new Date(NOW); d.setDate(d.getDate() - +c.dataset.d);
  $("#rs-date").value = dstr(d);
  renderDateChips();
}));
$("#rs-date").addEventListener("change", renderDateChips);
function renderAmount() {
  $("#rs-amount").textContent = rs.amountStr;
  $("#k-done").classList.toggle("ready", parseFloat(rs.amountStr) > 0);
}
function openRecordSheet(editRec = null, asCopy = false) {
  rs.mode = editRec && !asCopy ? "edit" : "add";
  rs.editId = editRec && !asCopy ? editRec.id : null;
  rs.type = editRec ? editRec.type : "expense";
  rs.cat = editRec ? editRec.cat : CATS[rs.type][0].key;
  rs.amountStr = editRec ? String(editRec.amount / 100).replace(/\.0+$/, "") : "0";
  $("#rs-date").value = asCopy ? TODAY : (editRec ? editRec.date : TODAY);
  $("#rs-date").max = TODAY;
  $("#rs-note").value = editRec ? editRec.note || "" : "";
  $$("#type-seg .seg-btn").forEach((b) => b.classList.toggle("active", b.dataset.t === rs.type));
  $("#k-done").textContent = rs.mode === "edit" ? "保存" : "完成";
  renderCatGrid(); renderAmount(); renderDateChips();
  openSheet("record-sheet");
}
$("#fab-add").addEventListener("click", () => openRecordSheet());
$("#rs-close").addEventListener("click", () => closeSheets());
$$("#type-seg .seg-btn").forEach((b) => b.addEventListener("click", () => {
  if (rs.type === b.dataset.t) return;
  rs.type = b.dataset.t;
  rs.cat = CATS[rs.type][0].key;
  $$("#type-seg .seg-btn").forEach((x) => x.classList.toggle("active", x === b));
  renderCatGrid();
}));

$("#keypad").addEventListener("click", (e) => {
  const btn = e.target.closest("button");
  if (!btn) return;
  const k = btn.dataset.k;
  let s = rs.amountStr;
  if (/^\d$/.test(k)) {
    const [int, dec] = s.split(".");
    if (dec !== undefined) { if (dec.length < 2) s += k; }
    else if (int === "0") s = k;
    else if (int.length < 7) s += k;
  } else if (k === ".") {
    if (!s.includes(".")) s += ".";
  } else if (k === "del") {
    s = s.length > 1 ? s.slice(0, -1) : "0";
    if (s.endsWith(".")) s = s.slice(0, -1);
  } else if (k === "done" || k === "again") {
    commitRecord(k === "again");
    return;
  }
  rs.amountStr = s;
  renderAmount();
});

function commitRecord(keepOpen) {
  const val = parseFloat(rs.amountStr);
  if (!(val > 0)) {
    const ad = $(".amount-display");
    ad.classList.remove("shake"); void ad.offsetWidth; ad.classList.add("shake");
    toast("先输入金额哦");
    return;
  }
  const date = $("#rs-date").value || TODAY;
  const note = $("#rs-note").value.trim();
  const amount = Math.round(val * 100);
  if (rs.mode === "edit") {
    const r = store.records.find((x) => x.id === rs.editId);
    if (r) Object.assign(r, { type: rs.type, cat: rs.cat, amount, date, note });
    flashId = rs.editId;
    save(); jumpToMonth(date); closeSheets(); renderAll();
    toast("已保存修改");
    return;
  }
  const rec = { id: "r" + Date.now() + Math.floor(Math.random() * 1e4), type: rs.type, cat: rs.cat, amount, date, note, ts: Date.now() };
  store.records.push(rec);
  save(); flashId = rec.id; jumpToMonth(date);
  if (keepOpen) {
    rs.amountStr = "0"; $("#rs-note").value = "";
    renderAmount(); renderAll();
    toast(`已记 ${store.privacy ? MASK : "¥" + fmt(amount)} · 再记一笔`);
  } else {
    closeSheets(); renderAll();
    toast(`已记一笔 ${store.privacy ? MASK : "¥" + fmt(amount)}`);
  }
}
function jumpToMonth(date) {
  const [y, m] = date.split("-").map(Number);
  view.month = { y, m };
}

/* ---------- 面板拖拽关闭 ---------- */
$$(".sheet").forEach((sheet) => {
  const grab = $(".sheet-grab", sheet);
  let active = false, sy = 0, dy = 0, t0 = 0;
  grab.addEventListener("pointerdown", (e) => {
    active = true; sy = e.clientY; dy = 0; t0 = Date.now();
    sheet.classList.add("dragging");
    try { grab.setPointerCapture(e.pointerId); } catch (_) {}
  });
  grab.addEventListener("pointermove", (e) => {
    if (!active) return;
    dy = Math.max(0, e.clientY - sy);
    sheet.style.transform = `translateY(${dy}px)`;
  });
  const up = () => {
    if (!active) return;
    active = false;
    sheet.classList.remove("dragging");
    sheet.style.transform = "";
    const v = dy / Math.max(Date.now() - t0, 1);
    if (dy > 90 || v > 0.5) closeSheets();
  };
  grab.addEventListener("pointerup", up);
  grab.addEventListener("pointercancel", up);
});

/* ---------- 报表页 ---------- */
let chartSel = null;

function rptRange() {
  const r = view.rpt;
  if (r.mode === "week") {
    const s = r.weekStart, e = addDays(s, 6);
    return { start: dstr(s), end: dstr(e), s, e };
  }
  if (r.mode === "month") {
    const { y, m } = r.month;
    const dim = new Date(y, m, 0).getDate();
    return { start: `${y}-${pad(m)}-01`, end: `${y}-${pad(m)}-${pad(dim)}`, s: new Date(y, m - 1, 1), e: new Date(y, m - 1, dim) };
  }
  return { start: `${r.year}-01-01`, end: `${r.year}-12-31`, s: new Date(r.year, 0, 1), e: new Date(r.year, 11, 31) };
}
function rptLabel() {
  const r = view.rpt;
  if (r.mode === "week") {
    const { s, e } = rptRange();
    return `${s.getFullYear()}.${pad(s.getMonth() + 1)}.${pad(s.getDate())}~${pad(e.getMonth() + 1)}.${pad(e.getDate())}`;
  }
  if (r.mode === "month") return monthLabel(r.month);
  return `${r.year}年`;
}
function positionRptInk() {
  const act = $("#rpt-tabs .rpt-tab.active");
  if (!act) return;
  const ink = $("#rpt-ink");
  ink.style.left = act.offsetLeft + "px";
  ink.style.width = act.offsetWidth + "px";
}
$$("#rpt-tabs .rpt-tab").forEach((t) => t.addEventListener("click", () => {
  view.rpt.mode = t.dataset.rm;
  chartSel = null;
  $$("#rpt-tabs .rpt-tab").forEach((x) => x.classList.toggle("active", x === t));
  positionRptInk();
  renderReports();
}));
$$("#rpt-type button").forEach((b) => b.addEventListener("click", () => {
  view.rpt.type = b.dataset.rt;
  chartSel = null;
  $$("#rpt-type button").forEach((x) => x.classList.toggle("active", x === b));
  renderReports();
}));
function shiftRpt(delta) {
  const r = view.rpt;
  if (r.mode === "week") {
    const ns = addDays(r.weekStart, delta * 7);
    if (dstr(ns) > TODAY) { toast("还没到这一周哦"); return; }
    r.weekStart = ns;
  } else if (r.mode === "month") {
    let { y, m } = r.month;
    m += delta;
    if (m < 1) { m = 12; y--; }
    if (m > 12) { m = 1; y++; }
    if (y > CUR_MONTH.y || (y === CUR_MONTH.y && m > CUR_MONTH.m)) { toast("还没到这个月哦"); return; }
    r.month = { y, m };
  } else {
    if (r.year + delta > NOW.getFullYear()) { toast("还没到这一年哦"); return; }
    r.year += delta;
  }
  chartSel = null;
  renderReports();
}
$("#rpt-prev").addEventListener("click", () => shiftRpt(-1));
$("#rpt-next").addEventListener("click", () => shiftRpt(1));

function renderReports() {
  const r = view.rpt, type = r.type;
  const { start, end, s, e } = rptRange();
  $("#rpt-label").textContent = rptLabel();
  const recs = rangeRecords(start, end);
  const typed = recs.filter((x) => x.type === type);
  const total = typed.reduce((a, x) => a + x.amount, 0);
  const other = sum(recs, type === "expense" ? "income" : "expense");

  /* 上一期 */
  let prevRecs;
  if (r.mode === "week") prevRecs = rangeRecords(dstr(addDays(s, -7)), dstr(addDays(s, -1)));
  else if (r.mode === "month") {
    const pm = r.month.m === 1 ? { y: r.month.y - 1, m: 12 } : { y: r.month.y, m: r.month.m - 1 };
    prevRecs = monthRecords(pm);
  } else prevRecs = store.records.filter((x) => x.date.startsWith(String(r.year - 1)));
  const prevTotal = sum(prevRecs, type);
  const delta = total - prevTotal;

  /* 均摊除数 */
  let divisor, avgWord;
  if (r.mode === "week") {
    divisor = TODAY >= start && TODAY <= end ? Math.round((new Date(TODAY) - s) / 86400000) + 1 : 7;
    avgWord = "日均";
  } else if (r.mode === "month") {
    const isCur = r.month.y === CUR_MONTH.y && r.month.m === CUR_MONTH.m;
    divisor = isCur ? NOW.getDate() : new Date(r.month.y, r.month.m, 0).getDate();
    avgWord = "日均";
  } else {
    divisor = r.year === NOW.getFullYear() ? NOW.getMonth() + 1 : 12;
    avgWord = "月均";
  }

  const periodWord = r.mode === "week" ? "本周" : r.mode === "month" ? "本月" : "本年";
  const typeWord = type === "expense" ? "支出" : "收入";
  const cmpWord = r.mode === "week" ? "上周" : r.mode === "month" ? "上月" : "上年";
  $("#sg-total-label").textContent = `${periodWord}${typeWord}`;
  $("#sg-avg-label").textContent = `${avgWord}${typeWord}`;
  $("#sg-delta-label").textContent = `比${cmpWord}${typeWord}`;
  $("#rpt-total").innerHTML = moneyHTML(total, "¥");
  $("#rpt-avg").innerHTML = moneyHTML(Math.round(total / divisor), "¥");
  const dEl = $("#rpt-delta");
  if (store.privacy) {
    dEl.innerHTML = maskHTML();
    dEl.className = "sg-value";
  } else {
    dEl.textContent = (delta > 0 ? "+" : delta < 0 ? "-" : "") + "¥" + fmt(Math.abs(delta));
    const good = type === "expense" ? delta <= 0 : delta >= 0;
    dEl.className = "sg-value " + (delta === 0 ? "" : good ? "down" : "up");
  }
  const bal = sum(recs, "income") - sum(recs, "expense");
  const balEl = $("#rpt-balance");
  balEl.innerHTML = moneyHTML(bal, "¥");
  balEl.className = "sg-value" + (!store.privacy && bal < 0 ? " up" : "");

  /* 趋势（周/月折线图内已带日均虚线标注，仅年报柱状图在右上角补充月均） */
  $("#rpt-trend-title").textContent = `${periodWord}${typeWord}趋势`;
  $("#rpt-trend-sub").innerHTML = total && r.mode === "year" ? `${avgWord} ${moneyShortHTML(Math.round(total / divisor), "¥")}` : "";
  const trendEl = $("#rpt-trend");
  trendEl.classList.toggle("income-mode", type === "income");
  const color = type === "expense" ? "#16a394" : "#ef5b2e";
  if (!typed.length) {
    trendEl.innerHTML = `<div class="trend-empty"><div class="empty-art">${emptyArtSVG()}</div><p>${periodWord}还没有${typeWord}记录</p></div>`;
  } else if (r.mode === "year") {
    const monthly = Array.from({ length: 12 }, () => 0);
    typed.forEach((x) => { monthly[+x.date.slice(5, 7) - 1] += x.amount; });
    const max = Math.max(...monthly, 1);
    trendEl.innerHTML = `<div class="yr-wrap">${monthly.map((v, i) =>
      `<div class="yr-col" data-m="${i}" data-v="${v}"><div class="yr-bar" style="height:${Math.max((v / max) * 100, v ? 3 : 1.2)}%"></div><span class="yr-lab">${i + 1}月</span></div>`).join("")}</div><div class="lc-tip hidden"></div>`;
    const tip = $(".lc-tip", trendEl);
    $$(".yr-col", trendEl).forEach((col) => col.addEventListener("click", () => {
      const was = col.classList.contains("sel");
      $$(".yr-col", trendEl).forEach((c) => c.classList.remove("dim", "sel"));
      if (was) { tip.classList.add("hidden"); return; }
      col.classList.add("sel");
      $$(".yr-col", trendEl).forEach((c) => { if (c !== col) c.classList.add("dim"); });
      tip.innerHTML = `<span class="lc-dot" style="background:${color}"></span>${typeWord} <b>${moneyHTML(+col.dataset.v)}</b>`;
      tip.classList.remove("hidden");
      const cr = col.getBoundingClientRect(), er = trendEl.getBoundingClientRect();
      const bar = $(".yr-bar", col).getBoundingClientRect();
      tip.style.left = cr.left - er.left + cr.width / 2 + "px";
      tip.style.top = bar.top - er.top - 8 + "px";
      tip.style.transform = "translate(-50%, -100%)";
    }));
  } else {
    const days = Math.round((e - s) / 86400000) + 1;
    const vals = Array.from({ length: days }, () => 0);
    typed.forEach((x) => { vals[Math.round((new Date(x.date) - s) / 86400000)] += x.amount; });
    const labs = vals.map((_, i) => { const d = addDays(s, i); return `${pad(d.getMonth() + 1)}.${pad(d.getDate())}`; });
    let init = vals.indexOf(Math.max(...vals));
    if (TODAY >= start && TODAY <= end) init = Math.round((new Date(TODAY) - s) / 86400000);
    lineChart(trendEl, vals, labs, color, typeWord, init, total / divisor);
  }

  /* 分类占比：环图 + 图例 + 排行 */
  const ranked = rankByCat(typed);
  const donutRow = $("#rpt-donut-row");
  const rankEl = $("#rpt-rank");
  rankEl.closest(".card").classList.toggle("hidden", !ranked.length);
  if (!ranked.length) {
    donutRow.classList.add("hidden");
    rankEl.innerHTML = `<div class="rank-empty">这个${r.mode === "week" ? "周" : r.mode === "month" ? "月" : "年"}还没有${typeWord}记录</div>`;
    return;
  }
  donutRow.classList.remove("hidden");
  let donutRows = ranked;
  if (ranked.length > 6) {
    const restVal = ranked.slice(5).reduce((a, [, v]) => a + v, 0);
    donutRows = [...ranked.slice(0, 5), ["__rest", restVal]];
  }
  const C = 2 * Math.PI * 80;
  let arcs = `<circle cx="100" cy="100" r="80" fill="none" stroke="#f1efe9" stroke-width="26"/>`;
  let acc = 0;
  const gap = donutRows.length > 1 ? 2.5 : 0;
  donutRows.forEach(([key, val]) => {
    const c = key === "__rest" ? { name: "其他", color: "#8a8794" } : catOf(type, key);
    const len = Math.max((val / total) * C - gap, 0.5);
    arcs += `<circle class="seg-arc" data-key="${key === "__rest" ? "" : key}" cx="100" cy="100" r="80" fill="none" stroke="${c.color}" stroke-width="26"
      stroke-linecap="butt" stroke-dasharray="${len} ${C - len}" stroke-dashoffset="${-acc}"
      ${key === "__rest" ? 'style="pointer-events:none"' : ""}
      transform="rotate(-90 100 100)"><title>${c.name} ¥${money(val)}</title></circle>`;
    acc += (val / total) * C;
  });
  $("#rpt-donut").innerHTML = arcs;
  $$("#rpt-donut .seg-arc[data-key]:not([data-key=''])").forEach((a) => a.addEventListener("click", () => {
    chartSel = chartSel === a.dataset.key ? null : a.dataset.key;
    applyDonutSel();
  }));
  $("#donut-legend").innerHTML = donutRows.map(([key, val]) => {
    const c = key === "__rest" ? { name: "其他", color: "#8a8794" } : catOf(type, key);
    return `<span class="dl-item"><i style="background:${c.color}"></i>${c.name}<b>${((val / total) * 100).toFixed(1)}%</b></span>`;
  }).join("");

  rankEl.innerHTML = ranked.map(([key, val]) => {
    const c = catOf(type, key);
    const pct = (val / total) * 100;
    return `<button class="rank-item" data-cat="${key}">
      <span class="ri-icon">${catIcon(c)}</span>
      <span class="ri-main">
        <span class="ri-top"><b>${c.name}</b><span class="ri-amt">${moneyHTML(val, "¥")}</span></span>
        <span class="ri-bar"><span class="ri-fill" style="width:${pct}%;background:${c.color}"></span></span>
      </span>
      <span class="ri-pct">${pct.toFixed(1)}%</span>
    </button>`;
  }).join("");
  $$(".rank-item", rankEl).forEach((el) => el.addEventListener("click", () => {
    const mo = r.mode === "month" ? r.month
      : r.mode === "week" ? { y: e.getFullYear(), m: e.getMonth() + 1 }
      : { y: r.year, m: r.year === NOW.getFullYear() ? NOW.getMonth() + 1 : 12 };
    drillToRecords(type, el.dataset.cat, mo);
  }));
  applyDonutSel();
}

function applyDonutSel() {
  const svg = $("#rpt-donut");
  svg.classList.toggle("has-sel", !!chartSel);
  $$(".seg-arc", svg).forEach((a) => a.classList.toggle("sel", a.dataset.key === chartSel));
  $$("#rpt-rank .rank-item").forEach((x) => x.classList.toggle("sel", x.dataset.cat === chartSel));
  const { start, end } = rptRange();
  const type = view.rpt.type;
  const recs = rangeRecords(start, end).filter((x) => x.type === type);
  const total = recs.reduce((a, x) => a + x.amount, 0);
  if (chartSel) {
    const val = recs.filter((x) => x.cat === chartSel).reduce((a, x) => a + x.amount, 0);
    $("#donut-label").textContent = catOf(type, chartSel).name;
    $("#donut-total").innerHTML = moneyShortHTML(val, "¥");
    $("#donut-count").textContent = total ? ((val / total) * 100).toFixed(1) + "% · 再点取消" : "";
  } else {
    $("#donut-label").textContent = type === "expense" ? "总支出" : "总收入";
    $("#donut-total").innerHTML = moneyShortHTML(total, "¥");
    $("#donut-count").textContent = recs.length + " 笔";
  }
}

/* ---------- 预算 ---------- */
function renderBudget() {
  $("#budget-month-label").textContent = monthLabel(CUR_MONTH);
  const spent = sum(monthRecords(CUR_MONTH), "expense");
  const total = store.budgets.total || 0;
  const remain = total - spent;
  const pct = total > 0 ? spent / total : 0;
  const daysLeft = new Date(CUR_MONTH.y, CUR_MONTH.m, 0).getDate() - NOW.getDate() + 1;

  const R = 66, C = 2 * Math.PI * R;
  const shown = Math.min(pct, 1);
  const color = pct >= 1 ? "#e5484d" : pct >= 0.75 ? "#e9932f" : "#2fa47a";
  $("#budget-ring").innerHTML = `
    <circle cx="80" cy="80" r="${R}" fill="none" stroke="#f1efe9" stroke-width="15"/>
    <circle class="ring-fg" cx="80" cy="80" r="${R}" fill="none" stroke="${color}" stroke-width="15"
      stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - shown)}" transform="rotate(-90 80 80)"/>`;
  const remEl = $("#budget-remain");
  remEl.innerHTML = moneyShortHTML(Math.abs(remain), remain < 0 ? "-¥" : "¥");
  remEl.classList.toggle("over", !store.privacy && remain < 0);
  $("#budget-total").innerHTML = total ? moneyHTML(total, "¥") : "未设置";
  $("#budget-spent").innerHTML = moneyHTML(spent, "¥");
  $("#budget-daily").innerHTML = total ? (remain > 0 ? moneyHTML(Math.floor(remain / daysLeft), "¥") : (store.privacy ? maskHTML() : "¥0.00")) : "—";
  $("#budget-alert").classList.toggle("hidden", !(total && pct >= 1));

  const dim = new Date(CUR_MONTH.y, CUR_MONTH.m, 0).getDate();
  const timePct = NOW.getDate() / dim;
  $("#pace-time").style.width = (timePct * 100).toFixed(1) + "%";
  $("#pace-spend").style.width = (Math.min(pct, 1) * 100).toFixed(1) + "%";
  $("#pace-spend").style.background = pct >= 1 ? "var(--danger)" : pct > timePct + 0.1 ? "var(--warn)" : "var(--peach-2)";
  $("#pace-time-pct").textContent = Math.round(timePct * 100) + "%";
  $("#pace-spend-pct").textContent = Math.round(pct * 100) + "%";
  const verdict = $("#pace-verdict");
  if (!total) { verdict.textContent = "设置总预算后开始跟踪节奏"; verdict.className = "pace-verdict"; }
  else if (pct >= 1) { verdict.textContent = "已超支，先暂停非必要支出"; verdict.className = "pace-verdict over"; }
  else if (pct > timePct + 0.1) { verdict.textContent = "支出快于时间进度，稍微放慢"; verdict.className = "pace-verdict fast"; }
  else { verdict.textContent = "支出节奏健康，保持"; verdict.className = "pace-verdict ok"; }

  const catSpent = new Map();
  monthRecords(CUR_MONTH).filter((r) => r.type === "expense").forEach((r) => catSpent.set(r.cat, (catSpent.get(r.cat) || 0) + r.amount));
  const cats = [...CATS.expense].sort((a, b) => {
    const ba = store.budgets.cats[a.key] || 0, bb = store.budgets.cats[b.key] || 0;
    return (bb > 0) - (ba > 0) || bb - ba;
  });
  const alloc = Object.values(store.budgets.cats).reduce((a, v) => a + v, 0);
  $("#cat-alloc-sub").innerHTML = total ? `已分配 ${moneyShortHTML(alloc, "¥")} / 总 ${moneyShortHTML(total, "¥")} · 点击设置` : "点击设置";
  $("#cat-budget-list").innerHTML = cats.map((c) => {
    const b = store.budgets.cats[c.key] || 0;
    const sp = catSpent.get(c.key) || 0;
    let right;
    if (b > 0) {
      const p = Math.min(sp / b, 1);
      const over = sp > b;
      const barColor = over ? "#e5484d" : p >= 0.75 ? "#e9932f" : c.color;
      right = `<span class="cb-top"><b>${c.name}</b><span class="cb-nums ${over ? "over" : ""}"><b>${moneyShortHTML(sp, "¥")}</b> / ${moneyShortHTML(b)}${over ? " · 超支" : ""}</span></span>
        <span class="cb-bar"><span class="cb-fill" style="width:${p * 100}%;background:${barColor}"></span></span>`;
    } else {
      right = `<span class="cb-top"><b>${c.name}</b><span class="cb-unset">${sp ? `已花 ${moneyShortHTML(sp, "¥")} · ` : ""}未设置</span></span>
        <span class="cb-bar"><span class="cb-fill" style="width:0%"></span></span>`;
    }
    return `<button class="cb-item" data-cat="${c.key}">
      <span class="ri-icon">${catIcon(c)}</span>
      <span class="cb-main">${right}</span>
      <span class="mi-arrow" data-icon="chevron-right" aria-hidden="true">${uiIcon("chevron-right")}</span>
    </button>`;
  }).join("");
  $$("#cat-budget-list .cb-item").forEach((el) => el.addEventListener("click", () => openBudgetSheet(el.dataset.cat)));
}

/* ---------- 预算编辑 ---------- */
let budgetTarget = "total";
function openBudgetSheet(target) {
  budgetTarget = target;
  const cur = target === "total" ? store.budgets.total : store.budgets.cats[target];
  $("#bs-title").textContent = target === "total" ? "设置月度总预算" : `设置「${catOf("expense", target).name}」预算`;
  $("#bs-input").value = cur ? cur / 100 : "";
  openSheet("budget-sheet");
  setTimeout(() => $("#bs-input").focus(), 350);
}
$("#edit-total-budget").addEventListener("click", () => openBudgetSheet("total"));
$("#bs-close").addEventListener("click", () => closeSheets());
$$("#bs-quick button").forEach((b) => b.addEventListener("click", () => { $("#bs-input").value = b.dataset.q; }));
$("#bs-save").addEventListener("click", () => {
  const v = Math.max(0, Math.round((parseFloat($("#bs-input").value) || 0) * 100));
  if (budgetTarget === "total") store.budgets.total = v;
  else if (v > 0) store.budgets.cats[budgetTarget] = v;
  else delete store.budgets.cats[budgetTarget];
  save(); closeSheets(); renderBudget(); renderHome();
  toast(v ? "预算已更新" : "已取消该项预算");
});

/* ---------- 我的 ---------- */
function renderMe() {
  const recs = store.records;
  const days = new Set(recs.map((r) => r.date)).size;
  const months = new Set(recs.map((r) => r.date.slice(0, 7))).size;
  $("#me-days").textContent = `已坚持记账 ${days} 天`;
  $("#me-count").textContent = recs.length;
  $("#me-months").textContent = months;
  $("#me-total-out").innerHTML = moneyShortHTML(sum(recs, "expense"), "¥");
  renderHeatmap();
}

function renderHeatmap() {
  const counts = new Map();
  store.records.forEach((r) => counts.set(r.date, (counts.get(r.date) || 0) + 1));
  const mon = mondayOf(NOW);
  const start = addDays(mon, -11 * 7);
  let html = "";
  for (let w = 0; w < 12; w++) {
    html += '<div class="heat-col">';
    for (let d = 0; d < 7; d++) {
      const dt = addDays(start, w * 7 + d);
      const ds = dstr(dt);
      if (ds > TODAY) { html += '<span class="heat-cell future"></span>'; continue; }
      const n = counts.get(ds) || 0;
      const lv = n === 0 ? 0 : n === 1 ? 1 : n === 2 ? 2 : n <= 4 ? 3 : 4;
      html += `<span class="heat-cell h${lv}" data-date="${ds}" title="${dt.getMonth() + 1}/${dt.getDate()} · ${n} 笔" role="button" tabindex="0" aria-label="${dt.getMonth() + 1}月${dt.getDate()}日 ${n} 笔"></span>`;
    }
    html += "</div>";
  }
  const grid = $("#heat-grid");
  grid.innerHTML = html;
  $$(".heat-cell[data-date]", grid).forEach((cell) => {
    const go = () => {
      const [y, m] = cell.dataset.date.split("-").map(Number);
      view.month = { y, m };
      switchTab("records"); renderRecords();
      $("#screen-records").scrollTop = 0;
    };
    cell.addEventListener("click", go);
    cell.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } });
  });
}

/* ---------- 数据管理 ---------- */
function exportCSV() {
  if (!store.records.length) { toast("暂无账单可导出"); return; }
  const rows = [["日期", "类型", "分类", "金额(元)", "备注"]];
  [...store.records].sort((a, b) => a.date.localeCompare(b.date) || a.ts - b.ts)
    .forEach((r) => rows.push([r.date, r.type === "expense" ? "支出" : "收入", catOf(r.type, r.cat).name, (r.amount / 100).toFixed(2), r.note || ""]));
  const csv = "﻿" + rows.map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(",")).join("\r\n");
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url; a.download = `简账账单_${TODAY}.csv`;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 3000);
  toast(`已导出 ${store.records.length} 笔账单`);
}
$("#menu-budget").addEventListener("click", openBudgetPage);
$("#menu-export").addEventListener("click", exportCSV);
$("#menu-manual").addEventListener("click", () => openSheet("help-sheet"));
$("#menu-reseed").addEventListener("click", () => askConfirm(
  "恢复示例数据", "将丢弃当前所有账单与预算，恢复为演示数据。确定继续吗？",
  () => { store = defaultStore(); save(); view.month = { ...CUR_MONTH }; syncEyeIcons(); renderAll(); toast("已恢复示例数据"); }
));
$("#menu-clear").addEventListener("click", () => askConfirm(
  "清空所有数据", "将永久删除全部账单与预算设置，此操作无法撤销。确定清空吗？",
  () => { store = { records: [], budgets: { total: 0, cats: {} }, privacy: store.privacy }; save(); renderAll(); toast("已清空，从第一笔开始吧"); }
));
$("#menu-about").addEventListener("click", () => toast("简账 v0.3 · 设计规范 2.0 · 数据仅保存在本机浏览器", null, 3600));

/* ---------- 启动 ---------- */
function renderAll() {
  renderHome(); renderRecords(); renderReports(); renderBudget(); renderMe();
}
$$("[data-icon]").forEach((el) => { el.innerHTML = uiIcon(el.dataset.icon); });
$$("[data-cat-icon]").forEach((el) => { el.innerHTML = catIconSVG(el.dataset.catIcon, el.dataset.s, el.dataset.f); });
$$(".hh-avatar, .me-avatar").forEach((el, index) => { el.innerHTML = ledgerAvatarSVG(`ledger-${index}`); });
$$("[data-empty-art]").forEach((el) => { el.innerHTML = emptyArtSVG(); });
load();
syncEyeIcons();
renderAll();
positionRptInk();
window.addEventListener("resize", positionRptInk);
