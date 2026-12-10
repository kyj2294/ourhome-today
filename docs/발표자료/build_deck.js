// 비즈니스모델 설계 프로젝트 발표자료 — 카카오톡 친구탭 개편 × 우리집 오늘 (cdsappt 장표 문법판)
// 실행: NODE_PATH=<pptxgenjs가 설치된 node_modules> APPLY_THEME=<pptx 스킬>/scripts/apply_theme.js node build_deck.js
// 출력: 같은 폴더의 카카오톡_우리집오늘_발표자료.pptx
// 구성 규칙: cdsappt(CDSA 강의안 플러그인 0.4.0)의 장표 유형과 글쓰기 공식을 따름
//   - 제목 띠(회색 띠 + 검은 알약 단원명), 제목은 개념 이름만
//   - 본문: » 요지 한 줄 + 회색 설명(명사형 종결) + 오른쪽 화면·캡처 / 표는 검은 머리글·회색 첫 열
//   - 장 전환: 검은 바탕 + 흰 알약(First/Second), 메시지: 검은 바탕 큰 흰 글씨 + 강조어만 색
//   - 색은 과제 지정 디자인(코랄 FF5A5A · 검정 1A1A1A · 바탕 F6F5F3, Noto Sans KR)으로 대체. 노랑(FEE500)은 카카오 쪽 표시에만
// 이미지: images/ (cap_* 원문 캡처, app2_* 시제품 화면, cdsa_* 는 CDSA 강의안 원본 장표의 그림)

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
const pres = new pptxgen();
pres.layout = "LAYOUT_WIDE";
pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
pres.title = "카카오톡 친구탭 개편으로 본 가족 앱 ‘우리집 오늘’의 비즈니스모델";
pres.subject = "비즈니스모델 설계 프로젝트 발표";
const C = pres.SchemeColor;
const W = 13.333, H = 7.5, MX = 0.6, CW = W - MX * 2;
const KAKAO = C.accent4, OURS = C.accent1;
const GRAY = C.text2, LINE = C.accent5;
const TOP = 1.8; // 본문 시작

// ---------- 레이아웃 ----------
const TAG = "비즈니스모델 설계 프로젝트  ·  카카오톡 × 우리집 오늘";
pres.defineSlideMaster({
  title: "BODY",
  background: { color: C.background1 },
  objects: [
    { text: { text: TAG, options: { x: MX, y: 0.26, w: 6, h: 0.24, fontSize: 8, color: C.accent6, margin: 0 } } },
    { rect: { x: MX, y: 0.66, w: CW, h: 0.68, fill: { color: C.background2 } } },
    { placeholder: { options: { name: "title", type: "title", x: MX + 1.75, y: 0.66, w: CW - 1.95, h: 0.68, fontSize: 20, bold: true, color: C.text1, align: "left", valign: "middle", margin: 0 }, text: "" } },
    { placeholder: { options: { name: "source", type: "body", x: MX, y: 7.05, w: 11.3, h: 0.24, fontSize: 8, color: C.accent6, align: "left", valign: "middle", margin: 0 }, text: "" } },
  ],
  slideNumber: { x: W - MX - 0.5, y: 7.05, w: 0.5, h: 0.24, fontSize: 8, color: C.accent6, align: "right" },
});
pres.defineSlideMaster({
  title: "DARK",
  background: { color: C.text1 },
  objects: [{ text: { text: TAG, options: { x: MX, y: 0.26, w: 6, h: 0.24, fontSize: 8, color: C.text2, margin: 0 } } }],
  slideNumber: { x: W - MX - 0.5, y: 7.05, w: 0.5, h: 0.24, fontSize: 8, color: C.text2, align: "right" },
});
pres.defineSlideMaster({ title: "PHOTO", background: { color: C.text1 }, objects: [] });

