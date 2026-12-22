// 唯一时序与布局来源：18 秒、三幕纸艺桌面。
// 竖版画布保留上下黑边，实际画面位于中间 1080×608 横带。
export const DURATION = 18.0;
export const FPS = 12;
export const BAND = { W: 1080, H: 608 };
export const FRAME = { W: 1080, H: 1920 };

export const SCENES = [
  { id: "s1", t0: 0.0, t1: 5.2 },
  { id: "s2", t0: 5.2, t1: 11.8 },
  { id: "s3", t0: 11.8, t1: 18.0 },
];

// 所有纸质界面共用 1400×800 设计坐标，再映射到 Three.js 平面。
export const UI = { W: 1400, H: 800, WORLD_W: 6.5, Y: 1.30, Z: -0.50 };

export const T = {
  shell1: 0.20,
  query: 0.95,
  find: 1.85,
  cards1: [2.25, 2.75, 3.25],
  count1: 4.05,
  shell2: 5.35,
  companies: [5.60, 5.88, 6.16],
  companyPick: 6.90,
  resumes: [7.30, 7.60, 7.90],
  resumePick: 8.60,
  passes: [9.25, 9.65],
  filtered: 10.45,
  shell3: 11.95,
  kpis: [12.35, 12.85, 13.35, 13.85],
  charts: [14.35, 14.90, 15.30],
  refresh: 15.85,
  done: 16.20,
  spot: [16.10, 17.55],
};

// 每幕只做缓慢视差，幕间硬切。
export const SHOTS = [
  { t: 0.00, y: 1.28, dist: 7.50, elev: 4.2, azim: -1.0 },
  { t: 5.18, y: 1.28, dist: 7.38, elev: 3.8, azim: 0.5 },
  { t: 5.20, y: 1.28, dist: 7.58, elev: 4.0, azim: 0.7 },
  { t: 11.78, y: 1.28, dist: 7.46, elev: 3.6, azim: -0.5 },
  { t: 11.80, y: 1.28, dist: 7.52, elev: 3.8, azim: -0.6 },
  { t: 18.00, y: 1.28, dist: 7.34, elev: 3.4, azim: 0.5 },
];

// 鼠标位置使用界面像素坐标，由 scene.js 统一映射到纸面。
export const CURSOR = [
  { sc: "s1", t: 0.80, px: 700, py: 176, dur: 0.30 },
  { sc: "s1", t: 1.10, px: 700, py: 176, click: true, dur: 0.20 },
  { sc: "s1", t: 1.85, px: 1210, py: 176, click: true, dur: 0.36 },
  { sc: "s1", t: 2.20, px: 1310, py: 110, dur: 0.28 },
  { sc: "s2", t: 6.45, px: 490, py: 360, dur: 0.30 },
  { sc: "s2", t: 6.90, px: 490, py: 510, click: true, dur: 0.30 },
  { sc: "s2", t: 8.60, px: 1030, py: 255, click: true, dur: 0.50 },
  { sc: "s2", t: 10.45, px: 1120, py: 185, click: true, dur: 0.40 },
  { sc: "s3", t: 12.05, px: 1150, py: 149, click: true, dur: 0.25 },
  { sc: "s3", t: 15.85, px: 1300, py: 149, click: true, dur: 0.35 },
  { sc: "s3", t: 16.20, px: 730, py: 72, click: true, dur: 0.30 },
];
export const CLICKS = CURSOR.filter((c) => c.click);

export const CAPS = [
  { t0: 0.20, t1: 1.80, s: "输入岗位方向，开始找简历" },
  { t0: 1.90, t1: 4.00, s: "匹配结果，一张张落到工作台" },
  { t0: 4.05, t1: 5.15, s: "找到 24 份，打开就能查看" },
  { t0: 5.35, t1: 7.25, s: "先筛公司：名单、行业与投递状态" },
  { t0: 7.30, t1: 9.10, s: "再筛简历：学历、经验与技能" },
  { t0: 9.15, t1: 11.70, s: "公司和简历，筛到同一批机会" },
  { t0: 11.95, t1: 14.20, s: "岗位、企业、采集、简历，一屏汇总" },
  { t0: 14.25, t1: 16.10, s: "行业、渠道、城市分布，直接对比" },
  { t0: 16.20, t1: 18.00, s: "看清统计数据，再决定下一步" },
];

