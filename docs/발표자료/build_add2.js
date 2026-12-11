// 추가 장표 6장 생성기(2차) — 교수님 안내문 기준으로 빠진 장표만 만들어 transplant.py로 사용자 PPT에 끼워 넣는다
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

const OUT = process.env.OUT || path.join(__dirname, "추가장표2.pptx");
const IMG = (f) => path.join(__dirname, "images", f);
const NOTES = JSON.parse(fs.readFileSync(path.join(__dirname, "notes_add2.json"), "utf8"));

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
  "cap_wiki_snap.png": [1580, 440], "cap_wiki_kakaotalk_platform.png": [1616, 364], "cap_wiki_insta.png": [1580, 750], "cap_wiki_soap.png": [900, 490],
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

// N1. 카카오톡의 변화 (2장 뒤)
{
  const s = body("문제 제기", "N1", { pill: "문제 제기", t: "카카오톡의 변화" });
  lead(s, "대화만 하던 앱에 기능이 붙을 때마다 [[돈 내는 쪽]]도 하나씩 늘어남", MX, TOP, CW);
  const it = [["2010.03", "메신저 출시", "문자 대신 무료 대화", "없음 (무료)"], ["2012", "이모티콘", "캐릭터 이모티콘 판매, 첫 흑자", "이용자"],
    ["확장", "플러스친구", "기업이 친구처럼 소식 발송", "광고주"], ["확장", "선물하기", "카톡 친구에게 상품 선물", "구매자 · 브랜드"],
    ["2014.09", "카카오페이", "간편결제 · 송금", "가맹점 · 금융사"], ["2021.01", "이모티콘 플러스", "이모티콘 월 구독 6,900원", "구독 이용자"],
    ["2025.09", "친구탭 피드", "친구 소식 격자형 피드 + 광고 자리", "광고주"]];
  const g = 0.15, cw = (CW - g * 6) / 7, y = 2.4, h = 2.05;
  it.forEach(([yr, f, d, p], i) => {
    const x = MX + i * (cw + g), hot = i === it.length - 1;
    card(s, x, y, cw, h, { fill: hot ? PINK : "FFFFFF", line: hot ? C.accent1 : LINE, lineW: hot ? 1.25 : 0.75, name: `연표 ${f}` });
    T(s, yr, x + 0.15, y + 0.14, cw - 0.3, 0.26, { size: 10.5, bold: true, color: yr === "확장" ? C.accent6 : C.accent2, valign: "middle" });
    T(s, f, x + 0.15, y + 0.44, cw - 0.3, 0.34, { size: 12.5, bold: true, valign: "middle" });
    T(s, d, x + 0.15, y + 0.82, cw - 0.3, 0.55, { size: 9.5, color: GRAY, lsm: 1.3 });
    hline(s, x + 0.15, y + 1.42, cw - 0.3, LINE);
    T(s, "돈 내는 쪽", x + 0.15, y + 1.48, cw - 0.3, 0.22, { size: 8.5, color: C.accent6, valign: "middle" });
    T(s, p, x + 0.15, y + 1.7, cw - 0.3, 0.28, { size: 10.5, bold: true, color: hot ? C.accent2 : C.text1, valign: "middle" });
  });
  shot(s, "cap_wiki_kakaotalk_platform.png", MX, 4.75, 6.3, 1.45, { left: true, top: true, label: "Wikipedia 「KakaoTalk」 본문 · ‘메신저로 시작해 플랫폼이 됨’ (강조는 팀 표시)", alt: "Wikipedia KakaoTalk 문단 캡처" });
  block(s, 7.35, 4.7, W - MX - 7.35, "기능이 늘어난 이유", ["기능마다 새 지불자: 이용자 → 광고주 → 구매자 → 가맹점", "결제 · 쇼핑 · 광고가 모두 대화 앱 한 곳에", "2025년 피드 개편 = 광고주 쪽 지면을 넓힌 선택"]);
  callout(s, "기능 추가는 곧 [[지불자 추가]] · 화면은 돈 내는 쪽을 향해 바뀜", 7.35, 6.05, W - MX - 7.35, 0.6, { size: 11.5 });
}

