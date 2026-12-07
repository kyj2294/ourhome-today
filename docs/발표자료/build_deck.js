// 비즈니스모델 설계 프로젝트 발표자료 — 카카오톡 친구탭 개편 × 우리집 오늘
// 실행: NODE_PATH=<pptxgenjs가 설치된 node_modules> APPLY_THEME=<pptx 스킬>/scripts/apply_theme.js node build_deck.js
// 출력: 같은 폴더의 카카오톡_우리집오늘_발표자료.pptx
// 내용·수치·발표자 노트: 사용자가 준 「카카오톡_우리집오늘_발표자료.pptx」(출처 포함)를 그대로 따름 → notes.json
// 디자인: 코랄 FF5A5A · 검정 1A1A1A · 바탕 F6F5F3 · Noto Sans KR. 노랑(FEE500)은 '카카오톡 쪽'을 가리킬 때만 씀
// 이미지: images/ (앱 화면은 시제품 직접 캡처, cap_* 는 원문 웹페이지·PDF 직접 캡처 · 출처는 각 장 하단과 마지막 장)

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
pres.title = "화면은 돈 내는 사람을 닮는다";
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
  "cap_wiki_snap.png": [1580, 440], "cap_wiki_insta.png": [1580, 750], "cap_wiki_soap.png": [900, 490],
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
// 돈의 흐름 — 카카오톡과 우리집 오늘이 같은 틀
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

// 장 표지: 흐린 배경 단어 + 영어 한 줄 + 우리말 번역 (예시 자료의 장 표지 방식)
function divider(sec, n, o) {
  const s = pres.addSlide({ masterName: "DARK", sectionTitle: sec });
  for (let i = 0; i < 4; i++) {
    T(s, Array(6).fill(o.bg).join("  "), -0.4 - (i % 2) * 1.6, 0.8 + i * 1.66, W + 6, 1.5, { size: 104, face: HEAVY, color: "242424", wrap: false, valign: "middle", lsm: 1 });
  }
  const tw = o.tw || CW;
  T(s, o.small, MX, 1.75, tw, 0.35, { size: 13, face: MED, color: C.accent6, valign: "middle" });
  rect(s, MX, 2.25, 0.9, 0.1, { fill: o.accent });
  T(s, o.big, MX, 2.55, tw, 2.0, { size: o.size || 50, face: HEAVY, color: C.background1, onDark: true, em: o.accent, lsm: 1.1, valign: "middle" });
  T(s, o.kor, MX, 4.75, tw, 0.5, { size: 22, face: MED, color: C.background1, valign: "middle" });
  T(s, o.note, MX, 5.35, tw, 0.4, { size: 13, color: C.accent6, valign: "middle" });
  s.addNotes(NOTES[n]);
  return s;
}
// 개념도용 휴대폰 틀 (실제 화면 아님)
function wire(s, x, y, w, h, mode) {
  rect(s, x, y, w, h, { fill: C.text1, r: 0.12, name: `개념도 틀 ${mode}` });
  const ix = x + 0.1, iy = y + 0.22, iw = w - 0.2, ih = h - 0.4;
  rect(s, ix, iy, iw, ih, { fill: "FFFFFF", name: `개념도 화면 ${mode}` });
  T(s, mode === "list" ? "친구" : "친구 소식", ix + 0.15, iy + 0.1, iw - 0.3, 0.3, { size: 11, bold: true, valign: "middle" });
  hline(s, ix, iy + 0.48, iw, C.accent5);
  if (mode === "list") {
    ["엄마", "아빠", "누나", "김 부장님", "동창 지수", "헬스장"].forEach((nm, i) => {
      const ry = iy + 0.6 + i * 0.47;
      s.addShape(pres.shapes.OVAL, { x: ix + 0.15, y: ry, w: 0.36, h: 0.36, fill: { color: i < 3 ? THEME.colors.accent1 : THEME.colors.accent5 }, line: { type: "none" } });
      T(s, nm, ix + 0.62, ry, iw - 0.75, 0.36, { size: 11, valign: "middle", bold: i < 3 });
    });
  } else {
    const g = 0.08, tw = (iw - 0.3 - g) / 2, th = 0.84;
    for (let r = 0; r < 3; r++) for (let c = 0; c < 2; c++) {
      const tx = ix + 0.15 + c * (tw + g), ty = iy + 0.62 + r * (th + g), ad = (r === 1 && c === 1);
      rect(s, tx, ty, tw, th, { fill: ad ? THEME.colors.accent4 : THEME.colors.accent5, name: ad ? "광고 칸" : "소식 칸" });
      T(s, ad ? "광고" : ["사진", "프로필 변경", "게시물", "", "사진", "생일"][r * 2 + c], tx, ty, tw, th, { size: 10.5, bold: ad, color: ad ? C.text1 : C.text2, align: "center", valign: "middle" });
    }
  }
}

// ======================================================================
const S0 = "질문", S1 = "사례 · 카카오톡 친구탭", S2 = "대안 · 우리집 오늘", S3 = "맺으며";
pres.addSection({ title: S0 });

// 1. 표지
{
  const s = pres.addSlide({ masterName: "PHOTO", sectionTitle: S0 });
  pic(s, "cap_kakao_stage.jpg", 7.45, 0, W - 7.45, H, { cover: true, alt: "if(kakao)25 무대에서 발표하는 카카오 대표 (카카오 보도자료 사진)" });
  rect(s, 7.38, 0, 0.07, H, { fill: OURS, name: "코랄 세로선" });
  T(s, "비즈니스모델 설계 프로젝트", MX, 0.55, 6, 0.3, { size: 11, face: MED, color: C.accent6 });
  tag(s, "카카오톡 친구탭 개편 × 우리집 오늘", MX, 1.45, 3.7, { fill: OURS, color: C.background1, h: 0.38, size: 12 });
  T(s, ["화면은", "돈 내는 사람을", "**닮는다**"], MX, 2.0, 6.6, 2.4, { size: 46, face: HEAVY, color: C.background1, onDark: true, lsm: 1.12, valign: "middle" });
  hline(s, MX, 4.6, 6.2, C.text2);
  T(s, ["광고 기반 모델의 갈림길에서 설계한", "가족 앱 비즈니스모델 ‘우리집 오늘’"], MX, 4.82, 6.4, 0.9, { size: 18, color: C.accent5, lsm: 1.35 });
  T(s, "2026년 12월", MX, 6.55, 4, 0.3, { size: 12, color: C.accent6 });
  rect(s, 7.45, 6.95, W - 7.45, 0.55, { fill: C.text1, transp: 35, name: "사진 출처 띠" });
  T(s, "사진 · 카카오 보도자료, if(kakao)25 키노트 (2025.09.23)", 7.65, 6.95, 5.4, 0.55, { size: 9, color: C.background1, align: "right", valign: "middle" });
  s.addNotes(NOTES[1]);
}

