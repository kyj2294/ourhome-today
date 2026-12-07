// 비즈니스모델 설계 프로젝트 발표자료 — 카카오톡 친구탭 개편 × 우리집 오늘
// 실행: NODE_PATH=<pptxgenjs가 설치된 node_modules> APPLY_THEME=<pptx 스킬>/scripts/apply_theme.js node build_deck.js
// 출력: 같은 폴더의 카카오톡_우리집오늘_발표자료.pptx
// 내용·수치·발표자 노트: 사용자가 준 「카카오톡_우리집오늘_발표자료.pptx」(출처 포함)를 그대로 따름 → notes.json
// 디자인: 코랄 FF5A5A · 검정 1A1A1A · 바탕 F6F5F3 · Noto Sans KR. 노랑(FEE500)은 '카카오톡 쪽'을 가리킬 때만 씀
// 이미지: images/ (앱 화면은 시제품 직접 캡처, 사진은 Wikimedia Commons 자유 이용 사진 · 출처는 각 장 하단과 30쪽)

const fs = require("fs");
const path = require("path");
const pptxgen = require("pptxgenjs");
const { applyTheme } = require(process.env.APPLY_THEME || "./apply_theme.js");

const OUT = path.join(__dirname, "카카오톡_우리집오늘_발표자료.pptx");
const IMG = (f) => path.join(__dirname, "images", f);
const NOTES = JSON.parse(fs.readFileSync(path.join(__dirname, "notes.json"), "utf8"));

const THEME = {
  name: "우리집 오늘",
  headFontFace: "Noto Sans KR",
  bodyFontFace: "Noto Sans KR",
  colors: {
    dk1: "1A1A1A", lt1: "FFFFFF", dk2: "6E6964", lt2: "F6F5F3",
    accent1: "FF5A5A", accent2: "C93434", accent3: "FFF1F0",
    accent4: "FEE500", accent5: "E4E1DC", accent6: "9A958F",
    hlink: "C93434", folHlink: "6E6964",
  },
};
const HEAVY = "Noto Sans KR Black";
const MED = "Noto Sans KR Medium";
const YL = "FFF6B3"; // 연한 노랑 (카카오 쪽 강조 면)
const PANEL = "2A2A2A"; // 검정 바탕 위 패널

const pres = new pptxgen();
pres.layout = "LAYOUT_WIDE";
pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
pres.title = "카카오톡은 왜 가족을 불편하게 만들었나";
pres.subject = "비즈니스모델 설계 프로젝트 발표";
const C = pres.SchemeColor;
const W = 13.333, H = 7.5, MX = 0.65, CW = W - MX * 2;
const KAKAO = C.accent4, OURS = C.accent1;

// ---------- 레이아웃 ----------
const TAG = "비즈니스모델 설계 프로젝트  ·  카카오톡 × 우리집 오늘";
pres.defineSlideMaster({
  title: "LIGHT",
  background: { color: C.background2 },
  objects: [
    { text: { text: TAG, options: { x: W - MX - 5, y: 0.36, w: 5, h: 0.26, fontSize: 9, color: C.accent6, align: "right", margin: 0 } } },
    { placeholder: { options: { name: "title", type: "title", x: MX, y: 0.74, w: CW, h: 0.72, fontSize: 28, fontFace: HEAVY, color: C.text1, align: "left", valign: "middle", margin: 0 }, text: "" } },
    { placeholder: { options: { name: "sub", type: "body", x: MX, y: 1.47, w: CW, h: 0.38, fontSize: 14, color: C.text2, align: "left", valign: "top", margin: 0 }, text: "" } },
    { placeholder: { options: { name: "source", type: "body", x: MX, y: 7.02, w: 11.2, h: 0.26, fontSize: 9, color: C.accent6, align: "left", valign: "middle", margin: 0 }, text: "" } },
  ],
  slideNumber: { x: W - MX - 0.5, y: 7.02, w: 0.5, h: 0.26, fontSize: 9, color: C.accent6, align: "right" },
});
pres.defineSlideMaster({
  title: "DARK",
  background: { color: C.text1 },
  objects: [{ text: { text: TAG, options: { x: W - MX - 5, y: 0.36, w: 5, h: 0.26, fontSize: 9, color: C.text2, align: "right", margin: 0 } } }],
  slideNumber: { x: W - MX - 0.5, y: 7.02, w: 0.5, h: 0.26, fontSize: 9, color: C.text2, align: "right" },
});
pres.defineSlideMaster({ title: "PHOTO", background: { color: C.text1 }, objects: [] });