// N2. 원인 분석 (8장 뒤)
{
  const s = body("사례 분석", "N2", { pill: "사례 분석", pillFill: KAKAO, t: "원인 분석" });
  lead(s, "재무 · 시장 · 조직으로 본 친구탭 개편의 [[근본 원인]]", MX, TOP, CW);
  table(s, ["관점", "무엇이 있었나", "설계에 준 압력", "그래서 생긴 일"], [
    ["재무", "광고형 매출이 톡비즈의 약 58% (1조 3,060억 원)", "광고 지면이 넓을수록 매출 기회", "첫 화면을 피드 · 광고 자리로"],
    ["시장", "50대 99.1% · 20대 99.0%가 쓰는 메신저", "부모와 자녀가 같은 지면 = 가장 넓은 광고판", "직장 · 지인 · 가족 소식이 한 피드에"],
    ["조직", "체류 · 노출 지표가 설계 우선순위 (팀 해석)", "연락하려는 목적보다 지면 성과 우선", "반발 6일 만에 번복, 복원까지 84일"],
  ], MX, 2.4, [1.4, 3.6, 3.6, 3.53], { rowH: 0.62, size: 11 });
  T(s, "Part 2에서 뒤집을 것", MX, 5.0, 6, 0.28, { size: 11.5, bold: true, color: C.accent2, valign: "middle" });
  const fx = [["재무", "광고 대신 구매 수수료 · 자녀 구독"], ["시장", "섞인 목록 대신 초대받은 가족 4~6명"], ["조직", "체류시간 대신 부탁 해결을 지표로"]];
  const cw = (CW - 0.6) / 3;
  fx.forEach(([k, v], i) => {
    const x = MX + i * (cw + 0.3);
    card(s, x, 5.34, cw, 0.8, { name: `처방 ${k}` });
    T(s, k, x + 0.25, 5.34, 0.9, 0.8, { size: 12, bold: true, color: C.accent2, valign: "middle" });
    T(s, v, x + 1.05, 5.34, cw - 1.25, 0.8, { size: 11, valign: "middle", lsm: 1.3 });
  });
  callout(s, "세 원인 모두 같은 방향 · 화면이 [[광고주]]를 향하도록 만든 구조", MX, 6.32, CW, 0.52, { size: 12 });
}

// N3. 대안 시나리오 (Second 장 전환 뒤)
{
  const s = body("대안 설계", "N3", { pill: "대안 설계", t: "대안 시나리오" });
  lead(s, "2025년 9월, 우리가 [[카카오 경영진]]이었다면", MX, TOP, CW);
  table(s, ["구분", "실제 카카오의 선택", "우리의 선택"], [
    ["무엇을 했나", "친구탭에 소식 피드를 더함", "같은 친구 목록 위에 [[덜어낸]] 가족 전용 공간"],
    ["출발점", "50대 · 20대 99%가 쓰는 친구 목록", "그 친구 목록 · 카톡 초대 · 선물하기 결제를 그대로 사용"],
    ["돈을 내는 쪽", "광고주 (노출 비용)", "제휴 판매처 (구매 성사 수수료) + 자녀 구독 (보조)"],
    ["성과 지표", "체류시간 · 노출 기회", "부탁 해결 · 구매 완료"],
    ["가족의 화면", "직장 · 지인과 섞인 목록과 광고", "초대받은 가족 4~6명 · 광고 0개"],
    ["결과", "1점 리뷰 · 6일 만의 복원 방침", "부탁이 해결돼야 매출 발생"],
  ], MX, 2.4, [2.0, 4.9, 5.23], { rowH: 0.5, size: 11.5, headFill: [undefined, KAKAO, C.accent1], tintCol: 2 });
  callout(s, "카카오에게: 밴드 · 단톡방과 기능으로 싸우지 않고, 이미 가진 [[친구 목록 · 선물하기]]로 설치 장벽을 넘는 선택", MX, 6.05, CW, 0.7, { size: 12 });
}