// 2. 시작 질문
{
  const s = light(S0, 2, { k: "시작 질문", t: "카카오톡에 돈을 낸 적 있으신가요?", src: "카카오 · 2025년 4분기 및 연간 실적발표(IR), 11쪽 실적요약 캡처 · 단위 십억 원" });
  T(s, "가족에게 보내는 메시지 한 통", MX, 2.2, 5.4, 0.35, { size: 15, face: MED, color: C.text2 });
  T(s, "0원", MX, 2.6, 5.6, 1.5, { size: 80, face: HEAVY, valign: "middle" });
  rect(s, MX, 4.3, 0.7, 0.08, { fill: C.text1 });
  T(s, "이용자가 내는 메시지 이용료", MX, 4.55, 5.4, 0.4, { size: 16 });
  vline(s, 6.55, 2.25, 4.4, C.accent5);
  T(s, "같은 해 카카오 톡비즈 매출", 7.0, 2.2, 5.6, 0.35, { size: 15, face: MED, color: C.text2 });
  T(s, "약 2.26조 원", 7.0, 2.55, 5.7, 0.95, { size: 52, face: HEAVY, color: C.accent2, valign: "middle" });
  T(s, "2025년 연간 · 광고와 커머스", 7.0, 3.55, 5.6, 0.35, { size: 15 });
  cap(s, "cap_kakao_ir11.png", 7.1, 4.25, 5.55, 1.6, { left: true, label: "카카오 IR 실적요약 표 원문 · 빨간 줄: 톡비즈 2025년 2,257(십억 원)", alt: "카카오 IR 실적요약 표 · 톡비즈 2025년 2,257십억 원 표시" });
  callout(s, "그럼 이 돈은 **누가** 냈을까요?", 5.75, OURS, { size: 22 });
}

// 3. 퀴즈
{
  const s = light(S0, 3, { k: "퀴즈", t: "Q. 톡비즈 2조 2,570억 원, 누가 냈을까?", sub: "손을 들어 주세요. 정답이 하나가 아닐 수도 있습니다.", src: "카카오 · 2025년 4분기 및 연간 실적발표(IR)" });
  const opts = [["이용자의 메시지 요금", "가족에게 메시지를 보낼 때마다"], ["광고주의 광고비", "이용자의 시선이 머무는 지면에"], ["선물하기 · 쇼핑 구매자", "상품을 고르고 결제할 때"], ["이모티콘 구매자", "유료 콘텐츠와 구독"]];
  const gap = 0.4, cw = (CW - gap) / 2, ch = 1.7;
  opts.forEach(([h, d], i) => {
    const x = MX + (i % 2) * (cw + gap), y = 2.2 + Math.floor(i / 2) * (ch + 0.3);
    rect(s, x, y, cw, ch, { fill: "FFFFFF", line: C.accent5, name: `보기 ${i + 1}` });
    s.addShape(pres.shapes.OVAL, { x: x + 0.4, y: y + ch / 2 - 0.42, w: 0.84, h: 0.84, fill: { color: THEME.colors.dk1 }, line: { type: "none" }, objectName: `보기 번호 ${i + 1}` });
    T(s, String(i + 1), x + 0.4, y + ch / 2 - 0.42, 0.84, 0.84, { size: 26, face: HEAVY, color: C.background1, align: "center", valign: "middle" });
    T(s, h, x + 1.55, y + 0.32, cw - 1.8, 0.6, { size: 24, face: HEAVY, valign: "middle" });
    T(s, d, x + 1.55, y + 0.95, cw - 1.8, 0.4, { size: 14, color: C.text2 });
  });
  T(s, "정답은 옛날이야기 하나 뒤에 →", MX, 6.25, CW, 0.4, { size: 14, face: MED, color: C.text2, align: "right", valign: "middle" });
}

// 4. 소프 오페라
{
  const s = light(S0, 4, { k: "잠깐, 옛날이야기", t: "드라마를 왜 ‘소프 오페라’라고 부를까?", sub: "미국 라디오 연속극의 광고주는 비누 회사였습니다.", src: "Wikipedia · 「Soap opera」 첫 문단 원문 캡처(강조 표시는 팀)" });
  cap(s, "cap_wiki_soap.png", MX + 0.1, 2.15, 6.2, 3.9, { left: true, label: "Wikipedia 「Soap opera」 · “soap opera라는 말은 라디오 드라마의 비누 회사 후원에서 비롯됐다”", alt: "위키백과 Soap opera 첫 문단 캡처 · sponsorship by soap manufacturers 강조" });
  const x = 7.55, w = W - MX - x;
  T(s, "돈을 낸 쪽", x, 2.2, w, 0.3, { size: 12.5, face: MED, color: C.text2 });
  T(s, "비누 회사", x, 2.5, w, 0.7, { size: 30, face: HEAVY, valign: "middle" });
  T(s, "그 결과", x, 3.4, w, 0.3, { size: 12.5, face: MED, color: C.text2 });
  T(s, ["돈을 낸 쪽이", "장르의 **이름**까지 가져갔다"], x, 3.7, w, 1.2, { size: 26, face: HEAVY, lsm: 1.2, valign: "middle" });
  hline(s, x, 5.15, w, C.accent5);
  T(s, ["그렇다면 오늘, 카카오톡의 첫 화면은", "누구를 닮아 갈까요?"], x, 5.3, w, 0.8, { size: 16, face: MED, color: C.text2, lsm: 1.35 });
}

// 5. 장 표지 — 사례
pres.addSection({ title: S1 });
divider(S1, 5, {
  bg: "PAYING", accent: KAKAO, small: "CASE  ·  카카오톡 친구탭 개편",
  big: ["IF YOU’RE NOT PAYING,", "YOU’RE THE **PRODUCT.**"],
  kor: "돈을 내지 않는다면, 당신이 상품이다",
  note: "— 플랫폼 비즈니스를 설명할 때 자주 인용되는 격언",
});