// ---------- 도우미 ----------
// [[강조]] → 강조색 굵게
function runs(str, base = {}) {
  const em = base.em || C.accent2;
  const b = { ...base }; delete b.em;
  return String(str).split(/(\[\[[^\]]+\]\])/g).filter((p) => p !== "").map((p) =>
    /^\[\[/.test(p) ? { text: p.slice(2, -2), options: { ...b, bold: true, color: em } } : { text: p, options: { ...b } });
}
function T(s, str, x, y, w, h, o = {}) {
  const base = { em: o.em };
  if (o.link) base.hyperlink = { url: o.link };
  let content;
  if (Array.isArray(str)) {
    content = [];
    str.forEach((l, i) => { const r = runs(l, base); if (i < str.length - 1) r[r.length - 1].options.breakLine = true; content.push(...r); });
  } else content = runs(str, base);
  s.addText(content, {
    x, y, w, h, isTextBox: true, margin: 0, fontSize: o.size || 11, bold: !!o.bold, fontFace: o.face,
    color: o.color || C.text1, align: o.align || "left", valign: o.valign || "top",
    lineSpacingMultiple: o.lsm || 1.2, paraSpaceAfter: o.psa || 0, underline: o.link ? { style: "sng" } : undefined, objectName: o.name,
  });
}
function rect(s, x, y, w, h, o = {}) {
  s.addShape(o.r ? pres.shapes.ROUNDED_RECTANGLE : pres.shapes.RECTANGLE, {
    x, y, w, h, rectRadius: o.r || undefined,
    fill: o.fill ? { color: o.fill, transparency: o.transp || 0 } : { type: "none" },
    line: o.line ? { color: o.line, width: o.lineW || 0.75, dashType: o.dash || "solid" } : { type: "none" },
    shadow: o.shadow ? { type: "outer", color: "000000", opacity: 0.18, blur: 8, offset: 3, angle: 90 } : undefined,
    objectName: o.name,
  });
}
function hline(s, x, y, w, color, pt = 0.75) { s.addShape(pres.shapes.LINE, { x, y, w, h: 0, line: { color: color || LINE, width: pt } }); }
function vline(s, x, y, h, color, pt = 0.75) { s.addShape(pres.shapes.LINE, { x, y, w: 0, h, line: { color: color || LINE, width: pt } }); }
function arrowR(s, x, y, w, color) { s.addShape(pres.shapes.LINE, { x, y, w, h: 0, line: { color: color || OURS, width: 1.5, endArrowType: "triangle" } }); }
function pill(s, txt, x, y, w, o = {}) {
  const h = o.h || 0.36;
  rect(s, x, y, w, h, { fill: o.fill || C.text1, line: o.line, r: h / 2, name: `알약 ${txt}` });
  T(s, txt, x, y, w, h, { size: o.size || 10, bold: true, color: o.color || C.background1, align: "center", valign: "middle" });
}
// 본문 장표: 제목 띠 + 단원 알약
function body(sec, n, o) {
  const s = pres.addSlide({ masterName: "BODY", sectionTitle: sec });
  pill(s, o.pill, MX + 0.2, 0.82, 1.35, { fill: o.pillFill, color: o.pillFill === KAKAO ? C.text1 : undefined });
  s.addText(o.t, { placeholder: "title" });
  if (o.src) s.addText(o.src, { placeholder: "source" });
  s.addNotes(NOTES[n]);
  return s;
}
// » 요지 한 줄
function lead(s, str, x, y, w, o = {}) {
  s.addText([{ text: "»  ", options: { color: OURS, bold: true } }, ...runs(str, { bold: true })], { x, y, w, h: o.h || 0.4, isTextBox: true, margin: 0, fontSize: o.size || 14, color: C.text1, valign: "middle" });
}
// 회색 설명 블록 (소제목 선택)
function block(s, x, y, w, head, lines, o = {}) {
  let yy = y;
  if (head) { T(s, head, x, yy, w, 0.28, { size: 11.5, bold: true, valign: "middle" }); yy += 0.34; }
  const h = o.h || lines.length * 0.27 + 0.05;
  T(s, lines, x, yy, w, h, { size: o.size || 11, color: GRAY, lsm: 1.5 });
  return yy + h;
}
// 표: 검은 머리글 · 회색 첫 열
function table(s, head, rows, x, y, colW, o = {}) {
  const line = { type: "solid", pt: 0.75, color: THEME.colors.accent5 }, none = { type: "none" };
  const hf = o.headFill || [];
  const hcell = (t, i) => ({ text: t, options: { bold: true, color: hf[i] === KAKAO ? C.text1 : C.background1, fill: { color: hf[i] || C.text1 }, fontSize: o.size || 10.5, valign: "middle", align: "left", border: [none, none, none, none] } });
  const cell = (t, i, last) => ({
    text: runs(t, {}), options: {
      fontSize: o.size || 10.5, bold: i === 0, color: C.text1, valign: "middle", align: "left",
      fill: { color: i === 0 ? THEME.colors.lt2 : (o.tintCol === i ? THEME.colors.accent3 : "FFFFFF") },
      border: [none, none, last ? none : line, none],
    },
  });
  s.addTable([head.map(hcell), ...rows.map((r, ri) => r.map((t, i) => cell(t, i, ri === rows.length - 1)))], {
    x, y, w: colW.reduce((a, b) => a + b, 0), colW, rowH: o.rowH || 0.42, margin: [0, 0.12, 0, 0.12],
  });
}
// 검은 핵심 상자
function callout(s, str, x, y, w, h, o = {}) {
  rect(s, x, y, w, h, { fill: C.text1, name: "핵심 상자" });
  T(s, str, x + 0.25, y, w - 0.5, h, { size: o.size || 12, bold: true, color: C.background1, valign: "middle", em: C.accent1, lsm: 1.35 });
}
// 화면·캡처: 비율을 지켜 상자 안에 맞추고 그림자
const SZ = {
  "cap_amazon_sns.png": [1752, 927], "cap_coupang42.png": [2061, 938], "cap_kakao_friendtab.png": [1372, 432],
  "cap_kakao_ir11.png": [1945, 396], "cap_kakao_q2_ad.png": [1372, 162], "cap_kakao_q4_gift.png": [1372, 320],
  "cap_kakao_release_head.png": [1693, 620], "cap_npr42.png": [1911, 493],
  "cap_wiki_snap.png": [1580, 440], "cap_wiki_insta.png": [1580, 750], "cap_wiki_soap.png": [900, 490],
};
function shot(s, file, x, y, w, h, o = {}) {
  const [iw, ih] = SZ[file];
  let dw = w, dh = w * ih / iw;
  if (dh > h) { dh = h; dw = h * iw / ih; }
  const dx = o.left ? x : x + (w - dw) / 2, dy = o.top ? y : y + (h - dh) / 2;
  rect(s, dx, dy, dw, dh, { fill: "FFFFFF", line: LINE, shadow: true, name: `화면 ${file}` });
  s.addImage({ path: IMG(file), x: dx, y: dy, w: dw, h: dh, altText: o.alt || file });
  if (o.label) T(s, o.label, dx, dy + dh + 0.08, dw, 0.24, { size: 8.5, color: C.accent6 });
  return { x: dx, y: dy, w: dw, h: dh };
}
function phone(s, file, x, y, h, alt, o = {}) {
  const w = h * (390 / 844), pad = 0.06;
  rect(s, x - pad, y - pad, w + pad * 2, h + pad * 2, { fill: C.text1, r: 0.14, shadow: true, name: `휴대폰 틀 ${alt}` });
  s.addImage({ path: IMG(file), x, y, w, h, altText: alt });
  if (o.label) T(s, o.label, x - 0.3, y + h + 0.14, w + 0.6, 0.26, { size: 9.5, bold: true, align: "center" });
  return w;
}
// 큰 숫자 + 설명
function stat(s, big, unit, lab, desc, x, y, w, o = {}) {
  rect(s, x, y, 0.45, 0.06, { fill: o.bar || OURS });
  s.addText([{ text: big, options: { fontSize: o.size || 40, fontFace: HEAVY, color: C.text1 } }, { text: unit ? " " + unit : "", options: { fontSize: 16, fontFace: MED, color: C.text1 } }], { x, y: y + 0.12, w, h: 0.8, margin: 0, valign: "middle", isTextBox: true });
  T(s, lab, x, y + 0.98, w, 0.3, { size: 12, bold: true });
  T(s, desc, x, y + 1.3, w, 0.5, { size: 10, color: GRAY, lsm: 1.35 });
}

// ======================================================================
const S0 = "문제 제기", S1 = "사례 분석", S2 = "대안 설계", S3 = "맺음";
pres.addSection({ title: S0 });

// 1. 표지 — 사진 전면 + 어두운 막 + 편집 가능한 제목
{
  const s = pres.addSlide({ masterName: "PHOTO", sectionTitle: S0 });
  s.addImage({ path: IMG("cap_kakao_stage.jpg"), x: 0, y: 0, w: W, h: H, sizing: { type: "cover", w: W, h: H }, altText: "if(kakao)25 무대 (카카오 보도자료 사진)" });
  rect(s, 0, 0, W, H, { fill: C.text1, transp: 22, name: "어두운 막" });
  pill(s, "비즈니스모델 설계 프로젝트", MX, 2.0, 2.6, { fill: OURS, h: 0.36, size: 10 });
  T(s, ["카카오톡 친구탭 개편으로 본", "가족 앱 ‘우리집 오늘’의 비즈니스모델"], MX, 2.55, 9.5, 1.5, { size: 34, face: HEAVY, color: C.background1, lsm: 1.2, valign: "middle" });
  T(s, "광고 기반 모델의 갈림길에서 설계한 구매 연결 수수료 모델", MX, 4.2, 9, 0.4, { size: 15, color: C.accent5, valign: "middle" });
  T(s, "○조  ·  발표자 이름  ·  2026. 12.", MX, 6.45, 6, 0.3, { size: 11, color: C.accent5 });
  T(s, "배경 사진 · 카카오 보도자료, if(kakao)25 키노트 (2025.09.23)", W - MX - 6, 6.95, 6, 0.3, { size: 8, color: C.accent6, align: "right" });
  s.addNotes(NOTES[1]);
}

// 2. 질문 메시지
{
  const s = pres.addSlide({ masterName: "DARK", sectionTitle: S0 });
  T(s, "가족에게 보내는 메시지 한 통,", MX + 0.4, 1.7, 7, 0.5, { size: 20, bold: true, color: C.background1, valign: "middle" });
  T(s, "0원", MX + 0.4, 2.2, 7, 1.0, { size: 54, face: HEAVY, color: C.accent1, valign: "middle" });
  T(s, "그런데 카카오 톡비즈 2025년 매출은", MX + 0.4, 3.55, 7, 0.5, { size: 20, bold: true, color: C.background1, valign: "middle" });
  T(s, "약 2.26조 원", MX + 0.4, 4.05, 7, 1.0, { size: 54, face: HEAVY, color: C.accent1, valign: "middle" });
  T(s, "이 돈은 누가 냈을까?", MX + 0.4, 5.45, 7, 0.5, { size: 20, bold: true, color: C.accent5, valign: "middle" });
  s.addImage({ path: IMG("cdsa_question_kid.jpg"), x: 7.75, y: 2.15, w: 4.6, h: 4.6 * 325 / 560, altText: "물음표를 떠올리는 아이 (CDSA 강의안 원본 장표 그림)" });
  T(s, "카카오 · 2025년 4분기 및 연간 실적발표(IR)  |  그림 · CDSA 강의안 원본 장표", MX, 7.05, 10, 0.24, { size: 8, color: C.text2 });
  s.addNotes(NOTES[2]);
}

// 3. 톡비즈 수익 구조
{
  const s = body(S0, 3, { pill: S0, t: "톡비즈 수익 구조", src: "카카오 · 2025년 4분기 및 연간 실적발표(IR) 6·11쪽  /  KT나스미디어 · 2025 NPR 42쪽(메신저 이용자 1,876명, 복수응답)" });
  lead(s, "이용자는 [[0원]], 광고주와 구매자가 내는 톡비즈 매출", MX, TOP, 6.4);
  const y = block(s, MX, TOP + 0.6, 6.0, null, ["기본 메시지 이용료 0원, 대화는 무료 제공", "2025년 톡비즈 매출 약 2조 2,570억 원", "광고형 매출이 가장 큰 비중", "이모티콘 등 유료 콘텐츠는 별도 매출"]);
  table(s, ["구분", "2025년 매출", "비중", "돈을 내는 쪽"], [
    ["광고형", "약 1조 3,060억 원", "[[약 58%]]", "광고주"],
    ["커머스", "약 9,510억 원", "약 42%", "선물하기 · 톡딜 구매자"],
    ["합계", "약 2조 2,570억 원", "100%", ""],
  ], MX, y + 0.15, [1.0, 1.75, 0.9, 2.35], { rowH: 0.4 });
  block(s, MX, y + 1.95, 6.0, "광고 지면의 크기", ["50대 메신저 이용자 99.1%, 20대 99.0%가 카카오톡 이용", "부모와 자녀가 같은 지면을 보는 구조"]);
  shot(s, "cap_kakao_ir11.png", 7.25, TOP + 0.1, W - MX - 7.25, 1.3, { top: true, label: "카카오 IR 실적요약 표 원문 · 빨간 줄 톡비즈 2025년 2,257(십억 원)" });
  shot(s, "cap_npr42.png", 7.25, 3.95, W - MX - 7.25, 2.2, { top: true, label: "KT나스미디어 2025 NPR · 메신저 이용 서비스 TOP5 (빨간 칸 카카오톡 50대 99.1)" });
}

// 4. 장 전환 — First
pres.addSection({ title: S1 });
{
  const s = pres.addSlide({ masterName: "DARK", sectionTitle: S1 });
  pill(s, "First", W / 2 - 0.7, 3.05, 1.4, { fill: C.background1, color: C.text1, h: 0.4, size: 12 });
  T(s, "카카오톡 친구탭 개편", 0, 3.6, W, 0.7, { size: 26, bold: true, color: C.background1, align: "center", valign: "middle" });
  T(s, "친구 목록이 피드가 되자 무엇이 달라졌나", 0, 4.3, W, 0.4, { size: 13, color: C.accent6, align: "center", valign: "middle" });
  s.addNotes(NOTES[4]);
}

// 5. 친구탭 개편
{
  const s = body(S1, 5, { pill: S1, pillFill: KAKAO, t: "친구탭 개편", src: "카카오 · if(kakao)25 보도자료(2025.09.23) 원문 캡처, 강조 표시는 팀  /  연합뉴스 · 2025.09.28  |  피드와 광고 노출의 관계는 팀의 구조 분석" });
  lead(s, "친구 목록을 [[소식 피드]]로 바꾼 2025년 9월 23일 개편", MX, TOP, 6.6);
  const y = block(s, MX, TOP + 0.6, 6.1, null, ["개발자 행사 if(kakao)25에서 개편 발표", "프로필 변경 · 게시물을 격자형 피드로 첫 화면 배치", "피드 게시물 사이 광고 게재 가능", "친구 목록은 상단 버튼을 한 번 더 눌러 확인"]);
  table(s, ["구분", "개편 전 · 목록", "개편 후 · 피드"], [
    ["첫 화면", "친구 이름 목록", "친구 소식 격자형 피드"],
    ["쓰는 목적", "찾아서 바로 연락", "넘기며 구경"],
    ["좋은 성과", "[[빨리 찾고 나가기]]", "[[오래 머물기]]"],
    ["광고 자리", "거의 없음", "게시물 사이"],
  ], MX, y + 0.15, [1.3, 2.4, 2.4], { headFill: [C.text1, C.text1, KAKAO], rowH: 0.4 });
  const c = shot(s, "cap_kakao_release_head.png", 7.15, TOP + 0.1, W - MX - 7.15, 1.75, { left: true, top: true });
  shot(s, "cap_kakao_friendtab.png", 7.15, c.y + c.h + 0.3, W - MX - 7.15, 2.1, { left: true, top: true, label: "카카오 보도자료 원문 · 친구탭 개편 설명 문단" });
}

// 6. 개편 경과와 반응
{
  const s = body(S1, 6, { pill: S1, pillFill: KAKAO, t: "개편 경과와 이용자 반응", src: "카카오 · 2025년 2분기 실적 보도자료  /  한국일보 · 2025.09.28  /  피엑스디 분석, 연합뉴스 · 2025.09.28  /  연합뉴스 · 2025.09.30  /  이데일리 · 2025.12.16" });
  lead(s, "개편 [[6일]] 만의 복원 방침, 84일 만의 실제 복원", MX, TOP, CW);
  const st = [["09.23", "피드형 개편"], ["09.28", "1점 리뷰 보도"], ["09.29", "복원 방침 발표"], ["12.16", "복원 업데이트"]];
  const cw = 2.55, g = 0.62, y0 = 2.5;
  st.forEach(([d, t], i) => {
    const x = MX + i * (cw + g), hot = i === 2;
    rect(s, x, y0, cw, 0.95, { fill: hot ? THEME.colors.accent1 : THEME.colors.lt2, r: 0.12, name: `단계 ${d}` });
    T(s, d, x, y0 + 0.1, cw, 0.4, { size: 16, face: HEAVY, align: "center", valign: "middle", color: hot ? C.background1 : C.text1 });
    T(s, t, x, y0 + 0.5, cw, 0.35, { size: 11, bold: true, align: "center", valign: "middle", color: hot ? C.background1 : GRAY });
    if (i < 3) arrowR(s, x + cw + 0.08, y0 + 0.47, g - 0.16, C.accent6);
  });
  const sw = (CW - 0.9) / 4;
  stat(s, "3,210억", "원", "개편 직전 분기 톡비즈 광고", "2025년 2분기 · 전년 동기 대비 4% 증가", MX, 3.95, sw, { bar: KAKAO, size: 32 });
  stat(s, "2.8", "점", "구글플레이 평균 평점", "9월 28일 오후 2시 기준 · 5점 만점", MX + (sw + 0.3), 3.95, sw, { size: 32 });
  stat(s, "42", "%", "업데이트 전반에 불만", "개편 당일 두 앱마켓 리뷰 1,000건 분석 · 전체 이용자 비율 아님", MX + 2 * (sw + 0.3), 3.95, sw, { size: 32 });
  stat(s, "6", "일", "회사가 물러서기까지", "9월 23일 개편 → 9월 29일 복원 방침 · 실제 복원은 12월 16일", MX + 3 * (sw + 0.3), 3.95, sw, { size: 32 });
  shot(s, "cap_kakao_q2_ad.png", MX, 6.05, 5.6, 0.75, { left: true, top: true });
  T(s, "← 카카오 2025년 2분기 실적 보도자료 원문 · 톡비즈 광고 3,210억 원", MX + 5.8, 6.15, 5, 0.4, { size: 9, color: C.accent6, valign: "middle" });
}

// 7. 해외 선례
{
  const s = body(S1, 7, { pill: S1, pillFill: KAKAO, t: "해외 선례", src: "Wikipedia · 「Instagram」 July 2022 updates 절, 「Snapchat」 2017년 개편 문단 원문 캡처(강조 표시는 팀, 원 출처는 각 문서 각주)" });
  lead(s, "친구 소식 자리에 [[추천 · 광고 콘텐츠]]를 늘렸다가 되돌린 개편", MX, TOP, CW);
  table(s, ["구분", "인스타그램 2022", "스냅챗 2017~2018", "카카오톡 2025"], [
    ["바꾼 것", "추천 위주 피드 · 전체 화면 영상", "스토리와 메시지 통합 · 추천 · 광고 콘텐츠", "친구 목록 → 격자형 소식 피드"],
    ["이용자 반응", "“그냥 친구 사진이 보고 싶다” 청원", "120만 명 넘게 철회 청원 서명", "1점 리뷰 · 평점 2.8점"],
    ["회사 대응", "[[5일]] 만에 철회 (7.23 → 7.28)", "시가총액 13억 달러 하락 보도", "[[6일]] 만에 복원 방침"],
  ], MX, TOP + 0.6, [1.4, 3.5, 3.6, 3.63], { headFill: [C.text1, C.text1, C.text1, KAKAO], rowH: 0.42 });
  shot(s, "cap_wiki_insta.png", MX, 4.1, 6.6, 2.45, { left: true, top: true, label: "Wikipedia 「Instagram」 · July 2022 updates" });
  const c = shot(s, "cap_wiki_snap.png", 7.45, 4.1, W - MX - 7.45, 1.6, { left: true, top: true, label: "Wikipedia 「Snapchat」 · 2017년 개편 반발" });
  T(s, ["친구를 찾으러 온 사람에게", "볼거리를 먼저 내밀 때 반복되는 반발"], c.x, c.y + c.h + 0.45, c.w, 0.6, { size: 11.5, bold: true, lsm: 1.35 });
}

// 8. 양면시장
{
  const s = body(S1, 8, { pill: S1, pillFill: KAKAO, t: "양면시장", src: "Rochet & Tirole (2003) · Platform Competition in Two-Sided Markets  /  한국언론진흥재단 · 미디어 서베이 2025년 6호  |  가족 상황은 팀의 해석" });
  lead(s, "돈을 내는 광고주와 무료로 쓰는 이용자를 한 화면에서 만나게 하는 시장", MX, TOP, CW);
  const cx = W / 2, cw = 5.4;
  vline(s, cx, 2.5, 2.5, LINE, 1);
  const col = (x, small, head, lines, res, color) => {
    T(s, small, x, 2.5, cw, 0.28, { size: 10.5, bold: true, color: GRAY });
    T(s, head, x, 2.8, cw, 0.55, { size: 22, face: HEAVY, valign: "middle" });
    T(s, lines, x, 3.45, cw, 1.0, { size: 11, color: GRAY, lsm: 1.5 });
    T(s, "↓", x, 4.5, 0.35, 0.35, { size: 14, bold: true, color, valign: "middle" });
    T(s, res, x + 0.4, 4.5, cw - 0.4, 0.35, { size: 13, bold: true, valign: "middle" });
  };
  col(MX + 0.2, "고객 1 · 돈을 내는 쪽", "광고주", ["더 많이 보이기", "더 오래 머물게 하기", "더 많이 눌리기"], "체류시간 · 노출 기회 증가", C.text2);
  col(cx + 0.45, "고객 2 · 연락하는 쪽", "가족 이용자", ["가족 이름을 바로 찾기", "단순한 화면에서 대화하기", "짧게 안부 묻고 나가기"], "빨리 찾고 나가기", OURS);
  callout(s, "한 화면에 고객이 둘이면 한쪽의 성과가 다른 쪽의 불편 · 직장 · 지인 · 가족이 [[한 피드]]에 섞이는 부담까지", MX, 5.55, CW, 0.75, { size: 12 });
}

// 9. 메시지
{
  const s = pres.addSlide({ masterName: "DARK", sectionTitle: S1 });
  T(s, ["문제는 디자인이 아니라", "[[청구서]]였다"], 0, 2.35, W, 1.8, { size: 32, bold: true, color: C.background1, align: "center", valign: "middle", em: C.accent1, lsm: 1.3 });
  T(s, "광고 지면이 톡비즈 매출의 약 58% · 온 세대가 같은 앱 · 대화 · 피드 · 쇼핑이 한 앱에", 0, 4.4, W, 0.4, { size: 13, color: C.accent6, align: "center", valign: "middle" });
  T(s, "청구서를 바꾸면 화면도 바뀌지 않을까?", 0, 4.95, W, 0.4, { size: 13, bold: true, color: C.accent5, align: "center", valign: "middle" });
  s.addNotes(NOTES[9]);
}

// 10. 장 전환 — Second
pres.addSection({ title: S2 });
{
  const s = pres.addSlide({ masterName: "DARK", sectionTitle: S2 });
  s.addImage({ path: IMG("app2_logo.png"), x: W / 2 - 0.55, y: 1.85, w: 1.1, h: 1.1 * 445 / 550, altText: "우리집 오늘 로고" });
  pill(s, "Second", W / 2 - 0.7, 3.05, 1.4, { fill: C.background1, color: C.text1, h: 0.4, size: 12 });
  T(s, "우리집 오늘", 0, 3.6, W, 0.7, { size: 26, bold: true, color: C.background1, align: "center", valign: "middle" });
  T(s, "가족방에는 광고를 두지 않고, 부탁이 해결될 때 돈을 버는 가족 앱", 0, 4.3, W, 0.4, { size: 13, color: C.accent6, align: "center", valign: "middle" });
  s.addNotes(NOTES[10]);
}

// 11. 문제 정의 (인용)
{
  const s = pres.addSlide({ masterName: "PHOTO", sectionTitle: S2 });
  s.addImage({ path: IMG("cdsa_einstein.jpg"), x: 0, y: 0, w: H * 760 / 570, h: H, altText: "알베르트 아인슈타인 사진 (CDSA 강의안 원본 장표 그림)" });
  const x = 6.6, w = W - x - MX;
  T(s, ["“나에게 1시간이 주어진다면", "문제를 정의하는 데 55분을 쓰고,", "해결책을 찾는 데 5분을 쓰겠다.”"], x, 1.2, w, 1.4, { size: 17, bold: true, color: C.background1, lsm: 1.4 });
  T(s, "- 알베르트 아인슈타인(Albert Einstein)에게 흔히 돌려지는 말", x, 2.75, w, 0.3, { size: 9.5, color: C.accent6 });
  hline(s, x, 3.35, w, C.text2);
  T(s, "광고 모델의 질문", x, 3.55, w, 0.28, { size: 10.5, bold: true, color: C.accent6 });
  T(s, "어떻게 하면 더 오래 보게 할까?", x, 3.85, w, 0.5, { size: 18, bold: true, color: C.accent6, valign: "middle" });
  T(s, "우리집 오늘의 질문", x, 4.6, w, 0.28, { size: 10.5, bold: true, color: C.accent1 });
  T(s, "어떻게 하면 엄마의 부탁을 [[더 빨리 끝낼까?]]", x, 4.9, w, 0.5, { size: 18, bold: true, color: C.background1, valign: "middle", em: C.accent1 });
  T(s, "→ 앱에 오래 머물 필요 없음 · 부모 화면 광고 0개 · 돈은 부탁이 해결될 때", x, 5.65, w, 0.4, { size: 11, color: C.accent5 });
  T(s, "사진 · CDSA 강의안 원본 장표 그림", x, 7.05, w, 0.24, { size: 8, color: C.text2 });
  s.addNotes(NOTES[11]);
}

// 12. 가족 소통 실태 (설문)
{
  const s = body(S2, 12, { pill: S2, t: "가족 소통 실태", src: "가족 일상 공유 설문 (2026.11.22~11.30, 온라인, 자녀용 n=19 · 부모님용 n=15) · 표본이 작아 비율은 경향으로 해석" });
  lead(s, "가족 일정은 아직 [[전화와 카톡]], 달력 · 알림 앱은 0%", MX, TOP, CW);
  s.addChart(pres.charts.BAR, [
    { name: "자녀 (n=19)", labels: ["전화", "카톡", "대면", "달력·알림 앱"], values: [42.1, 31.6, 21.1, 0] },
    { name: "부모님 (n=15)", labels: ["전화", "카톡", "대면", "달력·알림 앱"], values: [53.3, 33.3, 13.3, 0] },
  ], {
    x: MX, y: 2.4, w: 6.3, h: 3.9, barDir: "col", barGrouping: "clustered", chartColors: ["1A1A1A", "FF5A5A"],
    showTitle: true, title: "지난 30일, 가족 일정을 주로 어떻게 주고받았나 (%)", titleFontSize: 11, titleColor: "1A1A1A", titleFontFace: "+mn-lt",
    showValue: true, dataLabelPosition: "outEnd", dataLabelFontSize: 9, dataLabelColor: "6E6964", dataLabelFormatCode: "0.0",
    showLegend: true, legendPos: "b", legendFontSize: 9, legendFontFace: "+mn-lt", catAxisLabelFontSize: 10, catAxisLabelColor: "1A1A1A", catAxisLabelFontFace: "+mn-lt",
    valAxisHidden: true, valGridLine: { style: "none" }, catGridLine: { style: "none" }, valAxisMaxVal: 60,
  });
  const x = 7.35, w = W - MX - x;
  const sw = (w - 0.3) / 2;
  stat(s, "36.8", "%", "답이 없으면 다시 전화", "자녀 응답 기준", x, 2.45, sw, { size: 30 });
  stat(s, "21.1", "%", "필요한 물건 알리기", "자녀가 가장 먼저 써 보고 싶은 기능 2위", x + sw + 0.3, 2.45, sw, { size: 30 });
  block(s, x, 4.55, w, "주관식 응답에서 나온 장면", ["“손주 사진도, 세제 사진 부탁도 단톡방에서 다시 찾기 어려움”", "부탁은 사진으로 오지만 맥락 부족, 상품 골라 보내기 0%", "→ 부탁을 가족방 한 흐름에 모으고 자녀가 상품 확인"]);
}

// 13. 퍼소나
{
  const s = body(S2, 13, { pill: S2, t: "퍼소나", src: "설문 기반 가상 인물 (자녀용 n=19 · 부모님용 n=15 응답을 묶어 구성)  |  화면 · ‘우리집 오늘’ 시제품" });
  lead(s, "혼자 사는 엄마와, [[월 2~3회 대리주문]]하는 딸", MX, TOP, CW);
  const cw = 3.9, x1 = MX, x2 = MX + cw + 0.45;
  vline(s, x2 - 0.22, 2.45, 3.75, LINE, 1);
  const person = (x, name, meta, tg, lines, quote) => {
    T(s, name, x, 2.45, cw, 0.45, { size: 18, face: HEAVY, valign: "middle" });
    T(s, meta, x, 2.9, cw, 0.28, { size: 10, color: GRAY });
    pill(s, tg, x, 3.3, 2.4, { fill: THEME.colors.lt2, color: C.text1, h: 0.32, size: 9.5 });
    T(s, lines, x, 3.8, cw, 1.4, { size: 11, color: GRAY, lsm: 1.5 });
    rect(s, x, 5.35, cw, 0.85, { fill: THEME.colors.accent3, name: `${name} 한마디` });
    T(s, quote, x + 0.2, 5.35, cw - 0.4, 0.85, { size: 11, bold: true, color: C.accent2, valign: "middle", lsm: 1.35 });
  };
  person(x1, "김정희 · 72세 엄마", "혼자 거주 · PC 거의 안 씀", "사진으로 들어오는 부모님", ["알림 열기 · 사진 보내기는 혼자 가능", "새 앱 설치 · 가입은 자녀 도움 필요", "필요한 물건은 사진으로 부탁"], "“손주 사진을 단톡방에서 다시 찾기 어려워요”");
  person(x2, "박지현 · 44세 딸", "따로 거주 · 방문 주 1회 미만", "주로 챙기는 자녀", ["쇼핑앱으로 생활용품 [[대리주문 월 2~3회]]", "병원 일정 · 약 챙김 담당", "사진만 온 부탁은 맥락 부족"], "“엄마가 답이 없으면 결국 다시 전화하게 돼요”");
  const px = 9.25;
  phone(s, "app2_family_room.png", px, 2.3, 3.75, "부모님 가족방 화면", { label: "엄마 · 가족방" });
  phone(s, "app2_news_home.png", px + 1.95, 2.3, 3.75, "자녀 소식 홈 화면", { label: "딸 · 소식 홈" });
}

// 14. 원인과 처방
{
  const s = body(S2, 14, { pill: S2, t: "원인과 처방", src: "팀의 사례 분석 및 대안 설계" });
  lead(s, "친구탭에서 찾은 원인을 하나씩 뒤집은 [[설계 원칙]]", MX, TOP, CW);
  table(s, ["기준", "카카오톡 친구탭 · 원인", "우리집 오늘 · 처방"], [
    ["돈", "광고주가 노출에 비용을 냄", "구매가 성사되면 [[판매처가 수수료]] 지급"],
    ["관계", "직장 · 지인 · 가족이 한 목록에 섞임", "초대받은 [[가족 4~6명]]만 참여"],
    ["화면", "친구 소식과 광고가 섞인 피드", "부모 화면은 [[대화방과 큰 답 버튼]], 광고 0개"],
    ["성공 지표", "노출 기회와 체류시간", "[[부탁 해결]]과 구매 완료"],
    ["반발 신호", "1점 리뷰 · 6일 만의 복원 방침", "부탁이 늦어지면 [[수익도 0]]"],
  ], MX, TOP + 0.6, [1.6, 4.9, 5.63], { headFill: [C.text1, KAKAO, OURS], rowH: 0.56, size: 12, tintCol: 2 });
  callout(s, "회사가 돈을 버는 순간 = [[가족의 부탁이 끝나는 순간]]", MX, 5.85, CW, 0.6, { size: 13 });
}

// 15. 수익 구조 (흐름도)
{
  const s = body(S2, 15, { pill: S2, t: "수익 구조", src: "팀의 제안 모델  |  판매처 비교 · 주문 · 배송 공유 · 재주문은 제안 기능" });
  lead(s, "부탁이 [[구매로 성사될 때]] 제휴 판매처가 내는 판매 수수료", MX, TOP, CW);
  const items = [["부모님", "필터 사진과 함께\n가족방에 부탁"], ["자녀", "판매처 3곳 비교 ·\n부모님 댁으로 주문"], ["제휴 판매처", "구매 성사 시\n판매 수수료 지급", true], ["재주문", "교체 시기 알림 ·\n다시 사면 수수료 반복", true]];
  const cw = 2.6, g = 0.54, y0 = 2.55;
  items.forEach(([h, d, hot], i) => {
    const x = MX + i * (cw + g);
    rect(s, x, y0, cw, 1.85, { fill: hot ? THEME.colors.accent3 : THEME.colors.lt2, line: hot ? C.accent1 : undefined, r: 0.1, name: `흐름 ${h}` });
    T(s, h, x, y0 + 0.3, cw, 0.45, { size: 16, face: HEAVY, align: "center", valign: "middle", color: hot ? C.accent2 : C.text1 });
    T(s, d.split("\n"), x, y0 + 0.9, cw, 0.7, { size: 11, color: GRAY, align: "center", lsm: 1.4 });
    if (i < 3) arrowR(s, x + cw + 0.08, y0 + 0.92, g - 0.16, OURS);
  });
  table(s, ["수익원", "언제 생기나", "비중"], [
    ["판매 수수료", "부탁한 물건의 첫 구매가 성사될 때", "주 수익"],
    ["반복 수수료", "소모품을 교체 시기에 다시 살 때", "반복"],
    ["마음 카드 · 선물", "가족에게 선물을 보낼 때", "보조 수익 후보"],
  ], MX, 4.7, [2.2, 5.3, 2.0], { rowH: 0.38 });
  callout(s, "광고주는 수입원에서 [[제외]]", MX + 9.75, 4.7, CW - 9.75, 1.52, { size: 12 });
}

// 16. 수익 추정
{
  const s = body(S2, 16, { pill: S2, t: "수익 추정", src: "모든 입력은 가정 · 비용 차감 전 수수료 매출  |  3%는 쿠팡 파트너스 이용 가이드(2025년 7월) 기본 예시 요율, 팀의 계약 요율 아님" });
  lead(s, "1만 가구 × 월 2건 × 3만 원 × 3% = 월 [[1,800만 원]]", MX, TOP, CW);
  table(s, ["이용 가구", "월 거래액", "월 수수료 매출", "연 수수료 매출"], [
    ["1만 가구", "6억 원", "[[1,800만 원]]", "2억 1,600만 원"],
    ["5만 가구", "30억 원", "9,000만 원", "10억 8,000만 원"],
    ["10만 가구", "60억 원", "1억 8,000만 원", "21억 6,000만 원"],
  ], MX, TOP + 0.6, [1.6, 1.6, 1.8, 1.8], { rowH: 0.48, size: 11.5, tintCol: 2 });
  block(s, MX, 4.45, 6.8, "읽는 법", ["가구 수 외 조건은 그대로 둔 단순 확대", "부탁 2건이 모두 구매로 이어진다는 낙관적 가정", "실제 검증 값은 가구당 월 부탁 건수와 구매 전환율"]);
  const x = 7.75, w = W - MX - x;
  T(s, "입력값과 근거", x, TOP + 0.6, w, 0.3, { size: 11.5, bold: true, valign: "middle" });
  table(s, ["입력", "값", "근거"], [
    ["가구당 월 구매", "2건", "퍼소나 대리주문 월 2~3회"],
    ["건당 구매액", "3만 원", "생활용품 · 소모품 가정"],
    ["수수료율", "3%", "쿠팡 파트너스 기본 예시"],
    ["이용 가구", "1만", "시범 이후 목표 가정"],
  ], x, TOP + 1.0, [1.45, 0.75, w - 2.2], { rowH: 0.42, size: 10 });
  rect(s, x, 5.1, w, 1.15, { fill: THEME.colors.accent3, name: "주의" });
  T(s, ["[[주의할 숫자]]", "부모님이 ‘필요한 물건 알리기’를 1순위로 고른 비율은 6.7%. 부탁 빈도가 낮으면 수수료 매출도 그만큼 감소"], x + 0.2, 5.2, w - 0.4, 0.95, { size: 10, lsm: 1.4 });
}

// 17. 벤치마킹
{
  const s = body(S2, 17, { pill: S2, t: "벤치마킹", src: "App Store 「Bring!」 · Instacart 보도자료(2024.12) · 카카오 2025년 4분기 실적 보도자료 · Amazon Subscribe & Save 안내 · 쿠팡 파트너스 가이드(2025.07) · 13개 서비스 비교는 디지털제품기획 과제 자료" });
  lead(s, "부탁과 구매가 [[서로 다른 앱]]에 나뉜 시장, 둘을 잇는 서비스는 아직 없음", MX, TOP, CW);
  table(s, ["서비스", "핵심", "참고할 점", "우리와 다른 점"], [
    ["Bring!", "가족 공유 장보기 리스트", "사진 + 설명으로 부탁 맥락 전달", "목록 공유까지, 구매는 각자"],
    ["Instacart Care Carts", "멀리 사는 가족 대신 장보기", "대신 주문, 받는 쪽은 확인만", "주문자가 품목을 정하는 구조"],
    ["카카오톡 선물하기", "받는 사람이 배송지 입력", "‘내가 사고 엄마가 받는’ 습관 · 4분기 거래액 [[+14%]]", "선물 중심, 생활용품 부탁과 목적 다름"],
    ["Amazon Subscribe & Save", "정한 주기로 자동 배송", "최대 15% 할인, 다시 사는 순간 확보", "자동결제 대신 교체 알림으로 적용"],
    ["쿠팡 파트너스", "링크 구매에 수수료 지급", "판매처가 구매 성사에 수수료 · 기본 3%", "링크 대신 가족의 부탁이 연결"],
  ], MX, TOP + 0.6, [2.35, 2.75, 3.85, 3.18], { rowH: 0.5, size: 10.5 });
  callout(s, "가족 공유 앱 13개 비교 · ‘부탁 → 구매’를 핵심으로 다루는 서비스 [[0개]]", MX, 5.75, CW, 0.6, { size: 12 });
}

// 18. 시제품
{
  const s = body(S2, 18, { pill: S2, t: "시제품", src: "‘우리집 오늘’ 시제품 직접 캡처  |  0:00~0:15 부탁 등록 · 확인은 시제품, 가격 비교 · 결제 · 배송 공유는 제안 시나리오" });
  lead(s, "부모님은 [[고르고 누르기만]], 자녀는 묻고 사기만", MX, TOP, 6.0);
  const y = block(s, MX, TOP + 0.6, 5.6, null, ["가입 대신 ‘오늘은 누구세요?’에서 프로필 선택", "약 · 식사 프리셋 질문에 큰 버튼으로 응답", "소식 올리기에서 ‘가족에게 부탁’ 선택", "설치 · 초대는 자녀 담당"]);
  table(s, ["시간", "누가", "1분 시연", "상태"], [
    ["0:00", "엄마", "필터 사진과 부탁 남기기", "[[시제품]]"],
    ["0:15", "민수", "부탁 열고 판매처 3곳 비교", "제안"],
    ["0:35", "민수", "엄마 집 주소로 주문", "제안"],
    ["0:50", "엄마", "가족방에서 배송 상태 확인", "제안"],
  ], MX, y + 0.15, [0.75, 0.75, 3.2, 0.9], { rowH: 0.38, size: 10 });
  T(s, "시제품 열기 ↗  ourhome-today.kimyj-financetest.workers.dev", MX, 6.45, 6, 0.3, { size: 10, color: C.accent2, link: "https://ourhome-today.kimyj-financetest.workers.dev" });
  const ph = 3.95, px = 6.6, gap = 2.08;
  phone(s, "app2_profile.png", px, 2.0, ph, "프로필 선택 화면", { label: "① 프로필 선택" });
  phone(s, "app2_family_room.png", px + gap, 2.0, ph, "부모님 가족방", { label: "② 가족방 · 버튼 응답" });
  phone(s, "app2_post_request.png", px + 2 * gap, 2.0, ph, "소식 올리기 · 가족에게 부탁", { label: "③ 가족에게 부탁" });
}

// 19. 리스크와 대응
{
  const s = body(S2, 19, { pill: S2, t: "리스크와 대응", src: "가족 일상 공유 설문 (자녀 n=19 · 부모님 n=15)  |  팀의 리스크 검토와 시범 운영 계획" });
  lead(s, "가장 큰 경쟁자는 카카오톡이 아니라 [[설치와 습관]]", MX, TOP, CW);
  table(s, ["우려", "근거 숫자", "설계와 검증"], [
    ["부모님 설치 · 가입", "혼자 설치 33.3% · 혼자 가입 20%", "자녀가 설치 · 초대, 부모님은 [[프로필 선택만]]"],
    ["기존 방식 선호", "부모님 걱정 1위 ‘기존 방식이 편함’ 46.7%", "카톡을 대신하지 않고 [[곁에 두는]] 가족방"],
    ["부탁 빈도", "부모님 ‘물건 알리기’ 1순위 6.7%", "시범 운영에서 [[월 부탁 건수]] 먼저 검증"],
    ["쇼핑 권유 부담", "내 상태를 아는 게 부담 13.3%", "부모 화면 광고 0개, 상품은 자녀 화면에만"],
    ["약 · 건강식품", "잘못 사면 위험이 큰 품목", "생필품 · 소모품부터, 의약품 제외"],
  ], MX, TOP + 0.6, [2.3, 4.3, 5.53], { rowH: 0.52, size: 11, tintCol: 2 });
  const st = [["만든다", "핵심 화면 작동", true], ["모은다", "가구당 월 부탁 건수"], ["연결한다", "부탁의 구매 전환율"], ["다시 산다", "재주문율"]];
  const cw = 2.7, g = 0.41, y0 = 5.95;
  st.forEach(([t, m, hot], i) => {
    const x = MX + i * (cw + g);
    rect(s, x, y0, cw, 0.7, { fill: hot ? THEME.colors.accent1 : THEME.colors.lt2, r: 0.1, name: `단계 ${t}` });
    T(s, t, x + 0.2, y0, 1.1, 0.7, { size: 13, face: HEAVY, valign: "middle", color: hot ? C.background1 : C.text1 });
    T(s, m, x + 1.25, y0, cw - 1.35, 0.7, { size: 10, valign: "middle", color: hot ? C.background1 : GRAY });
    if (i < 3) arrowR(s, x + cw + 0.05, y0 + 0.35, g - 0.1, C.accent6);
  });
}

// 20. 맺음 · 토론
pres.addSection({ title: S3 });
{
  const s = pres.addSlide({ masterName: "DARK", sectionTitle: S3 });
  T(s, ["화면은", "돈 내는 사람을 [[닮는다]]"], MX + 0.3, 1.2, 6.4, 1.7, { size: 32, bold: true, color: C.background1, em: C.accent1, lsm: 1.25, valign: "middle" });
  const st = (y, col, who, txt) => {
    rect(s, MX + 0.3, y, 0.06, 0.75, { fill: col });
    T(s, who, MX + 0.55, y, 6, 0.28, { size: 10.5, color: C.accent6 });
    T(s, txt, MX + 0.55, y + 0.3, 6.2, 0.45, { size: 14, bold: true, color: C.background1 });
  };
  st(3.25, KAKAO, "카카오톡 친구탭", "광고주가 원하는 ‘머무는 화면’을 닮아 감");
  st(4.25, OURS, "우리집 오늘", "엄마의 부탁이 ‘끝나는 화면’을 닮도록 설계");
  T(s, "누가 왜 돈을 내고, 그때 이용자가 하려던 일도 함께 해결되는가?", MX + 0.3, 5.35, 6.4, 0.6, { size: 12, bold: true, color: C.accent1, lsm: 1.35 });
  const x = 7.5, w = W - MX - x;
  rect(s, x, 1.25, w, 4.75, { fill: "2A2A2A", name: "토론 상자" });
  T(s, "함께 이야기해 보고 싶은 질문", x + 0.35, 1.5, w - 0.7, 0.3, { size: 11, bold: true, color: C.accent6 });
  pill(s, "질문 1", x + 0.35, 2.05, 1.0, { fill: OURS, h: 0.32, size: 9.5 });
  T(s, ["가족의 부탁이 생각보다 드물다면", "구매 연결 수수료만으로 운영이 가능할까?"], x + 0.35, 2.5, w - 0.7, 0.8, { size: 13, color: C.background1, lsm: 1.4 });
  pill(s, "질문 2", x + 0.35, 3.6, 1.0, { fill: KAKAO, color: C.text1, h: 0.32, size: 9.5 });
  T(s, ["카카오톡이 피드 대신 가족방의 부탁을", "거래로 연결했다면 경험은 어떻게 달랐을까?"], x + 0.35, 4.05, w - 0.7, 0.8, { size: 13, color: C.background1, lsm: 1.4 });
  T(s, "감사합니다", x + 0.35, 5.3, 3, 0.4, { size: 15, face: HEAVY, color: C.accent1, valign: "middle" });
  s.addNotes(NOTES[20]);
}

// 21. 참고자료 (부록)
{
  const s = body(S3, 21, { pill: "부록", t: "참고자료", src: "자료명을 누르면 원문이 열림 · 원문 캡처의 강조 표시와 시제품 화면은 팀 작업 · 사진 일부는 CDSA 강의안 원본 장표 그림" });
  const groups = [
    ["기업 공식자료", [
      ["카카오 · 2025년 4분기 및 연간 실적발표(IR)", "https://t1.kakaocdn.net/kakaocorp/admin/ir/results-announcement/5931.pdf"],
      ["카카오 · 2025년 2분기 실적 보도자료", "https://www.kakaocorp.com/page/detail/11651?lang=KOR"],
      ["카카오 · if(kakao)25 개편 발표", "https://www.kakaocorp.com/page/detail/11725"],
      ["카카오 · 2025년 4분기 실적 보도자료", "https://www.kakaocorp.com/page/detail/11931"]]],
    ["조사 · 학술", [
      ["KT나스미디어 · 2025 NPR, 42쪽", "https://www.nasmedia.co.kr/wp-content/uploads/2025/05/2025_NPR_%EC%9A%94%EC%95%BD%EB%B3%B4%EA%B3%A0%EC%84%9C_f.pdf#page=42"],
      ["한국언론진흥재단 · 미디어 서베이 2025년 6호", "https://media.kpf.or.kr/web/media/main.do?dbComFileId=TR10158441"],
      ["Rochet & Tirole (2003) · Platform Competition", "https://doi.org/10.1162/154247603322493212"],
      ["팀 설문 · 가족 일상 공유 (자녀 19 · 부모님 15, 2026.11)", null]]],
    ["국내 보도", [
      ["연합뉴스 · 개편 직후 앱마켓 리뷰 분석, 2025.09.28", "https://www.yna.co.kr/view/AKR20250926115300017"],
      ["한국일보 · 구글플레이 평점 보도, 2025.09.28", "https://www.hankookilbo.com/news/article/amp/A2025092813430005638"],
      ["연합뉴스 · 친구 목록 복원 방침, 2025.09.30", "https://www.yna.co.kr/amp/view/AKR20250930053051017"],
      ["이데일리 · 목록형 복원 업데이트, 2025.12.16", "https://www.edaily.co.kr/News/Read?mediaCodeNo=257&newsId=03227526642399176"]]],
    ["해외 선례 · 벤치마킹", [
      ["Wikipedia · Instagram (July 2022 updates)", "https://en.wikipedia.org/wiki/Instagram"],
      ["Wikipedia · Snapchat (2017년 개편)", "https://en.wikipedia.org/wiki/Snapchat"],
      ["Amazon · Subscribe & Save 공식 안내", "https://www.aboutamazon.com/news/retail/how-you-can-save-time-and-money-with-amazon-subscribe-save"],
      ["쿠팡 파트너스 · 이용 가이드, 2025년 7월", "https://partners.coupangcdn.com/partners-guide/partners-guide-20250714121952.pdf#page=42"]]],
  ];
  const cw = (CW - 0.6) / 2;
  groups.forEach(([g, items], gi) => {
    const x = MX + (gi % 2) * (cw + 0.6), y = TOP + Math.floor(gi / 2) * 2.55;
    hline(s, x, y, cw, C.text1, 1);
    T(s, g, x, y + 0.1, cw, 0.3, { size: 11.5, bold: true, valign: "middle" });
    items.forEach(([t, url], i) => T(s, t, x, y + 0.55 + i * 0.4, cw, 0.3, { size: 10.5, color: url ? C.accent2 : GRAY, link: url || undefined, valign: "middle" }));
  });
}

(async () => {
  await pres.writeFile({ fileName: OUT });
  await applyTheme(OUT, THEME);
  console.log("written", OUT);
})();