// ---------- 도우미 ----------
// **굵게** 는 강조색 굵게
function runs(str, base = {}) {
  const em = base.em || (base.onDark ? C.accent1 : C.accent2);
  const b = { ...base };
  delete b.em; delete b.onDark;
  return String(str).split(/(\*\*[^*]+\*\*)/g).filter((p) => p !== "").map((p) =>
    /^\*\*/.test(p) ? { text: p.slice(2, -2), options: { ...b, bold: true, color: em } } : { text: p, options: { ...b } });
}
function lines(arr, base = {}) {
  const out = [];
  arr.forEach((l, i) => {
    const r = runs(l, base);
    if (i < arr.length - 1) r[r.length - 1].options.breakLine = true;
    out.push(...r);
  });
  return out;
}
function T(s, str, x, y, w, h, o = {}) {
  const base = { onDark: !!o.onDark, em: o.em };
  if (o.link) base.hyperlink = { url: o.link };
  const content = Array.isArray(str) ? lines(str, base) : runs(str, base);
  s.addText(content, {
    x, y, w, h, isTextBox: true, margin: 0,
    fontSize: o.size || 15, bold: !!o.bold, fontFace: o.face, color: o.color || C.text1,
    align: o.align || "left", valign: o.valign || "top", underline: o.link ? { style: "sng" } : undefined,
    paraSpaceAfter: o.psa || 0, lineSpacingMultiple: o.lsm || 1.2, objectName: o.name, wrap: o.wrap !== false,
  });
}
function rect(s, x, y, w, h, o = {}) {
  s.addShape(o.r ? pres.shapes.ROUNDED_RECTANGLE : pres.shapes.RECTANGLE, {
    x, y, w, h, rectRadius: o.r || undefined,
    fill: o.fill ? { color: o.fill, transparency: o.transp || 0 } : { type: "none" },
    line: o.line ? { color: o.line, width: o.lineW || 0.75, dashType: o.dash || "solid" } : { type: "none" },
    objectName: o.name,
  });
}
function hline(s, x, y, w, color, pt = 0.75) {
  s.addShape(pres.shapes.LINE, { x, y, w, h: 0, line: { color: color || C.accent5, width: pt } });
}
function vline(s, x, y, h, color, pt = 0.75) {
  s.addShape(pres.shapes.LINE, { x, y, w: 0, h, line: { color: color || C.accent5, width: pt } });
}
function arrow(s, x1, x2, y, color, o = {}) {
  const left = Math.min(x1, x2), w = Math.abs(x2 - x1);
  s.addShape(pres.shapes.LINE, { x: left, y, w, h: 0, line: x2 > x1 ? { color, width: o.pt || 1.25, endArrowType: "triangle" } : { color, width: o.pt || 1.25, beginArrowType: "triangle" } });
  if (o.label) T(s, o.label, left - 0.2, o.below ? y + 0.06 : y - 0.32, w + 0.4, 0.26, { size: 10.5, color: o.labelColor || C.text2, align: "center", valign: o.below ? "top" : "bottom" });
}
function pic(s, file, x, y, w, h, o = {}) {
  s.addImage({ path: IMG(file), x, y, w, h, sizing: o.cover ? { type: "cover", w, h } : undefined, altText: o.alt || file });
}
function phone(s, file, x, y, h, alt) {
  const w = h * (780 / 1688), pad = 0.07;
  rect(s, x - pad, y - pad, w + pad * 2, h + pad * 2, { fill: C.text1, r: 0.16, name: `휴대폰 틀 ${alt}` });
  pic(s, file, x, y, w, h, { alt });
  return w + pad * 2;
}
// 머리: 작은 막대 + 소제목. 제목·부제는 자리표시자(LIGHT) 또는 직접(DARK)
function kicker(s, label, color, onDark) {
  rect(s, MX, 0.44, 0.32, 0.09, { fill: color, name: "소제목 막대" });
  T(s, label, MX + 0.44, 0.35, 8, 0.28, { size: 11, face: MED, color: onDark ? C.accent6 : C.text2, valign: "middle" });
}
function light(sec, n, o) {
  const s = pres.addSlide({ masterName: "LIGHT", sectionTitle: sec });
  kicker(s, o.k, o.kc || OURS);
  s.addText(runs(o.t), { placeholder: "title" });
  if (o.sub) s.addText(runs(o.sub), { placeholder: "sub" });
  if (o.src) s.addText(o.src, { placeholder: "source" });
  s.addNotes(NOTES[n]);
  return s;
}
function dark(sec, n, o) {
  const s = pres.addSlide({ masterName: "DARK", sectionTitle: sec });
  if (o.k) kicker(s, o.k, o.kc || OURS, true);
  if (o.t) T(s, o.t, MX, 0.74, CW, 0.72, { size: 28, face: HEAVY, color: C.background1, valign: "middle" });
  if (o.sub) T(s, o.sub, MX, 1.47, CW, 0.38, { size: 14, color: C.accent6 });
  if (o.src) T(s, o.src, MX, 7.02, 11.2, 0.26, { size: 9, color: C.text2, valign: "middle" });
  s.addNotes(NOTES[n]);
  return s;
}
// 아래 결론 한 줄
function callout(s, str, y, color, o = {}) {
  rect(s, MX, y, 0.07, 0.4, { fill: color || OURS, name: "결론 막대" });
  T(s, str, MX + 0.25, y - 0.02, CW - 0.25, 0.44, { size: o.size || 16, face: MED, color: o.onDark ? C.background1 : C.text1, valign: "middle", onDark: o.onDark });
}
function tag(s, str, x, y, w, o = {}) {
  rect(s, x, y, w, o.h || 0.32, { fill: o.fill, line: o.line, r: 0.04, name: `태그 ${str}` });
  T(s, str, x, y, w, o.h || 0.32, { size: o.size || 11, bold: true, color: o.color || C.text1, align: "center", valign: "middle" });
}
// 표: 머리줄 색은 열마다 지정
function table(s, head, rows, x, y, colW, o = {}) {
  const line = { type: "solid", pt: 0.75, color: THEME.colors.accent5 };
  const none = { type: "none" };
  const hfill = o.headFill || [];
  const hcell = (t, i) => ({ text: t, options: { bold: true, fontFace: MED, color: hfill[i] === KAKAO ? C.text1 : C.background1, fill: { color: hfill[i] || C.text1 }, fontSize: o.size || 15, valign: "middle", align: i === 0 && o.firstCenter ? "center" : "left", border: [none, none, none, none] } });
  const cell = (t, i, last) => ({
    text: runs(t, {}), options: {
      fontSize: o.size || 15, bold: i === 0 || (o.boldCol === i), fontFace: i === 0 ? MED : undefined,
      color: C.text1, align: i === 0 && o.firstCenter ? "center" : "left",
      fill: { color: i === 0 ? THEME.colors.lt2 : (o.tintCol === i ? THEME.colors.accent3 : "FFFFFF") }, valign: "middle",
      border: [none, none, last ? none : line, none],
    },
  });
  s.addTable([head.map(hcell), ...rows.map((r, ri) => r.map((t, i) => cell(t, i, ri === rows.length - 1)))], {
    x, y, w: colW.reduce((a, b) => a + b, 0), colW, rowH: o.rowH || 0.62, margin: [0, 0.18, 0, 0.18],
  });
}
// 원문 캡처: 비율을 지켜 상자 안에 맞추고 흰 카드와 테두리를 두른다
const SZ = {
  "cap_amazon_sns.png": [1752, 927], "cap_coupang42.png": [2061, 938], "cap_kakao_friendtab.png": [1372, 432],
  "cap_kakao_ir11.png": [1945, 396], "cap_kakao_q2_ad.png": [1372, 162], "cap_kakao_q4_gift.png": [1372, 320],
  "cap_kakao_release_head.png": [1693, 620], "cap_npr42.png": [1911, 493],
};
function cap(s, file, x, y, w, h, o = {}) {
  const [iw, ih] = SZ[file];
  let dw = w, dh = w * ih / iw;
  if (dh > h) { dh = h; dw = h * iw / ih; }
  const dx = o.left ? x : x + (w - dw) / 2, dy = o.top ? y : y + (h - dh) / 2, pad = 0.1;
  rect(s, dx - pad, dy - pad, dw + pad * 2, dh + pad * 2, { fill: "FFFFFF", line: o.dark ? undefined : C.accent5, name: `캡처 카드 ${file}` });
  s.addImage({ path: IMG(file), x: dx, y: dy, w: dw, h: dh, altText: o.alt || file });
  if (o.label) T(s, o.label, dx - pad, dy + dh + pad + 0.08, dw + pad * 2, 0.26, { size: 10, color: o.dark ? C.accent6 : C.text2, align: o.labelAlign || "left" });
  return { x: dx, y: dy, w: dw, h: dh };
}
// 돈의 흐름 — 6·10·18쪽이 같은 틀
function moneyFlow(s, cfg) {
  const lX = MX, lW = 2.95, cX = 5.3, cW = 2.7, rX = 9.25, rW = W - MX - 9.25;
  const top = 2.5, bot = 6.05, hh = bot - top;
  [["이용하는 사람", lX, lW], ["서비스", cX, cW], ["돈을 내는 쪽", rX, rW]].forEach(([t, x, w]) => {
    T(s, t, x, 2.0, w, 0.28, { size: 11, face: MED, color: C.accent6 });
    hline(s, x, 2.32, w, C.accent5);
  });
  // 가운데 서비스
  rect(s, cX, top, cW, hh, { fill: C.text1, name: "서비스" });
  rect(s, cX, top, cW, 0.09, { fill: cfg.accent, name: "서비스 위 막대" });
  T(s, cfg.center.t, cX + 0.1, top + hh / 2 - 0.62, cW - 0.2, 0.55, { size: 24, face: HEAVY, color: C.background1, align: "center", valign: "middle" });
  T(s, cfg.center.s, cX + 0.1, top + hh / 2 + 0.02, cW - 0.2, 0.7, { size: 12.5, color: C.accent5, align: "center", lsm: 1.3 });
  // 왼쪽 이용자
  const lg = 0.3, lh = (hh - lg * (cfg.left.length - 1)) / cfg.left.length;
  cfg.left.forEach((n, i) => {
    const y = top + i * (lh + lg);
    rect(s, lX, y, lW, lh, { fill: "FFFFFF", line: C.accent5, name: `이용자 ${n.t}` });
    T(s, n.t, lX + 0.25, y + lh / 2 - 0.5, lW - 0.5, 0.48, { size: 22, face: HEAVY, valign: "bottom" });
    T(s, n.s, lX + 0.25, y + lh / 2 + 0.06, lW - 0.5, 0.55, { size: 12, color: C.text2, lsm: 1.3 });
  });
  const midY = top + hh / 2;
  arrow(s, lX + lW + 0.1, cX - 0.1, midY - 0.35, C.text1, { label: cfg.inLabel });
  arrow(s, cX - 0.1, lX + lW + 0.1, midY + 0.35, C.accent6, { label: cfg.outLabel, below: true });
  // 오른쪽 수익원
  const rg = 0.2, rh = (hh - rg * (cfg.right.length - 1)) / cfg.right.length;
  cfg.right.forEach((n, i) => {
    const y = top + i * (rh + rg);
    const hotFill = cfg.accent === KAKAO ? YL : THEME.colors.accent3;
    rect(s, rX, y, rW, rh, { fill: n.hot ? hotFill : (n.ghost ? undefined : "FFFFFF"), line: n.hot ? (cfg.accent === KAKAO ? "E6CF00" : C.accent1) : (n.ghost ? C.accent6 : C.accent5), dash: n.ghost ? "dash" : "solid", lineW: n.hot ? 1.25 : 0.75, name: `수익원 ${n.t}` });
    T(s, n.t, rX + 0.22, y + 0.12, rW - 1.3, rh / 2 - 0.08, { size: 15, bold: true, valign: "bottom", color: n.ghost ? C.text2 : C.text1 });
    T(s, n.s, rX + 0.22, y + rh / 2 + 0.06, rW - 0.44, rh / 2 - 0.12, { size: 11, color: C.text2 });
    if (n.big) T(s, n.big, rX + rW - 1.25, y + 0.1, 1.05, rh / 2 - 0.06, { size: 18, face: HEAVY, align: "right", valign: "bottom", color: cfg.accent === KAKAO ? C.text1 : C.accent2 });
    arrow(s, rX - 0.1, cX + cW + 0.1, y + rh / 2, n.ghost ? C.accent6 : C.text1, { label: n.label });
  });
}

// ======================================================================
const S0 = "도입", S1 = "1부 · 사례 분석", S2 = "2부 · 대안 설계", S3 = "시사점";
pres.addSection({ title: S0 });

// 1. 표지
{
  const s = pres.addSlide({ masterName: "PHOTO", sectionTitle: S0 });
  pic(s, "cap_kakao_stage.jpg", 7.45, 0, W - 7.45, H, { cover: true, alt: "if(kakao)25 무대에서 발표하는 카카오 대표 (카카오 보도자료 사진)" });
  rect(s, 7.38, 0, 0.07, H, { fill: OURS, name: "코랄 세로선" });
  T(s, "비즈니스모델 설계 프로젝트", MX, 0.55, 6, 0.3, { size: 11, face: MED, color: C.accent6 });
  tag(s, "2025년 친구탭 개편", MX, 1.75, 2.2, { fill: OURS, color: C.background1, h: 0.38, size: 12 });
  T(s, ["카카오톡은 왜 가족을", "불편하게 만들었나"], MX, 2.35, 6.6, 1.75, { size: 42, face: HEAVY, color: C.background1, lsm: 1.15, valign: "middle" });
  hline(s, MX, 4.35, 6.2, C.text2);
  T(s, ["광고 기반 모델의 갈림길과", "대안 비즈니스모델 **‘우리집 오늘’**"], MX, 4.6, 6.4, 0.9, { size: 18, color: C.accent5, onDark: true, lsm: 1.35 });
  T(s, "2026년 12월", MX, 6.55, 4, 0.3, { size: 12, color: C.accent6 });
  rect(s, 7.45, 6.95, W - 7.45, 0.55, { fill: C.text1, transp: 35, name: "사진 출처 띠" });
  T(s, "사진 · 카카오 보도자료, if(kakao)25 키노트 (2025.09.23)", 7.65, 6.95, 5.4, 0.55, { size: 9, color: C.background1, align: "right", valign: "middle" });
  s.addNotes(NOTES[1]);
}