// 6. 정답: 돈의 흐름
{
  const s = light(S1, 6, { k: "퀴즈 정답", kc: KAKAO, t: "정답은 2번과 3번, 가장 큰 손님은 광고주", src: "카카오 · 2025년 4분기 및 연간 실적발표, 6쪽  |  비중은 공시의 반올림 금액으로 계산" });
  moneyFlow(s, {
    accent: KAKAO, inLabel: "관심 · 시간", outLabel: "무료 대화",
    left: [{ t: "이용자", s: "가족 · 지인 · 직장\n메시지 이용료 0원" }],
    center: { t: "카카오톡", s: "톡비즈\n광고와 커머스" },
    right: [
      { t: "② 광고주", s: "광고형 매출", big: "약 58%", label: "광고비", hot: true },
      { t: "③ 선물하기 등 구매자", s: "커머스 매출", big: "약 42%", label: "상품 결제" },
      { t: "④ 이모티콘 구매자", s: "별도 유료 콘텐츠 · 비중에 넣지 않음", label: "구매 대금", ghost: true },
    ],
  });
  callout(s, "2025년 톡비즈 매출은 광고 약 **1조 3,060억 원**, 커머스 약 **9,510억 원**입니다.", 6.35, KAKAO, { size: 15 });
}

// 7. 99%
{
  const s = light(S1, 7, { k: "광고주가 사는 것", kc: KAKAO, t: "50대도 20대도 99%, 온 가족이 같은 앱에 있다", src: "KT나스미디어 · 2025 인터넷 이용자 조사(NPR), 42쪽 원문 캡처  |  메신저 이용자 전체 1,876명, 복수응답" });
  T(s, "50대 메신저 이용자 중", MX, 2.2, 6, 0.4, { size: 18, face: MED, color: C.text2 });
  T(s, "99.1%", MX - 0.05, 2.6, 6, 1.75, { size: 104, face: HEAVY, valign: "middle" });
  T(s, "카카오톡을 쓴다고 답한 비율", MX, 4.4, 5.6, 0.4, { size: 18, face: MED });
  hline(s, MX, 5.15, 5.4, C.accent5);
  T(s, "같은 조사에서 20대는 **99.0%**. 부모도 자녀도 같은 지면을 봅니다.", MX, 5.35, 5.6, 0.75, { size: 16, color: C.text2, em: C.text1, lsm: 1.35 });
  cap(s, "cap_npr42.png", 6.5, 2.5, W - MX - 6.5, 3.2, { label: "KT나스미디어 2025 NPR · 메신저 이용 서비스 TOP5 (빨간 칸: 카카오톡 50대 99.1)", alt: "나스미디어 2025 NPR 메신저 이용 서비스 표 캡처" });
}

// 8. 개편: 전화번호부 → 잡지
{
  const s = light(S1, 8, { k: "2025년 9월 23일", kc: KAKAO, t: "전화번호부가 하루아침에 잡지가 됐다", sub: "카카오가 직접 밝힌 친구탭 개편 내용입니다.", src: "카카오 · if(kakao)25 보도자료, 2025.09.23 원문 캡처(강조 표시는 팀)  /  연합뉴스 · 2025.09.28" });
  const c1 = cap(s, "cap_kakao_release_head.png", MX, 2.1, 6.9, 1.95, { left: true, top: true, alt: "카카오 보도자료 제목 캡처" });
  cap(s, "cap_kakao_friendtab.png", MX, c1.y + c1.h + 0.35, 6.9, 2.5, { left: true, top: true, alt: "친구탭 개편 설명 문단 캡처 · 프로필 변경 내역과 게시물을 타임라인·격자형 피드로" });
  const x = 8.05, w = W - MX - x;
  const step = (y, lab, head, body, hot) => {
    T(s, lab, x, y, w, 0.3, { size: 12, face: MED, color: hot ? C.text1 : C.accent6 });
    rect(s, x, y + 0.38, w, 1.55, { fill: hot ? YL : "FFFFFF", line: hot ? "E6CF00" : C.accent5, lineW: hot ? 1.25 : 0.75, name: lab });
    T(s, head, x + 0.25, y + 0.5, w - 0.5, 0.45, { size: 18, face: HEAVY });
    T(s, body, x + 0.25, y + 1.0, w - 0.5, 0.85, { size: 13.5, color: C.text2, lsm: 1.35 });
  };
  step(2.05, "개편 전", "전화번호부 · 친구 목록", "가족 · 친구 · 직장 동료의 이름을 찾아 **바로 연락**", false);
  T(s, "↓", x, 4.05, w, 0.35, { size: 20, face: HEAVY, color: C.accent6, align: "center", valign: "middle" });
  step(4.3, "개편 후", "잡지 · 친구 소식 피드", "프로필 변경 · 게시물이 **격자형 피드**로 먼저 보이고, 그 사이에 광고. 목록은 한 번 더 눌러야 확인", true);
}

// 9. 비유: 전화번호부 vs 잡지
{
  const s = light(S1, 9, { k: "비유로 보는 개편", kc: KAKAO, t: "전화번호부는 빨리 덮어야, 잡지는 오래 펼쳐야 성공", src: "왼쪽 그림은 팀이 그린 개념도(실제 화면 아님)  |  피드와 광고 노출의 관계는 팀의 구조 분석" });
  wire(s, MX + 0.1, 2.0, 2.55, 3.85, "list");
  wire(s, MX + 3.05, 2.0, 2.55, 3.85, "feed");
  T(s, "개편 전 · 목록", MX + 0.1, 5.92, 2.55, 0.3, { size: 12, face: MED, align: "center" });
  T(s, "개편 후 · 피드", MX + 3.05, 5.92, 2.55, 0.3, { size: 12, face: MED, align: "center" });
  table(s, ["", "전화번호부 (목록)", "잡지 (피드)"], [
    ["펼치는 이유", "사람을 찾아 연락", "넘기며 구경"],
    ["성공의 기준", "**빨리 찾고 나가기**", "**오래 머물기**"],
    ["광고 자리", "끼울 곳이 거의 없음", "게시물 사이사이"],
    ["웃는 쪽", "연락하려던 가족", "지면을 산 광고주"],
  ], 6.85, 2.1, [1.6, 2.1, 2.13], { headFill: [C.text1, C.text1, KAKAO], rowH: 0.85, size: 15, firstCenter: true });
  callout(s, "같은 탭이라도 **무엇을 성공으로 보느냐**가 바뀌었습니다.", 6.42, KAKAO, { size: 15 });
}