// N4. 실행 로드맵과 파트너십 (캔버스 뒤)
{
  const s = body("대안 설계", "N4", { pill: "대안 설계", t: "실행 로드맵과 파트너십" });
  lead(s, "만들고, 모으고, 연결하고, [[다시 사게]] 하는 4단계", MX, TOP, CW);
  const st = [["1  만든다", "시제품 보완 · 가족 20쌍 시범 운영", "핵심 화면 작동 · 주간 사용 가족 비율"],
    ["2  모은다", "카톡 초대 링크로 자녀가 부모님 · 형제 초대", "가구당 월 부탁 건수"],
    ["3  연결한다", "부탁 → 판매처 3곳 비교 → 부모님 댁 주문", "부탁의 구매 전환율"],
    ["4  다시 산다", "교체 시기 알림으로 재주문 · 자녀 구독 도입", "재주문율 · 구독 전환율 10%"]];
  const g = 0.35, cw = (CW - g * 3) / 4, y = 2.4, h = 1.95;
  st.forEach(([n, d, k], i) => {
    const x = MX + i * (cw + g), hot = i === 0;
    card(s, x, y, cw, h, { fill: hot ? C.accent1 : "FFFFFF", line: hot ? C.accent1 : LINE, name: `단계 ${n}` });
    T(s, n, x + 0.22, y + 0.15, cw - 0.44, 0.38, { size: 14, bold: true, color: hot ? C.background1 : C.text1, valign: "middle" });
    T(s, d, x + 0.22, y + 0.6, cw - 0.44, 0.6, { size: 10.5, color: hot ? C.background1 : C.text1, lsm: 1.35 });
    T(s, "확인할 숫자", x + 0.22, y + 1.25, cw - 0.44, 0.22, { size: 8.5, color: hot ? C.background1 : C.accent6, valign: "middle" });
    T(s, k, x + 0.22, y + 1.47, cw - 0.44, 0.38, { size: 10.5, bold: true, color: hot ? C.background1 : C.accent2, lsm: 1.25 });
    if (i < st.length - 1) arrowR(s, x + cw + 0.05, y + h / 2, g - 0.1, C.text2);
  });
  T(s, "파트너십", MX, 4.55, 4, 0.28, { size: 11.5, bold: true, color: C.accent2, valign: "middle" });
  table(s, ["파트너", "우리가 받는 것", "파트너가 얻는 것"], [
    ["제휴 판매처 (생활용품 · 소모품)", "상품 · 가격 · 배송, 구매 성사 시 수수료", "광고비 없이 확정된 구매 고객"],
    ["카카오톡 (공유 링크)", "부모님 · 형제 초대와 확산 채널", "가족 대화는 카톡에 그대로, 경쟁 아닌 공존"],
    ["클라우드 · 푸시 알림", "서버 · 알림 인프라", "사용량 기반 매출"],
  ], MX, 4.9, [3.2, 4.4, 4.53], { rowH: 0.42, size: 10.5 });
}

// N5. 토론 진행 (맺음 뒤)
{
  const s = body("맺음", "N5", { pill: "토론", t: "토론 진행" });
  lead(s, "발표조가 진행하는 30분 · 질문 2개 → [[조별 토의]] → 공유 · 정리", MX, TOP, CW);
  const st = [["① 질문 소개", "발표조가 질문 2개와 생각할 재료 제시"], ["② 조별 토의", "조마다 질문 하나 · 기록자 1명"], ["③ 전체 공유", "조당 핵심 한 문장 + 근거 숫자"], ["④ 정리", "팀의 답과 남은 질문"]];
  const g = 0.35, cw = (CW - g * 3) / 4;
  st.forEach(([n, d], i) => {
    const x = MX + i * (cw + g), hot = i === 1;
    card(s, x, 2.4, cw, 1.2, { fill: hot ? PINK : "FFFFFF", line: hot ? C.accent1 : LINE, lineW: hot ? 1.25 : 0.75, name: `토론 ${n}` });
    T(s, n, x + 0.22, 2.52, cw - 0.44, 0.36, { size: 13, bold: true, valign: "middle", color: hot ? C.accent2 : C.text1 });
    T(s, d, x + 0.22, 2.95, cw - 0.44, 0.5, { size: 10.5, color: GRAY, lsm: 1.3 });
    if (i < st.length - 1) arrowR(s, x + cw + 0.05, 3.0, g - 0.1, C.text2);
  });
  const q = [["질문 1", C.accent1, C.background1, "가족의 부탁이 생각보다 드물다면,", "구매 연결 수수료와 자녀 구독만으로 운영이 가능할까?", "월 2건 가정 · 부모님 ‘물건 알리기’ 1순위 6.7% · 구독 전환 10% 가정"],
    ["질문 2", KAKAO, C.text1, "카카오톡이 피드 대신 가족방의 부탁을", "거래로 연결했다면 경험은 어떻게 달랐을까?", "광고형 매출 약 58% · 선물하기 거래액 +14% · 이모티콘 플러스 월 6,900원"]];
  const qw = (CW - 0.3) / 2;
  q.forEach(([tag, fill, col, l1, l2, m], i) => {
    const x = MX + i * (qw + 0.3);
    card(s, x, 3.85, qw, 2.1, { name: `토론 ${tag}` });
    pill(s, tag, x + 0.3, 4.03, 1.0, { fill, color: col, h: 0.32 });
    T(s, [l1, l2], x + 0.3, 4.48, qw - 0.6, 0.75, { size: 13.5, bold: true, lsm: 1.35 });
    T(s, "생각할 재료", x + 0.3, 5.3, qw - 0.6, 0.22, { size: 9, bold: true, color: C.accent2, valign: "middle" });
    T(s, m, x + 0.3, 5.52, qw - 0.6, 0.3, { size: 10, color: GRAY, valign: "middle" });
  });
  callout(s, "정답보다 [[근거]] · 발표에 나온 숫자를 인용해 주세요", MX, 6.2, CW, 0.55, { size: 12 });
}