// 2. 시작 질문
{
  const s = light(S0, 2, { k: "시작 질문", t: "카카오톡으로 대화하는 데 돈을 낸 적 있으신가요?", src: "카카오 · 2025년 4분기 및 연간 실적발표(IR), 11쪽 실적요약 캡처 · 단위 십억 원" });
  T(s, "가족에게 보내는 기본 메시지", MX, 2.2, 5.4, 0.35, { size: 15, face: MED, color: C.text2 });
  T(s, "0원", MX, 2.6, 5.6, 1.5, { size: 80, face: HEAVY, valign: "middle" });
  rect(s, MX, 4.3, 0.7, 0.08, { fill: C.text1 });
  T(s, "이용자가 내는 메시지 이용료", MX, 4.55, 5.4, 0.4, { size: 16 });
  vline(s, 6.55, 2.25, 4.4, C.accent5);
  T(s, "2025년 카카오 톡비즈", 7.0, 2.2, 5.6, 0.35, { size: 15, face: MED, color: C.text2 });
  T(s, "약 2.26조 원", 7.0, 2.55, 5.7, 0.95, { size: 52, face: HEAVY, color: C.accent2, valign: "middle" });
  T(s, "광고와 커머스에서 발생한 연간 매출", 7.0, 3.55, 5.6, 0.35, { size: 15 });
  cap(s, "cap_kakao_ir11.png", 7.1, 4.25, 5.55, 1.6, { left: true, label: "카카오 IR 실적요약 표 원문 · 빨간 줄: 톡비즈 2025년 2,257(십억 원)", alt: "카카오 IR 실적요약 표 · 톡비즈 2025년 2,257십억 원 표시" });
  callout(s, "그 돈은 누가 낼까요?", 5.75, OURS, { size: 22 });
}

// 3. 발표의 질문
{
  const s = light(S0, 3, { k: "발표의 질문", t: "누가 돈을 내는가가 서비스의 모습을 정한다", sub: "두 서비스를 같은 두 질문으로 비교합니다." });
  const cols = [MX + 0.35, 4.3, 7.75];
  [["", 3.2], ["누가 지불하나", 3.2], ["언제 지불하나", 4.6]].forEach(([t, w], i) => T(s, t, cols[i], 2.15, w, 0.3, { size: 12, face: MED, color: C.accent6 }));
  const row = (y, color, part, name, who, when) => {
    rect(s, MX, y, CW, 1.6, { fill: "FFFFFF", line: C.accent5, name: `${name} 행` });
    rect(s, MX, y, 0.09, 1.6, { fill: color });
    T(s, part, cols[0], y + 0.3, 3.2, 0.3, { size: 12, color: C.text2 });
    T(s, name, cols[0], y + 0.62, 3.2, 0.65, { size: 28, face: HEAVY, valign: "middle" });
    T(s, who, cols[1], y + 0.45, 3.0, 0.7, { size: 26, face: MED, valign: "middle" });
    arrow(s, 6.75, 7.5, y + 0.8, C.accent6);
    T(s, when, cols[2], y + 0.45, 4.9, 0.7, { size: 22, face: MED, valign: "middle", color: color === OURS ? C.accent2 : C.text1 });
  };
  row(2.55, KAKAO, "1부 · 사례 분석", "카카오톡", "광고주", "광고를 보여 줄 때");
  row(4.4, OURS, "2부 · 대안 설계", "우리집 오늘", "제휴 판매처", "구매 부탁이 거래로 이어질 때");
}

// 4. 사례 선정
{
  const s = light(S0, 4, { k: "사례 선정", t: "왜 카카오톡 친구탭을 골랐나", sub: "수업에서 다룬 수익모델을 하나의 제품 결정까지 좁혔습니다.", src: "카카오 · if(kakao)25 발표  /  연합뉴스 · 2025.09.28" });
  const items = [
    ["과제의 설계 요소", "광고 기반 모델", "이용자는 기본 서비스를 무료로 쓰고, 광고주가 노출에 돈을 냅니다."],
    ["분석할 기업", "카카오톡", "여러 세대가 익숙한 메신저이고, 실적자료와 이용자 반응을 함께 살필 수 있습니다."],
    ["분석할 결정", "2025년 친구탭 개편", "연락처 목록과 소식 피드 중에서 첫 화면에 무엇을 보여줄지 선택한 사례입니다."],
  ];
  const gap = 0.55, cw = (CW - gap * 2) / 3;
  items.forEach(([lab, big, d], i) => {
    const x = MX + i * (cw + gap), last = i === 2;
    rect(s, x, 2.3, cw, 3.9, { fill: last ? THEME.colors.accent3 : "FFFFFF", line: last ? C.accent1 : C.accent5, lineW: last ? 1.25 : 0.75, name: `선정 ${i + 1}` });
    T(s, String(i + 1).padStart(2, "0"), x + 0.35, 2.6, 1, 0.4, { size: 16, face: HEAVY, color: last ? C.accent2 : C.accent6 });
    T(s, lab, x + 0.35, 3.05, cw - 0.7, 0.3, { size: 12.5, face: MED, color: C.text2 });
    T(s, big, x + 0.35, 3.45, cw - 0.7, 0.9, { size: 26, face: HEAVY, valign: "middle", color: last ? C.accent2 : C.text1 });
    hline(s, x + 0.35, 4.55, cw - 0.7, last ? C.accent1 : C.accent5);
    T(s, d, x + 0.35, 4.75, cw - 0.7, 1.2, { size: 14, color: C.text1, lsm: 1.4 });
    if (i < 2) T(s, "›", x + cw, 3.8, gap, 0.6, { size: 34, face: HEAVY, color: C.accent6, align: "center", valign: "middle" });
  });
}

// 5. 1부 장 표지
pres.addSection({ title: S1 });
{
  const s = dark(S1, 5, {});
  T(s, "1부   사례 분석", MX, 1.9, 6, 0.4, { size: 16, face: MED, color: C.accent5 });
  rect(s, MX, 2.5, 0.9, 0.1, { fill: KAKAO });
  T(s, "카카오톡의 갈림길", MX, 2.85, 6.4, 1.0, { size: 48, face: HEAVY, color: C.background1, valign: "middle" });
  T(s, ["친구 목록을 피드로 바꾸면", "이용자와 광고주에게 무엇이 달라질까?"], MX, 4.1, 6.2, 0.9, { size: 18, color: C.accent5, lsm: 1.4 });
  T(s, "발표 시간 12분", MX, 6.75, 4, 0.3, { size: 11, color: C.accent6 });
  const c = cap(s, "cap_kakao_release_head.png", 7.35, 2.2, W - MX - 7.35, 2.6, { dark: true, alt: "카카오 보도자료 첫 화면 · if(kakao)25 일상 AI 비전 공개, 2025.09.23" });
  rect(s, c.x - 0.1, c.y - 0.1, 0.09, c.h + 0.2, { fill: KAKAO });
  T(s, ["2025년 9월 23일, 카카오는 개발자 행사에서", "친구탭을 ‘소식이 먼저 보이는 화면’으로 바꾼다고 발표했습니다."], 7.35, c.y + c.h + 0.35, W - MX - 7.35, 0.75, { size: 13.5, color: C.accent5, lsm: 1.4 });
  T(s, "카카오 보도자료 · 2025.09.23 원문 캡처", 7.35, c.y + c.h + 1.2, W - MX - 7.35, 0.28, { size: 10, color: C.accent6 });
}

// 6. 수익 구조
{
  const s = light(S1, 6, { k: "수익 구조", kc: KAKAO, t: "카카오톡에서 누가 돈을 내나", src: "카카오 · 2025년 4분기 및 연간 실적발표, 6쪽  |  비중은 공시의 반올림 금액으로 계산" });
  moneyFlow(s, {
    accent: KAKAO, inLabel: "관심 · 시간", outLabel: "무료 대화",
    left: [{ t: "이용자", s: "가족 · 지인 · 직장\n기본 대화는 무료" }],
    center: { t: "카카오톡", s: "톡비즈\n광고와 커머스" },
    right: [
      { t: "광고주", s: "광고형 매출", big: "약 58%", label: "광고비", hot: true },
      { t: "선물하기 등 구매자", s: "커머스 매출", big: "약 42%", label: "상품 결제" },
      { t: "이모티콘 구매자", s: "유료 콘텐츠 · 구독", label: "구매 대금" },
    ],
  });
  callout(s, "톡비즈의 2025년 매출은 광고 약 **1조 3,060억 원**, 커머스 약 **9,510억 원**입니다.", 6.35, KAKAO, { size: 15 });
}

// 7. 가족의 이용 맥락
{
  const s = light(S1, 7, { k: "가족의 이용 맥락", kc: KAKAO, t: "부모와 자녀가 함께 쓰는 메신저", src: "KT나스미디어 · 2025 인터넷 이용자 조사(NPR), 42쪽 원문 캡처  |  메신저 이용자 전체 1,876명, 복수응답" });
  T(s, "50대 메신저 이용자 중", MX, 2.2, 6, 0.4, { size: 18, face: MED, color: C.text2 });
  T(s, "99.1%", MX - 0.05, 2.6, 6, 1.75, { size: 104, face: HEAVY, valign: "middle" });
  T(s, "카카오톡을 이용한다고 답한 비율", MX, 4.4, 5.6, 0.4, { size: 18, face: MED });
  hline(s, MX, 5.15, 5.4, C.accent5);
  T(s, "같은 조사에서 20대는 **99.0%**였습니다.", MX, 5.35, 5.6, 0.4, { size: 16, color: C.text2, em: C.text1 });
  cap(s, "cap_npr42.png", 6.5, 2.5, W - MX - 6.5, 3.2, { label: "KT나스미디어 2025 NPR · 메신저 이용 서비스 TOP5 (빨간 칸: 카카오톡 50대 99.1)", alt: "나스미디어 2025 NPR 메신저 이용 서비스 표 캡처" });
}

