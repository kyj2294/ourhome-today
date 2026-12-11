// 추가 장표 3장 생성기(3차) — 해외 유사 서비스 벤치마킹(Life360 · みてね). 벤치마킹 장 뒤, 기회지수 장 앞에 넣는다
// 기존 build_deck.js의 도우미를 그대로 쓰되: 하단 출처 없음, 그림자는 사용자 PPT와 같은 값, 표 머리글·첫 열 가운데 정렬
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

const OUT = process.env.OUT || path.join(__dirname, "추가장표3.pptx");
const IMG = (f) => path.join(__dirname, "images", f);
const NOTES = JSON.parse(fs.readFileSync(path.join(__dirname, "notes_add3.json"), "utf8"));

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
    // o.ush: 사용자가 PPT에서 넣은 그림자와 같은 값 (오른쪽 아래, 흐림 4pt, 거리 3pt, 검정 40%)
    shadow: o.ush ? { type: "outer", color: "000000", opacity: 0.4, blur: 4, offset: 3, angle: 45 } : (o.shadow ? { type: "outer", color: "000000", opacity: 0.18, blur: 8, offset: 3, angle: 90 } : undefined),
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
  const hcell = (t, i) => ({ text: t, options: { bold: true, color: hf[i] === KAKAO ? C.text1 : C.background1, fill: { color: hf[i] || C.text1 }, fontSize: o.size || 10.5, valign: "middle", align: "center", border: [none, none, none, none] } });
  const cell = (t, i, last) => ({
    text: runs(t, {}), options: {
      fontSize: o.size || 10.5, bold: i === 0, color: C.text1, valign: "middle", align: i === 0 || o.center ? "center" : "left",
      fill: { color: i === 0 ? THEME.colors.lt2 : (o.tintCol === i || (o.tintRows || []).includes(cur) ? THEME.colors.accent3 : "FFFFFF") },
      border: [none, none, last ? none : line, none],
    },
  });
  let cur = -1;
  s.addTable([head.map(hcell), ...rows.map((r, ri) => { cur = ri; return r.map((t, i) => cell(t, i, ri === rows.length - 1)); })], {
    x, y, w: colW.reduce((a, b) => a + b, 0), colW, rowH: o.rowH || 0.42, margin: [0, 0.12, 0, 0.12],
  });
}
// 검은 핵심 상자
function callout(s, str, x, y, w, h, o = {}) {
  rect(s, x, y, w, h, { fill: C.text1, name: "핵심 상자", ush: true });
  T(s, str, x + 0.25, y, w - 0.5, h, { size: o.size || 12, bold: true, color: C.background1, valign: "middle", em: C.accent1, lsm: 1.35 });
}
// 화면·캡처: 비율을 지켜 상자 안에 맞추고 그림자
const SZ = {
  "cap_amazon_sns.png": [1752, 927], "cap_coupang42.png": [2061, 938], "cap_kakao_friendtab.png": [1372, 432],
  "cap_kakao_ir11.png": [1945, 396], "cap_kakao_q2_ad.png": [1372, 162], "cap_kakao_q4_gift.png": [1372, 320],
  "cap_kakao_release_head.png": [1693, 620], "cap_npr42.png": [1911, 493],
  "cap_wiki_snap.png": [1580, 440], "cap_wiki_kakaotalk_platform.png": [1616, 364], "cap_l360_model.png": [1600, 304], "cap_l360_warn.png": [1600, 266], "cap_mitene_30m.png": [1600, 623], "cap_mitene_global.png": [1600, 360], "cap_wiki_insta.png": [1580, 750], "cap_wiki_soap.png": [900, 490],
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
// 새 장표 A~H (각 장은 별도 장표로 만든 뒤 transplant.py가 사용자 PPT의 정해진 위치에 넣는다)
const S2 = "대안 설계", S3 = "맺음";
const card = (s, x, y, w, h, o = {}) => rect(s, x, y, w, h, { fill: o.fill || "FFFFFF", line: o.line || LINE, lineW: o.lineW, r: 0.08, ush: true, name: o.name });
const PINK = THEME.colors.accent3;

// 작은 숫자 카드
function mini(s, big, lab, x, y, w, h, o = {}) {
  card(s, x, y, w, h, { fill: o.fill || "FFFFFF", line: o.line, name: `숫자 ${lab}` });
  T(s, big, x + 0.2, y + 0.12, w - 0.4, h * 0.5, { size: o.size || 18, face: HEAVY, color: o.color || C.text1, valign: "middle" });
  T(s, lab, x + 0.2, y + h * 0.58, w - 0.4, h * 0.34, { size: 9.5, color: GRAY, lsm: 1.25 });
}

// B1. 유사 서비스 비교
{
  const s = body("대안 설계", "B1", { pill: "대안 설계", t: "유사 서비스 비교" });
  lead(s, "가족이 쓰고 [[가족 단위로 돈 내는]] 앱은 해외에서 이미 큰 사업", MX, TOP, CW);
  table(s, ["구분", "Life360 (미국)", "みてね · 패밀리앨범 (일본 MIXI)", "우리집 오늘"], [
    ["무엇", "가족 위치 공유 · 안전 알림", "가족 사진 · 동영상 앨범", "가족 연락 · 부탁 · 일정"],
    ["쓰는 사람", "가족 전원", "부모가 올리고 조부모 · 친척이 봄", "부모님 · 자녀"],
    ["돈 내는 방식", "무료 + 가족 그룹 단위 유료 멤버십", "무료 + 프리미엄 구독", "판매처 수수료 + 자녀 구독"],
    ["규모", "2025 매출 4억 8,950만 달러 · 유료 가족 280만", "이용자 3,000만 명 (2026.05)", "시범 목표 1만 가구"],
    ["가져올 점", "가족 단위 결제 → 형제 나눠 내기", "쓰는 사람 무료 · 챙기는 가족이 결제", "두 구조를 부탁 · 구매에 적용"],
    ["주의점", "위치 추적이 ‘감시’ 비판으로", "10년 무광고 뒤 2025년 광고 시작", "커져도 가족 화면 광고 0개"],
  ], MX, 2.4, [1.5, 3.55, 3.55, 3.53], { rowH: 0.5, size: 10.5, headFill: [undefined, C.text2, C.text2, C.accent1], tintCol: 3 });
  callout(s, "가족 앱은 작지 않음 · 승부는 시장 크기가 아니라 [[누가 돈을 내는가]]의 설계", MX, 6.05, CW, 0.65, { size: 12.5 });
}

// B2. Life360
{
  const s = body("대안 설계", "B2", { pill: "대안 설계", t: "벤치마킹 · Life360" });
  lead(s, "무료로 쓰고 [[가족 그룹 단위]]로 돈 내는 미국 가족 앱", MX, TOP, CW);
  const lw = 5.45, g = 0.15, cw = (lw - g) / 2, ch = 1.12;
  mini(s, "4억 8,950만 달러", "2025년 매출 · 전년 대비 32% 증가", MX, 2.4, cw, ch, { size: 16 });
  mini(s, "3억 6,930만 달러", "그중 구독 매출", MX + cw + g, 2.4, cw, ch, { size: 16 });
  mini(s, "280만", "돈 내는 가족 그룹 · 26% 증가", MX, 2.4 + ch + g, cw, ch, { color: C.accent2 });
  mini(s, "9,580만", "월 이용자 (2025년 4분기)", MX + cw + g, 2.4 + ch + g, cw, ch);
  block(s, MX, 5.0, lw, "어떻게 버나", ["위치 공유 등 기본 기능은 무료", "가족 그룹(Circle) 단위로 유료 멤버십 가입"]);
  const rx = MX + lw + 0.4, rw = W - MX - rx;
  shot(s, "cap_l360_model.png", rx, 2.4, rw, 1.3, { left: true, top: true, label: "Wikipedia 「Life360」 · 가족 중심 소셜 네트워크, 프리미엄(freemium) 모델 (강조는 팀 표시)", alt: "Wikipedia Life360 사업 모델 문단" });
  shot(s, "cap_l360_warn.png", rx, 4.12, rw, 1.15, { left: true, top: true, label: "같은 문서 · 워싱턴포스트의 ‘감시’ 비판, The Markup의 위치 데이터 판매 보도", alt: "Wikipedia Life360 비판 문단" });
  callout(s, "가져올 것: 가족 단위 결제 · 기본 무료   /   피할 것: 위치 추적 같은 [[감시]] → 우리는 위치 대신 응답 · 부탁", MX, 6.2, CW, 0.62, { size: 12 });
}

// B3. みてね
{
  const s = body("대안 설계", "B3", { pill: "대안 설계", t: "벤치마킹 · みてね (패밀리앨범)" });
  lead(s, "보는 사람은 무료, [[올리고 챙기는 가족]]이 돈 내는 일본 가족 앱", MX, TOP, CW);
  const lw = 5.9;
  shot(s, "cap_mitene_30m.png", MX, 2.4, lw, 2.35, { left: true, top: true, label: "MIXI 발표 (2026.05.07) · 이용자 3,000만 명, 일본 부모 약 65% 이용 (강조는 팀 표시)", alt: "MIXI 보도자료 みてね 3,000만 명" });
  shot(s, "cap_mitene_global.png", MX, 5.12, lw, 1.35, { left: true, top: true, label: "같은 발표 · 이용자 40% 이상이 일본 밖", alt: "MIXI 보도자료 해외 이용자 비중" });
  const rx = MX + lw + 0.4, rw = W - MX - rx, fw = (rw - 0.5) / 2;
  card(s, rx, 2.4, fw, 1.1, { name: "보는 가족" });
  T(s, "조부모 · 친척", rx + 0.2, 2.5, fw - 0.4, 0.34, { size: 12.5, bold: true, valign: "middle" });
  T(s, "무료로 보고 댓글", rx + 0.2, 2.88, fw - 0.4, 0.5, { size: 10, color: GRAY });
  arrowR(s, rx + fw + 0.08, 2.95, 0.34, C.accent1);
  card(s, rx + fw + 0.5, 2.4, fw, 1.1, { fill: PINK, line: C.accent1, name: "올리는 가족" });
  T(s, "부모", rx + fw + 0.7, 2.5, fw - 0.4, 0.34, { size: 12.5, bold: true, color: C.accent2, valign: "middle" });
  T(s, "사진을 올리고 프리미엄 구독", rx + fw + 0.7, 2.88, fw - 0.4, 0.5, { size: 10, color: C.text1 });
  const mw = (rw - 0.3) / 3;
  mini(s, "3,000만", "전 세계 이용자 (2026.05)", rx, 3.72, mw, 1.05, { size: 16, color: C.accent2 });
  mini(s, "약 65%", "일본 부모 이용 (2024.12)", rx + mw + 0.15, 3.72, mw, 1.05, { size: 16 });
  mini(s, "40% 이상", "일본 밖 이용자", rx + 2 * (mw + 0.15), 3.72, mw, 1.05, { size: 16 });
  card(s, rx, 5.0, rw, 0.85, { fill: PINK, line: C.accent1, name: "주의" });
  T(s, "주의할 점", rx + 0.2, 5.06, 2, 0.28, { size: 9.5, bold: true, color: C.accent2, valign: "middle" });
  T(s, "10년간 광고 없이 운영 → 2025년 브랜드 파트너(광고) 사업 시작", rx + 0.2, 5.36, rw - 0.4, 0.4, { size: 10.5, valign: "middle" });
  callout(s, "가져올 것: 부모님은 무료, 챙기는 자녀가 결제 · 커져도 [[광고 0개]]", rx, 6.03, rw, 0.78, { size: 11 });
}

(async () => {
  await pres.writeFile({ fileName: OUT });
  await applyTheme(OUT, THEME);
  console.log("written", OUT);
})();