// N6. 참고문헌 (맨 끝)
{
  const s = body("맺음", "N6", { pill: "참고문헌", t: "참고문헌" });
  lead(s, "기업 공식자료 · 외부 보도 · 학술 · 데이터, [[3종 이상]]의 출처", MX, TOP, CW);
  const L = [["기업 공식", "카카오, 2025년 4분기 및 연간 실적발표(IR), 6 · 11쪽"], ["기업 공식", "카카오, 2025년 2분기 실적 보도자료, 2025.08.07"],
    ["기업 공식", "카카오, 2025년 연간 · 4분기 실적 보도자료, 2026.02.12"], ["기업 공식", "카카오, if(kakao)25 개편 보도자료, 2025.09.23"],
    ["조사", "KT나스미디어, 2025 인터넷 이용자 조사(NPR), 42쪽"], ["조사", "한국언론진흥재단, 미디어 서베이 2025년 6호"],
    ["학술", "Rochet & Tirole (2003), Platform Competition in Two-Sided Markets, JEEA 1(4)"], ["팀 자료", "팀 설문 「가족 일상 공유」, 2026.11 (자녀 19 · 부모님 15)"],
    ["팀 자료", "팀 디지털제품기획 자료 「우리집 오늘」"]];
  const R = [["보도", "연합뉴스, 「카톡 대개편 후 ‘1점 리뷰’ 폭주」, 2025.09.28"], ["보도", "한국일보, 개편 후 ‘1점 리뷰’ 보도, 2025.09.28"],
    ["보도", "연합뉴스, 「카카오톡 친구탭 논란 진정」, 2025.09.30"], ["보도", "이데일리, 「카카오, 친구 탭 복원」, 2025.12.16"],
    ["해외 사례", "Wikipedia, KakaoTalk · Kakao · Instagram · Snapchat 문서"], ["벤치마킹", "Amazon, Subscribe & Save 공식 안내"],
    ["벤치마킹", "쿠팡 파트너스, 이용 가이드, 2025년 7월"], ["벤치마킹", "Bring! · Instacart Care Carts 공식 소개"],
    ["시제품", "‘우리집 오늘’ 시제품 (팀 제작)"]];
  const tw = (CW - 0.3) / 2;
  table(s, ["구분", "자료"], L, MX, 2.4, [1.2, tw - 1.2], { rowH: 0.42, size: 9.5 });
  table(s, ["구분", "자료"], R, MX + tw + 0.3, 2.4, [1.2, tw - 1.2], { rowH: 0.42, size: 9.5 });
}

(async () => {
  await pres.writeFile({ fileName: OUT });
  await applyTheme(OUT, THEME);
  console.log("written", OUT);
})();