// 8. 개편 전후
{
  const s = light(S1, 8, { k: "개편 전후", kc: KAKAO, t: "친구탭 첫 화면이 목록에서 피드로 바뀌었다", sub: "카카오가 직접 밝힌 개편 내용입니다.", src: "카카오 · if(kakao)25 보도자료, 2025.09.23 원문 캡처(강조 표시는 팀)  /  연합뉴스 · 2025.09.28" });
  const c1 = cap(s, "cap_kakao_release_head.png", MX, 2.1, 6.9, 1.95, { left: true, top: true, alt: "카카오 보도자료 제목 캡처" });
  cap(s, "cap_kakao_friendtab.png", MX, c1.y + c1.h + 0.35, 6.9, 2.5, { left: true, top: true, alt: "친구탭 개편 설명 문단 캡처 · 프로필 변경 내역과 게시물을 타임라인·격자형 피드로" });
  const x = 8.05, w = W - MX - x;
  const step = (y, lab, head, body, hot) => {
    T(s, lab, x, y, w, 0.3, { size: 12, face: MED, color: hot ? C.text1 : C.accent6 });
    rect(s, x, y + 0.38, w, 1.55, { fill: hot ? YL : "FFFFFF", line: hot ? "E6CF00" : C.accent5, lineW: hot ? 1.25 : 0.75, name: lab });
    T(s, head, x + 0.25, y + 0.5, w - 0.5, 0.45, { size: 18, face: HEAVY });
    T(s, body, x + 0.25, y + 1.0, w - 0.5, 0.85, { size: 13.5, color: C.text2, lsm: 1.35 });
  };
  step(2.05, "개편 전", "친구 목록", "가족 · 친구 · 직장 동료의 이름을 찾아 **바로 연락**", false);
  T(s, "↓", x, 4.05, w, 0.35, { size: 20, face: HEAVY, color: C.accent6, align: "center", valign: "middle" });
  step(4.3, "개편 후 (9월 23일)", "친구 소식 피드", "프로필 변경 · 게시물이 **격자형 피드**로 먼저 보이고, 그 사이에 광고. 목록은 한 번 더 눌러야 확인", true);
}

// 9. 타임라인
{
  const s = light(S1, 9, { k: "2025년 친구탭 개편", kc: KAKAO, t: "친구 목록이 돌아오기까지", src: "카카오 · 2025년 2분기 실적 보도자료 원문 캡처  /  연합뉴스 · 2025.09.28·09.30  /  이데일리 · 2025.12.16" });
  const c = cap(s, "cap_kakao_q2_ad.png", MX, 1.68, 5.9, 1.2, { left: true, top: true, alt: "카카오 2분기 실적 보도자료 캡처 · 톡비즈 광고 3,210억원, 4% 증가" });
  T(s, "개편 직전 분기", c.x + c.w + 0.45, 1.6, 4, 0.3, { size: 12, face: MED, color: C.text2 });
  T(s, "톡비즈 광고 매출 **3,210억 원**", c.x + c.w + 0.45, 1.92, 6, 0.45, { size: 20, face: HEAVY, em: C.text1 });
  T(s, "전년 동기 대비 4% 증가 · 카카오 2025년 2분기 실적 보도자료", c.x + c.w + 0.45, 2.4, 6, 0.3, { size: 12, color: C.text2 });
  const ev = [
    ["09.23", "피드형 개편", "첫 화면에 친구의 사진과\n프로필 소식을 배치", KAKAO],
    ["09.28", "불만 리뷰 보도", "앱마켓에 낮은 별점과\n목록 복원 요구가 이어짐", C.text1],
    ["09.29", "복원 방침 발표", "친구 목록을 첫 화면에\n다시 두겠다고 발표", C.text1],
    ["12.16", "복원 업데이트", "‘친구’와 ‘소식’을 나누고\n목록을 기본 화면으로 복원", OURS],
  ];
  const lineY = 4.05, cw = CW / 4;
  hline(s, MX, lineY, CW, C.accent6, 1.25);
  ev.forEach(([d, t, desc, col], i) => {
    const x = MX + i * cw;
    T(s, d, x, 3.2, cw - 0.2, 0.7, { size: 32, face: HEAVY, valign: "bottom" });
    s.addShape(pres.shapes.OVAL, { x: x, y: lineY - 0.11, w: 0.22, h: 0.22, fill: { color: col }, line: { color: col === KAKAO ? "E6CF00" : col, width: 0.75 } });
    T(s, t, x, 4.28, cw - 0.2, 0.42, { size: 18, face: HEAVY });
    T(s, desc.split("\n"), x, 4.75, cw - 0.25, 0.75, { size: 13, color: C.text2, lsm: 1.3 });
  });
  const brace = (x1, x2, label) => {
    hline(s, x1, 5.7, x2 - x1, C.accent2, 1);
    vline(s, x1, 5.6, 0.1, C.accent2, 1); vline(s, x2, 5.6, 0.1, C.accent2, 1);
    T(s, label, x1, 5.75, x2 - x1, 0.3, { size: 12, bold: true, color: C.accent2, align: "center" });
  };
  brace(MX + 0.11, MX + 2 * cw + 0.11, "6일 만에 복원 방침");
  brace(MX + 2 * cw + 0.11, MX + 3 * cw + 0.11, "실제 복원까지 약 2개월 반");
  callout(s, "복원 방침은 **9월**에 나왔고, 실제 화면은 **12월**에 바뀌었습니다.", 6.35, KAKAO, { size: 15 });
}

// 10. 피드의 수익 구조
{
  const s = light(S1, 10, { k: "수익 구조", kc: KAKAO, t: "피드에서 친구 소식과 광고가 함께 보였다", src: "연합뉴스 · 2025.09.28  |  피드 광고의 수익 구조를 설명한 도식" });
  moneyFlow(s, {
    accent: KAKAO, inLabel: "피드 열람", outLabel: "친구 소식 · 광고",
    left: [{ t: "이용자", s: "가족 · 지인 · 직장\n기본 대화는 무료" }],
    center: { t: "카카오톡", s: "친구탭\n피드에 광고 게재" },
    right: [
      { t: "광고주", s: "피드에 광고를 게재", label: "피드 광고비", hot: true },
      { t: "선물하기 등 구매자", s: "상품을 골라 결제", label: "상품 결제" },
      { t: "이모티콘 구매자", s: "유료 콘텐츠 · 구독", label: "구매 대금" },
    ],
  });
  callout(s, "피드를 계속 내리면 **광고를 접할 기회**도 늘어나는 구조입니다.", 6.35, KAKAO, { size: 15 });
}

// 11. 개편 결과 (검정)
{
  const s = dark(S1, 11, { k: "개편 결과", kc: KAKAO, t: "이용자 반응과 카카오의 대응", sub: "개편 당시의 평점, 리뷰 내용, 회사 발표 시점을 각각 확인했습니다.", src: "한국일보 · 2025.09.28  /  피엑스디 분석, 연합뉴스 · 2025.09.28  /  복원 발표 보도 · 2025.09.30" });
  const st = [
    ["2.8", "점", "구글플레이 평균 평점", "9월 28일 오후 2시 기준\n5점 만점"],
    ["42", "%", "업데이트 전반에 불만", "개편 당일 두 앱마켓에 올라온\n리뷰 1,000건 분석"],
    ["6", "일", "복원 방침 발표까지", "9월 23일 개편\n9월 29일 복원 방침 발표"],
  ];
  const gap = 0.6, cw = (CW - gap * 2) / 3;
  st.forEach(([n, u, lab, d], i) => {
    const x = MX + i * (cw + gap);
    rect(s, x, 2.45, 0.6, 0.08, { fill: KAKAO });
    s.addText([{ text: n, options: { fontSize: 88, fontFace: HEAVY, color: C.background1 } }, { text: " " + u, options: { fontSize: 36, fontFace: MED, color: C.background1 } }], { x, y: 2.7, w: cw, h: 1.6, margin: 0, valign: "middle", isTextBox: true });
    T(s, lab, x, 4.5, cw, 0.45, { size: 19, face: MED, color: C.background1 });
    hline(s, x, 5.15, cw, C.text2);
    T(s, d.split("\n"), x, 5.35, cw, 0.8, { size: 13.5, color: C.accent6, lsm: 1.35 });
  });
}

