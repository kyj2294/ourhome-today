// 비즈니스모델 설계 프로젝트 발표 초안 (예시 덱 '범인은 언제나 데이터였다' 스타일)
// 실행: NODE_PATH=<pptxgenjs가 설치된 node_modules> APPLY_THEME=<pptx 스킬>/scripts/apply_theme.js node build_deck.js
// 출력: 같은 폴더의 카카오톡_우리집오늘_발표초안.pptx
// 내용 근거: docs/HANDOFF_발표자료.md (브랜치 claude/eager-darwin-2w1rjg)
// 이미지: images/ (앱 화면은 직접 캡처, 사진은 Wikimedia Commons 자유 이용 사진 · 출처는 슬라이드와 참고문헌에 표기)

const fs = require("fs");
const path = require("path");
const pptxgen = require("pptxgenjs");
const { applyTheme } = require(process.env.APPLY_THEME || "./apply_theme.js");

const OUT = path.join(__dirname, "카카오톡_우리집오늘_발표초안.pptx");
const IMG = (f) => path.join(__dirname, "images", f);
const CHECK = "[확인 필요]";

const THEME = {
  name: "우리집 오늘",
  headFontFace: "Noto Sans KR",
  bodyFontFace: "Noto Sans KR",
  colors: {
    dk1: "1A1A1A", lt1: "FFFFFF", dk2: "2A2A2A", lt2: "F6F5F3",
    accent1: "FF5A5A", accent2: "C93434", accent3: "FFF1F0",
    accent4: "6E6964", accent5: "E4E1DC", accent6: "9A958F",
    hlink: "C93434", folHlink: "6E6964",
  },
};
const HEAVY = "Noto Sans KR Black"; // 제목 900
const LIGHT = "Noto Sans KR Light"; // 큰 숫자·인용
const HL = "FF5A5A"; // 형광펜(코랄) — highlight는 hex만 받는다

const pres = new pptxgen();
pres.layout = "LAYOUT_WIDE";
pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
pres.title = "카카오톡은 왜 가족을 불편하게 만들었나";
pres.subject = "비즈니스모델 설계 프로젝트 발표";
const C = pres.SchemeColor;
const W = 13.333, H = 7.5, MX = 0.7, CW = W - MX * 2;

// ---------- 레이아웃 ----------
pres.defineSlideMaster({
  title: "LIGHT",
  background: { color: C.background2 },
  objects: [
    { placeholder: { options: { name: "title", type: "title", x: MX, y: 0.55, w: CW, h: 1.0, fontSize: 30, fontFace: HEAVY, color: C.text1, align: "left", valign: "top", margin: 0 }, text: "" } },
    { placeholder: { options: { name: "sub", type: "body", x: MX, y: 1.5, w: CW, h: 0.4, fontSize: 14, color: C.accent4, align: "left", valign: "top", margin: 0 }, text: "" } },
    { placeholder: { options: { name: "source", type: "body", x: MX, y: 7.0, w: 10.8, h: 0.28, fontSize: 9, color: C.accent6, align: "left", valign: "middle", margin: 0 }, text: "" } },
  ],
  slideNumber: { x: W - MX - 0.5, y: 7.0, w: 0.5, h: 0.28, fontSize: 9, color: C.accent6, align: "right" },
});
pres.defineSlideMaster({
  title: "DARK",
  background: { color: C.text1 },
  objects: [],
  slideNumber: { x: W - MX - 0.5, y: 7.0, w: 0.5, h: 0.28, fontSize: 9, color: C.accent4, align: "right" },
});