// 10. 타임라인
{
  const s = light(S1, 10, { k: "84일의 기록", kc: KAKAO, t: "6일 만의 후퇴, 84일 만의 복원", src: "카카오 · 2025년 2분기 실적 보도자료 원문 캡처  /  연합뉴스 · 2025.09.28·09.30  /  이데일리 · 2025.12.16" });
  const c = cap(s, "cap_kakao_q2_ad.png", MX, 1.68, 5.9, 1.2, { left: true, top: true, alt: "카카오 2분기 실적 보도자료 캡처 · 톡비즈 광고 3,210억원, 4% 증가" });
  T(s, "개편 직전 분기", c.x + c.w + 0.45, 1.6, 4, 0.3, { size: 12, face: MED, color: C.text2 });
  T(s, "톡비즈 광고 매출 **3,210억 원**", c.x + c.w + 0.45, 1.92, 6, 0.45, { size: 20, face: HEAVY, em: C.text1 });
  T(s, "전년 동기 대비 4% 증가 · 카카오 2025년 2분기 실적 보도자료", c.x + c.w + 0.45, 2.4, 6, 0.3, { size: 12, color: C.text2 });
  const ev = [
    ["09.23", "피드형 개편", "첫 화면에 친구의 사진과\n프로필 소식을 배치", KAKAO],
    ["09.28", "1점 리뷰 보도", "앱마켓에 낮은 별점과\n목록 복원 요구가 이어짐", C.text1],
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
  brace(MX + 0.11, MX + 2 * cw + 0.11, "개편 6일 만에 복원 방침");
  brace(MX + 2 * cw + 0.11, MX + 3 * cw + 0.11, "개편 84일째 실제 복원");
  callout(s, "물러서는 결정은 **6일**, 화면을 되돌리는 데는 **84일**이 걸렸습니다.", 6.35, KAKAO, { size: 15 });
}

// 11. 별점 (검정)
{
  const s = dark(S1, 11, { k: "이용자의 반응", kc: KAKAO, t: "이용자는 별점으로 투표했다", sub: "개편 당시의 평점, 리뷰 내용, 회사 발표 시점을 각각 확인했습니다.", src: "한국일보 · 2025.09.28  /  피엑스디 분석, 연합뉴스 · 2025.09.28  /  복원 발표 보도 · 2025.09.30" });
  const st = [
    ["2.8", "점", "구글플레이 평균 평점", "9월 28일 오후 2시 기준\n5점 만점"],
    ["42", "%", "업데이트 전반에 불만", "개편 당일 두 앱마켓에 올라온\n리뷰 1,000건 분석"],
    ["6", "일", "회사가 물러서기까지", "9월 23일 개편\n9월 29일 복원 방침 발표"],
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

// 12. 선례: 인스타그램 · 스냅챗
{
  const s = light(S1, 12, { k: "이 장면, 처음이 아니다", kc: KAKAO, t: "인스타그램은 5일 만에 물러섰다", sub: "“i just want to see cute photos of my friends.”  — 2022년 인스타그램 개편 반대 청원 문구", src: "Wikipedia · 「Instagram」 July 2022 updates 절, 「Snapchat」 2017년 개편 문단 원문 캡처(강조 표시는 팀)" });
  cap(s, "cap_wiki_insta.png", MX + 0.1, 2.15, 6.0, 2.6, { left: true, top: true, label: "Instagram · 2022년 7월 개편과 철회", alt: "위키백과 Instagram July 2022 updates 캡처 · 청원 문구와 7월 28일 철회 강조" });
  cap(s, "cap_wiki_snap.png", 7.0, 2.15, W - MX - 7.1, 2.6, { left: true, top: true, label: "Snapchat · 2017~2018년 개편 반발", alt: "위키백과 Snapchat 개편 문단 캡처 · 시가총액 13억 달러 하락과 120만 명 서명 강조" });
  T(s, ["스토리와 친구 메시지를 한 화면에 섞고,", "Discover에 추천 · 광고 콘텐츠를 넣은 개편"], 7.0, 4.25, W - MX - 7.1, 0.7, { size: 12.5, color: C.text2, lsm: 1.35 });
  const st = [["5일", "인스타그램 2022", "반발 청원(7.23)에서 개편 철회(7.28)까지", C.text1], ["120만 명", "스냅챗 2018", "개편을 되돌려 달라는 청원 서명", C.text1], ["6일", "카카오톡 2025", "개편(9.23)에서 복원 방침(9.29)까지", KAKAO]];
  const gap = 0.4, cw = (CW - gap * 2) / 3;
  st.forEach(([big, who, d, col], i) => {
    const x = MX + i * (cw + gap);
    rect(s, x, 5.25, 0.6, 0.08, { fill: col });
    T(s, big, x, 5.4, 2.3, 0.7, { size: 34, face: HEAVY, valign: "middle" });
    T(s, who, x + 2.3, 5.45, cw - 2.3, 0.3, { size: 12.5, bold: true, valign: "middle" });
    T(s, d, x + 2.3, 5.75, cw - 2.3, 0.55, { size: 11.5, color: C.text2, lsm: 1.25 });
  });
  callout(s, "친구를 찾으러 온 사람에게 **볼거리를 먼저 내밀면**, 반발은 반복됩니다.", 6.42, KAKAO, { size: 15 });
}

// 13. 양면시장
{
  const s = light(S1, 13, { k: "양면시장으로 보면", kc: KAKAO, t: "한 화면에 고객이 둘이면, 한쪽은 불편해진다", sub: "플랫폼은 돈을 내는 광고주와 무료로 쓰는 이용자를 함께 상대합니다.", src: "Rochet & Tirole (2003) · Platform Competition in Two-Sided Markets  |  가족 이용 사례는 팀의 분석" });
  const cw = 4.9, xL = MX, xR = W - MX - cw, cx = MX + cw, mw = xR - cx;
  const headCard = (x, small, big, col, fill) => {
    rect(s, x, 2.15, cw, 1.15, { fill, line: col === KAKAO ? "E6CF00" : C.accent1, name: big });
    T(s, small, x + 0.3, 2.28, cw - 0.6, 0.3, { size: 12, face: MED, color: C.text2 });
    T(s, big, x + 0.3, 2.6, cw - 0.6, 0.55, { size: 26, face: HEAVY, valign: "middle" });
  };
  headCard(xL, "고객 1 · 돈을 내는 쪽", "광고주", KAKAO, YL);
  headCard(xR, "고객 2 · 연락하는 쪽", "가족 이용자", OURS, THEME.colors.accent3);
  s.addShape(pres.shapes.OVAL, { x: cx + mw / 2 - 0.62, y: 2.1, w: 1.24, h: 1.24, fill: { color: THEME.colors.dk1 }, line: { type: "none" }, objectName: "플랫폼" });
  T(s, "한 화면", cx + mw / 2 - 0.62, 2.1, 1.24, 1.24, { size: 13, bold: true, color: C.background1, align: "center", valign: "middle" });
  const rows = [["더 많이 보이기", "가족 이름을 바로 찾기"], ["더 오래 머물게 하기", "단순한 화면에서 대화하기"], ["더 많이 눌리기", "짧게 안부 묻고 나가기"]];
  rows.forEach(([a, b], i) => {
    const y = 3.7 + i * 0.95;
    rect(s, xL, y, cw, 0.75, { fill: "FFFFFF", line: C.accent5 });
    T(s, a, xL + 0.3, y, cw - 0.6, 0.75, { size: 17, face: MED, valign: "middle" });
    rect(s, xR, y, cw, 0.75, { fill: "FFFFFF", line: C.accent5 });
    T(s, b, xR + 0.3, y, cw - 0.6, 0.75, { size: 17, face: MED, valign: "middle" });
    s.addShape(pres.shapes.LINE, { x: cx + 0.25, y: y + 0.375, w: mw - 0.5, h: 0, line: { color: C.accent1, width: 1.5, beginArrowType: "triangle", endArrowType: "triangle" } });
  });
}

// 14. 섞인 관계
{
  const s = light(S1, 14, { k: "섞인 관계", kc: KAKAO, t: "부장님과 엄마가 같은 피드에 산다", sub: "친구탭에는 모든 연락처가 함께 있지만, 소식을 나누고 싶은 범위는 다릅니다.", src: "연합뉴스 · 2025.09.28  /  한국언론진흥재단 · 미디어 서베이 2025년 6호  |  가족 상황은 팀의 해석" });
  const rows = [
    ["직장", "부장님께 내 주말 사진이 알려진다면", "상사나 거래처가 친구로 등록돼 있으면 프로필 변경 소식이 부담스러울 수 있습니다."],
    ["지인", "십 년 전 동창의 근황이 먼저 보인다면", "연락처를 찾으러 왔다가 원치 않는 게시물이나 광고를 먼저 볼 수 있습니다."],
    ["가족", "엄마가 원하는 건 아들 이름 하나", "익숙한 목록의 위치가 바뀌면, 이름을 찾는 데 한 단계가 더 필요합니다."],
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

// 15. 사례 결론 (검정)
{
  const s = dark(S1, 15, { k: "사례의 결론 · 팀의 해석", kc: KAKAO, src: "카카오 · 연간 실적 및 if(kakao)25  /  KT나스미디어 · 2025 NPR" });
  T(s, ["문제는", "디자인이 아니라", "**청구서**였다"], MX, 1.4, 6.2, 3.2, { size: 46, face: HEAVY, color: C.background1, onDark: true, em: KAKAO, lsm: 1.15, valign: "middle" });
  rect(s, MX, 4.9, 1.2, 0.1, { fill: KAKAO });
  T(s, ["청구서를 바꾸면,", "화면도 바뀌지 않을까?"], MX, 5.2, 6, 0.95, { size: 20, face: MED, color: C.accent5, lsm: 1.35 });
  const it = [["재무", "광고 지면이 톡비즈 매출의 약 58%"], ["시장", "부모와 자녀 세대가 모두 99%"], ["서비스 운영", "대화 · 피드 · 쇼핑이 한 앱에"]];
  it.forEach(([a, b], i) => {
    const y = 1.6 + i * 1.5;
    hline(s, 7.2, y, W - MX - 7.2, C.text2);
    T(s, a, 7.2, y + 0.22, 5, 0.32, { size: 13, face: MED, color: KAKAO });
    T(s, b, 7.2, y + 0.6, W - MX - 7.2, 0.55, { size: 20, face: MED, color: C.background1 });
  });
  hline(s, 7.2, 1.6 + 3 * 1.5, W - MX - 7.2, C.text2);
  T(s, "세 조건이 겹치면 화면은 돈을 내는 쪽으로 기울 유인이 생깁니다.", 7.2, 6.3, W - MX - 7.2, 0.4, { size: 13, color: C.accent6 });
}

// 16. 장 표지 — 대안
pres.addSection({ title: S2 });
{
  const s = divider(S2, 16, {
    bg: "FAMILY", accent: OURS, small: "ALTERNATIVE  ·  우리집 오늘", tw: 7.7, size: 46,
    big: ["NO BILLBOARDS", "IN THE **FAMILY ROOM.**"],
    kor: "가족방에는 광고판을 걸지 않는다",
    note: "부모님 화면에는 광고 0개, 돈은 부탁이 해결될 때만",
  });
  rect(s, 8.75, 0.85, 3.93, 6.0, { fill: PANEL, r: 0.08, name: "화면 배경" });
  rect(s, 8.75, 0.85, 3.93, 0.08, { fill: OURS });
  phone(s, "app_mom_request.jpg", 9.6, 1.15, 5.0, "엄마의 가족방 · 정수기 필터 구매 부탁");
  T(s, "시제품 · 엄마가 가족방에 남긴 구매 부탁", 8.75, 6.42, 3.93, 0.3, { size: 11, color: C.accent5, align: "center" });
}

// 17. 질문을 바꾸다
{
  const s = light(S2, 17, { k: "질문을 바꾸다", t: "같은 가족, 다른 질문", src: "팀의 대안 설계" });
  const q = (y, label, fill, lineC, labC, txt, hlFill, hlW, dim) => {
    tag(s, label, MX, y, 2.3, { fill, line: lineC, color: labC, h: 0.36, size: 12 });
    rect(s, MX, y + 0.95, hlW, 0.34, { fill: hlFill, name: `${label} 형광펜` });
    T(s, txt, MX, y + 0.5, CW, 0.85, { size: 38, face: HEAVY, color: dim ? C.text2 : C.text1, valign: "middle", em: C.accent2 });
  };
  q(2.05, "광고 모델의 질문", KAKAO, undefined, C.text1, "어떻게 하면 더 오래 보게 할까?", YL, 7.0, true);
  T(s, "↓", MX, 3.55, 1, 0.5, { size: 26, face: HEAVY, color: C.accent6, valign: "middle" });
  q(4.0, "우리집 오늘의 질문", OURS, undefined, C.background1, "어떻게 하면 엄마의 부탁을 **더 빨리 끝낼까?**", "FFD0CC", 9.5, false);
  const chips = ["앱에 오래 머물 필요가 없다", "부모님 화면에 광고 0개", "돈은 부탁이 해결될 때"];
  const gap = 0.3, cw = (CW - gap * 2) / 3;
  chips.forEach((c, i) => {
    const x = MX + i * (cw + gap);
    rect(s, x, 5.85, cw, 0.62, { fill: THEME.colors.accent3, line: C.accent1, name: `결과 ${i + 1}` });
    T(s, c, x, 5.85, cw, 0.62, { size: 16, face: MED, color: C.accent2, align: "center", valign: "middle" });
  });
}

// 18. 서비스 소개
{
  const s = light(S2, 18, { k: "우리집 오늘", t: "따로 사는 가족 4~6명만의 방", src: "사용자 제공 ‘우리집 오늘’ 시제품 화면과 서비스 설계" });
  const it = [
    ["초대받은 가족 **4~6명**", "부장님도 동창도 없는, 가족만의 방"],
    ["부모 화면에는 광고 **0개**", "익숙한 대화방에서 큰 버튼으로 답합니다."],
    ["부탁이 **구매**로 끝날 때 수익", "제휴 판매 수수료와 소모품 재주문이 수입원"],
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

// 19. 핵심 대응표: 원인 → 처방
{
  const s = light(S2, 19, { k: "원인 → 처방", t: "친구탭에서 본 원인을 하나씩 뒤집었다", sub: "왼쪽은 사례에서 찾은 원인, 오른쪽은 우리집 오늘의 설계입니다.", src: "팀의 사례 분석 및 대안 설계" });
  table(s, ["기준", "카카오톡 친구탭 · 원인", "우리집 오늘 · 처방"], [
    ["돈", "광고주가 노출에 비용을 냄", "구매가 성사되면 **판매처가 수수료** 지급"],
    ["관계", "직장 · 지인 · 가족이 한 목록에 섞임", "초대받은 **가족 4~6명**만 참여"],
    ["화면", "친구 소식과 광고가 섞인 피드", "부모 화면에는 **대화방과 큰 답 버튼**"],
    ["성공 지표", "노출 기회와 체류시간", "**부탁 해결**과 구매 완료"],
    ["반발 신호", "1점 리뷰 · 6일 만의 복원 방침", "부탁이 늦어지면 **수익도 0**"],
  ], MX, 2.12, [1.75, 4.9, 5.38], { headFill: [C.text1, KAKAO, OURS], rowH: 0.7, size: 16, firstCenter: true, tintCol: 2 });
  callout(s, "회사가 돈을 버는 순간과 **가족의 일이 끝나는 순간**을 맞췄습니다.", 6.38, OURS);
}

// 20. 대안 수익 구조
{
  const s = light(S2, 20, { k: "돈의 흐름", t: "판매처는 ‘팔렸을 때만’ 돈을 낸다", src: "팀의 제안 모델  |  부모용 가족방에는 광고를 두지 않음" });
  moneyFlow(s, {
    accent: OURS, inLabel: "부탁 · 구매", outLabel: "가족방 · 주문 공유",
    left: [{ t: "부모님", s: "필요한 물건을 부탁" }, { t: "자녀", s: "판매처 비교 · 구매" }],
    center: { t: "우리집 오늘", s: "가족 전용 앱\n구매 연결과 재주문" },
    right: [
      { t: "제휴 판매처", s: "첫 구매가 성사될 때", big: "주 수익", label: "판매 수수료", hot: true },
      { t: "제휴 판매처", s: "소모품을 다시 살 때", big: "반복", label: "반복 수수료", hot: true },
      { t: "광고주", s: "이 모델의 수입원에서 뺐습니다", label: "없음", ghost: true },
    ],
  });
  callout(s, "판매처가 팔렸을 때만 내니, 우리도 **부탁이 해결돼야** 돈을 법니다.", 6.35, OURS, { size: 15 });
}

// 21. 구매 여정
{
  const s = light(S2, 21, { k: "제안한 구매 여정", t: "필터 하나가 두 번 돈이 되는 법", sub: "부모님이 대화방에 “정수기 필터 사 줘”라고 쓰고 사진을 올리는 상황입니다.", src: "팀의 서비스 설계  |  판매처 비교 · 주문 · 배송 공유 · 재주문은 제안 기능" });
  const st = [
    ["부모", "부탁", "필터 사진을\n가족방에 올림"],
    ["자녀", "비교", "판매처 3곳의\n가격 확인"],
    ["자녀", "구매", "부모님 집으로\n배송지 입력", "첫 번째 수수료"],
    ["가족", "배송 공유", "주문 · 배송 · 도착을\n가족방에서 확인"],
    ["자녀", "재주문", "교체 시기 알림을\n받고 다시 구매", "두 번째 수수료"],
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
      tag(s, "₩ " + fee, x + 0.1, 5.45, bw - 0.2, { fill: THEME.colors.accent3, line: C.accent1, color: C.accent2, h: 0.4, size: 13 });
    }
  });
  callout(s, "수익은 실제 구매가 성사되는 **두 순간**에만 생깁니다.", 6.3, OURS, { size: 15 });
}

// 22. 수수료 추정 (검정)
{
  const s = dark(S2, 22, { k: "작게 잡은 첫 계산 · 모든 입력은 가정", t: "1만 가구가 한 달에 두 번 산다면", src: "비용 차감 전 수수료 매출  |  3%는 예시 요율(쿠팡 파트너스 2025년 7월 가이드)  |  검증할 값은 가구당 부탁 건수와 구매 전환율" });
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

// 23. 모델 비교
{
  const s = light(S2, 23, { k: "한 문장 비교", t: "광고는 ‘시간’을 팔고, 우리는 ‘해결’을 판다", sub: "광고 노출과 구매 완료는 회사가 집중할 일을 다르게 만듭니다.", src: "팀의 모델 비교  |  카카오톡 열은 피드 광고에 한정" });
  table(s, ["비교 기준", "카카오톡 피드 광고", "우리집 오늘 구매 연결"], [
    ["돈 버는 방식", "광고를 노출하고 광고비를 받음", "부탁한 물건이 팔리면 **수수료**를 받음"],
    ["사용자 경험", "친구 소식을 보면서 광고를 접함", "사려던 물건을 비교하고 주문함"],
    ["회사가 보는 지표", "광고 노출 기회와 체류시간", "부탁의 **구매 전환**과 완료"],
    ["과제 설계 요소", "광고 기반 모델", "제휴 판매 수수료와 소모품 재주문"],
  ], MX, 2.15, [2.4, 4.6, 5.03], { headFill: [C.text1, KAKAO, OURS], rowH: 0.78, size: 17, firstCenter: true, tintCol: 2 });
  callout(s, "가족 입장에서 성공은 **필요한 물건이 제때 도착하는 것**입니다.", 6.3, OURS);
}

// 24. 시제품 화면
{
  const s = light(S2, 24, { k: "시제품 · 실제 화면", t: "부모는 누르기만, 자녀는 묻기만", src: "‘우리집 오늘’ 시제품 직접 캡처 · 핵심 조작 부분 확대" });
  const fw = 2.62, fh = fw / 0.75, g = 0.3, groupGap = 0.87;
  const groups = [["부모 화면 · 엄마 계정", C.text1, [["crop_mom_card.jpg", "카드에 큰 버튼으로 답하기"], ["crop_mom_request.jpg", "대화방에 구매 부탁 남기기"]]],
    ["자녀 화면 · 민수 계정", OURS, [["crop_minsu_home.jpg", "안부 질문을 한 번에 보내기"], ["crop_minsu_card.jpg", "마음 카드의 답 버튼 정하기"]]]];
  groups.forEach(([lab, col, shots], gi) => {
    const gx = MX + gi * (2 * fw + g + groupGap);
    rect(s, gx, 1.85, 2 * fw + g, 0.4, { fill: col, name: lab });
    T(s, lab, gx, 1.85, 2 * fw + g, 0.4, { size: 13, bold: true, color: C.background1, align: "center", valign: "middle" });
    shots.forEach(([f, cp], i) => {
      const x = gx + i * (fw + g);
      pic(s, f, x, 2.42, fw, fh, { alt: cp });
      rect(s, x, 2.42, fw, fh, { line: C.accent5, name: `${cp} 테두리` });
      T(s, cp, x - 0.1, 2.42 + fh + 0.12, fw + 0.2, 0.35, { size: 13.5, face: MED, align: "center" });
    });
  });
}

// 25. 1분 시연
{
  const s = light(S2, 25, { k: "1분 시연", t: "엄마의 필터 부탁이 주문이 되기까지", src: "0:00–0:15 부탁 등록 · 확인은 시제품  /  가격 비교 · 결제 · 배송 공유는 제안 시나리오" });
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

// 26. 벤치마킹 1 — 선물하기
{
  const s = light(S2, 26, { k: "이미 있는 습관", t: "‘내가 사고 엄마가 받는’ 거래는 이미 있다", sub: "카카오톡 선물하기도 결제하는 사람과 받는 사람이 다릅니다.", src: "카카오 · 2025년 연간·4분기 실적 보도자료(2026.02.12) 원문 캡처  |  2,534억 원은 선물하기와 톡딜 등을 포함한 커머스 매출" });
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

// 27. 벤치마킹 2 — 정기배송 · 제휴
{
  const s = light(S2, 27, { k: "다시 사는 순간", t: "돈은 ‘다시 사는 순간’에 있다", src: "Amazon · How you can save time and money with Amazon Subscribe & Save 원문 캡처  /  쿠팡 파트너스 · 이용 가이드 2025년 7월판 42쪽 캡처" });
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

// 28. 실행 계획
{
  const s = light(S2, 28, { k: "실행 계획", t: "첫 삽은 작게, 한 단계에 숫자 하나씩", sub: "다음 단계로 넘어가기 전에 확인할 숫자를 하나씩만 정했습니다.", src: "1단계는 시제품 기준  |  2~4단계는 계획이며 시범 가구 수와 기간은 미정" });
  const st = [["만든다", "가족방 · 안부 묻기 · 구매 부탁", "핵심 화면 작동", true], ["모은다", "실제 가족이 매주 쓰는지 시범 운영", "가구당 월 부탁 건수"], ["연결한다", "가격 비교 · 주문 · 배송 상태 공유", "부탁의 구매 전환율"], ["다시 산다", "소모품 교체 알림 · 선물 기능", "재주문율"]];
  const gap = 0.35, cw = (CW - gap * 3) / 4, ly = 2.55;
  hline(s, MX, ly, CW, C.accent5, 1.5);
  hline(s, MX, ly, cw / 2, C.accent1, 2.5);
  st.forEach(([t, d, m, now], i) => {
    const x = MX + i * (cw + gap);
    s.addShape(pres.shapes.OVAL, { x: x, y: ly - 0.14, w: 0.28, h: 0.28, fill: { color: now ? THEME.colors.accent1 : "FFFFFF" }, line: { color: now ? THEME.colors.accent1 : THEME.colors.accent6, width: 1.25 } });
    if (now) tag(s, "지금", x + 0.4, ly - 0.17, 0.7, { fill: OURS, color: C.background1, h: 0.3, size: 10.5 });
    T(s, String(i + 1).padStart(2, "0"), x, 2.95, 1, 0.4, { size: 16, face: HEAVY, color: now ? C.accent2 : C.accent6 });
    T(s, t, x, 3.35, cw, 0.55, { size: 26, face: HEAVY });
    T(s, d, x, 3.98, cw - 0.1, 0.75, { size: 13.5, color: C.text2, lsm: 1.35 });
    rect(s, x, 5.0, cw, 1.1, { fill: now ? THEME.colors.accent3 : "FFFFFF", line: now ? C.accent1 : C.accent5, name: `확인 지표 ${i + 1}` });
    T(s, "확인할 숫자", x + 0.2, 5.1, cw - 0.4, 0.28, { size: 10.5, face: MED, color: C.accent6 });
    T(s, m, x + 0.2, 5.4, cw - 0.4, 0.5, { size: 16, bold: true, color: now ? C.accent2 : C.text1, valign: "middle" });
  });
}

// 29. 리스크
{
  const s = light(S2, 29, { k: "리스크와 대응", t: "가장 큰 경쟁자는 카카오톡이 아니라 ‘귀찮음’", sub: "가족은 이미 카카오톡에 익숙합니다. 새 앱은 하나를 확실히 해결해야 합니다.", src: "팀의 리스크 검토와 시범 운영 계획" });
  table(s, ["우려", "설계와 검증 방법"], [
    ["새 앱으로 옮기는 수고", "가족의 부탁 · 확인 · 구매를 한곳에서 해결"],
    ["부모님께 쇼핑을 권하는 부담", "부모 화면에는 광고 없이, 자녀의 구매 화면에만 상품 표시"],
    ["약 · 건강식품 취급의 부담", "생필품 · 소모품부터 시작하고 의약품은 연결 대상에서 제외"],
    ["거래가 적으면 줄어드는 매출", "시범 운영에서 가구당 월 부탁 건수와 구매 전환율 확인"],
    ["쇼핑몰에서 직접 사도 된다는 의견", "부탁 내용 · 배송지 · 진행 공유 · 교체 알림을 연결"],
  ], MX, 2.15, [4.3, 7.73], { headFill: [C.text1, OURS], rowH: 0.74, size: 16 });
}

// 30. 맺음말
pres.addSection({ title: S3 });
{
  const s = dark(S3, 30, { src: "화면 · ‘우리집 오늘’ 시제품 직접 캡처 (엄마 계정 · 마음 카드)" });
  kicker(s, "맺으며", OURS, true);
  T(s, ["“화면은", "돈 내는 사람을 **닮는다.**”"], MX, 1.0, 7.8, 1.9, { size: 40, face: HEAVY, color: C.background1, onDark: true, lsm: 1.15, valign: "middle" });
  const stmt = (y, col, who, line) => {
    rect(s, MX, y, 0.07, 0.95, { fill: col });
    T(s, who, MX + 0.28, y, 6, 0.32, { size: 12.5, face: MED, color: C.accent6 });
    T(s, line, MX + 0.28, y + 0.38, 7.6, 0.55, { size: 19, face: MED, color: C.background1 });
  };
  stmt(3.25, KAKAO, "카카오톡 친구탭", "광고주가 원하는 ‘머무는 화면’을 닮아 갔고");
  stmt(4.45, OURS, "우리집 오늘", "엄마의 부탁이 ‘끝나는 화면’을 닮도록 설계했습니다");
  T(s, ["누가 왜 돈을 내고, 그때 이용자가", "하려던 일도 함께 해결되는가?"], MX, 5.75, 7.6, 0.85, { size: 17, color: C.accent1, lsm: 1.35, bold: true });
  rect(s, 8.75, 0.95, 3.93, 5.8, { fill: PANEL, r: 0.08, name: "화면 배경" });
  rect(s, 8.75, 0.95, 3.93, 0.08, { fill: OURS });
  phone(s, "app_mom_card.jpg", 9.62, 1.3, 4.65, "엄마 계정 · 자녀가 보낸 마음 카드에 큰 버튼으로 답하기");
  T(s, "부모 화면에는 광고 대신 가족의 안부", 8.75, 6.2, 3.93, 0.3, { size: 11, color: C.accent5, align: "center" });
}

// 31. 토론
{
  const s = dark(S3, 31, { k: "토론", t: "함께 이야기해 보고 싶은 두 가지" });
  const q = (y, label, col, txt, dk) => {
    hline(s, MX, y, CW, C.text2);
    tag(s, label, MX, y + 0.45, 1.25, { fill: col, color: dk ? C.text1 : C.background1, h: 0.4, size: 13 });
    T(s, txt, MX + 1.7, y + 0.3, CW - 1.7, 1.2, { size: 24, face: MED, color: C.background1, lsm: 1.35 });
  };
  q(2.2, "질문 1", OURS, ["가족의 부탁이 생각보다 드물다면", "구매 연결 수수료만으로 운영이 가능할까요?"]);
  q(4.1, "질문 2", KAKAO, ["카카오톡이 피드 대신 가족방의 부탁을 거래로 연결했다면", "이용자 경험은 어떻게 달라졌을까요?"], true);
  hline(s, MX, 6.0, CW, C.text2);
  T(s, "감사합니다", MX, 6.3, 4, 0.45, { size: 18, face: HEAVY, color: C.accent1 });
}

// 32. 참고자료
{
  const s = light(S3, 32, { k: "참고자료", t: "참고문헌과 자료 출처", sub: "자료명을 누르면 원문이 열립니다. 캡처의 강조 표시와 시제품 화면은 팀 작업입니다." });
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
    ["벤치마킹", [
      ["Amazon · Subscribe & Save 공식 안내", "https://www.aboutamazon.com/news/retail/how-you-can-save-time-and-money-with-amazon-subscribe-save"],
      ["쿠팡 파트너스 · 이용 가이드, 2025년 7월", "https://partners.coupangcdn.com/partners-guide/partners-guide-20250714121952.pdf#page=42"]]],
    ["국내 보도", [
      ["연합뉴스 · 개편 직후 앱마켓 리뷰 분석, 2025.09.28", "https://www.yna.co.kr/view/AKR20250926115300017"],
      ["한국일보 · 구글플레이 평점 보도, 2025.09.28", "https://www.hankookilbo.com/news/article/amp/A2025092813430005638"],
      ["연합뉴스 · 친구 목록 복원 방침, 2025.09.30", "https://www.yna.co.kr/amp/view/AKR20250930053051017"],
      ["이데일리 · 목록형 복원 업데이트, 2025.12.16", "https://www.edaily.co.kr/News/Read?mediaCodeNo=257&newsId=03227526642399176"]]],
    ["해외 선례와 어원 (Wikipedia · 원 출처는 각 문서 각주)", [
      ["Instagram · July 2022 updates", "https://en.wikipedia.org/wiki/Instagram"],
      ["Snapchat · 2017년 개편 반발", "https://en.wikipedia.org/wiki/Snapchat"],
      ["Soap opera · 용어의 유래", "https://en.wikipedia.org/wiki/Soap_opera"]]],
  ];
  const cw = (CW - 0.6) / 2, colOf = [0, 0, 0, 1, 1], yc = [2.05, 2.05];
  groups.forEach(([g, items], gi) => {
    const col = colOf[gi], x = MX + col * (cw + 0.6);
    let y = yc[col];
    hline(s, x, y, cw, C.text1, 1);
    T(s, g, x, y + 0.08, cw, 0.32, { size: 13, face: HEAVY });
    y += 0.48;
    items.forEach(([t, url]) => { T(s, t, x, y, cw, 0.3, { size: 12, color: C.accent2, link: url }); y += 0.34; });
    yc[col] = y + 0.18;
  });
}

(async () => {
  await pres.writeFile({ fileName: OUT });
  await applyTheme(OUT, THEME);
  console.log("written", OUT);
})();