// 12. 양면시장
{
  const s = light(S1, 12, { k: "양면시장의 이해관계", kc: KAKAO, t: "광고주와 가족은 무엇을 원하나", sub: "양면시장에서 플랫폼은 이용자와 광고주를 서로 연결합니다.", src: "Rochet & Tirole (2003) · Platform Competition in Two-Sided Markets  |  가족 이용 사례는 팀의 분석" });
  const cw = 4.9, xL = MX, xR = W - MX - cw, cx = MX + cw, mw = xR - cx;
  const headCard = (x, small, big, col, fill) => {
    rect(s, x, 2.15, cw, 1.15, { fill, line: col === KAKAO ? "E6CF00" : C.accent1, name: big });
    T(s, small, x + 0.3, 2.28, cw - 0.6, 0.3, { size: 12, face: MED, color: C.text2 });
    T(s, big, x + 0.3, 2.6, cw - 0.6, 0.55, { size: 26, face: HEAVY, valign: "middle" });
  };
  headCard(xL, "돈을 내는 쪽", "광고주", KAKAO, YL);
  headCard(xR, "연락하는 쪽", "가족 이용자", OURS, THEME.colors.accent3);
  s.addShape(pres.shapes.OVAL, { x: cx + mw / 2 - 0.62, y: 2.1, w: 1.24, h: 1.24, fill: { color: THEME.colors.dk1 }, line: { type: "none" }, objectName: "플랫폼" });
  T(s, "플랫폼", cx + mw / 2 - 0.62, 2.1, 1.24, 1.24, { size: 13, bold: true, color: C.background1, align: "center", valign: "middle" });
  const rows = [["광고를 더 많이 보여주기", "가족 이름을 바로 찾기"], ["앱에 머무는 시간 늘리기", "단순한 화면에서 대화하기"], ["광고 클릭으로 연결하기", "짧게 안부를 확인하고 나가기"]];
  rows.forEach(([a, b], i) => {
    const y = 3.7 + i * 0.95;
    rect(s, xL, y, cw, 0.75, { fill: "FFFFFF", line: C.accent5 });
    T(s, a, xL + 0.3, y, cw - 0.6, 0.75, { size: 17, face: MED, valign: "middle" });
    rect(s, xR, y, cw, 0.75, { fill: "FFFFFF", line: C.accent5 });
    T(s, b, xR + 0.3, y, cw - 0.6, 0.75, { size: 17, face: MED, valign: "middle" });
    s.addShape(pres.shapes.LINE, { x: cx + 0.25, y: y + 0.375, w: mw - 0.5, h: 0, line: { color: C.accent1, width: 1.5, beginArrowType: "triangle", endArrowType: "triangle" } });
  });
}

// 13. 서로 다른 관계
{
  const s = light(S1, 13, { k: "이용자 경험", kc: KAKAO, t: "한 친구 목록에 담긴 서로 다른 관계", sub: "친구탭에는 연락처가 함께 있지만, 소식을 나누고 싶은 범위는 다릅니다.", src: "연합뉴스 · 2025.09.28  /  한국언론진흥재단 · 미디어 서베이 2025년 6호  |  가족 상황은 팀의 해석" });
  const rows = [
    ["직장", "사적인 사진을 어디까지 공유할까", "상사나 거래처가 친구로 등록돼 있으면 프로필 변경을 알리는 일이 부담스러울 수 있습니다."],
    ["지인", "자주 연락하지 않는 사람의 소식까지", "연락처를 찾으러 왔다가 원치 않는 게시물이나 광고를 먼저 볼 수 있습니다."],
    ["가족", "부모님이 원하는 건 자녀와 바로 연락하는 일", "익숙한 목록의 위치가 바뀌면, 이름을 찾는 데 한 단계가 더 필요합니다."],
  ];
  rows.forEach(([lab, h, d], i) => {
    const y = 2.2 + i * 1.45, fam = i === 2;
    rect(s, MX, y, CW, 1.25, { fill: fam ? THEME.colors.accent3 : "FFFFFF", line: fam ? C.accent1 : C.accent5, lineW: fam ? 1.25 : 0.75, name: `${lab} 관계` });
    s.addShape(pres.shapes.OVAL, { x: MX + 0.35, y: y + 0.24, w: 0.78, h: 0.78, fill: { color: fam ? THEME.colors.accent1 : THEME.colors.dk1 }, line: { type: "none" } });
    T(s, lab, MX + 0.35, y + 0.24, 0.78, 0.78, { size: 15, bold: true, color: C.background1, align: "center", valign: "middle" });
    T(s, h, MX + 1.5, y + 0.2, CW - 1.9, 0.45, { size: 19, face: HEAVY, color: fam ? C.accent2 : C.text1 });
    T(s, d, MX + 1.5, y + 0.68, CW - 1.9, 0.4, { size: 14, color: C.text2 });
  });
}

// 14. 1부 정리 (검정)
{
  const s = dark(S1, 14, { k: "1부 정리 · 팀의 해석", kc: KAKAO, t: "친구탭에서 부딪힌 세 가지 조건", src: "카카오 · 연간 실적 및 if(kakao)25  /  KT나스미디어 · 2025 NPR" });
  T(s, ["빠른 연락과", "광고 노출 사이의", "갈림길"], MX, 2.3, 6, 2.4, { size: 40, face: HEAVY, color: C.background1, lsm: 1.2, valign: "middle" });
  rect(s, MX, 5.05, 1.2, 0.1, { fill: KAKAO });
  const it = [["재무", "광고를 보여줄 지면이 매출원이 됩니다."], ["시장", "부모와 자녀 세대가 이미 널리 씁니다."], ["서비스 운영", "대화 · 피드 · 쇼핑이 한 앱에 모여 있습니다."]];
  it.forEach(([a, b], i) => {
    const y = 2.15 + i * 1.4;
    hline(s, 7.2, y, W - MX - 7.2, C.text2);
    T(s, a, 7.2, y + 0.2, 5, 0.32, { size: 13, face: MED, color: KAKAO });
    T(s, b, 7.2, y + 0.58, W - MX - 7.2, 0.5, { size: 19, face: MED, color: C.background1 });
  });
  hline(s, 7.2, 2.15 + 3 * 1.4, W - MX - 7.2, C.text2);
}

// 15. 2부 장 표지
pres.addSection({ title: S2 });
{
  const s = dark(S2, 15, {});
  T(s, "2부   대안 설계", MX, 1.9, 6, 0.4, { size: 16, face: MED, color: C.accent5 });
  rect(s, MX, 2.5, 0.9, 0.1, { fill: OURS });
  T(s, "우리집 오늘", MX, 2.85, 7, 1.0, { size: 52, face: HEAVY, color: C.background1, valign: "middle" });
  T(s, ["부모님의 부탁이 해결될 때", "수익이 생기는 가족 전용 앱"], MX, 4.1, 6.5, 0.9, { size: 18, color: C.accent5, lsm: 1.4 });
  T(s, "발표 시간 13분", MX, 6.75, 4, 0.3, { size: 11, color: C.accent6 });
  rect(s, 8.55, 0.85, 3.95, 6.0, { fill: PANEL, r: 0.08, name: "화면 배경" });
  rect(s, 8.55, 0.85, 3.95, 0.08, { fill: OURS });
  phone(s, "app_mom_request.jpg", 9.35, 1.15, 5.0, "엄마의 가족방 · 정수기 필터 구매 부탁");
  T(s, "시제품 · 엄마의 가족방에 남긴 구매 부탁", 8.55, 6.42, 3.95, 0.3, { size: 11, color: C.accent5, align: "center" });
}

// 16. 서비스 제안
{
  const s = light(S2, 16, { k: "우리집 오늘 · 서비스 제안", t: "따로 사는 부모님과 자녀의 가족 앱", src: "사용자 제공 ‘우리집 오늘’ 시제품 화면과 서비스 설계" });
  const it = [
    ["초대한 가족 **4~6명**", "가족방에서 안부와 부탁을 나눕니다."],
    ["부모 화면에는 광고 **0개**", "대화방에서 큰 버튼으로 답합니다."],
    ["부탁이 **구매**로 이어질 때 수익", "제휴 판매 수수료와 소모품 재주문이 수입원입니다."],
  ];
  it.forEach(([a, b], i) => {
    const y = 2.0 + i * 1.45;
    hline(s, MX, y, 7.6, C.accent5);
    T(s, String(i + 1).padStart(2, "0"), MX, y + 0.28, 0.7, 0.5, { size: 16, face: HEAVY, color: C.accent1 });
    T(s, a, MX + 0.8, y + 0.2, 6.9, 0.6, { size: 26, face: HEAVY, valign: "middle", em: C.accent2 });
    T(s, b, MX + 0.8, y + 0.85, 6.9, 0.4, { size: 15, color: C.text2 });
  });
  hline(s, MX, 2.0 + 3 * 1.45, 7.6, C.accent5);
  rect(s, 9.2, 1.75, 3.5, 5.1, { fill: OURS, transp: 85, r: 0.08, name: "화면 배경" });
  phone(s, "app_mom_home.jpg", 9.9, 1.95, 4.4, "부모용 가족방 · 식사 확인과 대화");
  T(s, "부모 계정 · 가족방 화면", 9.2, 6.48, 3.5, 0.28, { size: 11, color: C.text2, align: "center" });
}