// ---------- 도우미 ----------
// "[확인 필요]"·"(가정)"은 진한 코랄 굵게, {{…}}는 코랄 형광펜
function runs(str, base = {}) {
  const onDark = !!base.onDark;
  const b = { ...base };
  delete b.onDark;
  const parts = String(str).split(/(\[확인 필요[^\]]*\]|\(가정\)|\{\{[^}]*\}\})/g).filter((s) => s !== "");
  return parts.map((p) => {
    if (/^\[확인 필요|^\(가정\)$/.test(p)) return { text: p, options: { ...b, bold: true, color: onDark ? C.accent1 : C.accent2 } };
    if (/^\{\{/.test(p)) return { text: p.slice(2, -2), options: { ...b, highlight: HL, color: C.text1 } };
    return { text: p, options: { ...b } };
  });
}
function lines(arr, base = {}) {
  const out = [];
  arr.forEach((l, i) => {
    const item = typeof l === "string" ? { t: l } : l;
    const r = runs(item.t, { ...base, ...(item.o || {}) });
    if (i < arr.length - 1) r[r.length - 1].options.breakLine = true;
    out.push(...r);
  });
  return out;
}
function T(s, str, x, y, w, h, o = {}) {
  const base = { onDark: !!o.onDark };
  const content = Array.isArray(str) ? lines(str, base) : runs(str, base);
  s.addText(content, {
    x, y, w, h, isTextBox: true, margin: 0,
    fontSize: o.size || 15, bold: !!o.bold, fontFace: o.face, color: o.color || C.text1,
    align: o.align || "left", valign: o.valign || "top",
    paraSpaceAfter: o.psa || 0, lineSpacingMultiple: o.lsm || 1.15, objectName: o.name, wrap: o.wrap === false ? false : true,
  });
}
function hline(s, x, y, w, color, pt = 0.75) {
  s.addShape(pres.shapes.LINE, { x, y, w, h: 0, line: { color: color || C.accent5, width: pt } });
}
function vline(s, x, y, h, color, pt = 0.75) {
  s.addShape(pres.shapes.LINE, { x, y, w: 0, h, line: { color: color || C.accent5, width: pt } });
}
function box(s, x, y, w, h, o = {}) {
  s.addShape(o.round === false ? pres.shapes.RECTANGLE : pres.shapes.ROUNDED_RECTANGLE, {
    x, y, w, h, rectRadius: o.round === false ? undefined : (o.r ?? 0.1),
    fill: o.fill ? { color: o.fill, transparency: o.transp || 0 } : { type: "none" },
    line: o.line ? { color: o.line, width: o.lineW || 0.75, dashType: o.dash || "solid" } : { type: "none" },
    objectName: o.name,
  });
}
function harrow(s, x1, x2, y, color, width = 1.5, label, labelColor, below = false) {
  const left = Math.min(x1, x2), w = Math.abs(x2 - x1);
  s.addShape(pres.shapes.LINE, { x: left, y, w, h: 0, line: x2 > x1 ? { color, width, endArrowType: "triangle" } : { color, width, beginArrowType: "triangle" } });
  if (label) T(s, label, left, below ? y + 0.06 : y - 0.34, w, 0.28, { size: 11, bold: true, color: labelColor || color, align: "center", valign: below ? "top" : "bottom" });
}
const has = (f) => fs.existsSync(IMG(f));
// 이미지가 없으면 자리 표시 상자를 그린다
function pic(s, file, x, y, w, h, o = {}) {
  if (has(file)) {
    s.addImage({ path: IMG(file), x, y, w, h, sizing: o.cover ? { type: "cover", w, h } : undefined, altText: o.alt || file });
  } else {
    box(s, x, y, w, h, { fill: o.dark ? C.text2 : C.accent5, line: C.accent6, dash: "dash", r: 0.06 });
    T(s, `[이미지] ${o.alt || file}`, x + 0.2, y, w - 0.4, h, { size: 12, color: C.accent4, align: "center", valign: "middle" });
  }
}
// 휴대폰 틀 안에 앱 화면
function phone(s, file, x, y, h, alt) {
  const w = h * (780 / 1688);
  const pad = 0.07;
  box(s, x - pad, y - pad, w + pad * 2, h + pad * 2, { fill: C.text1, r: 0.18, name: `휴대폰 ${alt}` });
  pic(s, file, x, y, w, h, { alt });
  return w + pad * 2;
}
// 사진 배경 + 어두운 막
function photoBg(s, file, transp, alt) {
  pic(s, file, 0, 0, W, H, { cover: true, alt, dark: true });
  box(s, 0, 0, W, H, { fill: C.text1, transp, round: false, name: "어두운 막" });
}
// 장 표지: 배경에 희미한 반복 문구
function divider(section, part, bgWord, title, sub, notes) {
  const s = pres.addSlide({ masterName: "DARK", sectionTitle: section });
  const row = Array(3).fill(bgWord).join("   ");
  [0.25, 1.35, 5.0, 6.1].forEach((y, i) => T(s, row, -0.5 - (i % 2) * 1.6, y, W + 1.5, 1.1, { size: 54, face: HEAVY, color: C.text2, valign: "middle", wrap: false }));
  T(s, part, MX, 2.75, CW, 0.35, { size: 12, color: C.accent6, align: "center" });
  T(s, title, MX, 3.15, CW, 0.9, { size: 40, face: HEAVY, color: C.background1, align: "center", valign: "middle" });
  T(s, sub, MX, 4.1, CW, 0.4, { size: 15, color: C.accent6, align: "center" });
  s.addNotes(notes);
  return s;
}
function light(section, title, sub, source, notes) {
  const s = pres.addSlide({ masterName: "LIGHT", sectionTitle: section });
  s.addText(runs(title), { placeholder: "title" });
  if (sub) s.addText(runs(sub), { placeholder: "sub" });
  if (source) s.addText(runs(source), { placeholder: "source" });
  if (notes) s.addNotes(notes);
  return s;
}
function dark(section, notes) {
  const s = pres.addSlide({ masterName: "DARK", sectionTitle: section });
  if (notes) s.addNotes(notes);
  return s;
}
function source(s, str) {
  T(s, str, MX, 7.0, 10.8, 0.28, { size: 9, color: C.accent6, onDark: true });
}
// 표: 검정 머리줄 + 가는 가로선
function table(s, head, rows, x, y, w, colW, o = {}) {
  const line = { type: "solid", pt: 0.75, color: THEME.colors.accent5 };
  const none = { type: "none" };
  const hcell = (t, i) => ({ text: t, options: { bold: true, color: C.background1, fill: { color: o.hotCol === i ? C.accent1 : C.text1 }, fontSize: o.size || 15, valign: "middle", border: [none, none, none, none] } });
  const cell = (t, i, last) => ({
    text: runs(t, {}), options: {
      fontSize: o.size || 15, bold: i === 0 || o.boldCol === i, color: o.hotCol === i ? C.accent2 : C.text1,
      fill: { color: i === 0 ? C.background2 : C.background1 }, valign: "middle", border: [none, none, last ? none : line, none],
    },
  });
  s.addTable([head.map(hcell), ...rows.map((r, ri) => r.map((t, i) => cell(t, i, ri === rows.length - 1)))], {
    x, y, w, colW, rowH: o.rowH, margin: [0, 0.2, 0, 0.2],
  });
}
// 돈의 흐름 구조도 — 6·10·18번이 같은 틀
function moneyFlow(s, cfg) {
  const top = 2.2, bottom = 6.3, Hh = bottom - top;
  const nodeW = 2.75, cX = 5.3, cW = 2.75, rX = W - MX - nodeW, lX = MX;
  box(s, cX, top, cW, Hh, { fill: C.text1, name: "플랫폼" });
  if (cfg.center.logo && has(cfg.center.logo)) s.addImage({ path: IMG(cfg.center.logo), x: cX + cW / 2 - 0.35, y: top + Hh / 2 - 1.4, w: 0.7, h: 0.7, altText: "카카오톡 로고" });
  T(s, cfg.center.t, cX + 0.15, top + Hh / 2 - 0.55, cW - 0.3, 0.55, { size: 22, face: HEAVY, color: C.background1, align: "center", valign: "middle" });
  T(s, cfg.center.s, cX + 0.15, top + Hh / 2 + 0.05, cW - 0.3, 0.8, { size: 13, color: C.accent6, align: "center" });
  const lg = 0.3, lh = (Hh - lg * (cfg.left.length - 1)) / cfg.left.length;
  cfg.left.forEach((n, i) => {
    const y = top + i * (lh + lg);
    box(s, lX, y, nodeW, lh, { fill: C.background1, line: C.accent5, name: `이용자 ${i + 1}` });
    T(s, n.t, lX + 0.2, y + lh / 2 - 0.5, nodeW - 0.4, 0.45, { size: 18, face: HEAVY, align: "center", valign: "bottom" });
    T(s, n.s, lX + 0.2, y + lh / 2 + 0.03, nodeW - 0.4, 0.55, { size: 12, color: C.accent4, align: "center" });
    harrow(s, lX + nodeW + 0.08, cX - 0.08, y + lh / 2 - 0.3, n.inColor || C.accent6, n.inWidth || 1.5, n.inLabel, n.inLabelColor || C.accent4);
    harrow(s, cX - 0.08, lX + nodeW + 0.08, y + lh / 2 + 0.36, C.accent6, 1.5, n.outLabel, C.accent4, true);
  });
  const rg = 0.22, rh = (Hh - rg * (cfg.right.length - 1)) / cfg.right.length;
  cfg.right.forEach((n, i) => {
    const y = top + i * (rh + rg);
    box(s, rX, y, nodeW, rh, {
      fill: n.hot ? C.accent3 : n.ghost ? undefined : C.background1,
      line: n.hot ? C.accent1 : n.ghost ? C.accent6 : C.accent5, dash: n.ghost ? "dash" : "solid", lineW: n.hot ? 1.5 : 0.75, name: `수익원 ${i + 1}`,
    });
    T(s, n.t, rX + 0.2, y + 0.08, nodeW - 0.4, rh * 0.5 - 0.04, { size: rh > 1 ? 16 : 15, bold: true, color: n.ghost ? C.accent6 : C.text1, valign: "bottom" });
    T(s, n.s, rX + 0.2, y + rh * 0.5 + 0.06, nodeW - 0.4, rh * 0.5 - 0.12, { size: 11, color: C.accent4 });
    if (!n.ghost) harrow(s, rX - 0.08, cX + cW + 0.08, y + rh / 2, n.hot ? C.accent1 : C.accent2, n.width || 1.75, n.label, C.accent2);
  });
}
// 01·02·03 큰 낱말 열
function columns(s, items, y, o = {}) {
  const n = items.length, gap = 0.45, cw = (CW - gap * (n - 1)) / n;
  const bigH = o.bigH || 0.95, dH = o.dH || 1.0;
  items.forEach((it, i) => {
    const x = MX + i * (cw + gap);
    T(s, String(i + 1).padStart(2, "0"), x, y, cw, 0.35, { size: 14, color: it.hot ? C.accent2 : C.accent6, bold: true });
    T(s, it.big, x, y + 0.42, cw, bigH, { size: o.bigSize || 34, face: o.bigFace || LIGHT, color: it.hot ? C.accent2 : C.text1, valign: "middle" });
    T(s, it.d.split("\n"), x, y + 0.42 + bigH + 0.15, cw, dH, { size: o.dSize || 14, color: C.accent4, lsm: 1.3 });
    if (it.foot) {
      const fy = y + 0.42 + bigH + 0.15 + dH + 0.1;
      hline(s, x, fy, cw, C.accent5);
      T(s, it.foot, x, fy + 0.12, cw, 0.4, { size: 14, bold: true, color: it.hot ? C.accent2 : C.text1 });
    }
  });
}

// ======================================================================
const S0 = "도입";
pres.addSection({ title: S0 });

// 1. 표지 (사진)
{
  const s = pres.addSlide({ masterName: "DARK", sectionTitle: S0 });
  photoBg(s, "elderly_window.jpg", 45, "휴대폰을 보는 어르신 사진");
  T(s, "비즈니스모델 설계 프로젝트", MX, 3.85, CW, 0.4, { size: 15, bold: true, color: C.accent1, align: "center" });
  T(s, "카카오톡은 왜 가족을 불편하게 만들었나", MX, 4.3, CW, 0.9, { size: 40, face: HEAVY, color: C.background1, align: "center", valign: "middle" });
  T(s, "광고 기반 모델의 갈림길과 대안 비즈니스모델 ‘우리집 오늘’", MX, 5.25, CW, 0.45, { size: 17, color: C.accent5, align: "center" });
  T(s, "○조  ·  ○○○ · ○○○ · ○○○ · ○○○  ·  2026년 12월", MX, 6.15, CW, 0.35, { size: 13, color: C.accent6, align: "center" });
  source(s, "사진: Shixart1985, “Elderly woman standing next to a window and looking at her phone”, CC BY 2.0, Wikimedia Commons");
  s.addNotes("[발표자 A · 20초]\n안녕하세요, ○조입니다. 저희는 누구나 쓰는 카카오톡이 2025년에 맞닥뜨린 갈림길을 비즈니스모델 관점에서 분석하고, 저희가 그때 의사결정자였다면 어떤 구조를 택했을지 대안을 보여 드리겠습니다.");
}

// 2. 질문으로 시작
{
  const s = dark(S0, "[발표자 A · 30초]\n질문 하나 드리겠습니다. 카카오톡을 쓰는 데 돈을 내 보신 분 계신가요? (손 들기) 거의 없으실 겁니다. 그런데 카카오는 카카오톡으로 매년 큰돈을 법니다. 그렇다면 그 돈은 누가 내고 있을까요?\n※ 톡비즈 연 매출은 카카오 IR(연간 실적 자료)에서 확인해 숫자를 넣을 것.");
  T(s, "카카오톡을 쓰는 데", 1.2, 2.2, 11, 0.8, { size: 40, face: HEAVY, color: C.background1 });
  T(s, "돈을 낸 적 있으신가요?", 1.2, 2.95, 11, 0.8, { size: 40, face: HEAVY, color: C.background1 });
  hline(s, 1.2, 4.15, 0.8, C.accent1, 2);
  T(s, `우리는 한 달에 0원을 낸다. 그런데 카카오톡 사업(톡비즈)은 해마다 ○조 원을 번다. ${CHECK}`, 1.2, 4.45, 11, 0.5, { size: 17, color: C.accent5, onDark: true });
  T(s, "그 돈은 누가 낼까?", 1.2, 5.05, 11, 0.5, { size: 17, bold: true, color: C.accent1 });
}

// 3. 한 문장 주장
{
  const s = dark(S0, "[발표자 A · 30초]\n오늘 30분 동안 드릴 말씀은 한 문장입니다. 누가 돈을 내는가가 서비스의 모습을 정한다. 카카오톡은 광고주가 돈을 내는 구조였고, 그래서 2025년 친구탭을 광고가 들어가는 피드로 바꿨다가 이용자의 반발을 샀습니다. 저희는 이 구조를 바꾼 대안을 설계했습니다.");
  const row = Array(4).fill("누가 돈을 내는가").join("   ");
  [0.3, 1.4, 5.0, 6.1].forEach((y, i) => T(s, row, -0.6 - (i % 2) * 1.8, y, W + 1.5, 1.1, { size: 54, face: HEAVY, color: C.text2, valign: "middle", wrap: false }));
  T(s, ["누가 돈을 내는가가,", "서비스의 모습을 정한다."], MX, 2.6, CW, 1.6, { size: 40, face: HEAVY, color: C.background1, align: "center", valign: "middle", lsm: 1.2 });
  T(s, "광고 기반 모델의 갈림길 — 카카오톡 2025 친구탭 개편", MX, 4.3, CW, 0.4, { size: 15, color: C.accent6, align: "center" });
}

// 4. 사례 선정 이유
{
  const s = light(S0, "광고 기반 모델의 갈림길을 가장 가까이에서 보여 준 사례", "과제 기준: 모두가 아는 기업 · 2차 자료 충분 · 시장이 아니라 ‘구조 선택’에서 생긴 문제", "",
    "[발표자 A · 40초]\n선정 흐름입니다. 과제 설계 요소 중 ‘광고 기반 모델’에서 출발했고, 그 대표가 모두가 쓰는 카카오톡입니다. 그리고 2025년 친구탭 개편이라는 구체적인 갈림길이 있었습니다.\n중요한 점은 이 갈림길이 시장이 나빠서가 아니라, 광고에 수익을 거는 구조를 택했기 때문에 생겼다는 것입니다.\n※ 개편 시점(2025년 9월)은 기사·카카오 보도자료로 확인.");
  columns(s, [
    { big: "광고 기반 모델", d: "이용자는 무료로 쓰고 광고주가 돈을 낸다. 과제의 설계 요소 중 하나." },
    { big: "카카오톡", d: "부모와 자녀가 모두 쓰는 국민 메신저. 기사·IR 자료가 풍부하다." },
    { big: "2025 친구탭 개편", d: `광고를 늘리려던 개편이 반발을 부르고 되돌려졌다. ${CHECK}`, hot: true },
  ], 2.35, { bigFace: HEAVY, bigSize: 30 });
  hline(s, MX, 5.6, CW, C.accent5);
  T(s, "시장이 나빠서가 아니라, {{구조를 그렇게 설계해서}} 생긴 갈림길이다.", MX, 5.85, CW, 0.6, { size: 22 });
}

// ======================================================================
const S1 = "Part 1. 카카오톡의 갈림길";
pres.addSection({ title: S1 });

// 5. 장 표지
divider(S1, "P A R T   1", "THE USER IS NOT THE CUSTOMER", "카카오톡의 갈림길", "광고 노출에 걸어 둔 수익 구조 · 12분",
  "[발표자 A · 10초]\nPart 1입니다. 뒤에 깔린 문장은 ‘이용자는 고객이 아니다’입니다. 무료 서비스에서 돈을 내는 진짜 고객은 따로 있다는 뜻입니다.");

// 6. 수익 구조도
{
  const s = light(S1, "카카오톡은 이용자에게 무료, 돈은 광고주와 구매자가 낸다", "핵심 비즈니스모델 — 돈의 흐름을 따라가 보면", `출처: 카카오 IR 분기 실적 자료 ${CHECK}  ·  회색 화살표: 서비스·관심, 코랄 화살표: 돈`,
    "[발표자 A · 1분 30초]\n돈의 흐름을 따라가 보겠습니다. 왼쪽 이용자는 돈을 내지 않습니다. 대신 관심과 시간을 냅니다. 실제 돈은 오른쪽에서 들어옵니다. 광고주가 내는 광고비(톡비즈 광고형), 선물하기 구매자가 내는 상품 결제(거래형), 이모티콘 구매.\n이 그림을 기억해 주세요. 개편 후, 그리고 저희 대안에서 똑같은 틀로 다시 비교합니다.\n※ 톡비즈 광고형/거래형 매출과 비중은 카카오 IR에서 확인해 숫자로 채울 것.");
  moneyFlow(s, {
    left: [{ t: "이용자", s: "가족 · 지인 · 직장\n돈을 내지 않음", inLabel: "관심 · 시간", outLabel: "무료 메신저" }],
    center: { t: "카카오톡", s: "톡비즈\n광고형 + 거래형" },
    right: [
      { t: "광고주", s: `광고형 · 매출 ○○% ${CHECK}`, label: "광고비" },
      { t: "선물하기 구매자", s: `거래형 · 매출 ○○% ${CHECK}`, label: "상품 결제" },
      { t: "이모티콘 구매자", s: "이모티콘 · 구독", label: "구매 대금" },
    ],
  });
}

// 7. 큰 숫자
{
  const s = light(S1, "카카오톡은 부모와 자녀를 잇는 사실상 유일한 통로다", "", `출처: 과기정통부·NIA 인터넷이용실태조사, 앱 이용 통계 ${CHECK}`,
    "[발표자 A · 1분]\n숫자 하나만 보겠습니다. 50대 이상 카카오톡 이용률이 ○○%입니다. 부모님 세대까지 모두 쓰는 메신저라는 뜻입니다. 그래서 가족 소통은 사실상 카카오톡 하나로 이뤄집니다.\n그러니 친구탭 개편은 단순한 화면 변경이 아니라 가족을 잇는 통로 자체를 건드린 일이었습니다.\n※ 이용률 수치와 출처를 확인해 채울 것.");
  T(s, "○○%", MX - 0.05, 2.1, 5.9, 2.4, { size: 105, face: LIGHT, color: C.text1, valign: "middle", wrap: false });
  T(s, `50대 이상 카카오톡 이용률 ${CHECK}`, MX, 4.7, 5.5, 0.4, { size: 15, color: C.accent4 });
  vline(s, 6.9, 2.3, 3.0, C.accent5);
  T(s, "지금까지", 7.3, 2.3, 5, 0.35, { size: 13, color: C.accent4 });
  T(s, "모든 관계를 잇는 국민 메신저", 7.3, 2.7, 5.4, 0.6, { size: 24, face: HEAVY, color: C.accent6 });
  T(s, "그래서", 7.3, 3.75, 5, 0.35, { size: 13, color: C.accent4 });
  T(s, "{{가족 소통의 유일한 통로}}", 7.3, 4.15, 5.4, 0.6, { size: 24, face: HEAVY });
  hline(s, MX, 5.75, CW, C.accent5);
  T(s, "친구탭 개편은 ‘화면 변경’이 아니라, 가족을 잇는 통로를 건드린 일이었다.", MX, 5.95, CW, 0.5, { size: 18, bold: true });
}

// 8. 사진 슬라이드
{
  const s = pres.addSlide({ masterName: "DARK", sectionTitle: S1 });
  photoBg(s, "bus_phone.jpg", 40, "휴대폰을 보는 사람 사진");
  box(s, 0, 5.3, W, 2.2, { fill: C.text1, transp: 15, round: false, name: "아래 띠" });
  T(s, "친구 목록이 있던 자리에, 피드가 들어왔다", MX, 5.55, CW, 0.7, { size: 30, face: HEAVY, color: C.background1, valign: "middle" });
  T(s, `2025년 9월 카카오톡 친구탭 개편 ${CHECK} · 친구 목록 → 사진·게시물 피드, 게시물 사이 광고`, MX, 6.3, CW, 0.4, { size: 14, color: C.accent5, onDark: true });
  source(s, "사진: W.carter, “Woman watching her phone on a bus”, CC BY-SA 4.0, Wikimedia Commons  ·  개편 전·후 화면 캡처(기사 출처 표기)로 바꾸면 더 좋음");
  s.addNotes("[발표자 A · 40초]\n2025년 9월, 카카오톡을 연 사람들은 낯선 화면을 봤습니다. 친구 목록이 있던 첫 탭이 인스타그램처럼 사진과 게시물이 흐르는 피드로 바뀌었고, 그 사이사이에 광고가 들어갔습니다.\n※ 개편 날짜·내용은 기사와 카카오 보도자료로 확인. 개편 전·후 화면 캡처를 기사에서 가져와 이 사진 대신 넣으면 설득력이 커짐(출처 표기).");
}

// 9. 타임라인
{
  const s = dark(S1, "[발표자 A · 2분]\n갈림길이 어떻게 왔는지 네 단계로 보겠습니다. 먼저 광고 매출 성장이 정체됐습니다. 이용자는 이미 전 국민이라 더 늘릴 수 없었습니다. 그래서 새 광고 지면이 필요했고, 친구탭을 피드로 바꿨습니다. 이용자는 반발했고, 카카오는 결국 원래 형태로 되돌리겠다고 발표했습니다.\n갈림길은 ‘친구 목록’을 ‘광고 지면’으로 바꾼 선택이었습니다.\n※ 네 단계의 날짜와 내용 모두 기사·보도자료·IR로 확인. 특히 복구 발표의 날짜와 범위.");
  T(s, ["매출 정체에서 복구 발표까지,", "갈림길은 이렇게 왔다"], MX, 0.75, CW, 1.3, { size: 30, face: HEAVY, color: C.background1, lsm: 1.2 });
  const rows = [
    { d: `2024~2025 ${CHECK}`, t: "광고 매출 성장이 정체됐다. 이용자는 이미 전 국민, 새 광고 지면이 필요했다." },
    { d: `2025년 9월 ${CHECK}`, t: "친구탭을 사진·게시물 피드로 바꾸고, 게시물 사이에 광고를 넣었다.", hot: true },
    { d: `2025년 9~10월 ${CHECK}`, t: "평점이 떨어지고 부정 리뷰가 쏟아졌다. ‘친구를 못 찾겠다’." },
    { d: `2025년 ○월 ${CHECK}`, t: "친구 목록을 첫 화면으로 되돌리겠다고 발표했다." },
  ];
  rows.forEach((r, i) => {
    const y = 2.55 + i * 0.72;
    T(s, r.d, MX, y, 3.0, 0.5, { size: 14, bold: true, color: r.hot ? C.accent1 : C.background1, valign: "middle", onDark: true });
    T(s, r.t, MX + 3.1, y, CW - 3.1, 0.5, { size: 16, color: r.hot ? C.background1 : C.accent5, bold: !!r.hot, valign: "middle" });
  });
  T(s, "갈림길은 ‘친구 목록’을 ‘광고 지면’으로 바꾼 선택이었다.", MX, 5.75, CW, 0.6, { size: 24, face: HEAVY, color: C.accent1 });
}

// 10. 개편 후 구조도
{
  const s = light(S1, "개편 후 친구탭은 ‘체류 시간 → 광고 지면’을 늘리는 구조가 됐다", "6번과 같은 그림 — 바뀐 곳만 코랄", `개편 전: 친구 목록 + 상단 배너 ${CHECK}  →  개편 후: 피드 + 게시물 사이 광고 ${CHECK}`,
    "[발표자 A · 1분 30초]\n아까와 같은 그림입니다. 바뀐 곳만 코랄로 표시했습니다. 이용자가 친구탭에 오래 머물수록 피드 속 광고 지면이 늘고, 광고주 쪽 돈의 흐름이 굵어집니다.\n이용자 입장에서는 ‘친구를 찾는 곳’이 ‘광고를 보는 곳’이 된 것입니다.\n※ 개편 전 광고 지면(배너 위치·개수)과 개편 후 피드 광고 방식은 기사로 확인.");
  moneyFlow(s, {
    left: [{ t: "이용자", s: "가족 · 지인 · 직장\n친구탭이 피드로 바뀜", inLabel: "체류 시간 ↑ (피드)", inColor: C.accent1, inWidth: 3, inLabelColor: C.accent2, outLabel: "피드 + 광고" }],
    center: { t: "카카오톡", s: "친구탭 = 피드\n광고 지면 확대" },
    right: [
      { t: "광고주 (피드 광고)", s: `게시물 사이 광고 지면 ↑ ${CHECK}`, label: "광고비 ↑", hot: true, width: 4 },
      { t: "선물하기 구매자", s: "변화 없음", label: "상품 결제" },
      { t: "이모티콘 구매자", s: "변화 없음", label: "구매 대금" },
    ],
  });
}

// 11. 결과 (세 숫자)
{
  const s = dark(S1, "[발표자 A · 1분 30초]\n결과는 세 숫자로 정리됩니다. 앱 평점이 ○.○에서 ○.○로 떨어졌고, 부정 리뷰가 ○만 건 넘게 달렸습니다. 그리고 개편 ○일 만에 카카오는 친구 목록을 되돌리겠다고 발표했습니다.\n이용자가 반발한 것은 새 기능이 아니라, 광고 지면이 된 친구 목록이었습니다.\n※ 세 숫자 모두 확인 필요. 앱 평점은 기사(구글플레이·앱스토어 평점 보도), 복구 발표는 카카오 보도자료 원문을 출처로. 기사 캡처를 한 장 더 넣어도 좋음.");
  T(s, "결과: 평점은 떨어지고, 회사는 개편을 되돌렸다", MX, 0.75, CW, 0.7, { size: 30, face: HEAVY, color: C.background1, align: "center" });
  const cols = [
    { k: `앱 평점 (구글플레이) ${CHECK}`, v: "○.○ → ○.○", d: "개편 직후 평점이 급락했다." },
    { k: `부정 리뷰 ${CHECK}`, v: "○만 건", d: "‘친구 목록을 돌려 달라’는 1점 리뷰가 쏟아졌다." },
    { k: `개편에서 복구 발표까지 ${CHECK}`, v: "○일", d: "회사는 친구 목록을 첫 화면으로 되돌리겠다고 발표했다." },
  ];
  const cw = (CW - 0.8) / 3;
  cols.forEach((c, i) => {
    const x = MX + i * (cw + 0.4);
    if (i > 0) vline(s, x - 0.2, 2.1, 2.8, C.text2, 1);
    T(s, c.k, x, 2.1, cw, 0.35, { size: 12, color: C.accent6, onDark: true });
    T(s, c.v, x, 2.55, cw, 1.0, { size: 44, face: LIGHT, color: C.accent1, valign: "middle" });
    T(s, c.d, x, 3.7, cw, 1.0, { size: 15, color: C.accent5, lsm: 1.3 });
  });
  hline(s, MX, 5.35, 0.8, C.accent1, 2);
  T(s, "이용자가 반발한 것은 새 기능이 아니라, 광고 지면이 된 친구 목록이었다.", MX, 5.6, CW, 0.5, { size: 19, bold: true, color: C.background1 });
  source(s, `출처: 앱 평점 보도 기사, 카카오 보도자료 ${CHECK}`);
}

// 12. 원인 ①
{
  const s = light(S1, "돈 내는 사람과 쓰는 사람이 다르면, 둘은 부딪친다", "원인 ① 재무 구조", "Rochet, J.-C., & Tirole, J. (2003). Platform competition in two-sided markets. JEEA, 1(4), 990–1029.",
    "[발표자 B · 1분 30초]\n첫 번째 원인은 재무 구조입니다. 경제학에서는 이런 구조를 양면시장이라고 부릅니다. 한쪽 이용자는 무료로 모으고, 다른 쪽 광고주에게서 돈을 받는 구조입니다(Rochet & Tirole, 2003).\n이 구조에서 매출을 늘리려면 광고주가 원하는 것을 키워야 합니다. 더 많이 보게, 더 오래 머물게. 그런데 가족이 원하는 것은 정반대입니다. 빨리 연락하고, 단순한 화면에서, 광고 없이 안부를 확인하는 것. 친구탭 개편은 이 충돌이 겉으로 드러난 사건입니다.");
  const lx = MX, cw = 5.2, rx = W - MX - cw;
  T(s, "돈을 내는 사람", lx, 2.3, cw, 0.35, { size: 13, color: C.accent4 });
  T(s, "광고주가 원하는 것", lx, 2.65, cw, 0.6, { size: 26, face: HEAVY, color: C.accent2 });
  T(s, ["더 많이 보게 하기", "앱에 더 오래 머물게 하기", "광고를 누르게 하기"], lx, 3.5, cw, 1.7, { size: 19, face: LIGHT, lsm: 1.5 });
  T(s, "vs", W / 2 - 0.5, 3.2, 1.0, 0.8, { size: 28, face: LIGHT, color: C.accent6, align: "center", valign: "middle" });
  T(s, "실제로 쓰는 사람", rx, 2.3, cw, 0.35, { size: 13, color: C.accent4 });
  T(s, "가족이 원하는 것", rx, 2.65, cw, 0.6, { size: 26, face: HEAVY });
  T(s, ["빨리 연락하고 나가기", "부모님도 쉬운 단순한 화면", "광고 없이 안부 확인"], rx, 3.5, cw, 1.7, { size: 19, face: LIGHT, lsm: 1.5 });
  hline(s, MX, 5.55, CW, C.accent5);
  T(s, "양면시장: {{한쪽은 무료로 모으고, 다른 쪽에서 돈을 받는다.}} 매출을 키우려면 광고주 쪽을 키워야 한다.", MX, 5.8, CW, 0.8, { size: 17 });
}

// 13. 원인 ②
{
  const s = light(S1, "직장·지인·가족이 한 앱에 있어, 한 번의 개편이 모두를 건드렸다", "원인 ② 시장 구조", "",
    "[발표자 B · 1분 30초]\n두 번째 원인은 시장 구조입니다. 카카오톡에는 직장 상사, 지인, 가족이 모두 한 친구 목록에 있습니다. 그래서 친구탭 하나를 피드로 바꾸면 모두가 한꺼번에 영향을 받습니다. 직장인은 내 사진이 상사 피드에 뜨는 게 부담스럽고, 부모님은 바뀐 화면에서 자녀를 찾기 어렵습니다.\n그리고 이용자는 이미 전 국민이라 더 늘릴 수가 없습니다. 남은 길은 한 사람이 광고를 더 보게 하는 것뿐이었습니다.\n※ 직장인 사생활 부담 등 반응은 기사로 근거 확인.");
  columns(s, [
    { big: "직장", d: `내 사진과 소식이 상사·거래처 피드에 뜨는 부담 ${CHECK}` },
    { big: "지인", d: "보고 싶지 않은 게시물과 광고가 친구 목록 자리를 차지" },
    { big: "가족", d: "부모님은 바뀐 화면에서 자녀를 찾기 어려움", hot: true },
  ], 2.3, { bigFace: HEAVY, bigSize: 40, bigH: 1.0 });
  hline(s, MX, 5.55, CW, C.accent5);
  T(s, "이용자 수는 이미 포화. 남은 길은 {{한 사람당 광고 노출을 늘리는 것}}뿐이었다.", MX, 5.8, CW, 0.6, { size: 20 });
}

// 14. 핵심 원인
{
  const s = dark(S1, "[발표자 B · 1분]\nPart 1을 정리하겠습니다. 문제는 디자인이 아니었습니다. 광고 노출에 수익을 걸어 둔 구조였습니다. 재무로는 광고형 매출을 키워야 하는 압박, 시장으로는 이미 포화된 이용자, 조직으로는 메신저 하나에 모든 사업을 얹는 구조. 세 원인이 한 곳으로 모입니다.\n그래서 저희는 화면이 아니라 돈 버는 구조부터 다시 설계했습니다.\n※ 재무 원인의 숫자(광고형 매출 성장률)는 카카오 IR로 확인.");
  T(s, ["“문제는 디자인이 아니라,", "광고 노출에 수익을 걸어 둔 구조였다.”"], 1.2, 1.3, 11, 1.8, { size: 38, face: LIGHT, color: C.background1, lsm: 1.25 });
  T(s, "Part 1 핵심 원인 — 재무 · 시장 · 조직이 한 곳으로 모인다", 1.2, 3.25, 11, 0.4, { size: 14, color: C.accent6 });
  const items = [
    { k: "재무", t: `광고형 매출 성장 압박 ${CHECK}` },
    { k: "시장", t: "이용자는 이미 전 국민 → 1인당 노출 늘리기" },
    { k: "조직", t: "메신저 하나에 모든 사업을 얹는 구조" },
  ];
  hline(s, 1.2, 3.95, 10.9, C.text2, 1);
  items.forEach((it, i) => {
    const x = 1.2 + i * 3.7;
    T(s, it.k, x, 4.2, 3.4, 0.35, { size: 14, bold: true, color: C.accent1 });
    T(s, it.t, x, 4.6, 3.4, 0.8, { size: 15, color: C.accent5, lsm: 1.3, onDark: true });
  });
  hline(s, 1.2, 5.65, 10.9, C.text2, 1);
  T(s, "그래서 우리는 화면이 아니라, 돈 버는 구조부터 다시 설계했다.", 1.2, 5.9, 11, 0.5, { size: 20, bold: true, color: C.accent1 });
}

// ======================================================================
const S2 = "Part 2. 우리라면: 우리집 오늘";
pres.addSection({ title: S2 });

// 15. 장 표지
divider(S2, "P A R T   2", "NO ADS IN THE FAMILY ROOM", "우리라면: 우리집 오늘", "광고 없는 가족 전용 공간, 돈은 부탁이 해결될 때 번다 · 13분",
  "[발표자 C · 10초]\nPart 2입니다. 뒤의 문장은 ‘가족방에는 광고가 없다’입니다. 저희 대안의 첫 번째 원칙입니다.");

// 16. 대안 소개 (앱 화면)
{
  const s = light(S2, "우리집 오늘: 따로 사는 부모님과 자녀의 가족 앱", "대안 시나리오 — 작동하는 시제품이 있다", "화면: 우리집 오늘 시제품 부모 화면(가족방) 직접 캡처",
    "[발표자 C · 1분]\n저희가 만든 가족 앱 ‘우리집 오늘’입니다. 따로 사는 부모님과 성인 자녀를 위한 앱이고, 실제로 작동하는 시제품이 있습니다. 오른쪽이 부모님 화면입니다. 카톡처럼 익숙한 대화방에, 큰 답 버튼만 있습니다.\n세 가지 원칙입니다. 가족만 쓰는 공간, 부모 화면에 광고 0, 그리고 돈은 가족의 부탁이 해결될 때 번다.");
  const rows = [
    { n: "01", big: "가족 전용", d: "가족 4~6명, 초대한 사람만. 직장·지인과 섞이지 않는다." },
    { n: "02", big: "부모 화면 광고 0", d: "대화방과 큰 답 버튼만. 상품 정보는 자녀가 살 때만 보인다." },
    { n: "03", big: "부탁이 해결될 때 수익", d: "구매 연결 수수료(주) + 소모품 재주문(반복)", hot: true },
  ];
  rows.forEach((r, i) => {
    const y = 2.3 + i * 1.45;
    T(s, r.n, MX, y + 0.05, 0.6, 0.4, { size: 14, bold: true, color: r.hot ? C.accent2 : C.accent6 });
    T(s, r.big, MX + 0.7, y, 6.8, 0.55, { size: 26, face: HEAVY, color: r.hot ? C.accent2 : C.text1 });
    T(s, r.d, MX + 0.7, y + 0.6, 6.8, 0.5, { size: 15, color: C.accent4 });
    if (i < 2) hline(s, MX, y + 1.27, 7.5, C.accent5);
  });
  phone(s, "app_mom_home.jpg", 10.1, 1.75, 5.0, "부모 화면 · 가족방");
}

// 17. 대응표
{
  const s = light(S2, "카카오톡이 흔들린 원인 네 가지를 설계 단계에서 막았다", "원인 → 대안 대응표 (발표의 핵심)", "",
    "[발표자 C · 2분 — 핵심 슬라이드]\n왼쪽은 Part 1에서 찾은 원인, 오른쪽은 그 원인을 막는 저희의 설계입니다.\n첫 줄이 가장 중요합니다. 광고 모델은 노출을 늘릴수록 돈을 벌기 때문에 가족이 불편해집니다. 저희는 구매가 연결될 때 판매처가 수수료를 냅니다. 그래서 부탁을 빨리 해결할수록 돈을 법니다. 회사의 이익과 가족의 이익이 같은 방향을 봅니다.\n나머지 세 줄도 하나씩 짚어 주세요.");
  table(s, ["", "카카오톡의 원인", "우리집 오늘의 설계"], [
    ["돈", "광고주가 돈을 냄 → 노출을 늘릴수록 가족은 불편", "구매가 연결될 때 판매처가 수수료 → 부탁을 빨리 해결할수록 수익"],
    ["관계", "직장·지인·가족, 모든 관계가 한 앱에 섞임", "가족 4~6명 전용, 초대한 사람만"],
    ["화면", "부모님에게 점점 복잡해지는 화면", "부모 화면은 대화방 + 큰 답 버튼만, 광고 없음"],
    ["가치", "오래 머무는 시간이 곧 수익", "부탁 해결·안부 확인 ‘완료’가 가치"],
  ], MX, 2.25, CW, [1.4, (CW - 1.4) / 2, (CW - 1.4) / 2], { rowH: [0.55, 0.95, 0.85, 0.85, 0.85], hotCol: 2, boldCol: 2, size: 16 });
  T(s, "회사의 이익과 가족의 이익이 {{같은 방향}}을 본다.", MX, 6.35, CW, 0.5, { size: 18 });
}

// 18. 대안 구조도
{
  const s = light(S2, "같은 그림, 다른 구조: 광고주 자리에 ‘판매처 수수료’가 들어간다", "수익 구조 — 6번과 같은 틀", "과제 설계 요소: 제휴·어필리에이트 모델 + 소모품 연계형 모델",
    "[발표자 C · 1분 30초]\n6번과 같은 틀입니다. 왼쪽 이용자는 부모님과 자녀로 나뉘고, 오른쪽 광고주 자리는 비어 있습니다.\n주 수익은 제휴 판매처가 내는 판매 수수료, 즉 어필리에이트입니다. 반복 수익은 소모품 재주문, 보조 수익은 마음 카드와 선물입니다.\n부모님에게서는 돈도, 광고 시청도 받지 않습니다.");
  moneyFlow(s, {
    left: [
      { t: "부모님", s: "부탁하는 사람", inLabel: "구매 부탁 · 안부", outLabel: "광고 없는 대화방" },
      { t: "자녀", s: "구매하는 사람", inLabel: "구매 · 재주문", outLabel: "판매처 가격 비교" },
    ],
    center: { t: "우리집 오늘", s: "가족 전용 앱\n구매 연결 + 재주문" },
    right: [
      { t: "제휴 판매처", s: "판매 수수료 · 주 수익", label: "수수료", hot: true, width: 3.5 },
      { t: "소모품 재주문", s: "교체 주기마다 반복 수수료", label: "반복 수수료" },
      { t: "마음 카드 · 선물", s: "보조 수익", label: "선물 결제" },
      { t: "광고주", s: "없음", ghost: true },
    ],
  });
}

// 19. 구매 연결 흐름
{
  const s = light(S2, "엄마의 ‘필터 사 줘’ 한마디가 주문과 재주문으로 이어진다", "고객 여정 — 돈이 생기는 곳은 두 군데", "",
    "[발표자 C · 1분 30초]\n다섯 단계입니다. 엄마가 대화방에 ‘정수기 필터 사 줘’와 사진을 올립니다. 자녀 화면에는 판매처 세 곳의 가격이 한 번에 뜹니다. 자녀가 사면 배송지는 엄마 집으로 자동으로 들어갑니다. 엄마 대화방에는 ‘주문했어요, 배송 중, 도착’이 표시되고, 교체 시기가 되면 다시 알려 줍니다.\n돈이 생기는 곳은 3번 구매와 5번 재주문 두 군데입니다. 그리고 부모님은 처음부터 끝까지 대화방만 봅니다.");
  const steps = [
    { big: "부탁한다", who: "부모", d: "“정수기 필터 사 줘” + 사진" },
    { big: "비교한다", who: "자녀", d: "판매처 3곳 가격을 한 화면에" },
    { big: "산다", who: "자녀", d: "배송지는 엄마 집으로 자동", money: "판매 수수료" },
    { big: "공유한다", who: "부모", d: "대화방에 ‘주문 → 배송 → 도착’" },
    { big: "다시 산다", who: "자녀", d: "교체 시기에 재주문 알림", money: "반복 수수료" },
  ];
  const n = 5, gap = 0.3, cw = (CW - gap * (n - 1)) / n, y = 2.35;
  steps.forEach((st, i) => {
    const x = MX + i * (cw + gap);
    T(s, String(i + 1).padStart(2, "0"), x, y, 0.6, 0.35, { size: 14, bold: true, color: st.money ? C.accent2 : C.accent6 });
    box(s, x + cw - 0.95, y, 0.95, 0.32, { fill: st.who === "부모" ? C.text1 : C.accent3, r: 0.16 });
    T(s, `${st.who} 화면`, x + cw - 0.95, y, 0.95, 0.32, { size: 10, bold: true, color: st.who === "부모" ? C.background1 : C.accent2, align: "center", valign: "middle" });
    T(s, st.big, x, y + 0.5, cw, 0.7, { size: 26, face: HEAVY, color: st.money ? C.accent2 : C.text1, valign: "middle" });
    T(s, st.d, x, y + 1.3, cw, 0.8, { size: 14, color: C.accent4, lsm: 1.3 });
    if (st.money) {
      box(s, x, y + 2.25, cw, 0.48, { fill: C.accent1, r: 0.24 });
      T(s, st.money, x, y + 2.25, cw, 0.48, { size: 14, bold: true, color: C.background1, align: "center", valign: "middle" });
    }
  });
  hline(s, MX, 5.55, CW, C.accent5);
  T(s, "원칙: {{부모 화면에는 상품 광고가 없다.}} 상품 정보는 자녀가 사려고 할 때만 보인다.", MX, 5.8, CW, 0.6, { size: 19 });
}

// 20. 수익 추정
{
  const s = light(S2, "가정: 1만 가구가 한 달에 두 번 부탁하면", "수익 추정 — 모든 입력값은 가정", `수수료율 3%는 쿠팡 파트너스 등 실제 제휴 프로그램으로 근거 확인 필요 ${CHECK}`,
    "[발표자 C · 1분 30초]\n모든 숫자는 가정이라는 것을 먼저 말씀드립니다. 1만 가구가 한 달에 두 번, 평균 3만 원짜리를 부탁하고, 수수료가 3%라면 한 달 1,800만 원, 1년에 약 2억 1,600만 원입니다.\n광고처럼 오래 보게 할 필요가 없습니다. 가구 수와 부탁 건수가 늘면 매출이 그대로 비례해서 커집니다. 그래서 시범 운영에서 가장 먼저 검증할 숫자는 ‘가족당 월 부탁 건수’입니다.\n※ 수수료율은 쿠팡 파트너스 등 제휴 프로그램 공식 안내로 확인.");
  T(s, "1,800만", MX - 0.05, 2.05, 6.4, 2.0, { size: 110, face: LIGHT, color: C.text1, valign: "middle" });
  T(s, "원 / 월 (가정) · 연 약 2억 1,600만 원", MX, 4.1, 6.2, 0.4, { size: 15, color: C.accent4 });
  vline(s, 7.25, 2.2, 3.0, C.accent5);
  const rows = [["1만 가구", "이용 가구 수 (가정)"], ["× 월 2건", "가족당 구매 부탁 (가정)"], ["× 3만 원", "평균 구매 금액 (가정)"], ["× 3%", `수수료율 ${CHECK}`]];
  rows.forEach((r, i) => {
    const y = 2.2 + i * 0.72;
    T(s, r[0], 7.65, y, 2.4, 0.6, { size: 24, face: HEAVY, valign: "middle" });
    T(s, r[1], 10.05, y, 2.6, 0.6, { size: 13, color: C.accent4, valign: "middle" });
  });
  hline(s, MX, 5.55, CW, C.accent5);
  T(s, "5만 가구면 월 9,000만 원, 10만 가구면 월 1억 8,000만 원. {{가장 먼저 검증할 숫자는 ‘가족당 월 부탁 건수’}}다.", MX, 5.8, CW, 0.8, { size: 18 });
}

// 21. 비교표
{
  const s = light(S2, "피드 광고는 ‘오래 보게’, 거래 연결은 ‘빨리 해결하게’ 만든다", "모델 비교", "",
    "[발표자 C · 1분]\n같은 무료 앱이라도 돈 버는 방식이 다르면 회사가 원하는 행동이 정반대가 됩니다. 셋째 줄, 회사가 원하는 것을 봐 주세요. 카카오톡은 앱에 오래 머물기를, 저희는 부탁이 빨리 해결되기를 원합니다. 이 차이가 Part 1의 원인과 Part 2의 해결을 잇습니다.");
  table(s, ["", "카카오톡 피드 광고", "우리집 오늘 구매 연결"], [
    ["돈 버는 방식", "오래 보게 해서 광고 노출", "부탁한 물건을 살 때 판매 수수료"],
    ["사용자에게는", "원하지 않는 걸 보게 됨", "사려던 걸 빨리 찾아 줌"],
    ["회사가 원하는 것", "앱에 오래 머물기", "{{부탁이 빨리 해결되기}}"],
    ["과제 설계 요소", "광고 기반 모델", "제휴·어필리에이트 + 소모품 연계형"],
  ], MX, 2.3, CW, [2.6, (CW - 2.6) / 2, (CW - 2.6) / 2], { rowH: [0.6, 0.9, 0.9, 0.9, 0.9], hotCol: 2, size: 17 });
}

// 22. 고객 경험 (실제 화면)
{
  const s = light(S2, "자녀는 묻고 사고, 부모는 버튼 하나로 답한다", "고객 경험 — 실제 앱 화면", "화면: 우리집 오늘 시제품 직접 캡처 (부모: 엄마 계정 · 자녀: 민수 계정)",
    "[발표자 D · 1분 30초]\n실제 앱 화면입니다. 왼쪽 두 장이 부모님 화면입니다. 자녀가 보낸 카드에 ‘먹었어요, 아직이요’ 같은 큰 버튼 하나로 답하고, ‘정수기 필터 사 줘’ 같은 부탁도 대화방에서 바로 올립니다.\n오른쪽 두 장은 자녀 화면입니다. 약·식사 같은 질문을 한 번에 보내고, 마음 카드로 답 버튼까지 정해서 보냅니다.\n부모 화면 어디에도 광고는 없습니다.");
  const shots = [
    ["app_mom_card.jpg", "부모 · 카드에 큰 버튼으로 답"],
    ["app_mom_request.jpg", "부모 · 대화방에서 바로 부탁"],
    ["app_minsu_home.jpg", "자녀 · 한 번에 물어보기"],
    ["app_minsu_card.jpg", "자녀 · 마음 카드 보내기"],
  ];
  const ph = 4.1, pw = ph * (780 / 1688) + 0.14, gap = (CW - pw * 4) / 3;
  shots.forEach((sh, i) => {
    const x = MX + i * (pw + gap) + 0.07;
    phone(s, sh[0], x, 2.1, ph, sh[1]);
    T(s, sh[1], x - 0.4, 6.35, pw + 0.65, 0.35, { size: 13, bold: true, align: "center", color: i < 2 ? C.text1 : C.accent2 });
  });
}

// 23. 데모
{
  const s = dark(S2, "[발표자 D · 1분 30초]\n두 화면(엄마 / 민수)을 나란히 띄우고 진행합니다. 네트워크 문제에 대비해 1분 화면 녹화를 백업으로 준비합니다.\n오른쪽은 지금 시제품의 구매 부탁 상세 화면입니다. ‘판매처 찾아보기 · 준비 중’이라고 되어 있죠. 발표 전까지 판매처 가격 비교 → 구매(엄마 집 배송) → 배송 상태 → 재주문 알림 흐름을 구현해서 시연할 예정입니다.\n⚠ 아직 구현 안 됨: web/src/ui/pages/RequestPages.tsx");
  T(s, "1분 데모", MX, 0.75, 7, 0.5, { size: 15, bold: true, color: C.accent1 });
  T(s, ["엄마의 필터 부탁이", "‘주문했어요’가 되기까지"], MX, 1.2, 7.6, 1.3, { size: 30, face: HEAVY, color: C.background1, lsm: 1.2 });
  const steps = [
    ["0:00", "엄마", "대화방에서 “정수기 필터 사 줘” + 사진"],
    ["0:15", "민수", "부탁 확인 → 판매처 3곳 가격 비교"],
    ["0:35", "민수", "구매 · 배송지 엄마 집 자동 입력"],
    ["0:50", "엄마", "대화방에 ‘주문했어요 → 배송 중’"],
  ];
  steps.forEach((st, i) => {
    const y = 2.8 + i * 0.68;
    T(s, st[0], MX, y, 0.9, 0.5, { size: 18, bold: true, color: C.accent1, valign: "middle" });
    T(s, st[1], MX + 1.0, y, 0.8, 0.5, { size: 14, bold: true, color: C.accent6, valign: "middle" });
    T(s, st[2], MX + 1.8, y, 5.8, 0.5, { size: 15, color: C.background1, valign: "middle" });
    if (i < 3) hline(s, MX, y + 0.6, 7.5, C.text2, 0.75);
  });
  T(s, "ourhome-today.kimyj-financetest.workers.dev", MX, 5.7, 7.5, 0.4, { size: 14, bold: true, color: C.background1 });
  T(s, "[시연 전 구현 필요] 판매처 비교 · 주문 · 배송 상태 화면  ·  백업: 1분 화면 녹화", MX, 6.15, 7.6, 0.4, { size: 12, color: C.accent1, bold: true });
  phone(s, "app_minsu_request_detail.jpg", 9.6, 0.85, 5.75, "자녀 · 구매 부탁 상세 (현재)");
}

// 24. 벤치마킹 ①
{
  const s = light(S2, "벤치마킹 ①  카카오톡 선물하기: 사는 사람과 받는 사람이 다르다", "같은 회사 안에서도 피드 광고는 반발, 거래 연결은 성장", `근거: 선물하기 거래액 ○조 원, 톡비즈 거래형 매출 ${CHECK} (카카오 IR)`,
    "[발표자 D · 1분 30초]\n첫 번째 벤치마킹은 같은 카카오의 선물하기입니다. 카카오 안에서도 피드 광고는 반발을 샀지만, 선물하기는 큰 매출원으로 자리 잡았습니다. 선물하기는 사는 사람과 받는 사람이 다른 거래 연결 모델입니다.\n저희는 이 구조를 가족 안으로 가져옵니다. 사는 사람은 자녀, 받는 사람은 부모님입니다.\n※ 선물하기 거래액과 거래형 매출은 카카오 IR로 확인해 숫자를 채울 것.");
  const rows = [
    { tag: "카카오톡 선물하기", n: ["보내는 사람", "카카오 · 판매처", "받는 사람"], a: "결제", b: "상품 배송" },
    { tag: "우리집 오늘", n: ["자녀", "제휴 판매처", "부모님"], a: "구매", b: "엄마 집 배송", hot: true },
  ];
  rows.forEach((r, ri) => {
    const y = 2.4 + ri * 1.75;
    T(s, r.tag, MX, y, 2.6, 1.1, { size: 18, face: HEAVY, color: r.hot ? C.accent2 : C.text1, valign: "middle" });
    const nw = 2.45, x0 = MX + 2.8, g = 0.95;
    r.n.forEach((nm, j) => {
      const x = x0 + j * (nw + g);
      box(s, x, y, nw, 1.1, { fill: r.hot && j !== 1 ? C.accent3 : C.background1, line: r.hot && j !== 1 ? C.accent1 : C.accent5 });
      T(s, nm, x, y, nw, 1.1, { size: 18, bold: true, align: "center", valign: "middle" });
    });
    harrow(s, x0 + nw + 0.08, x0 + nw + g - 0.08, y + 0.55, C.accent1, 2, r.a, C.accent2);
    harrow(s, x0 + 2 * nw + g + 0.08, x0 + 2 * nw + 2 * g - 0.08, y + 0.55, C.accent6, 2, r.b, C.accent4);
  });
  T(s, "↓  같은 구조를 가족 안으로", MX + 2.8, 3.6, 6, 0.45, { size: 14, bold: true, color: C.accent4, valign: "middle" });
  hline(s, MX, 5.6, CW, C.accent5);
  T(s, "광고는 반발을 샀고, {{거래 연결은 반발 없이 컸다.}}", MX, 5.85, CW, 0.5, { size: 19 });
}

// 25. 벤치마킹 ②
{
  const s = light(S2, "벤치마킹 ②  정기배송은 재주문, 제휴 프로그램은 수수료", "", "사진: Matti Blume, “Amazon Logistics, Borgstedt (APC 0067)”, CC BY-SA 4.0 · Bonnielou2013, “Coupang 1”, CC BY-SA 4.0 (Wikimedia Commons)",
    "[발표자 D · 1분 30초]\n두 번째 벤치마킹은 두 사례에서 하나씩 가져옵니다. 아마존 정기배송(Subscribe & Save)은 소모품을 정해진 주기마다 자동으로 보내 줍니다. 저희는 이걸 교체 시기 알림과 재주문으로 가져옵니다.\n쿠팡 파트너스는 링크를 통해 구매가 일어나면 판매 금액의 일정 비율을 수수료로 줍니다. 저희의 구매 연결 수수료가 바로 이 구조입니다.\n※ 아마존 정기배송 할인율, 쿠팡 파트너스 수수료율은 공식 안내 페이지로 확인.");
  const items = [
    { img: "amazon_van.jpg", alt: "아마존 배송 차량 사진", k: "정기배송 · 자동 재주문", t: "Amazon Subscribe & Save", d: `소모품을 정한 주기로 자동 배송, 정기배송 할인 최대 ○% ${CHECK}`, take: "교체 시기 알림 → 원터치 재주문" },
    { img: "coupang1.jpg", alt: "쿠팡 배송 트럭 사진", k: "제휴(어필리에이트) 수수료", t: "쿠팡 파트너스", d: `링크로 구매가 일어나면 판매 금액의 ○%를 수수료로 지급 ${CHECK}`, take: "부탁 → 구매 연결 시 판매처 수수료" },
  ];
  const cw = (CW - 0.6) / 2;
  items.forEach((it, i) => {
    const x = MX + i * (cw + 0.6);
    pic(s, it.img, x, 1.6, cw, 2.0, { cover: true, alt: it.alt });
    T(s, it.k, x, 3.8, cw, 0.3, { size: 12, color: C.accent4 });
    T(s, it.t, x, 4.1, cw, 0.5, { size: 22, face: HEAVY });
    T(s, it.d, x, 4.65, cw, 0.7, { size: 14, color: C.accent4, lsm: 1.3 });
    hline(s, x, 5.5, cw, C.accent5);
    T(s, "우리집 오늘이 가져올 것", x, 5.65, cw, 0.3, { size: 12, bold: true, color: C.accent2 });
    T(s, `{{${it.take}}}`, x, 6.0, cw, 0.5, { size: 18, bold: true });
  });
}

// 26. 로드맵
{
  const s = light(S2, "시제품에서 재주문까지, 네 단계로 검증하며 넓힌다", "실행 로드맵", "",
    "[발표자 C · 1분 30초]\n1단계 시제품은 이미 만들었습니다. 2단계 가족 시범 운영에서 가장 중요한 건 ‘가족당 월 부탁 건수’를 확인하는 것입니다. 앞의 수익 추정이 전부 이 숫자에 달려 있기 때문입니다. 3단계에서 제휴 판매처를 붙여 구매 전환율을 보고, 4단계에서 재주문과 선물로 반복 매출을 만듭니다.\n※ 기간과 시범 가구 수는 팀이 정해서 채울 것.");
  columns(s, [
    { big: "만들었다", d: "가족방 · 물어보기 · 구매 부탁\n현재 (완료)", foot: "핵심 화면 작동" },
    { big: "시험한다", d: "실제 가족이 매주 쓰는지\n○개월 · ○○가구", foot: "가족당 월 부탁 건수", hot: true },
    { big: "연결한다", d: "가격 비교 · 주문 · 배송 공유\n○개월", foot: "부탁 → 구매 전환율" },
    { big: "넓힌다", d: "소모품 교체 알림 · 선물\n○개월", foot: "재주문률" },
  ], 2.3, { bigFace: LIGHT, bigSize: 38, bigH: 1.0, dH: 0.9, dSize: 14 });
  T(s, "가장 먼저 검증할 숫자: {{가족당 월 부탁 건수}}", MX, 6.15, CW, 0.5, { size: 19 });
}

// 27. 리스크
{
  const s = light(S2, "가장 큰 벽은 ‘이미 다 쓰는 카카오톡’, 그래서 대응을 미리 정했다", "리스크와 한계", "",
    "[발표자 D · 2분]\n정직하게 다섯 가지입니다. 첫째, 전환 비용. Q&A 단골 질문이라 답을 정해 뒀습니다. 카톡을 대신하려는 게 아니라, 카톡에서 흩어지는 ‘부탁·확인·구매’만 가족 전용으로 모으는 것입니다.\n둘째, 부탁이 장사처럼 느껴질 위험은 부모 화면 광고 0 원칙으로 막습니다. 셋째, 약·건강식품 광고 규제가 있어 생필품·소모품부터 시작합니다. 넷째, 매출이 거래량에 달려 있어 시범 운영에서 부탁 건수부터 검증합니다. 다섯째, ‘쿠팡에서 직접 사면 끝’이라는 반론에는 부탁 확인·배송지·진행 공유·재주문 알림을 한곳에서 해결한다는 점으로 답합니다.");
  table(s, ["리스크", "대응"], [
    ["카톡을 대신 쓰게 만들기 어렵다 (전환 비용)", "카톡 대체가 아니라 ‘부탁·확인·구매’만 가족 전용으로 모은다"],
    ["부탁이 장사처럼 느껴질 위험", "부모 화면 광고 0 원칙, 상품 정보는 자녀가 살 때만"],
    ["약 · 건강식품 광고 규제", "생필품 · 소모품부터 시작, 의약품은 연결하지 않음"],
    ["매출이 거래량에 달려 있다", "시범 운영에서 가족당 월 부탁 건수를 먼저 검증"],
    ["“쿠팡에서 직접 사면 끝” 반론", "부탁 확인 · 배송지 · 진행 공유 · 재주문 알림을 한곳에서"],
  ], MX, 2.25, CW, [5.0, CW - 5.0], { rowH: [0.55, 0.78, 0.78, 0.78, 0.78, 0.78], size: 15 });
}

// ======================================================================
const S3 = "시사점";
pres.addSection({ title: S3 });

// 28. 교훈 (사진)
{
  const s = pres.addSlide({ masterName: "DARK", sectionTitle: S3 });
  photoBg(s, "family_meal.jpg", 30, "가족 식사 사진");
  T(s, "시사점", MX, 1.3, CW, 0.4, { size: 15, bold: true, color: C.accent1 });
  T(s, ["누가 돈을 내는가가", "서비스의 모습을 정한다."], MX, 1.75, CW, 1.6, { size: 40, face: HEAVY, color: C.background1, lsm: 1.2 });
  const rows = [
    ["카카오톡", "광고주가 돈을 내자, 가족의 공간이 광고 지면이 됐다."],
    ["우리집 오늘", "부탁이 해결될 때 돈을 벌면, 회사와 가족이 같은 방향을 본다."],
    ["설계의 질문", "‘무엇을 만들까’보다 ‘누가 왜 돈을 낼까’를 먼저 묻는다."],
  ];
  rows.forEach((r, i) => {
    const y = 4.0 + i * 0.62;
    T(s, r[0], MX, y, 2.2, 0.5, { size: 16, bold: true, color: C.accent1, valign: "middle" });
    T(s, r[1], MX + 2.2, y, 9.5, 0.5, { size: 17, color: C.background1, valign: "middle" });
  });
  source(s, "사진: National Cancer Institute, “Family eating meal”, Public domain, Wikimedia Commons");
  s.addNotes("[발표자 B · 3분]\n저희 결론은 한 문장입니다. 누가 돈을 내는가가 서비스의 모습을 정한다.\n카카오톡은 기술이나 디자인이 부족해서가 아니라, 광고주가 돈을 내는 구조였기 때문에 가족에게 불편한 선택을 하게 됐습니다. 저희는 부탁이 해결될 때 돈을 버는 구조를 택해, 회사와 가족이 같은 방향을 보게 설계했습니다.\n비즈니스모델을 설계할 때 ‘무엇을 만들까’보다 ‘누가 왜 돈을 낼까’를 먼저 물어야 한다는 것이 저희의 시사점입니다.");
}

// 29. 토론 질문
{
  const s = dark(S3, "[발표자 D(모더레이터) · 1분]\n토론 질문 두 가지를 드리고 Q&A로 넘어가겠습니다.\n첫째, 가족 소통처럼 무료가 당연한 영역에서 거래 연결 수익만으로 충분할까요?\n둘째, 카카오톡이 광고 대신 가족방 거래 연결에 집중했다면 어땠을까요?\n감사합니다.");
  T(s, "함께 이야기해 보고 싶은 두 가지", MX, 0.9, CW, 0.5, { size: 15, bold: true, color: C.accent1 });
  const qs = [["가족 소통처럼 무료가 당연한 영역에서,", "거래 연결 수익만으로 충분할까?"], ["카카오톡이 광고 대신", "가족방 ‘거래 연결’에 집중했다면 어땠을까?"]];
  qs.forEach((q, i) => {
    const y = 1.75 + i * 2.35;
    T(s, `Q${i + 1}`, MX, y, 1.2, 0.8, { size: 40, face: LIGHT, color: C.accent1 });
    T(s, q, MX + 1.4, y + 0.05, CW - 1.4, 1.6, { size: 30, face: HEAVY, color: C.background1, lsm: 1.25 });
    if (i === 0) hline(s, MX, y + 1.95, CW, C.text2, 1);
  });
  T(s, "감사합니다", MX, 6.45, CW, 0.4, { size: 14, color: C.accent6 });
}

// 30. 참고문헌
{
  const s = light(S3, "참고문헌", "출처 3종: ① 기업 공식자료 ② 외부 기사·리포트 ③ 학술·데이터 — 생성형 AI 결과물은 출처로 쓰지 않음", "",
    "[업로드용]\n※ 실제로 읽은 자료로 서지사항(저자, 제목, 날짜, URL)을 채울 것. [확인 필요] 항목이 남지 않도록.");
  const colW = (CW - 0.6) / 2;
  const L = [
    { t: "① 기업 공식자료", o: { bold: true, color: C.accent2 } },
    `카카오 IR, 분기·연간 실적 발표 자료 (2025) ${CHECK}`,
    `카카오 보도자료, 카카오톡 개편·친구탭 복구 발표 (2025) ${CHECK}`,
    `쿠팡 파트너스 공식 안내 (수수료율) ${CHECK}`,
    `Amazon Subscribe & Save 공식 안내 (할인율) ${CHECK}`,
    " ",
    { t: "② 외부 기사 · 리포트", o: { bold: true, color: C.accent2 } },
    `카카오톡 개편 이용자 반발·앱 평점 변화 기사 (2025) ${CHECK}`,
    `증권사 카카오 기업 분석 리포트 (2025) ${CHECK}`,
  ];
  const R = [
    { t: "③ 학술 · 데이터", o: { bold: true, color: C.accent2 } },
    "Rochet, J.-C., & Tirole, J. (2003). Platform competition in two-sided markets. Journal of the European Economic Association, 1(4), 990–1029.",
    `과학기술정보통신부·한국지능정보사회진흥원, 인터넷이용실태조사 ${CHECK}`,
    " ",
    { t: "이미지 (Wikimedia Commons)", o: { bold: true, color: C.accent2 } },
    "Shixart1985, Elderly woman standing next to a window and looking at her phone, CC BY 2.0",
    "W.carter, Woman watching her phone on a bus, CC BY-SA 4.0",
    "Matti Blume, Amazon Logistics, Borgstedt (APC 0067), CC BY-SA 4.0",
    "Bonnielou2013, Coupang 1, CC BY-SA 4.0",
    "National Cancer Institute, Family eating meal, Public domain",
    "앱 화면: 우리집 오늘 시제품 직접 캡처",
  ];
  T(s, L, MX, 2.2, colW, 4.6, { size: 12, psa: 5, lsm: 1.2 });
  T(s, R, MX + colW + 0.6, 2.2, colW, 4.6, { size: 12, psa: 5, lsm: 1.2 });
}

// ---------- 저장 ----------
(async () => {
  await pres.writeFile({ fileName: OUT });
  await applyTheme(OUT, THEME);
  const missing = ["elderly_window.jpg", "bus_phone.jpg", "coupang1.jpg", "amazon_van.jpg", "family_meal.jpg"].filter((f) => !has(f));
  console.log("saved", OUT, missing.length ? "missing images: " + missing.join(", ") : "all images present");
})();