export const NAV = ["主页", "简历管理", "职位统计", "职位管理", "企业管理", "行业汇总"];

export const CANDIDATES = [
  { name: "林知远", role: "AI 应用工程师", meta: "本科 · 3–5年", skills: "Python · FastAPI · RAG", score: "匹配 92%", status: "待跟进" },
  { name: "陈序", role: "Python 工程师", meta: "本科 · 3–5年", skills: "Python · SQL · 数据可视化", score: "匹配 88%", status: "已投递" },
  { name: "周晴", role: "数据分析师", meta: "硕士 · 1年以内", skills: "SQL · Tableau · 统计分析", score: "匹配 76%", status: "未读" },
];

export const COMPANIES = [
  { name: "示例科技", note: "人工智能 · 上海", mark: "已投递" },
  { name: "云图智能", note: "企业服务 · 北京", mark: "12 份简历" },
  { name: "星海实验室", note: "智能制造 · 深圳", mark: "忽略企业" },
];

export const KPIS = [
  { label: "命中岗位", value: "1,286", note: "近30天新建岗位" },
  { label: "登记企业", value: "326", note: "范围内新增 48 家" },
  { label: "今日采集", value: "80 / 100", note: "剩余 20 条" },
  { label: "简历", value: "24", note: "已投递 12 份" },
];

export const CHARTS = {
  industry: [
    { label: "人工智能", value: "42%", ratio: 0.92 },
    { label: "企业服务", value: "31%", ratio: 0.68 },
    { label: "智能制造", value: "24%", ratio: 0.53 },
  ],
  channels: [
    { label: "BOSS直聘", value: "38%", ratio: 0.90 },
    { label: "猎聘", value: "27%", ratio: 0.64 },
    { label: "智联招聘", value: "21%", ratio: 0.50 },
    { label: "前程无忧", value: "14%", ratio: 0.34 },
  ],
  cities: [
    { label: "上海", value: "32%", ratio: 0.90 },
    { label: "北京", value: "25%", ratio: 0.70 },
    { label: "深圳", value: "18%", ratio: 0.50 },
    { label: "杭州", value: "15%", ratio: 0.40 },
    { label: "成都", value: "10%", ratio: 0.28 },
  ],
};

export const S = {
  brand: "简历工具",
  demo: "虚构简历 · 演示数据",
  searchTitle: "简历管理",
  searchHint: "按岗位、技能或公司查找",
  query: "AI 应用工程师",
  find: "找简历",
  result: "简历结果",
  count1: "找到 24 份",
  filterTitle: "筛选公司和简历",
  companyFilter: "公司筛选",
  companyHint: "企业管理 · 名单与投递状态",
  resumeFilter: "简历筛选",
  resumeHint: "按学历、经验与技能组合筛选",
  allCompanies: "全部企业",
  hired: "已投递",
  ignored: "忽略企业",
  bachelor: "本科",
  experience: "3–5年",
  python: "Python",
  pass: "匹配",
  filtered: "已筛出 2 份",
  dashboard: "数据概览",
  dashboardHint: "岗位命中、企业登记与采集情况",
  allChannels: "全部渠道",
  range: "近30天",
  refresh: "刷新",
  industry: "行业 Top3",
  channels: "渠道分布",
  cities: "城市分布 Top5",
  done: "数据已汇总",
};

const STRINGS = JSON.stringify({ S, CAPS, NAV, CANDIDATES, COMPANIES, KPIS, CHARTS });
export const TEXT = [...new Set([...STRINGS, "0123456789 .,:;/()·→≠%+-–@#"])].join("");