// 17. 핵심 대응표
{
  const s = light(S2, 17, { k: "설계 대응", t: "친구탭 사례를 가족 앱 설계에 반영한 방법", sub: "네 가지 기준으로 두 서비스의 선택을 나란히 놓았습니다.", src: "팀의 사례 분석 및 대안 설계" });
  table(s, ["기준", "카카오톡 친구탭에서 본 조건", "우리집 오늘의 설계"], [
    ["돈", "광고주가 노출에 비용을 냄", "구매가 성사되면 **판매처가 수수료** 지급"],
    ["관계", "직장 · 지인 · 가족이 한 목록에 섞임", "초대받은 **가족 4~6명**만 참여"],
    ["화면", "피드에서 친구 소식과 광고를 함께 봄", "부모 화면에는 **대화방과 큰 답 버튼**"],
    ["가치", "광고를 보여줄 기회가 늘어남", "**부탁을 해결**하고 안부를 확인하면 완료"],
  ], MX, 2.15, [1.6, 5.0, 5.43], { headFill: [C.text1, KAKAO, OURS], rowH: 0.78, size: 17, firstCenter: true, tintCol: 2 });
  callout(s, "회사가 수수료를 받는 순간과 **가족의 부탁이 해결되는 순간**을 맞췄습니다.", 6.3, OURS);
}

// 18. 대안 수익 구조
{
  const s = light(S2, 18, { k: "우리집 오늘 · 수익 구조", t: "구매가 성사되면 판매처가 수수료를 낸다", src: "팀의 제안 모델  |  부모용 가족방에는 광고를 두지 않음" });
  moneyFlow(s, {
    accent: OURS, inLabel: "부탁 · 구매", outLabel: "가족방 · 주문 공유",
    left: [{ t: "부모님", s: "필요한 물건을 부탁" }, { t: "자녀", s: "판매처 비교 · 구매" }],
    center: { t: "우리집 오늘", s: "가족 전용 앱\n구매 연결과 재주문" },
    right: [
      { t: "제휴 판매처", s: "첫 구매가 성사될 때", big: "주 수익", label: "판매 수수료", hot: true },
      { t: "제휴 판매처", s: "소모품을 다시 살 때", big: "반복", label: "반복 수수료", hot: true },
      { t: "선물 구매자", s: "마음 카드 · 선물은 보조 수익", label: "선물 결제" },
    ],
  });
  callout(s, "주 수익은 **구매 연결 수수료**이며, 소모품을 재주문하면 같은 수익이 반복됩니다.", 6.35, OURS, { size: 15 });
}

// 19. 구매 여정
{
  const s = light(S2, 19, { k: "제안한 구매 여정", t: "정수기 필터를 부탁하고 다시 사기까지", sub: "부모님이 대화방에 “정수기 필터 사 줘”라고 쓰고 사진을 올리는 상황입니다.", src: "팀의 서비스 설계  |  판매처 비교 · 주문 · 배송 공유 · 재주문은 제안 기능" });
  const st = [
    ["부모", "부탁", "필터 사진을\n가족방에 올림"],
    ["자녀", "비교", "판매처 3곳의\n가격 확인"],
    ["자녀", "구매", "부모님 집으로\n배송지 입력", "판매 수수료"],
    ["가족", "배송 공유", "주문 · 배송 · 도착을\n가족방에서 확인"],
    ["자녀", "재주문", "교체 시기 알림을\n받고 다시 구매", "반복 수수료"],
  ];
  const gap = 0.38, bw = (CW - gap * 4) / 5;
  st.forEach(([who, t, d, fee], i) => {
    const x = MX + i * (bw + gap), hot = !!fee;
    tag(s, who, x, 2.2, 0.8, { fill: who === "부모" ? C.text1 : undefined, line: who === "부모" ? undefined : C.accent6, color: who === "부모" ? C.background1 : C.text2, h: 0.3 });
    rect(s, x, 2.7, bw, 1.25, { fill: hot ? THEME.colors.accent1 : "FFFFFF", line: hot ? undefined : C.accent5, name: `단계 ${t}` });
    T(s, String(i + 1), x + 0.15, 2.78, 0.5, 0.3, { size: 11, bold: true, color: hot ? C.background1 : C.accent6 });
    T(s, t, x, 2.7, bw, 1.25, { size: 22, face: HEAVY, align: "center", valign: "middle", color: hot ? C.background1 : C.text1 });
    if (i < 4) arrow(s, x + bw + 0.05, x + bw + gap - 0.05, 3.32, C.accent6);
    T(s, d.split("\n"), x, 4.15, bw, 0.8, { size: 14, color: C.text1, align: "center", lsm: 1.35 });
    if (fee) {
      vline(s, x + bw / 2, 5.05, 0.35, C.accent1, 1.25);
      tag(s, "₩ " + fee, x + 0.15, 5.45, bw - 0.3, { fill: THEME.colors.accent3, line: C.accent1, color: C.accent2, h: 0.4, size: 13 });
    }
  });
  callout(s, "수익은 실제 구매가 성사되는 **두 순간**에만 생깁니다.", 6.3, OURS, { size: 15 });
}

// 20. 수수료 추정 (검정)
{
  const s = dark(S2, 20, { k: "수수료 매출 추정 · 모든 입력은 가정", t: "1만 가구가 한 달에 두 번 구매한다면", src: "비용 차감 전 수수료 매출  |  3%는 예시 요율(쿠팡 파트너스 2025년 7월 가이드)  |  검증할 값은 가구당 부탁 건수와 구매 전환율" });
  s.addText([{ text: "월 ", options: { fontSize: 40, fontFace: MED, color: C.background1 } }, { text: "1,800만", options: { fontSize: 76, fontFace: HEAVY, color: C.accent1 } }, { text: " 원", options: { fontSize: 40, fontFace: MED, color: C.background1 } }], { x: MX, y: 1.95, w: 7.3, h: 1.35, margin: 0, valign: "middle", isTextBox: true });
  T(s, "연 2억 1,600만 원", MX, 3.35, 7, 0.45, { size: 20, face: MED, color: C.accent5 });
  T(s, "1만 가구 × 월 2건 × 3만 원 × 3%", MX, 3.85, 7, 0.35, { size: 14, color: C.accent6 });
  hline(s, MX, 4.45, 7.1, C.text2);
  T(s, "같은 조건에서 이용 가구가 늘어나면", MX, 4.6, 7, 0.35, { size: 13, face: MED, color: C.accent6 });
  [["1만 가구", 0.56, "월 1,800만 원", true], ["5만 가구", 2.8, "월 9,000만 원"], ["10만 가구", 5.6, "월 1억 8,000만 원"]].forEach(([lab, w, v, hot], i) => {
    const y = 5.08 + i * 0.55;
    T(s, lab, MX, y, 1.2, 0.4, { size: 13, color: C.accent5, valign: "middle" });
    rect(s, MX + 1.25, y + 0.08, w * 0.72, 0.26, { fill: hot ? THEME.colors.accent1 : "6E6964", name: `${lab} 막대` });
    T(s, v, MX + 1.25 + w * 0.72 + 0.15, y, 2.5, 0.4, { size: 13, bold: true, color: C.background1, valign: "middle" });
  });
  const px = 8.4, pw = W - MX - px;
  rect(s, px, 1.95, pw, 4.75, { fill: PANEL, name: "가정 입력 패널" });
  rect(s, px, 1.95, pw, 0.08, { fill: OURS });
  T(s, "입력값", px + 0.35, 2.2, 3, 0.35, { size: 13, face: MED, color: C.accent6 });
  [["이용 가구", "1만 가구"], ["가구당 월 구매 완료", "2건"], ["건당 평균 구매액", "3만 원"], ["판매 수수료율", "3%"]].forEach(([a, b], i) => {
    const y = 2.7 + i * 0.85;
    T(s, a, px + 0.35, y - 0.02, 2.4, 0.3, { size: 13.5, color: C.accent5 });
    tag(s, "가정", px + 0.35, y + 0.34, 0.55, { line: C.accent1, color: C.accent1, h: 0.24, size: 9.5 });
    T(s, b, px + 2.2, y, pw - 2.55, 0.6, { size: 21, face: HEAVY, color: C.background1, align: "right", valign: "middle" });
    hline(s, px + 0.35, y + 0.7, pw - 0.7, "444444");
  });
  T(s, "부탁 2건이 모두 구매로 이어질 때", px + 0.35, 6.15, pw - 0.7, 0.35, { size: 11.5, color: C.accent6 });
}

// 21. 모델 비교
{
  const s = light(S2, 21, { k: "모델 비교", t: "어떤 행동에서 매출이 생기나", sub: "광고 노출과 구매 완료는 회사가 집중할 일을 다르게 만듭니다.", src: "팀의 모델 비교  |  카카오톡 열은 피드 광고에 한정" });
  table(s, ["비교 기준", "카카오톡 피드 광고", "우리집 오늘 구매 연결"], [
    ["돈 버는 방식", "광고를 노출하고 광고비를 받음", "부탁한 물건이 팔리면 **수수료**를 받음"],
    ["사용자 경험", "친구 소식을 보면서 광고를 접함", "사려던 물건을 비교하고 주문함"],
    ["회사가 보는 지표", "광고 노출 기회와 체류시간", "부탁의 **구매 전환**과 완료"],
    ["과제 설계 요소", "광고 기반 모델", "제휴 판매 수수료와 소모품 재주문"],
  ], MX, 2.15, [2.4, 4.6, 5.03], { headFill: [C.text1, KAKAO, OURS], rowH: 0.78, size: 17, firstCenter: true, tintCol: 2 });
  callout(s, "가족 입장에서 성공은 **필요한 물건이 제때 도착하는 것**입니다.", 6.3, OURS);
}

// 22. 시제품 화면
{
  const s = light(S2, 22, { k: "시제품 · 실제 화면", t: "부모는 답하고, 자녀는 묻는다", src: "‘우리집 오늘’ 시제품 직접 캡처 · 핵심 조작 부분 확대" });
  const fw = 2.62, fh = fw / 0.75, g = 0.3, groupGap = 0.87;
  const groups = [["부모 화면 · 엄마 계정", C.text1, [["crop_mom_card.jpg", "카드에 큰 버튼으로 답하기"], ["crop_mom_request.jpg", "대화방에 구매 부탁 남기기"]]],
    ["자녀 화면 · 민수 계정", OURS, [["crop_minsu_home.jpg", "안부 질문을 한 번에 보내기"], ["crop_minsu_card.jpg", "마음 카드의 답 버튼 정하기"]]]];
  groups.forEach(([lab, col, shots], gi) => {
    const gx = MX + gi * (2 * fw + g + groupGap);
    rect(s, gx, 1.85, 2 * fw + g, 0.4, { fill: col, name: lab });
    T(s, lab, gx, 1.85, 2 * fw + g, 0.4, { size: 13, bold: true, color: C.background1, align: "center", valign: "middle" });
    shots.forEach(([f, cap], i) => {
      const x = gx + i * (fw + g);
      pic(s, f, x, 2.42, fw, fh, { alt: cap });
      rect(s, x, 2.42, fw, fh, { line: C.accent5, name: `${cap} 테두리` });
      T(s, cap, x - 0.1, 2.42 + fh + 0.12, fw + 0.2, 0.35, { size: 13.5, face: MED, align: "center" });
    });
  });
}

// 23. 1분 시연
{
  const s = light(S2, 23, { k: "1분 시연", t: "엄마의 필터 부탁이 주문으로 이어지는 과정", src: "0:00–0:15 부탁 등록 · 확인은 시제품  /  가격 비교 · 결제 · 배송 공유는 제안 시나리오" });
  const rows = [["0:00", "엄마", "필터 사진과 부탁 남기기", "시제품"], ["0:15", "민수", "부탁을 열고 판매처 3곳 비교", "비교 예정"], ["0:35", "민수", "엄마 집 주소로 주문", "설계안"], ["0:50", "엄마", "가족방에서 배송 상태 확인", "설계안"]];
  const tw = 7.9;
  hline(s, MX, 2.05, tw, C.text1, 1);
  rows.forEach(([t, who, act, st], i) => {
    const y = 2.05 + i * 0.9;
    T(s, t, MX, y, 1.0, 0.9, { size: 20, face: HEAVY, valign: "middle" });
    T(s, who, MX + 1.1, y, 0.8, 0.9, { size: 14, color: C.text2, valign: "middle" });
    T(s, act, MX + 1.9, y, 4.4, 0.9, { size: 17, face: MED, valign: "middle" });
    const real = st === "시제품";
    tag(s, st, MX + tw - 1.25, y + 0.28, 1.25, { fill: real ? OURS : undefined, line: real ? undefined : C.accent6, color: real ? C.background1 : C.text2 });
    hline(s, MX, y + 0.9, tw, C.accent5);
  });
  T(s, "시제품 열기  ↗", MX, 5.95, 4, 0.4, { size: 18, face: MED, color: C.accent2, link: "https://ourhome-today.kimyj-financetest.workers.dev" });
  T(s, "ourhome-today.kimyj-financetest.workers.dev", MX, 6.38, 6, 0.3, { size: 12, color: C.text2 });
  rect(s, 9.35, 1.85, 3.35, 5.05, { fill: OURS, transp: 85, r: 0.08, name: "화면 배경" });
  phone(s, "app_minsu_request_detail.jpg", 9.98, 2.02, 4.35, "구매 부탁 상세 · 판매처 찾아보기 준비 중");
  T(s, "현 시제품 · 판매처 찾기는 준비 중", 9.35, 6.53, 3.35, 0.28, { size: 11, color: C.text2, align: "center" });
}

// 24. 벤치마킹 1
{
  const s = light(S2, 24, { k: "벤치마킹 1 · 카카오톡 선물하기", t: "카카오톡 선물하기의 구매자와 수령인", sub: "결제하는 사람과 상품을 받는 사람이 다른 거래 방식입니다.", src: "카카오 · 2025년 연간·4분기 실적 보도자료(2026.02.12) 원문 캡처  |  2,534억 원은 선물하기와 톡딜 등을 포함한 커머스 매출" });
  const flow = (y, name, col, fill, nodes, labels) => {
    rect(s, MX, y, 0.07, 0.85, { fill: col });
    T(s, name, MX + 0.25, y, 2.0, 0.85, { size: 16, face: HEAVY, valign: "middle" });
    const bx = 2.95, bw = 1.85, g = 0.75;
    nodes.forEach((n, i) => {
      const x = bx + i * (bw + g);
      rect(s, x, y, bw, 0.85, { fill, name: n });
      T(s, n, x, y, bw, 0.85, { size: 15.5, face: MED, align: "center", valign: "middle" });
      if (i < 2) { arrow(s, x + bw + 0.08, x + bw + g - 0.08, y + 0.42, C.text1); T(s, labels[i], x + bw - 0.3, y + 0.9, g + 0.6, 0.28, { size: 11, color: C.text2, align: "center" }); }
    });
  };
  flow(2.1, "카카오톡\n선물하기", KAKAO, YL, ["보내는 사람", "카카오 · 판매처", "받는 사람"], ["선물 결제", "상품 배송"]);
  flow(3.5, "우리집 오늘", OURS, THEME.colors.accent3, ["자녀", "제휴 판매처", "부모님"], ["구매", "부모님 댁 배송"]);
  tag(s, "차이: 부모님이 먼저 부탁", 2.95, 4.72, 2.6, { line: C.accent1, color: C.accent2, h: 0.32, size: 11.5 });
  cap(s, "cap_kakao_q4_gift.png", MX, 5.3, 7.3, 1.55, { left: true, top: true, alt: "카카오 4분기 실적 보도자료 캡처 · 선물하기 거래액 전년 동기 대비 14% 성장" });
  const sx = 10.6;
  vline(s, sx - 0.3, 2.1, 4.7, C.accent5);
  T(s, "선물하기 거래액", sx, 2.15, 2.2, 0.3, { size: 12, face: MED, color: C.text2 });
  T(s, "+14%", sx, 2.55, 2.2, 1.1, { size: 54, face: HEAVY, valign: "middle" });
  T(s, ["2025년 4분기", "전년 동기 대비"], sx, 3.75, 2.2, 0.7, { size: 13, color: C.text2, lsm: 1.35 });
  T(s, ["← 카카오 보도자료", "원문 문단"], sx, 5.6, 2.2, 0.7, { size: 11, color: C.accent6, lsm: 1.35 });
}

// 25. 벤치마킹 2
{
  const s = light(S2, 25, { k: "벤치마킹 2 · 정기배송과 제휴 판매", t: "정기배송의 주기와 제휴 구매의 수수료", src: "Amazon · How you can save time and money with Amazon Subscribe & Save 원문 캡처  /  쿠팡 파트너스 · 이용 가이드 2025년 7월판 42쪽 캡처" });
  const cw = (CW - 0.6) / 2;
  [["cap_amazon_sns.png", "Amazon Subscribe & Save", "최대 15%", "할인", "정한 주기로 배송 · 최대 15% 할인", "교체 시기 알림과 원터치 재주문"],
   ["cap_coupang42.png", "쿠팡 파트너스", "3%", "기본 예시 요율", "제휴 링크로 구매하면 수수료 지급", "부탁한 물건을 사면 판매처가 수수료 지급"]].forEach(([img, name, big, bl, d, apply], i) => {
    const x = MX + i * (cw + 0.6);
    cap(s, img, x + 0.1, 1.95, cw - 0.2, 2.55, { alt: `${name} 원문 캡처` });
    T(s, name, x, 4.75, cw - 1.9, 0.5, { size: 19, face: HEAVY, valign: "middle" });
    T(s, big, x + cw - 1.9, 4.7, 1.9, 0.6, { size: 30, face: HEAVY, align: "right", valign: "middle", color: C.accent2 });
    T(s, bl, x + cw - 1.9, 5.28, 1.9, 0.25, { size: 10.5, color: C.text2, align: "right" });
    T(s, d, x, 5.3, cw - 2.0, 0.35, { size: 13.5, color: C.text1 });
    rect(s, x, 5.85, cw, 0.8, { fill: THEME.colors.accent3, name: "적용" });
    rect(s, x, 5.85, 0.07, 0.8, { fill: OURS });
    T(s, "우리집 오늘에 적용", x + 0.3, 5.91, cw - 0.5, 0.28, { size: 11, face: MED, color: C.accent2 });
    T(s, apply, x + 0.3, 6.17, cw - 0.5, 0.4, { size: 16, face: MED });
  });
}

// 26. 실행 계획
{
  const s = light(S2, 26, { k: "실행 계획", t: "시제품 다음에 무엇을 검증할까", sub: "각 단계마다 다음 단계로 넘어가기 전에 확인할 행동이 있습니다.", src: "1단계는 시제품 기준  |  2~4단계는 계획이며 시범 가구 수와 기간은 미정" });
  const st = [["시제품 완성", "가족방 · 안부 묻기 · 구매 부탁", "핵심 화면 작동", true], ["가족 시범 운영", "실제 가족이 매주 사용하는지 관찰", "가구당 월 부탁 건수"], ["구매 기능 연결", "가격 비교 · 주문 · 배송 상태 공유", "부탁의 구매 전환율"], ["재주문 확장", "소모품 교체 알림 · 선물 기능", "재주문율"]];
  const gap = 0.35, cw = (CW - gap * 3) / 4, ly = 2.55;
  hline(s, MX, ly, CW, C.accent5, 1.5);
  hline(s, MX, ly, cw / 2, C.accent1, 2.5);
  st.forEach(([t, d, m, now], i) => {
    const x = MX + i * (cw + gap);
    s.addShape(pres.shapes.OVAL, { x: x, y: ly - 0.14, w: 0.28, h: 0.28, fill: { color: now ? THEME.colors.accent1 : "FFFFFF" }, line: { color: now ? THEME.colors.accent1 : THEME.colors.accent6, width: 1.25 } });
    if (now) tag(s, "현재", x + 0.4, ly - 0.17, 0.7, { fill: OURS, color: C.background1, h: 0.3, size: 10.5 });
    T(s, String(i + 1).padStart(2, "0"), x, 2.95, 1, 0.4, { size: 16, face: HEAVY, color: now ? C.accent2 : C.accent6 });
    T(s, t, x, 3.35, cw, 0.5, { size: 21, face: HEAVY });
    T(s, d, x, 3.95, cw - 0.1, 0.75, { size: 13.5, color: C.text2, lsm: 1.35 });
    rect(s, x, 5.0, cw, 1.1, { fill: now ? THEME.colors.accent3 : "FFFFFF", line: now ? C.accent1 : C.accent5, name: `확인 지표 ${i + 1}` });
    T(s, "확인할 것", x + 0.2, 5.1, cw - 0.4, 0.28, { size: 10.5, face: MED, color: C.accent6 });
    T(s, m, x + 0.2, 5.4, cw - 0.4, 0.5, { size: 16, bold: true, color: now ? C.accent2 : C.text1, valign: "middle" });
  });
}

// 27. 리스크
{
  const s = light(S2, 27, { k: "리스크와 대응", t: "가족이 새 앱을 쓰게 만드는 조건", sub: "가장 큰 장벽은 가족이 카카오톡을 이미 익숙하게 쓴다는 점입니다.", src: "팀의 리스크 검토와 시범 운영 계획" });
  table(s, ["우려", "설계와 검증 방법"], [
    ["새 앱으로 옮기는 수고", "가족의 부탁 · 확인 · 구매를 한곳에서 해결"],
    ["부모님께 쇼핑을 권하는 부담", "부모 화면에는 광고 없이, 자녀의 구매 화면에만 상품 표시"],
    ["약 · 건강식품 취급의 부담", "생필품 · 소모품부터 시작하고 의약품은 연결 대상에서 제외"],
    ["거래가 적으면 줄어드는 매출", "시범 운영에서 가구당 월 부탁 건수와 구매 전환율 확인"],
    ["쇼핑몰에서 직접 사도 된다는 의견", "부탁 내용 · 배송지 · 진행 공유 · 교체 알림을 연결"],
  ], MX, 2.15, [4.3, 7.73], { headFill: [C.text1, OURS], rowH: 0.74, size: 16 });
}

// 28. 시사점
pres.addSection({ title: S3 });
{
  const s = dark(S3, 28, { src: "화면 · ‘우리집 오늘’ 시제품 직접 캡처 (엄마 계정 · 마음 카드)" });
  kicker(s, "시사점", OURS, true);
  T(s, "누가 왜 돈을 낼까", MX, 1.3, 7, 0.9, { size: 40, face: HEAVY, color: C.background1, valign: "middle" });
  const stmt = (y, col, who, line) => {
    rect(s, MX, y, 0.07, 0.95, { fill: col });
    T(s, who, MX + 0.28, y, 6, 0.32, { size: 12.5, face: MED, color: C.accent6 });
    T(s, line, MX + 0.28, y + 0.38, 7.2, 0.55, { size: 20, face: MED, color: C.background1 });
  };
  stmt(2.75, KAKAO, "카카오톡", "광고주는 이용자의 관심에 돈을 냅니다.");
  stmt(4.0, OURS, "우리집 오늘", "판매처는 가족의 구매가 성사될 때 돈을 냅니다.");
  T(s, ["누가 왜 돈을 내고, 그때 이용자가", "하려던 일도 함께 해결되는가?"], MX, 5.45, 7, 0.85, { size: 17, color: C.accent1, lsm: 1.35, bold: true });
  rect(s, 8.75, 0.95, 3.93, 5.8, { fill: PANEL, r: 0.08, name: "화면 배경" });
  rect(s, 8.75, 0.95, 3.93, 0.08, { fill: OURS });
  phone(s, "app_mom_card.jpg", 9.62, 1.3, 4.65, "엄마 계정 · 자녀가 보낸 마음 카드에 큰 버튼으로 답하기");
  T(s, "부모 화면에는 광고 대신 가족의 안부", 8.75, 6.2, 3.93, 0.3, { size: 11, color: C.accent5, align: "center" });
}

// 29. 토론
{
  const s = dark(S3, 29, { k: "토론", t: "함께 이야기해 보고 싶은 두 가지" });
  const q = (y, label, col, txt, dk) => {
    hline(s, MX, y, CW, C.text2);
    tag(s, label, MX, y + 0.45, 1.25, { fill: col, color: dk ? C.text1 : C.background1, h: 0.4, size: 13 });
    T(s, txt, MX + 1.7, y + 0.3, CW - 1.7, 1.2, { size: 24, face: MED, color: C.background1, lsm: 1.35 });
  };
  q(2.2, "질문 1", OURS, ["가족 소통처럼 무료가 익숙한 서비스에서", "구매 연결 수수료만으로 운영이 가능할까요?"]);
  q(4.1, "질문 2", KAKAO, ["카카오톡이 가족방의 구매 부탁을 연결하는 데 집중했다면", "이용자 경험은 어떻게 달라졌을까요?"], true);
  hline(s, MX, 6.0, CW, C.text2);
  T(s, "감사합니다", MX, 6.3, 4, 0.45, { size: 18, face: HEAVY, color: C.accent1 });
}

// 30. 참고자료
{
  const s = light(S3, 30, { k: "참고자료", t: "참고문헌과 자료 출처", sub: "자료명을 누르면 원문을 열 수 있습니다. 개별 장표의 발표자 노트에도 출처를 넣었습니다." });
  const groups = [
    ["기업 공식자료", [
      ["카카오 · 2025년 4분기 및 연간 실적발표", "https://t1.kakaocdn.net/kakaocorp/admin/ir/results-announcement/5931.pdf"],
      ["카카오 · 2025년 2분기 실적발표", "https://www.kakaocorp.com/page/detail/11651?lang=KOR"],
      ["카카오 · if(kakao)25 개편 발표", "https://www.kakaocorp.com/page/detail/11725"],
      ["카카오 · 2025년 4분기 실적 보도자료", "https://www.kakaocorp.com/page/detail/11931"]]],
    ["이용자 조사와 학술자료", [
      ["KT나스미디어 · 2025 NPR, 42쪽", "https://www.nasmedia.co.kr/wp-content/uploads/2025/05/2025_NPR_%EC%9A%94%EC%95%BD%EB%B3%B4%EA%B3%A0%EC%84%9C_f.pdf#page=42"],
      ["한국언론진흥재단 · 미디어 서베이 2025년 6호", "https://media.kpf.or.kr/web/media/main.do?dbComFileId=TR10158441"],
      ["Rochet & Tirole (2003) · Platform Competition", "https://doi.org/10.1162/154247603322493212"]]],
    ["외부 보도", [
      ["연합뉴스 · 개편 직후 앱마켓 리뷰 분석, 2025.09.28", "https://www.yna.co.kr/view/AKR20250926115300017"],
      ["한국일보 · 구글플레이 평점 보도, 2025.09.28", "https://www.hankookilbo.com/news/article/amp/A2025092813430005638"],
      ["연합뉴스 · 친구 목록 복원 방침, 2025.09.30", "https://www.yna.co.kr/amp/view/AKR20250930053051017"],
      ["이데일리 · 목록형 복원 업데이트, 2025.12.16", "https://www.edaily.co.kr/News/Read?mediaCodeNo=257&newsId=03227526642399176"]]],
    ["벤치마킹과 시각 자료", [
      ["Amazon · Subscribe & Save 공식 안내", "https://www.aboutamazon.com/news/retail/how-you-can-save-time-and-money-with-amazon-subscribe-save"],
      ["쿠팡 파트너스 · 이용 가이드, 2025년 7월", "https://partners.coupangcdn.com/partners-guide/partners-guide-20250714121952.pdf#page=42"],
      ["시제품 화면 · 우리집 오늘 팀 직접 캡처", null],
      ["캡처 · 각 원문 화면에 팀이 강조 표시를 더함", null]]],
  ];
  const cw = (CW - 0.6) / 2;
  groups.forEach(([g, items], gi) => {
    const x = MX + (gi % 2) * (cw + 0.6), y = 2.05 + Math.floor(gi / 2) * 2.45;
    hline(s, x, y, cw, C.text1, 1);
    T(s, g, x, y + 0.12, cw, 0.35, { size: 14, face: HEAVY });
    items.forEach(([t, url], i) => T(s, t, x, y + 0.6 + i * 0.4, cw, 0.34, { size: 12.5, color: url ? C.accent2 : C.text2, link: url || undefined }));
  });
}

(async () => {
  await pres.writeFile({ fileName: OUT });
  await applyTheme(OUT, THEME);
  console.log("written", OUT);
})();
