// 비즈니스모델 설계 프로젝트 발표자료 — 팀 디자인판 (디지털제품기획 PDF와 같은 디자인 문법 + 그림자)
// 기준본: 사용자가 PowerPoint에서 손본 28장 파일. 그 파일에서 지운 것(표지 조·발표자 줄, 사진 출처, 모든 하단 출처)은 넣지 않고,
//         QR 코드(images/qr_prototype.png)는 원본 그림 그대로 쓴다. 발표자 노트는 notes28.json(기준본에서 추출) + notes_team.json(새 장)
// 구성: 교수님 안내문(Part 1 갈림길 분석 12분 · Part 2 대안 설계 13분 · 시사점 5분 · 토론 30분 · 참고문헌 포함)
// 실행: NODE_PATH=<pptxgenjs> APPLY_THEME=<pptx 스킬>/scripts/apply_theme.js node build_team.js

const fs = require("fs");
const path = require("path");
const pptxgen = require("pptxgenjs");
const { applyTheme } = require(process.env.APPLY_THEME || "./apply_theme.js");
const OUT = process.env.OUT || path.join(__dirname, "카카오톡_우리집오늘_발표자료.pptx");
const IMG = (f) => path.join(__dirname, "images", f);
const N28 = JSON.parse(fs.readFileSync(path.join(__dirname, "notes28.json"), "utf8"));
const NT = JSON.parse(fs.readFileSync(path.join(__dirname, "notes_team.json"), "utf8"));

const THEME = {
  name: "우리집 오늘", headFontFace: "Noto Sans KR", bodyFontFace: "Noto Sans KR",
  colors: { dk1: "1A1A1A", lt1: "FFFFFF", dk2: "6E6964", lt2: "F6F5F3", accent1: "FF5A5A", accent2: "C93434", accent3: "FFF1F0", accent4: "FEE500", accent5: "E4E1DC", accent6: "9A958F", hlink: "C93434", folHlink: "6E6964" },
};
const BG = "F6F5F3", INK = "1A1A1A", CORAL = "FF5A5A", RED = "C93434", PINK = "FFF1F0", GRAY = "6E6964", LG = "9A958F", LINE = "E4E1DC", YEL = "FEE500", WHITE = "FFFFFF", PANEL = "2A2A2A";
const HV = "Noto Sans KR Black", MD = "Noto Sans KR Medium";
const pres = new pptxgen();
pres.layout = "LAYOUT_WIDE";
pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
pres.title = "카카오톡 친구탭 개편으로 본 가족 앱 ‘우리집 오늘’의 비즈니스모델";
const W = 13.333, H = 7.5, MX = 0.62, CW = W - 2 * MX, TOP = 1.45;

// 레이아웃: 밝은 바탕(쪽 번호만) · 어두운 바탕
pres.defineSlideMaster({ title: "LIGHT", background: { color: BG }, objects: [], slideNumber: { x: W - MX - 0.5, y: 7.08, w: 0.5, h: 0.24, fontSize: 9, color: LG, align: "right" } });
pres.defineSlideMaster({ title: "DARK", background: { color: INK }, objects: [], slideNumber: { x: W - MX - 0.5, y: 7.08, w: 0.5, h: 0.24, fontSize: 9, color: GRAY, align: "right" } });

// ---------- 도우미 ----------
const SH = () => ({ type: "outer", color: "000000", opacity: 0.4, blur: 4, offset: 3, angle: 45 }); // 사용자가 PPT에서 넣은 그림자와 같은 값
function runs(str, base = {}) {
  const em = base.em || RED; const b = { ...base }; delete b.em;
  return String(str).split(/(\[\[[^\]]+\]\])/g).filter((p) => p !== "").map((p) =>
    /^\[\[/.test(p) ? { text: p.slice(2, -2), options: { ...b, bold: true, color: em } } : { text: p, options: { ...b } });
}
function T(s, str, x, y, w, h, o = {}) {
  const base = { em: o.em }; if (o.link) base.hyperlink = { url: o.link };
  const content = [];
  (Array.isArray(str) ? str : [str]).forEach((l, i, a) => { const r = runs(l, base); if (i < a.length - 1) r[r.length - 1].options.breakLine = true; content.push(...r); });
  s.addText(content, { x, y, w, h, isTextBox: true, margin: 0, fontFace: o.face, fontSize: o.size || 12, bold: !!o.bold, color: o.color || INK, align: o.align || "left", valign: o.valign || "top", lineSpacingMultiple: o.lsm || 1.25, underline: o.link ? { style: "sng" } : undefined });
}
function card(s, x, y, w, h, o = {}) {
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h, rectRadius: o.r || 0.14, fill: { color: o.fill || WHITE }, line: o.line ? { color: o.line, width: o.lineW || 1 } : { type: "none" }, shadow: o.noShadow ? undefined : SH(), objectName: o.name });
}
function rect(s, x, y, w, h, fill, o = {}) { s.addShape(pres.shapes.RECTANGLE, { x, y, w, h, fill: { color: fill, transparency: o.transp || 0 }, line: { type: "none" } }); }
function hl(s, x, y, w, color = LINE, pt = 0.75) { s.addShape(pres.shapes.LINE, { x, y, w, h: 0, line: { color, width: pt } }); }
function vl(s, x, y, h, color = LINE, pt = 0.75) { s.addShape(pres.shapes.LINE, { x, y, w: 0, h, line: { color, width: pt } }); }
function arrow(s, x, y, w, color = CORAL) { s.addShape(pres.shapes.LINE, { x, y, w, h: 0, line: { color, width: 1.5, endArrowType: "triangle" } }); }
function pill(s, txt, x, y, w, o = {}) {
  const h = o.h || 0.34;
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h, rectRadius: h / 2, fill: { color: o.fill || INK }, line: { type: "none" }, shadow: o.shadow ? SH() : undefined });
  T(s, txt, x, y, w, h, { size: o.size || 10.5, bold: true, color: o.color || WHITE, align: "center", valign: "middle" });
}
// 밝은 본문 장: "주제 | 한 줄 요약" + 오른쪽 위 코랄 단원 표시
function light(sec, label, title, sub, notes) {
  const s = pres.addSlide({ masterName: "LIGHT", sectionTitle: sec });
  s.addText([{ text: title, options: {} }, { text: "  |  ", options: { color: LG } }, ...runs(sub, { em: RED })], { x: MX, y: 0.42, w: 10.6, h: 0.62, fontFace: HV, fontSize: 22, color: INK, margin: 0, valign: "middle", isTextBox: true });
  T(s, label, W - MX - 2.6, 0.52, 2.6, 0.42, { size: 11, bold: true, color: CORAL, align: "right", valign: "middle" });
  s.addNotes(notes);
  return s;
}
function dark(sec, notes) { const s = pres.addSlide({ masterName: "DARK", sectionTitle: sec }); s.addNotes(notes); return s; }
// 검은 결론 막대
function bar(s, big, txt, y, h = 0.7, o = {}) {
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: o.x || MX, y, w: o.w || CW, h, rectRadius: 0.14, fill: { color: INK }, line: { type: "none" }, shadow: SH() });
  const bx = (o.x || MX) + 0.35;
  if (big) T(s, big, bx, y, o.bigW || 2.4, h, { size: o.bigSize || 18, face: HV, color: CORAL, valign: "middle" });
  T(s, txt, big ? bx + (o.bigW || 2.4) + 0.2 : bx, y, (o.w || CW) - (big ? (o.bigW || 2.4) + 0.75 : 0.7), h, { size: o.size || 13, color: WHITE, valign: "middle", em: CORAL, lsm: 1.3 });
}
// 카드 안 표 (PDF 문법: 굵은 머리글 + 검은 밑줄, 행 사이 연한 선)
function grid(s, x, y, w, cols, rows, o = {}) {
  const rh = o.rowH || 0.5, hh = o.headH || 0.45, pad = 0.3, size = o.size || 11.5;
  const total = cols.reduce((a, c) => a + c.w, 0), scale = (w - pad * 2) / total;
  let cx = x + pad; const xs = cols.map((c) => { const v = cx; cx += c.w * scale; return v; });
  const height = hh + rows.length * rh + 0.25;
  if (!o.noCard) card(s, x, y, w, height, { name: o.name || "표" });
  cols.forEach((c, i) => T(s, c.head, xs[i], y + 0.12, c.w * scale - 0.1, hh, { size: size, bold: true, color: c.headColor || INK, valign: "middle", align: c.align || "left" }));
  hl(s, x + pad, y + 0.12 + hh, w - pad * 2, INK, 1.5);
  rows.forEach((r, ri) => {
    const ry = y + 0.12 + hh + ri * rh;
    if ((o.hl || []).includes(ri)) rect(s, x + pad, ry + 0.03, w - pad * 2, rh - 0.06, PINK);
    r.forEach((t, i) => T(s, t, xs[i] + (i === 0 ? 0.05 : 0), ry, cols[i].w * scale - 0.12, rh, { size: (cols[i].size || size), bold: i === 0 || cols[i].bold, color: cols[i].color || INK, valign: "middle", align: cols[i].align || "left", em: RED, lsm: 1.2 }));
    if (ri < rows.length - 1) hl(s, x + pad, ry + rh, w - pad * 2, LINE, 0.75);
  });
  return y + height;
}
// 원문 캡처 (비율 유지, 얇은 테두리)
const SZ = { "cap_kakao_friendtab.png": [1372, 432], "cap_kakao_ir11.png": [1945, 396], "cap_kakao_q2_ad.png": [1372, 162], "cap_kakao_q4_gift.png": [1372, 320], "cap_kakao_release_head.png": [1693, 620], "cap_npr42.png": [1911, 493], "cap_wiki_snap.png": [1580, 440], "cap_wiki_insta.png": [1580, 750], "cap_amazon_sns.png": [1752, 927], "cap_coupang42.png": [2061, 938] };
function shot(s, file, x, y, w, h, o = {}) {
  const [iw, ih] = SZ[file]; let dw = w, dh = w * ih / iw; if (dh > h) { dh = h; dw = h * iw / ih; }
  const dx = o.center ? x + (w - dw) / 2 : x, dy = y;
  s.addShape(pres.shapes.RECTANGLE, { x: dx, y: dy, w: dw, h: dh, fill: { color: WHITE }, line: { color: LINE, width: 0.75 } });
  s.addImage({ path: IMG(file), x: dx, y: dy, w: dw, h: dh, altText: o.alt || file });
  return { x: dx, y: dy, w: dw, h: dh };
}
function phone(s, file, x, y, h, alt, label) {
  const w = h * (390 / 844), pad = 0.06;
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: x - pad, y: y - pad, w: w + pad * 2, h: h + pad * 2, rectRadius: 0.14, fill: { color: INK }, line: { type: "none" }, shadow: SH() });
  s.addImage({ path: IMG(file), x, y, w, h, altText: alt });
  if (label) T(s, label, x - 0.35, y + h + 0.14, w + 0.7, 0.28, { size: 10.5, bold: true, align: "center" });
  return w;
}
function stat(s, x, y, w, h, label, big, unit, desc, o = {}) {
  card(s, x, y, w, h, { fill: o.fill, line: o.line });
  T(s, label, x + 0.3, y + 0.2, w - 0.6, 0.3, { size: 11.5, bold: true, color: CORAL });
  s.addText([{ text: big, options: { fontFace: HV, fontSize: o.size || 30, color: o.bigColor || INK } }, { text: unit ? " " + unit : "", options: { fontFace: MD, fontSize: 15, color: o.bigColor || INK } }], { x: x + 0.3, y: y + 0.52, w: w - 0.6, h: 0.75, margin: 0, valign: "middle", isTextBox: true });
  T(s, desc, x + 0.3, y + 1.3, w - 0.6, h - 1.4, { size: 11, color: GRAY, lsm: 1.35 });
}
// 단원 표지 (PDF 문법: 큰 코랄 번호 + 제목 + 짧은 선 + 회색 부제)
function divider(sec, num, title, sub, notes, o = {}) {
  const s = pres.addSlide({ masterName: "LIGHT", sectionTitle: sec });
  T(s, num, MX + 0.4, 2.35, 8, 0.8, { size: 40, face: HV, color: CORAL, valign: "middle" });
  T(s, title, MX + 0.4, 3.1, 9, 0.9, { size: 34, face: HV, valign: "middle" });
  rect(s, MX + 0.4, 4.15, 0.7, 0.05, INK);
  T(s, sub, MX + 0.4, 4.4, 10, 0.4, { size: 14, color: GRAY, valign: "middle" });
  if (o.logo) s.addImage({ path: IMG("app2_logo.png"), x: W - MX - 2.8, y: 2.4, w: 2.4, h: 2.4 * 445 / 550, altText: "우리집 오늘 로고" });
  s.addNotes(notes);
  return s;
}

const P1 = "Part 1 · 갈림길 분석", P2 = "Part 2 · 대안 설계", P3 = "시사점", P4 = "토론", P5 = "부록";
const L1 = "01 핵심 비즈니스모델", L2 = "02 갈림길과 원인", L3 = "03 대안 시나리오", L4 = "04 시장 · 고객 · 경쟁", L5 = "05 고객경험 설계", L6 = "06 사업 · 전략 설계", L7 = "07 시사점 · 토론";

// ======================================================================
pres.addSection({ title: P1 });

// 1. 표지
{
  const s = dark(P1, N28[1].replace(/\n※[^\n]*/, ""));
  s.addImage({ path: IMG("cap_kakao_stage.jpg"), x: 0, y: 0, w: W, h: H, sizing: { type: "cover", w: W, h: H }, altText: "if(kakao)25 무대 (카카오 보도자료 사진)" });
  rect(s, 0, 0, W, H, INK, { transp: 18 });
  s.addImage({ path: IMG("app2_logo.png"), x: MX + 0.05, y: 0.62, w: 0.42, h: 0.42 * 445 / 550, altText: "우리집 오늘 로고" });
  T(s, "비즈니스모델 설계 프로젝트", MX + 0.6, 0.6, 5, 0.38, { size: 13, bold: true, color: CORAL, valign: "middle" });
  T(s, ["카카오톡 친구탭 개편으로 본", "가족 앱 [[‘우리집 오늘’]]의 비즈니스모델"], MX, 2.35, 10.5, 1.8, { size: 38, face: HV, color: WHITE, em: CORAL, lsm: 1.2, valign: "middle" });
  T(s, "광고 기반 모델의 갈림길에서 설계한 구매 연결 수수료 모델", MX, 4.3, 9, 0.45, { size: 16, color: LINE, valign: "middle" });
  rect(s, MX, 5.0, 0.7, 0.05, CORAL);
}

// 2. 목차 (팀 PDF 「자료 구성」 형식)
{
  const s = pres.addSlide({ masterName: "LIGHT", sectionTitle: P1 });
  s.addNotes(NT.toc);
  T(s, "자료 구성", MX, 0.42, 6, 0.7, { size: 30, face: HV, valign: "middle" });
  T(s, "CONTENTS", W - MX - 3, 0.55, 3, 0.4, { size: 12, bold: true, color: CORAL, align: "right", valign: "middle" });
  const rows = [["01", "핵심 비즈니스모델", "카카오톡 톡비즈 · 광고 기반 양면시장 · 이용자 0원 vs 매출 2.26조", "PART 1"],
    ["02", "갈림길 지점과 원인 분석", "2025 친구탭 개편 · 6일 만의 후퇴 · 재무 · 시장 · 조직적 원인", "PART 1"],
    ["03", "대안 시나리오", "우리가 카카오였다면 · 원인 → 처방 · 가족 앱 ‘우리집 오늘’", "PART 2"],
    ["04", "시장 · 고객 · 경쟁 근거", "시장 환경 · 설문 · 기회 요인 · 5 Forces · 벤치마킹 · STP", "PART 2"],
    ["05", "고객경험 설계", "퍼소나 · 6가지 핵심 기능 · 시제품 시연", "PART 2"],
    ["06", "사업 · 전략 설계", "수익구조 · 수익 추정 · 비즈니스모델 캔버스 · 리스크와 실행 로드맵", "PART 2"],
    ["07", "시사점 · 토론", "두 모델에서 얻은 교훈 · 토론 질문 2개", "마무리"]];
  rows.forEach(([n, t, d, p], i) => {
    const y = 1.5 + i * 0.8, hot = i === 2;
    card(s, MX, y, CW, 0.64, { fill: hot ? INK : WHITE });
    T(s, n, MX + 0.4, y, 0.7, 0.64, { size: 17, face: HV, color: CORAL, valign: "middle" });
    T(s, t, MX + 1.3, y, 3.6, 0.64, { size: 15, bold: true, color: hot ? WHITE : INK, valign: "middle" });
    T(s, d, MX + 4.95, y, 5.9, 0.64, { size: 12, color: hot ? LINE : GRAY, valign: "middle" });
    T(s, p, W - MX - 1.45, y, 1.1, 0.64, { size: 10, bold: true, color: hot ? CORAL : LG, align: "right", valign: "middle" });
  });
}

// 3. PART 1 표지
divider(P1, "PART 1.", "갈림길 분석", "핵심 비즈니스모델 · 갈림길 지점 · 원인 분석  —  카카오톡 2025년 친구탭 개편", N28[4]);

// 4. 질문
{
  const s = dark(P1, N28[2]);
  T(s, "가족에게 보내는 메시지 한 통,", MX + 0.4, 1.6, 7, 0.5, { size: 20, bold: true, color: WHITE, valign: "middle" });
  T(s, "0원", MX + 0.4, 2.1, 7, 1.0, { size: 54, face: HV, color: CORAL, valign: "middle" });
  T(s, "그런데 카카오 톡비즈 2025년 매출은", MX + 0.4, 3.45, 7, 0.5, { size: 20, bold: true, color: WHITE, valign: "middle" });
  T(s, "약 2.26조 원", MX + 0.4, 3.95, 7, 1.0, { size: 54, face: HV, color: CORAL, valign: "middle" });
  T(s, "이 돈은 누가 냈을까?", MX + 0.4, 5.35, 7, 0.5, { size: 20, bold: true, color: LINE, valign: "middle" });
  s.addImage({ path: IMG("cdsa_question_kid.jpg"), x: 7.75, y: 2.15, w: 4.6, h: 4.6 * 325 / 560, altText: "물음표를 떠올리는 아이" });
}

// 5. 톡비즈 수익 구조
{
  const s = light(P1, L1, "톡비즈 수익 구조", "이용자는 0원, 광고주가 [[58%]]", N28[3]);
  const st = [["메시지 이용료", "0원", "기본 대화는 무료", INK], ["광고형 매출", "1조 3,060억", "톡비즈의 약 58% · 광고주가 지불", RED], ["커머스 매출", "9,510억", "약 42% · 선물하기 · 톡딜 구매자", INK]];
  const cw = (CW - 0.5) / 3;
  st.forEach(([l, b, d, c], i) => stat(s, MX + i * (cw + 0.25), TOP, cw, 1.8, l, b, "", d, { bigColor: c }));
  const lw = 7.1, y2 = TOP + 2.05;
  card(s, MX, y2, lw, 2.6);
  T(s, "카카오 2025년 IR 실적요약 원문", MX + 0.35, y2 + 0.2, lw - 0.7, 0.3, { size: 12, bold: true });
  shot(s, "cap_kakao_ir11.png", MX + 0.35, y2 + 0.62, lw - 0.7, 1.5);
  T(s, "빨간 줄 · 톡비즈 2025년 2,257(십억 원)", MX + 0.35, y2 + 2.15, lw - 0.7, 0.3, { size: 10.5, color: LG });
  const rx = MX + lw + 0.25, rw = CW - lw - 0.25;
  card(s, rx, y2, rw, 2.6);
  T(s, "광고주가 사는 것", rx + 0.35, y2 + 0.2, rw - 0.7, 0.3, { size: 12, bold: true, color: CORAL });
  T(s, "99.1%", rx + 0.35, y2 + 0.55, rw - 0.7, 0.85, { size: 40, face: HV, valign: "middle" });
  T(s, ["50대 메신저 이용자의 카카오톡 이용률", "20대도 99.0% · 부모와 자녀가 같은 지면"], rx + 0.35, y2 + 1.5, rw - 0.7, 0.8, { size: 12, color: GRAY, lsm: 1.45 });
  bar(s, "가장 큰 손님", "돈을 가장 많이 내는 쪽은 광고주 → 화면이 [[광고주를 닮아 갈 유인]]", 6.3, 0.62);
}

// 6. 친구탭 개편
{
  const s = light(P1, L2, "친구탭 개편", "2025.09.23, 전화번호부가 [[잡지]]가 됐다", N28[5]);
  const lw = 6.15;
  card(s, MX, TOP, lw, 5.4);
  T(s, "카카오가 발표한 개편", MX + 0.35, TOP + 0.22, lw - 0.7, 0.3, { size: 12.5, bold: true, color: CORAL });
  T(s, ["개발자 행사 if(kakao)25에서 친구탭 개편 발표", "프로필 변경 · 게시물을 격자형 피드로 첫 화면에", "피드 게시물 사이에 광고 게재 가능", "친구 목록은 상단 버튼을 한 번 더 눌러야 확인"], MX + 0.35, TOP + 0.62, lw - 0.7, 1.4, { size: 12, color: GRAY, lsm: 1.55 });
  grid(s, MX + 0.05, TOP + 2.3, lw - 0.1, [{ head: "구분", w: 1.3 }, { head: "개편 전 · 목록", w: 2.2 }, { head: "개편 후 · 피드", w: 2.2, headColor: RED }],
    [["첫 화면", "친구 이름 목록", "친구 소식 격자형 피드"], ["쓰는 목적", "찾아서 바로 연락", "넘기며 구경"], ["좋은 성과", "[[빨리 찾고 나가기]]", "[[오래 머물기]]"], ["광고 자리", "거의 없음", "게시물 사이"]], { noCard: true, rowH: 0.62, size: 12 });
  const rx = MX + lw + 0.25, rw = CW - lw - 0.25;
  card(s, rx, TOP, rw, 5.4);
  T(s, "카카오 보도자료 원문 (2025.09.23)", rx + 0.35, TOP + 0.22, rw - 0.7, 0.3, { size: 12.5, bold: true });
  const c = shot(s, "cap_kakao_release_head.png", rx + 0.35, TOP + 0.65, rw - 0.7, 2.0);
  shot(s, "cap_kakao_friendtab.png", rx + 0.35, c.y + c.h + 0.25, rw - 0.7, 1.9);
}

// 7. 개편 경과와 이용자 반응
{
  const s = light(P1, L2, "개편 경과와 이용자 반응", "[[6일]] 만의 후퇴, 84일 만의 복원", N28[6]);
  const st = [["09.23", "피드형 개편"], ["09.28", "1점 리뷰 보도"], ["09.29", "복원 방침 발표"], ["12.16", "복원 업데이트"]];
  const cw = 2.6, g = 0.58;
  st.forEach(([d, t], i) => {
    const x = MX + i * (cw + g), hot = i === 2;
    card(s, x, TOP, cw, 1.0, { fill: hot ? CORAL : WHITE });
    T(s, d, x, TOP + 0.1, cw, 0.45, { size: 18, face: HV, align: "center", valign: "middle", color: hot ? WHITE : INK });
    T(s, t, x, TOP + 0.55, cw, 0.35, { size: 12, bold: true, align: "center", valign: "middle", color: hot ? WHITE : GRAY });
    if (i < 3) arrow(s, x + cw + 0.08, TOP + 0.5, g - 0.16, LG);
  });
  const sw = (CW - 0.75) / 4, y2 = TOP + 1.3;
  stat(s, MX, y2, sw, 2.25, "개편 직전 분기", "3,210억", "원", "톡비즈 광고 매출 · 2025년 2분기, 전년 동기 대비 4% 증가");
  stat(s, MX + (sw + 0.25), y2, sw, 2.25, "구글플레이 평점", "2.8", "점", "9월 28일 오후 2시 기준 · 5점 만점");
  stat(s, MX + 2 * (sw + 0.25), y2, sw, 2.25, "업데이트 전반 불만", "42", "%", "개편 당일 두 앱마켓 리뷰 1,000건 분석 · 전체 이용자 비율 아님");
  stat(s, MX + 3 * (sw + 0.25), y2, sw, 2.25, "회사가 물러서기까지", "6", "일", "9월 23일 개편 → 9월 29일 복원 방침, 실제 복원은 12월 16일", { bigColor: RED });
  const y3 = y2 + 2.5;
  card(s, MX, y3, CW, 1.5);
  T(s, "카카오 2025년 2분기 실적 보도자료 원문", MX + 0.35, y3 + 0.18, 6, 0.3, { size: 12, bold: true });
  shot(s, "cap_kakao_q2_ad.png", MX + 0.35, y3 + 0.55, 7.0, 0.8);
  T(s, ["개편 직전에도 광고 매출은 성장 중", "→ 피드 개편은 광고 지면을 넓히는 선택"], MX + 7.8, y3 + 0.45, CW - 8.1, 0.8, { size: 12, color: GRAY, lsm: 1.45 });
}

// 8. 해외 선례
{
  const s = light(P1, L2, "해외 선례", "인스타그램은 [[5일]] 만에 물러섰다", N28[7]);
  grid(s, MX, TOP, CW, [{ head: "구분", w: 1.4 }, { head: "인스타그램 2022", w: 3.5 }, { head: "스냅챗 2017~2018", w: 3.6 }, { head: "카카오톡 2025", w: 3.6, headColor: RED }],
    [["바꾼 것", "추천 위주 피드 · 전체 화면 영상", "스토리와 메시지 통합 · 추천 · 광고 콘텐츠", "친구 목록 → 격자형 소식 피드"],
     ["이용자 반응", "“그냥 친구 사진이 보고 싶다” 청원", "120만 명 넘게 철회 청원 서명", "1점 리뷰 · 평점 2.8점"],
     ["회사 대응", "[[5일]] 만에 철회 (7.23 → 7.28)", "시가총액 13억 달러 하락 보도", "[[6일]] 만에 복원 방침"]], { rowH: 0.5, size: 11.5 });
  const y2 = TOP + 2.3, lw = 7.0;
  card(s, MX, y2, lw, 3.3);
  T(s, "Wikipedia 「Instagram」 · July 2022 updates", MX + 0.35, y2 + 0.18, lw - 0.7, 0.3, { size: 11.5, bold: true });
  shot(s, "cap_wiki_insta.png", MX + 0.35, y2 + 0.55, lw - 0.7, 2.6);
  const rx = MX + lw + 0.25, rw = CW - lw - 0.25;
  card(s, rx, y2, rw, 3.3);
  T(s, "Wikipedia 「Snapchat」 · 2017년 개편 반발", rx + 0.35, y2 + 0.18, rw - 0.7, 0.3, { size: 11.5, bold: true });
  const c = shot(s, "cap_wiki_snap.png", rx + 0.35, y2 + 0.55, rw - 0.7, 1.5);
  T(s, ["친구를 찾으러 온 사람에게", "[[볼거리를 먼저 내밀 때]] 반복되는 반발"], rx + 0.35, c.y + c.h + 0.3, rw - 0.7, 0.75, { size: 13, bold: true, lsm: 1.4 });
}

// 9. 양면시장
{
  const s = light(P1, L2, "양면시장", "한 화면에 고객이 둘이면 [[한쪽은 불편해진다]]", N28[8]);
  const cw = 5.3, xr = W - MX - cw;
  const col = (x, small, head, lines, res, fill, c) => {
    card(s, x, TOP, cw, 3.95, { fill });
    T(s, small, x + 0.4, TOP + 0.3, cw - 0.8, 0.3, { size: 12, bold: true, color: c });
    T(s, head, x + 0.4, TOP + 0.65, cw - 0.8, 0.6, { size: 26, face: HV, valign: "middle" });
    T(s, lines, x + 0.4, TOP + 1.45, cw - 0.8, 1.3, { size: 13, color: GRAY, lsm: 1.6 });
    hl(s, x + 0.4, TOP + 2.95, cw - 0.8, LINE);
    T(s, res, x + 0.4, TOP + 3.1, cw - 0.8, 0.5, { size: 14, bold: true, valign: "middle", color: c === CORAL ? RED : INK });
  };
  col(MX, "고객 1 · 돈을 내는 쪽", "광고주", ["더 많이 보이기", "더 오래 머물게 하기", "더 많이 눌리기"], "→ 체류시간 · 노출 기회 증가", WHITE, GRAY);
  col(xr, "고객 2 · 연락하는 쪽", "가족 이용자", ["가족 이름을 바로 찾기", "단순한 화면에서 대화하기", "짧게 안부 묻고 나가기"], "→ 빨리 찾고 나가기", WHITE, CORAL);
  s.addShape(pres.shapes.OVAL, { x: W / 2 - 0.62, y: TOP + 1.35, w: 1.24, h: 1.24, fill: { color: INK }, line: { type: "none" }, shadow: SH() });
  T(s, "한 화면", W / 2 - 0.62, TOP + 1.35, 1.24, 1.24, { size: 13, bold: true, color: WHITE, align: "center", valign: "middle" });
  bar(s, "섞인 관계", "직장 · 지인 · 가족이 [[한 피드]]에 섞이는 부담까지 · 한쪽의 성과가 다른 쪽의 불편", 5.65, 0.75);
}

// 10. 원인 분석
{
  const s = light(P1, L2, "원인 분석", "문제는 디자인이 아니라 [[청구서]]였다", NT.cause);
  const it = [["재무적 원인", "약 58%", "광고형 매출이 톡비즈의 절반 이상 · 광고 지면을 넓힐수록 매출 기회"], ["시장적 원인", "99%", "50대 · 20대 모두 쓰는 앱 · 부모와 자녀가 같은 지면을 보는 가장 넓은 광고판"], ["조직적 원인", "6일", "광고 성과 지표가 친구탭 설계의 우선순위가 되는 구조 · 이용자 반발 뒤 6일 만에 번복 (팀의 해석)"]];
  const cw = (CW - 0.5) / 3;
  it.forEach(([l, b, d], i) => {
    const x = MX + i * (cw + 0.25);
    card(s, x, TOP, cw, 3.6);
    T(s, String(i + 1).padStart(2, "0"), x + 0.35, TOP + 0.3, 1, 0.4, { size: 18, face: HV, color: CORAL, valign: "middle" });
    T(s, l, x + 0.35, TOP + 0.78, cw - 0.7, 0.4, { size: 16, bold: true, valign: "middle" });
    T(s, b, x + 0.35, TOP + 1.3, cw - 0.7, 0.8, { size: 36, face: HV, color: i === 2 ? RED : INK, valign: "middle" });
    T(s, d, x + 0.35, TOP + 2.25, cw - 0.7, 1.2, { size: 12, color: GRAY, lsm: 1.45 });
  });
  bar(s, "그렇다면", "세 조건이 겹치면 화면은 돈 내는 쪽으로 기운다 → [[청구서를 바꾸면 화면도 바뀌지 않을까?]]", 5.35, 0.85, { size: 14 });
}

// ======================================================================
pres.addSection({ title: P2 });

// 11. PART 2 표지
divider(P2, "PART 2.", "우리라면", "대안 시나리오 · 근거 · 고객경험 · 사업 · 전략 설계  —  가족 앱 ‘우리집 오늘’", N28[10], { logo: true });

// 12. 대안 시나리오 (신규)
{
  const s = light(P2, L3, "대안 시나리오", "우리가 2025년 9월 [[카카오 경영진]]이었다면", NT.alt);
  const cw = 5.5, xr = W - MX - cw;
  const side = (x, tag, tagFill, tagColor, head, rows, res, fill, line) => {
    card(s, x, TOP, cw, 4.15, { fill, line });
    pill(s, tag, x + 0.35, TOP + 0.3, 2.2, { fill: tagFill, color: tagColor, h: 0.34 });
    T(s, head, x + 0.35, TOP + 0.8, cw - 0.7, 0.55, { size: 19, face: HV, valign: "middle" });
    rows.forEach(([k, v], i) => {
      const y = TOP + 1.55 + i * 0.62;
      T(s, k, x + 0.35, y, 1.3, 0.5, { size: 12, bold: true, color: GRAY, valign: "middle" });
      T(s, v, x + 1.65, y, cw - 2.0, 0.5, { size: 13, valign: "middle", em: RED });
      hl(s, x + 0.35, y + 0.56, cw - 0.7, LINE);
    });
    T(s, res, x + 0.35, TOP + 3.45, cw - 0.7, 0.5, { size: 13.5, bold: true, valign: "middle", color: line ? RED : INK });
  };
  side(MX, "실제 선택 · 2025.09", YEL, INK, "친구탭을 피드로, 광고 지면 확대", [["수익원", "광고주의 노출 비용"], ["성과 지표", "체류시간 · 노출 기회"], ["결과", "1점 리뷰 · 6일 만의 복원 방침"]], "이용자 목적과 수익이 어긋남", WHITE);
  side(xr, "우리의 선택", CORAL, WHITE, "가족방을 분리, 부탁을 거래로", [["수익원", "제휴 판매처의 [[판매 수수료]]"], ["성과 지표", "[[부탁 해결]] · 구매 완료"], ["형태", "카톡 옆 가족 전용 앱 ‘우리집 오늘’"]], "부탁이 해결될 때 매출 발생", PINK, CORAL);
  arrow(s, MX + cw + 0.2, TOP + 2.05, xr - MX - cw - 0.4, CORAL);
  bar(s, "카카오에게", "친구탭 광고 지면은 지키고, 이미 가진 [[선물하기 커머스(42%)]]와 카톡 초대 링크로 새 수익원 확보", 5.85, 0.75, { size: 13 });
}

// 13. 문제 정의 (인용)
{
  const s = dark(P2, N28[11]);
  s.addImage({ path: IMG("cdsa_einstein.jpg"), x: 0, y: 0, w: H * 760 / 570, h: H, altText: "알베르트 아인슈타인 사진" });
  const x = 6.6, w = W - x - MX;
  T(s, ["“나에게 1시간이 주어진다면", "문제를 정의하는 데 55분을 쓰고,", "해결책을 찾는 데 5분을 쓰겠다.”"], x, 1.2, w, 1.5, { size: 18, bold: true, color: WHITE, lsm: 1.45 });
  T(s, "Albert Einstein", x, 2.85, w, 0.3, { size: 11, color: LG });
  hl(s, x, 3.4, w, GRAY);
  T(s, "광고 모델의 질문", x, 3.6, w, 0.3, { size: 11, bold: true, color: LG });
  T(s, "어떻게 하면 더 오래 보게 할까?", x, 3.92, w, 0.5, { size: 19, bold: true, color: LG, valign: "middle" });
  T(s, "우리집 오늘의 질문", x, 4.7, w, 0.3, { size: 11, bold: true, color: CORAL });
  T(s, "어떻게 하면 엄마의 부탁을 [[더 빨리 끝낼까?]]", x, 5.02, w, 0.5, { size: 19, bold: true, color: WHITE, valign: "middle", em: CORAL });
}

// 14. 원인과 처방
{
  const s = light(P2, L3, "원인과 처방", "친구탭의 원인을 [[하나씩 뒤집었다]]", N28[18]);
  grid(s, MX, TOP, CW, [{ head: "기준", w: 1.6 }, { head: "카카오톡 친구탭 · 원인", w: 4.6, color: GRAY }, { head: "우리집 오늘 · 처방", w: 5.4, headColor: RED }],
    [["돈", "광고주가 노출에 비용을 냄", "구매가 성사되면 [[판매처가 수수료]] 지급"], ["관계", "직장 · 지인 · 가족이 한 목록에 섞임", "초대받은 [[가족 4~6명]]만 참여"], ["화면", "친구 소식과 광고가 섞인 피드", "대화방과 큰 답 버튼 · [[광고 0개]]"], ["성공 지표", "노출 기회와 체류시간", "[[부탁 해결]]과 구매 완료"], ["반발 신호", "1점 리뷰 · 6일 만의 복원 방침", "부탁이 늦어지면 [[수익도 0]]"]], { rowH: 0.72, size: 13.5 });
  bar(s, "핵심", "회사가 돈을 버는 순간 = [[가족의 부탁이 끝나는 순간]]", 6.05, 0.75, { size: 14 });
}

// 15. 시장 환경
{
  const s = light(P2, L4, "시장 환경", "스마트폰은 쓰지만 [[새 앱은 혼자 깔기 어렵다]]", N28[12]);
  const cw = (CW - 0.5) / 3;
  [["초고령사회 진입", "20.3", "%", "65세 이상 고령인구 비율 · 1,000만 명 돌파"], ["비동거 노인가구", "78.2", "%", "독거 · 부부만 사는 독립 생활 가구"], ["6070 스마트폰 보유율", "91.4", "%", "메신저 · 사진 전송 중심의 모바일 일상"]].forEach(([l, b, u, d], i) => stat(s, MX + i * (cw + 0.25), TOP, cw, 1.85, l, b, u, d));
  const y2 = TOP + 2.1;
  card(s, MX, y2, CW, 2.2);
  T(s, "스마트폰 보유 대비 실제 활용 격차", MX + 0.35, y2 + 0.2, 6, 0.32, { size: 12.5, bold: true });
  [["메신저 · 사진 전송", 88.0, CORAL], ["생활 · 건강 관리 앱", 34.2, INK], ["혼자 회원가입 · 앱 설치", 21.5, LG]].forEach(([l, v, c], i) => {
    const y = y2 + 0.72 + i * 0.45, bx = MX + 3.4, bw = 7.3;
    T(s, l, MX + 0.35, y, 3.0, 0.32, { size: 12, bold: true, valign: "middle" });
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: bx, y: y + 0.08, w: bw, h: 0.17, rectRadius: 0.085, fill: { color: BG }, line: { type: "none" } });
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: bx, y: y + 0.08, w: bw * v / 100, h: 0.17, rectRadius: 0.085, fill: { color: c }, line: { type: "none" } });
    T(s, v.toFixed(1) + "%", bx + bw + 0.15, y, 0.95, 0.32, { size: 12.5, bold: true, color: i === 0 ? RED : INK, valign: "middle" });
  });
  bar(s, "21.5%", "메신저는 쓰지만 혼자 새 앱 설치는 드물다 → 설치 · 가입은 [[자녀가 대신]], 부모님은 고르기만", 6.0, 0.75, { bigW: 1.5 });
}

// 16. 가족 소통 실태 (설문)
{
  const s = light(P2, L4, "가족 소통 실태", "가족 일정은 아직 [[전화와 카톡]]", N28[13]);
  card(s, MX, TOP, 6.6, 5.3);
  T(s, "지난 30일, 가족 일정을 주로 어떻게 주고받았나 (%)", MX + 0.35, TOP + 0.2, 6, 0.32, { size: 12.5, bold: true });
  s.addChart(pres.charts.BAR, [
    { name: "자녀 (n=19)", labels: ["전화", "카톡", "대면", "달력·알림 앱"], values: [42.1, 31.6, 21.1, 0] },
    { name: "부모님 (n=15)", labels: ["전화", "카톡", "대면", "달력·알림 앱"], values: [53.3, 33.3, 13.3, 0] },
  ], { x: MX + 0.2, y: TOP + 0.6, w: 6.2, h: 4.5, barDir: "col", barGrouping: "clustered", chartColors: ["1A1A1A", "FF5A5A"], showValue: true, dataLabelPosition: "outEnd", dataLabelFontSize: 10, dataLabelColor: "6E6964", dataLabelFormatCode: "0.0", showLegend: true, legendPos: "b", legendFontSize: 10, legendFontFace: "+mn-lt", catAxisLabelFontSize: 11, catAxisLabelColor: "1A1A1A", catAxisLabelFontFace: "+mn-lt", valAxisHidden: true, valGridLine: { style: "none" }, catGridLine: { style: "none" }, valAxisMaxVal: 60 });
  const x = MX + 6.85, w = CW - 6.85, sw = (w - 0.25) / 2;
  stat(s, x, TOP, sw, 1.95, "답 없으면 다시 전화", "36.8", "%", "자녀 응답 기준");
  stat(s, x + sw + 0.25, TOP, sw, 1.95, "필요한 물건 알리기", "21.1", "%", "자녀가 먼저 써 보고 싶은 기능 2위");
  card(s, x, TOP + 2.2, w, 3.1);
  T(s, "주관식 응답에서 나온 장면", x + 0.35, TOP + 2.42, w - 0.7, 0.32, { size: 12.5, bold: true, color: CORAL });
  T(s, ["“손주 사진도, 세제 사진 부탁도 단톡방에서 다시 찾기 어려워요”", "부탁은 사진으로 오지만 맥락 부족 · 상품 골라 보내기 0%", "달력 · 알림 앱은 자녀 · 부모님 모두 0%"], x + 0.35, TOP + 2.85, w - 0.7, 1.4, { size: 12, color: GRAY, lsm: 1.55 });
  T(s, "→ 부탁을 가족방 한 흐름에 모으고 자녀가 상품 확인", x + 0.35, TOP + 4.45, w - 0.7, 0.5, { size: 12.5, bold: true, valign: "middle" });
}

// 17. 기회 요인
{
  const s = light(P2, L4, "기회 요인", "불편을 [[서비스 아이디어]]로 바꿨다", N28[15]);
  grid(s, MX, TOP, CW, [{ head: "고객 인사이트", w: 3.2 }, { head: "기회 요인", w: 4.6, color: GRAY }, { head: "서비스 아이디어", w: 4.3 }],
    [["사진 기반 재방문 동기", "단톡방에서 묻히던 가족 사진을 모아 보는 경험", "채팅형 가족방 + 사진 모아보기"], ["온보딩 · 가입 장벽 해소", "자녀가 초기 설정, 부모님은 바로 들어오는 구조", "‘오늘은 누구세요?’ 프로필 원터치 시작"], ["무응답 불안 · 통화 부담", "버튼 응답과 미응답 표시로 심리적 안심", "먹었어요 / 아직이요 / 이따 3초 응답"], ["자율성 존중 · 감시 탈피", "선택적 공유와 감성 메시지 결합", "응답 공유 범위 선택 + 마음 카드 11종"], ["형제 간 일정 · 역할 불일치", "같은 일정을 모두 보고 담당자 명시", "가족 달력 + ‘제가 갈게요’ 담당 표시"], ["[[맥락 있는 대리구매 부탁]]", "부모님의 사진 부탁과 자녀의 구매를 한 흐름으로", "[[사진 · 글 부탁 카드 + 상품 확인 · 완료 알림]]"]], { rowH: 0.56, size: 12, hl: [5] });
  bar(s, "여섯 번째", "맥락 있는 대리구매 부탁 = [[수익 모델의 출발점]] · 부탁이 구매로 이어질 때 판매 수수료", 6.05, 0.75, { bigW: 1.7 });
}

// 18. 경쟁 구도
{
  const s = light(P2, L4, "경쟁 구도", "가장 큰 상대는 [[카톡 · 전화의 관성]]", N28[19]);
  grid(s, MX, TOP, CW, [{ head: "5 Forces", w: 1.5 }, { head: "주요 대상", w: 3.3, color: GRAY }, { head: "위협 (팀 평가)", w: 1.6 }, { head: "대응 전략", w: 5.8 }],
    [["기존 경쟁", "패밀리앨범, 타임트리, 실버케어 앱", "낮음", "자녀 – 부모 양방향 케어 특화 서비스 부재 → 먼저 자리 잡기"], ["신규 진입자", "메신저 플랫폼, 헬스케어 스타트업", "중간", "부모 – 자녀 짝 온보딩과 마음 카드로 이탈 방지"], ["대체재", "카카오톡 단톡방, 전화, 냉장고 달력", "[[높음 (관성)]]", "카톡을 대체하지 않고 [[옆에서]] 정보 불일치 · 답 대기만 해결"], ["공급자", "클라우드, 푸시 알림, 커머스 제휴사", "낮음", "범용 인프라 사용, 판매처는 여러 곳과 제휴"], ["구매자", "결정하는 자녀 & 쓰는 부모님", "중간", "사진 · 일정 기록이 쌓일수록 다른 서비스로 옮기기 어려움"]], { rowH: 0.5, size: 11.5, hl: [2] });
  const cw = (CW - 0.5) / 3, y2 = 4.95;
  [["카카오톡 단톡방", "손주 사진 · 진료 시간 · 생필품 부탁이 대화에 밀려 다시 찾기 어려움"], ["음성 전화", "동시에 받아야 하는 부담 · 형제마다 따로 통화해 일정 불일치"], ["공유 캘린더 · 돌봄 앱", "가입 절차와 감시감 · 부모님 실사용 0%"]].forEach(([h, d], i) => {
    const x = MX + i * (cw + 0.25);
    card(s, x, y2, cw, 1.55);
    T(s, h, x + 0.35, y2 + 0.2, cw - 0.7, 0.32, { size: 13, bold: true, color: CORAL });
    T(s, d, x + 0.35, y2 + 0.62, cw - 0.7, 0.8, { size: 11.5, color: GRAY, lsm: 1.4 });
  });
}

// 19. 벤치마킹
{
  const s = light(P2, L4, "벤치마킹", "부탁과 구매가 [[서로 다른 앱]]에 나뉘어 있다", N28[23]);
  grid(s, MX, TOP, CW, [{ head: "서비스", w: 2.5 }, { head: "핵심", w: 2.7, color: GRAY }, { head: "참고할 점", w: 3.9 }, { head: "우리와 다른 점", w: 3.2, color: GRAY }],
    [["Bring!", "가족 공유 장보기 리스트", "사진 + 설명으로 부탁 맥락 전달", "목록 공유까지, 구매는 각자"], ["Instacart Care Carts", "멀리 사는 가족 대신 장보기", "대신 주문, 받는 쪽은 확인만", "주문자가 품목을 정하는 구조"], ["카카오톡 선물하기", "받는 사람이 배송지 입력", "‘내가 사고 엄마가 받는’ 습관 · 4분기 거래액 [[+14%]]", "선물 중심, 생활용품 부탁과 목적 다름"], ["Amazon Subscribe & Save", "정한 주기로 자동 배송", "최대 15% 할인 · 다시 사는 순간 확보", "자동결제 대신 교체 알림으로 적용"], ["쿠팡 파트너스", "링크 구매에 수수료 지급", "판매처가 구매 성사에 수수료 · 기본 3%", "링크 대신 가족의 부탁이 연결"]], { rowH: 0.62, size: 11.5 });
  bar(s, "0개", "가족 공유 앱 13개 비교 · ‘부탁 → 구매’를 핵심으로 다루는 서비스는 [[없음]]", 6.05, 0.75, { bigW: 1.2 });
}

// 20. 기회지수
{
  const s = light(P2, L4, "기회지수", "경쟁이 약한 곳 = [[기회지수]] 높은 곳", N28[24]);
  const lw = 8.6;
  grid(s, MX, TOP, lw, [{ head: "평가 항목", w: 2.6 }, { head: "핵심 기준", w: 3.8, color: GRAY }, { head: "경쟁 평균", w: 1.1, align: "center" }, { head: "기회지수", w: 1.1, align: "center", headColor: RED, bold: true }],
    [["원터치 안부 · 답 대기", "3초 버튼 응답과 미응답 상태 표시", "1.8", "[[3.2]]"], ["형제 간 담당자 지정", "병원 동행 · 대리구매 중복 방지 역할 분담", "2.0", "[[3.0]]"], ["무가입 시니어 온보딩", "자녀 초대 링크 + 프로필 선택 즉시 시작", "2.2", "[[2.8]]"], ["맥락 기반 사진 부탁", "사진 · 설명 첨부 요청과 구매 완료 공유", "2.5", "2.5"], ["가족 사진 · 소식 피드", "채팅형 타임라인과 지난 사진 모아보기", "3.8", "1.2"]], { rowH: 0.66, size: 12, hl: [0, 1, 2] });
  const x = MX + lw + 0.25, w = CW - lw - 0.25;
  card(s, x, TOP, w, 4.25);
  T(s, "집중 공략", x + 0.35, TOP + 0.25, w - 0.7, 0.32, { size: 12.5, bold: true, color: CORAL });
  T(s, ["기회지수 2.8 이상", "3대 공백"], x + 0.35, TOP + 0.7, w - 0.7, 0.9, { size: 20, face: HV, lsm: 1.25 });
  T(s, ["원터치 안부 3.2", "형제 담당 표시 3.0", "무가입 온보딩 2.8", "사진 피드는 기본 수준만"], x + 0.35, TOP + 1.8, w - 0.7, 1.6, { size: 12.5, color: GRAY, lsm: 1.6 });
  T(s, "기회지수 = 5.0 − 경쟁 평균 · 13개 서비스 공개 자료 기준 팀 평가", x + 0.35, TOP + 3.45, w - 0.7, 0.6, { size: 10.5, color: LG, lsm: 1.35 });
  bar(s, "수익의 입구", "맥락 기반 사진 부탁(2.5)은 판매 수수료로 이어지는 [[첫 단계]]", 6.05, 0.75, { bigW: 2.0 });
}

// 21. 타깃과 포지셔닝
{
  const s = light(P2, L4, "타깃과 포지셔닝", "우선 타깃은 [[설치 도움이 필요한 부모님]]과 그 가족", N28[16]);
  grid(s, MX, TOP, CW, [{ head: "부모님 숙련도 \\ 자녀 케어 유형", w: 3.0 }, { head: "전담 케어형 (외동 · 주담당 자녀)", w: 4.6 }, { head: "형제 분담형 (다자녀 공동 케어)", w: 4.6 }],
    [["설치 도움 필요형 · 60대 후반~70대", "[[★ 우선 타깃 1]]  자녀 대리 설치 + 손주 사진 + 큰 버튼 3초 응답", "[[★ 우선 타깃 2]]  같은 진료 일정 공유 + 형제 간 담당자 분담"], ["디지털 능숙 · 회의형 · 60대 은퇴", "보조 타깃 1  감시감 없이, 부모님이 공유 범위 직접 설정", "보조 타깃 2  검진일 중복 반차 방지, 자율적 사진 · 안부"]], { rowH: 0.85, size: 12, hl: [0] });
  const y2 = TOP + 2.55, lw = 5.6;
  card(s, MX, y2, lw, 2.55);
  T(s, "비즈니스모델에서의 역할", MX + 0.35, y2 + 0.22, lw - 0.7, 0.32, { size: 12.5, bold: true, color: CORAL });
  T(s, ["부모님 · 자녀는 무료 사용자, 구매 결정은 자녀", "돈을 내는 고객은 제휴 판매처 (구매 성사 시 수수료)", "우선 타깃 1 · 2는 대리주문이 가장 잦은 가족"], MX + 0.35, y2 + 0.68, lw - 0.7, 1.6, { size: 12, color: GRAY, lsm: 1.6 });
  const rx = MX + lw + 0.25, rw = CW - lw - 0.25;
  card(s, rx, y2, rw, 2.55, { fill: INK });
  T(s, "포지셔닝", rx + 0.4, y2 + 0.25, 3, 0.32, { size: 12, bold: true, color: CORAL });
  T(s, ["“따로 사는 부모님과 성인 자녀를 위한,", "[[카톡 옆에서]] 같은 오늘을 맞추는 가족 전용 안부 앱”"], rx + 0.4, y2 + 0.7, rw - 0.8, 1.0, { size: 15, bold: true, color: WHITE, em: CORAL, lsm: 1.4 });
  T(s, "감시 ✕ → 존중 ○     전화 압박 ✕ → 3초 응답 ○", rx + 0.4, y2 + 1.9, rw - 0.8, 0.35, { size: 12, color: LINE });
}

// 22. 퍼소나
{
  const s = light(P2, L5, "퍼소나", "혼자 사는 엄마와 [[월 2~3회 대리주문]]하는 딸", N28[14]);
  const cw = 3.75;
  const person = (x, name, meta, tg, lines, quote) => {
    card(s, x, TOP, cw, 5.35);
    T(s, name, x + 0.35, TOP + 0.3, cw - 0.7, 0.5, { size: 19, face: HV, valign: "middle" });
    T(s, meta, x + 0.35, TOP + 0.82, cw - 0.7, 0.3, { size: 11, color: GRAY });
    pill(s, tg, x + 0.35, TOP + 1.25, 2.5, { fill: BG, color: INK, h: 0.34, size: 10.5 });
    T(s, lines, x + 0.35, TOP + 1.85, cw - 0.7, 1.6, { size: 12, color: GRAY, lsm: 1.6, em: RED });
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: x + 0.3, y: TOP + 3.9, w: cw - 0.6, h: 1.1, rectRadius: 0.1, fill: { color: PINK }, line: { type: "none" } });
    T(s, quote, x + 0.5, TOP + 3.9, cw - 1.0, 1.1, { size: 12, bold: true, color: RED, valign: "middle", lsm: 1.4 });
  };
  person(MX, "김정희 · 72세 엄마", "혼자 거주 · PC 거의 안 씀", "사진으로 들어오는 부모님", ["알림 열기 · 사진 보내기는 혼자 가능", "새 앱 설치 · 가입은 자녀 도움 필요", "필요한 물건은 사진으로 부탁"], "“손주 사진을 단톡방에서 다시 찾기 어려워요”");
  person(MX + cw + 0.25, "박지현 · 44세 딸", "따로 거주 · 방문 주 1회 미만", "주로 챙기는 자녀", ["쇼핑앱으로 생활용품 [[대리주문 월 2~3회]]", "병원 일정 · 약 챙김 담당", "사진만 온 부탁은 맥락 부족"], "“엄마가 답이 없으면 결국 다시 전화하게 돼요”");
  const px = MX + 2 * cw + 0.65;
  phone(s, "app2_family_room.png", px, TOP + 0.3, 4.1, "부모님 가족방 화면", "엄마 · 가족방");
  phone(s, "app2_news_home.png", px + 2.08, TOP + 0.3, 4.1, "자녀 소식 홈 화면", "딸 · 소식 홈");
}

// 23. 서비스와 핵심 기능
{
  const s = light(P2, L5, "서비스와 핵심 기능", "카톡을 대신하지 않고 [[곁에 두는]] 가족 앱", N28[17]);
  const fs6 = [["01 가족방", "카톡처럼 익숙한 채팅형 피드에 사진 · 소식 · 질문 카드", "근거 · 기존 방식 선호 46.7%"], ["02 물어보기 · 버튼 응답", "약 · 식사 프리셋 질문, 먹었어요 / 아직이요 / 이따", "근거 · 자녀 1순위 기능 47.4%"], ["03 마음 카드", "11종 카드에 한 줄 메시지를 담아 안부를 따뜻하게", "근거 · 부모님 1순위 사진첩 40%"], ["04 자동화", "아침 · 저녁 약, 점심, 물, 잘 자요 인사를 정한 시간에", "근거 · 무응답 시 재전화 36.8%"], ["05 소식 올리기 · 부탁", "그냥 소식 · 일정 제안 · [[가족에게 부탁]] 중 골라 올리기", "근거 · 사진 부탁 33.3% · [[수익 연결]]"], ["06 가족 달력 · 담당", "같은 일정을 모두 보고 ‘제가 갈게요’로 담당 표시", "근거 · 정보 불일치 · 중복 반차"]];
  const cw = 2.85, ch = 1.85, g = 0.22;
  fs6.forEach(([h, d, r], i) => {
    const x = MX + (i % 3) * (cw + g), y = TOP + Math.floor(i / 3) * (ch + g), hot = i === 4;
    card(s, x, y, cw, ch, { fill: hot ? PINK : WHITE, line: hot ? CORAL : undefined });
    T(s, h, x + 0.25, y + 0.2, cw - 0.5, 0.34, { size: 13, bold: true, color: RED, valign: "middle" });
    T(s, d, x + 0.25, y + 0.62, cw - 0.5, 0.7, { size: 11, lsm: 1.4 });
    T(s, r, x + 0.25, y + 1.42, cw - 0.5, 0.3, { size: 10, color: LG, valign: "middle", em: RED });
  });
  [["가볍게", "묻고 답하는 데 3초"], ["익숙하게", "카톡처럼, 카톡과 함께"], ["존중하며", "감시가 아닌 안부"]].forEach(([a, b], i) => {
    const x = MX + i * (cw + g);
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y: 5.75, w: cw, h: 0.6, rectRadius: 0.3, fill: { color: INK }, line: { type: "none" }, shadow: SH() });
    T(s, `${a}  ·  [[${b}]]`, x, 5.75, cw, 0.6, { size: 11.5, bold: true, color: WHITE, align: "center", valign: "middle", em: CORAL });
  });
  phone(s, "app2_post_request.png", 10.35, TOP + 0.2, 4.45, "소식 올리기 · 가족에게 부탁", "소식 올리기 → 가족에게 부탁");
}

// 24. 시제품 (QR 코드는 사용자가 넣은 원본 그림 그대로)
{
  const s = light(P2, L5, "시제품", "부모님은 [[고르고 누르기만]], 자녀는 묻고 사기만", N28[25]);
  const lw = 5.75;
  card(s, MX, TOP, lw, 5.4);
  T(s, "작동 방식", MX + 0.35, TOP + 0.22, lw - 0.7, 0.32, { size: 12.5, bold: true, color: CORAL });
  T(s, ["가입 대신 ‘오늘은 누구세요?’에서 프로필 선택", "약 · 식사 프리셋 질문에 큰 버튼으로 응답", "소식 올리기에서 ‘가족에게 부탁’ 선택", "설치 · 초대는 자녀 담당"], MX + 0.35, TOP + 0.62, lw - 0.7, 1.4, { size: 12, color: GRAY, lsm: 1.55 });
  grid(s, MX + 0.05, TOP + 2.0, lw - 0.1, [{ head: "시간", w: 0.8 }, { head: "누가", w: 0.8, color: GRAY }, { head: "1분 시연", w: 3.2 }, { head: "상태", w: 0.9, color: GRAY }],
    [["0:00", "엄마", "필터 사진과 부탁 남기기", "[[시제품]]"], ["0:15", "민수", "부탁 열고 판매처 3곳 비교", "제안"], ["0:35", "민수", "엄마 집 주소로 주문", "제안"], ["0:50", "엄마", "가족방에서 배송 상태 확인", "제안"]], { noCard: true, rowH: 0.42, size: 11 });
  s.addImage({ path: IMG("qr_prototype.png"), x: MX + 0.35, y: TOP + 4.25, w: 1.0, h: 1.0, altText: "시제품 바로가기 QR 코드" });
  T(s, ["시제품 열기 ↗", "ourhome-today.kimyj-financetest.workers.dev"], MX + 1.55, TOP + 4.4, lw - 1.9, 0.7, { size: 11, color: RED, link: "https://ourhome-today.kimyj-financetest.workers.dev", lsm: 1.4 });
  const ph = 4.0, px = MX + lw + 0.45, gap = 2.02;
  phone(s, "app2_profile.png", px, TOP + 0.2, ph, "프로필 선택 화면", "① 프로필 선택");
  phone(s, "app2_family_room.png", px + gap, TOP + 0.2, ph, "부모님 가족방", "② 가족방 · 버튼 응답");
  phone(s, "app2_post_request.png", px + 2 * gap, TOP + 0.2, ph, "소식 올리기 · 가족에게 부탁", "③ 가족에게 부탁");
}

// 25. 수익 구조
{
  const s = light(P2, L6, "수익 구조", "판매처는 [[팔렸을 때만]] 돈을 낸다", N28[20]);
  const items = [["부모님", "필터 사진과 함께\n가족방에 부탁"], ["자녀", "판매처 3곳 비교 ·\n부모님 댁으로 주문"], ["제휴 판매처", "구매 성사 시\n판매 수수료 지급", true], ["재주문", "교체 시기 알림 ·\n다시 사면 수수료 반복", true]];
  const cw = 2.6, g = 0.58;
  items.forEach(([h, d, hot], i) => {
    const x = MX + i * (cw + g);
    card(s, x, TOP, cw, 1.95, { fill: hot ? PINK : WHITE, line: hot ? CORAL : undefined });
    T(s, h, x, TOP + 0.3, cw, 0.5, { size: 17, face: HV, align: "center", valign: "middle", color: hot ? RED : INK });
    T(s, d.split("\n"), x, TOP + 0.95, cw, 0.75, { size: 12, color: GRAY, align: "center", lsm: 1.4 });
    if (i < 3) arrow(s, x + cw + 0.08, TOP + 0.97, g - 0.16, CORAL);
  });
  grid(s, MX, TOP + 2.25, 9.3, [{ head: "수익원", w: 2.2 }, { head: "언제 생기나", w: 5.0, color: GRAY }, { head: "비중", w: 2.0 }],
    [["판매 수수료", "부탁한 물건의 첫 구매가 성사될 때", "[[주 수익]]"], ["반복 수수료", "소모품을 교체 시기에 다시 살 때", "반복"], ["마음 카드 · 선물", "가족에게 선물을 보낼 때", "보조 수익 후보"]], { rowH: 0.48, size: 12 });
  card(s, MX + 9.55, TOP + 2.25, CW - 9.55, 2.14, { fill: INK });
  T(s, ["광고주는", "수입원에서", "[[제외]]"], MX + 9.85, TOP + 2.25, CW - 10.15, 2.14, { size: 17, face: HV, color: WHITE, em: CORAL, valign: "middle", lsm: 1.3 });
  bar(s, "그래서", "판매처가 팔렸을 때만 내니, 우리도 [[부탁이 해결돼야]] 돈을 번다", 6.15, 0.68, { bigW: 1.5 });
}

// 26. 수익 추정
{
  const s = light(P2, L6, "수익 추정", "1만 가구 × 월 2건 × 3만 원 × 3% = 월 [[1,800만 원]]", N28[21]);
  const lw = 7.0;
  grid(s, MX, TOP, lw, [{ head: "이용 가구", w: 1.6 }, { head: "월 거래액", w: 1.5, color: GRAY }, { head: "월 수수료 매출", w: 1.9, bold: true }, { head: "연 수수료 매출", w: 1.9, color: GRAY }],
    [["1만 가구", "6억 원", "[[1,800만 원]]", "2억 1,600만 원"], ["5만 가구", "30억 원", "9,000만 원", "10억 8,000만 원"], ["10만 가구", "60억 원", "1억 8,000만 원", "21억 6,000만 원"]], { rowH: 0.62, size: 13, hl: [0] });
  card(s, MX, TOP + 2.95, lw, 2.4);
  T(s, "읽는 법", MX + 0.35, TOP + 3.15, lw - 0.7, 0.32, { size: 12.5, bold: true, color: CORAL });
  T(s, ["모든 입력은 가정 · 비용 차감 전 수수료 매출", "가구 수 외 조건은 그대로 둔 단순 확대", "부탁 2건이 모두 구매로 이어지는 낙관적 가정", "검증 값은 가구당 월 부탁 건수와 구매 전환율"], MX + 0.35, TOP + 3.55, lw - 0.7, 1.7, { size: 12, color: GRAY, lsm: 1.55 });
  const x = MX + lw + 0.25, w = CW - lw - 0.25;
  grid(s, x, TOP, w, [{ head: "입력", w: 1.6 }, { head: "값", w: 0.8, bold: true }, { head: "근거", w: 2.4, color: GRAY }],
    [["가구당 월 구매", "2건", "퍼소나 대리주문 월 2~3회"], ["건당 구매액", "3만 원", "생활용품 · 소모품 가정"], ["수수료율", "3%", "쿠팡 파트너스 기본 예시"], ["이용 가구", "1만", "시범 이후 목표 가정"]], { rowH: 0.52, size: 11.5 });
  card(s, x, TOP + 3.0, w, 2.35, { fill: PINK, line: CORAL });
  T(s, "주의할 숫자", x + 0.35, TOP + 3.2, w - 0.7, 0.32, { size: 12.5, bold: true, color: RED });
  T(s, ["부모님이 ‘필요한 물건 알리기’를", "1순위로 고른 비율 [[6.7%]]", "부탁 빈도가 낮으면 수수료 매출도 그만큼 감소"], x + 0.35, TOP + 3.6, w - 0.7, 1.5, { size: 12, lsm: 1.5 });
}

// 27. 비즈니스모델 캔버스
{
  const s = light(P2, L6, "비즈니스모델 캔버스", "가치는 가족이 받고, 돈은 [[제휴 판매처]]가 낸다", N28[22]);
  const gp = 0.15, c5 = (CW - gp * 4) / 5, hTop = 3.55, y0 = TOP;
  const box = (x, y, w, h, head, lines, hot) => {
    card(s, x, y, w, h, { fill: hot ? PINK : WHITE, line: hot ? CORAL : undefined });
    T(s, head, x + 0.22, y + 0.15, w - 0.44, 0.32, { size: 12, bold: true, color: hot ? RED : CORAL, valign: "middle" });
    T(s, lines, x + 0.22, y + 0.55, w - 0.44, h - 0.65, { size: 11, lsm: 1.4 });
  };
  const X = (i) => MX + i * (c5 + gp), half = (hTop - gp) / 2;
  box(X(0), y0, c5, hTop, "핵심 파트너", ["제휴 판매처", "(생활용품 · 소모품)", "클라우드 · 푸시 알림", "카드 콘텐츠"]);
  box(X(1), y0, c5, half, "핵심 활동", ["부탁 → 구매 연결", "교체 시기 알림"]);
  box(X(1), y0 + half + gp, c5, half, "핵심 자원", ["가족방 · 부탁 기록", "배송지 · 교체 주기"]);
  box(X(2), y0, c5, hTop, "가치 제안", ["부모님 · 버튼 하나로 답하고 사진으로 부탁", "자녀 · 같은 오늘을 보고 부탁을 한 번에 해결", "가족방 광고 0개"], true);
  box(X(3), y0, c5, half, "고객 관계", ["마음 카드 · 정기 질문 자동화로 매일 들르는 이유"]);
  box(X(3), y0 + half + gp, c5, half, "채널", ["카톡 초대 링크 원클릭 합류", "자녀 주도 확산"]);
  box(X(4), y0, c5, hTop, "고객 세그먼트", ["사용자 · 설치 도움이 필요한 부모님과 챙기는 자녀", "지불자 · 제휴 판매처"]);
  const yb = y0 + hTop + gp, hb = 1.35, hw = (CW - gp) / 2;
  box(MX, yb, hw, hb, "비용 구조 (금액은 시범 운영 후 산정)", ["서버 · 푸시 인프라 · 앱 개발 · 운영", "판매처 제휴 영업 · 부모님 설치 도움 고객 지원"]);
  box(MX + hw + gp, yb, hw, hb, "수익원", ["판매 수수료(주) · 재주문 수수료(반복) · 선물 · 마음 카드(보조)", "부모님 · 자녀는 무료, 광고 수익 없음"], true);
}

// 28. 리스크와 실행 로드맵
{
  const s = light(P2, L6, "리스크와 실행 로드맵", "가장 큰 경쟁자는 [[설치와 습관]]", N28[26]);
  grid(s, MX, TOP, CW, [{ head: "우려", w: 2.3 }, { head: "근거 숫자", w: 4.2, color: GRAY }, { head: "설계와 검증", w: 5.6 }],
    [["부모님 설치 · 가입", "혼자 설치 33.3% · 혼자 가입 20%", "자녀가 설치 · 초대, 부모님은 [[프로필 선택만]]"], ["기존 방식 선호", "부모님 걱정 1위 ‘기존 방식이 편함’ 46.7%", "카톡을 대신하지 않고 [[곁에 두는]] 가족방"], ["부탁 빈도", "부모님 ‘물건 알리기’ 1순위 6.7%", "시범 운영에서 [[월 부탁 건수]] 먼저 검증"], ["쇼핑 권유 부담", "내 상태를 아는 게 부담 13.3%", "부모 화면 광고 0개, 상품은 자녀 화면에만"], ["약 · 건강식품", "잘못 사면 위험이 큰 품목", "생필품 · 소모품부터, 의약품 제외"]], { rowH: 0.5, size: 11.5 });
  const st = [["만든다", "핵심 화면 작동", true], ["모은다", "가구당 월 부탁 건수"], ["연결한다", "부탁의 구매 전환율"], ["다시 산다", "재주문율"]];
  const cw = 2.7, g = 0.44, y0 = 5.55;
  T(s, "실행 로드맵 · 단계마다 확인할 숫자 하나", MX, y0 - 0.42, 6, 0.32, { size: 12, bold: true, color: CORAL });
  st.forEach(([t, m, hot], i) => {
    const x = MX + i * (cw + g);
    card(s, x, y0, cw, 0.9, { fill: hot ? CORAL : WHITE });
    T(s, t, x + 0.25, y0, 1.15, 0.9, { size: 14, face: HV, valign: "middle", color: hot ? WHITE : INK });
    T(s, m, x + 1.35, y0, cw - 1.45, 0.9, { size: 11, valign: "middle", color: hot ? WHITE : GRAY });
    if (i < 3) arrow(s, x + cw + 0.06, y0 + 0.45, g - 0.12, LG);
  });
}

// ======================================================================
pres.addSection({ title: P3 });

// 29. 시사점
{
  const s = light(P3, L7, "시사점", "두 모델을 나란히 놓고 얻은 [[세 가지]]", N28[27]);
  const L = [["01", "누가 돈을 내는지가 화면을 정한다", ["광고가 톡비즈 매출의 약 58%", "친구탭은 ‘머무는 화면’으로 기울었고", "이용자 반발에 6일 만에 복원 방침"]], ["02", "돈 버는 순간과 이용자의 목적을 맞춘다", ["판매처 수수료는 부탁이 해결될 때만 발생", "부탁이 늦어지면 수익도 0", "회사와 가족이 같은 방향으로 움직이는 구조"]], ["03", "무료 서비스에도 지불자는 있다", ["지불자를 고르는 것이 비즈니스모델 설계", "광고주 대신 판매처를 고른 대가는 거래 빈도", "부모님 ‘물건 알리기’ 1순위 6.7% · 시범 운영으로 검증"]]];
  const cw = (CW - 0.5) / 3;
  L.forEach(([n, h, ls], i) => {
    const x = MX + i * (cw + 0.25);
    card(s, x, TOP, cw, 4.15);
    T(s, n, x + 0.35, TOP + 0.3, 1, 0.45, { size: 20, face: HV, color: CORAL, valign: "middle" });
    T(s, h, x + 0.35, TOP + 0.9, cw - 0.7, 0.8, { size: 16, bold: true, lsm: 1.3 });
    hl(s, x + 0.35, TOP + 1.9, cw - 0.7, LINE);
    T(s, ls, x + 0.35, TOP + 2.1, cw - 0.7, 1.8, { size: 12, color: GRAY, lsm: 1.6 });
  });
  bar(s, "한 문장", "광고 모델은 이용자의 [[시간]]을 팔고, 거래 수수료 모델은 이용자의 [[해결]]을 판다", 5.85, 0.8, { bigW: 1.5, size: 14 });
}

// 30. 맺음
{
  const s = dark(P3, NT.closing);
  T(s, ["화면은", "돈 내는 사람을 [[닮는다]]"], MX + 0.3, 1.1, 6.6, 1.8, { size: 34, face: HV, color: WHITE, em: CORAL, lsm: 1.25, valign: "middle" });
  const st = (y, col, who, txt) => {
    rect(s, MX + 0.3, y, 0.06, 0.8, col);
    T(s, who, MX + 0.55, y, 6, 0.3, { size: 11, color: LG });
    T(s, txt, MX + 0.55, y + 0.32, 6.4, 0.48, { size: 15, bold: true, color: WHITE });
  };
  st(3.25, YEL, "카카오톡 친구탭", "광고주가 원하는 ‘머무는 화면’을 닮아 감");
  st(4.3, CORAL, "우리집 오늘", "엄마의 부탁이 ‘끝나는 화면’을 닮도록 설계");
  T(s, "누가 왜 돈을 내고, 그때 이용자가 하려던 일도 함께 해결되는가?", MX + 0.3, 5.4, 6.6, 0.6, { size: 13, bold: true, color: CORAL, lsm: 1.35 });
  const x = 7.7, w = W - MX - x;
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y: 1.25, w, h: 4.75, rectRadius: 0.14, fill: { color: PANEL }, line: { type: "none" }, shadow: SH() });
  T(s, "이어서 토론 · 30분", x + 0.4, 1.5, w - 0.8, 0.4, { size: 15, face: HV, color: WHITE, valign: "middle" });
  [["질문 소개", "2분"], ["소그룹 토의", "질문당 7분"], ["조별 공유", "6분"], ["정리 · Q&A", "8분"]].forEach(([a, b], i) => {
    const y = 2.2 + i * 0.85;
    s.addShape(pres.shapes.OVAL, { x: x + 0.4, y: y + 0.1, w: 0.45, h: 0.45, fill: { color: i === 1 ? CORAL : "444444" }, line: { type: "none" } });
    T(s, String(i + 1), x + 0.4, y + 0.1, 0.45, 0.45, { size: 12, bold: true, color: WHITE, align: "center", valign: "middle" });
    T(s, a, x + 1.05, y + 0.05, 2.5, 0.55, { size: 14, bold: true, color: WHITE, valign: "middle" });
    T(s, b, x + 3.3, y + 0.05, w - 3.7, 0.55, { size: 12, color: LG, align: "right", valign: "middle" });
  });
}

// ======================================================================
pres.addSection({ title: P4 });

// 31. 토론 진행
{
  const s = light(P4, "토론 · 30분", "토론 진행", "질문 2개 → [[소그룹 토의]] → 전체 공유", NT.d0);
  const st = [["01", "질문 소개", "발표조가 질문 2개와 생각할 재료 소개", "2분"], ["02", "소그룹 토의", "조별로 질문 하나씩 토의 · 기록자 1명", "질문당 7분"], ["03", "조별 공유", "조당 1분 · 핵심 한 문장 + 근거 숫자", "6분"], ["04", "정리 · Q&A", "발표조의 답과 남은 질문", "8분"]];
  const cw = (CW - 0.75) / 4;
  st.forEach(([n, h, d, t], i) => {
    const x = MX + i * (cw + 0.25), hot = i === 1;
    card(s, x, TOP, cw, 2.9, { fill: hot ? PINK : WHITE, line: hot ? CORAL : undefined });
    T(s, n, x + 0.35, TOP + 0.3, 1, 0.45, { size: 20, face: HV, color: CORAL, valign: "middle" });
    T(s, h, x + 0.35, TOP + 0.9, cw - 0.7, 0.45, { size: 17, bold: true, valign: "middle" });
    T(s, d, x + 0.35, TOP + 1.45, cw - 0.7, 0.8, { size: 12, color: GRAY, lsm: 1.4 });
    T(s, t, x + 0.35, TOP + 2.3, cw - 0.7, 0.4, { size: 13, bold: true, color: RED, valign: "middle" });
  });
  card(s, MX, TOP + 3.2, CW, 1.45);
  T(s, "토의 규칙", MX + 0.35, TOP + 3.4, 3, 0.32, { size: 12.5, bold: true, color: CORAL });
  T(s, ["정답보다 근거 · 발표에 나온 숫자를 인용해 주세요", "의견은 한 문장으로 · 반대 의견도 환영합니다"], MX + 0.35, TOP + 3.8, CW - 0.7, 0.75, { size: 12.5, color: GRAY, lsm: 1.5 });
  bar(s, "질문 1 · 2", "수수료만으로 운영이 될까? · 카카오가 가족방 거래를 택했다면?", 6.25, 0.7, { bigW: 1.7 });
}

// 32·33. 토론 질문
const qSlide = (key, num, q, mats, views) => {
  const s = light(P4, "토론 · 30분", `토론 질문 ${num}`, q.short, NT[key]);
  card(s, MX, TOP, CW, 1.45, { fill: INK });
  T(s, `Q${num}`, MX + 0.4, TOP, 1.0, 1.45, { size: 30, face: HV, color: CORAL, valign: "middle" });
  T(s, q.full, MX + 1.5, TOP, CW - 1.9, 1.45, { size: 17, bold: true, color: WHITE, valign: "middle", lsm: 1.35, em: CORAL });
  T(s, "생각할 재료", MX, TOP + 1.7, 4, 0.34, { size: 12.5, bold: true, color: CORAL });
  const cw = (CW - 0.5) / 3;
  mats.forEach(([b, d], i) => {
    const x = MX + i * (cw + 0.25);
    card(s, x, TOP + 2.1, cw, 1.6);
    T(s, b, x + 0.35, TOP + 2.25, cw - 0.7, 0.7, { size: 26, face: HV, valign: "middle", color: i === 0 ? RED : INK });
    T(s, d, x + 0.35, TOP + 2.95, cw - 0.7, 0.65, { size: 11.5, color: GRAY, lsm: 1.35 });
  });
  T(s, "토의 관점", MX, TOP + 3.95, 4, 0.34, { size: 12.5, bold: true, color: CORAL });
  views.forEach((v, i) => {
    const x = MX + i * (cw + 0.25);
    card(s, x, TOP + 4.35, cw, 0.8);
    T(s, v, x + 0.3, TOP + 4.35, cw - 0.6, 0.8, { size: 12.5, bold: true, valign: "middle" });
  });
};
qSlide("d1", 1, { short: "부탁이 드물어도 [[수수료만으로]] 될까?", full: "가족의 부탁이 생각보다 드물다면, 구매 연결 [[수수료만으로]] 운영이 가능할까?" },
  [["월 1,800만", "1만 가구 × 월 2건 × 3만 원 × 3% · 비용 차감 전 가정"], ["6.7%", "부모님이 ‘물건 알리기’를 1순위로 고른 비율 (n=15)"], ["월 2~3회", "퍼소나 박지현의 생활용품 대리주문 빈도"]],
  ["다른 수익원을 붙인다면 무엇?", "가구당 부탁 건수를 늘리려면?", "끝까지 무료로 둬야 할까?"]);
qSlide("d2", 2, { short: "카카오가 [[가족방 거래]]를 택했다면?", full: "카카오톡이 피드 대신 가족방의 부탁을 [[거래로 연결]]했다면, 경험과 매출은 어떻게 달랐을까?" },
  [["약 58%", "2025년 톡비즈 매출 중 광고형 비중"], ["+14%", "2025년 4분기 선물하기 거래액 (전년 동기 대비)"], ["6일", "친구탭 개편에서 복원 방침까지"]],
  ["광고 매출을 줄일 수 있었을까?", "카톡 안이라면 장점과 위험은?", "우리집 오늘은 카카오와 경쟁? 협력?"]);

// 34. 토론 정리
{
  const s = light(P4, "토론 · 30분", "토론 정리", "조별 의견과 [[우리 팀의 답]]", NT.d3);
  grid(s, MX, TOP, 7.4, [{ head: "조", w: 0.9 }, { head: "질문 1 의견", w: 3.2 }, { head: "질문 2 의견", w: 3.2 }],
    [["1조", "", ""], ["2조", "", ""], ["3조", "", ""], ["4조", "", ""], ["5조", "", ""]], { rowH: 0.78, size: 12 });
  const x = MX + 7.65, w = CW - 7.65;
  card(s, x, TOP, w, 4.9, { fill: INK });
  T(s, "우리 팀의 답", x + 0.4, TOP + 0.25, w - 0.8, 0.35, { size: 13, bold: true, color: CORAL });
  T(s, "Q1", x + 0.4, TOP + 0.8, 1, 0.35, { size: 15, face: HV, color: WHITE });
  T(s, ["부탁 빈도부터 검증", "부족하면 재주문 · 선물로 건수를 보완", "광고는 붙이지 않는다"], x + 0.4, TOP + 1.2, w - 0.8, 1.3, { size: 12.5, color: LINE, lsm: 1.5 });
  T(s, "Q2", x + 0.4, TOP + 2.65, 1, 0.35, { size: 15, face: HV, color: WHITE });
  T(s, ["카톡 안에서는 피드 광고와 충돌", "그래서 가족방을 분리해야 수수료 모델이 산다"], x + 0.4, TOP + 3.05, w - 0.8, 1.2, { size: 12.5, color: LINE, lsm: 1.5 });
}

// 35. 감사합니다
{
  const s = dark(P4, NT.thanks);
  T(s, "THANK YOU", 0, 2.55, W, 0.4, { size: 13, bold: true, color: CORAL, align: "center", valign: "middle" });
  T(s, "화면은 돈 내는 사람을 [[닮는다]]", 0, 3.05, W, 0.9, { size: 34, face: HV, color: WHITE, align: "center", valign: "middle", em: CORAL });
  T(s, "경청해 주셔서 감사합니다. 질의응답을 받겠습니다.", 0, 4.05, W, 0.4, { size: 14, color: LG, align: "center", valign: "middle" });
  rect(s, W / 2 - 0.35, 4.75, 0.7, 0.05, CORAL);
}

// ======================================================================
pres.addSection({ title: P5 });

// 36. 부록 · 수익 추정 민감도
{
  const s = light(P5, "부록", "수익 추정 민감도", "구매 전환율이 절반이면 월 [[900만 원]]", NT.x1);
  grid(s, MX, TOP, 8.2, [{ head: "구매 전환율", w: 2.6 }, { head: "수수료 2%", w: 1.8, align: "center" }, { head: "수수료 3%", w: 1.8, align: "center", headColor: RED }, { head: "수수료 5%", w: 1.8, align: "center" }],
    [["25%  (월 거래액 1.5억)", "300만", "450만", "750만"], ["50%  (월 거래액 3억)", "600만", "[[900만]]", "1,500만"], ["75%  (월 거래액 4.5억)", "900만", "1,350만", "2,250만"], ["100%  (월 거래액 6억)", "1,200만", "[[1,800만]]", "3,000만"]], { rowH: 0.72, size: 13, hl: [3] });
  const x = MX + 8.45, w = CW - 8.45;
  card(s, x, TOP, w, 3.6);
  T(s, "계산 조건", x + 0.35, TOP + 0.22, w - 0.7, 0.32, { size: 12.5, bold: true, color: CORAL });
  T(s, ["1만 가구 · 가구당 월 부탁 2건", "건당 3만 원 · 단위 월 수수료(원)", "본문 장표는 전환율 100% · 3%", "모두 가정, 비용 차감 전"], x + 0.35, TOP + 0.65, w - 0.7, 2.6, { size: 12, color: GRAY, lsm: 1.6 });
  bar(s, "첫 검증 지표", "숫자를 가장 크게 흔드는 것은 수수료율보다 [[구매 전환율]] · 시범 운영에서 먼저 측정", 5.6, 0.8, { bigW: 2.1 });
}

// 37. 부록 · 설문 상세
{
  const s = light(P5, "부록", "설문 상세", "자녀는 [[확인]], 부모님은 [[사진]]으로 들어온다", NT.x2);
  const lw = 6.6;
  card(s, MX, TOP, lw, 5.4);
  T(s, "가장 먼저 써 보고 싶은 기능 (%)", MX + 0.35, TOP + 0.22, lw - 0.7, 0.32, { size: 12.5, bold: true });
  T(s, "■ 자녀 n=19   ■ 부모님 n=15", MX + 0.35, TOP + 0.58, lw - 0.7, 0.28, { size: 10.5, color: LG });
  const data = [["일과 알림과 응답", 47.4, 33.3], ["가족 사진첩", 15.8, 40.0], ["필요한 물건 알리기", 21.1, 6.7], ["가족이 골라 준 영상", 5.3, 6.7], ["써 보고 싶은 기능 없음", 10.5, 13.3]];
  data.forEach(([l, a, b], i) => {
    const y = TOP + 1.05 + i * 0.85, bx = MX + 2.55, bw = 3.0;
    T(s, l, MX + 0.35, y, 2.2, 0.6, { size: 11.5, bold: true, valign: "middle" });
    rect(s, bx, y + 0.08, bw * a / 50, 0.18, INK); T(s, a.toFixed(1), bx + bw * a / 50 + 0.08, y + 0.02, 0.6, 0.28, { size: 10, color: GRAY, valign: "middle" });
    rect(s, bx, y + 0.34, bw * b / 50, 0.18, CORAL); T(s, b.toFixed(1), bx + bw * b / 50 + 0.08, y + 0.28, 0.6, 0.28, { size: 10, color: RED, valign: "middle" });
  });
  const x = MX + lw + 0.25, w = CW - lw - 0.25;
  grid(s, x, TOP, w, [{ head: "앱을 쓸 때 가장 큰 걱정", w: 3.5 }, { head: "비율", w: 1.0, align: "center" }],
    [["자녀 · 부모님의 설치 · 가입", "26.3%"], ["자녀 · 공유 범위 · 사생활", "26.3%"], ["자녀 · 기존 카톡과 중복", "26.3%"], ["부모님 · 기존 방식이 편함", "[[46.7%]]"], ["부모님 · 가입 · 설치가 어려움", "26.7%"], ["부모님 · 내 상태를 아는 게 부담", "13.3%"]], { rowH: 0.48, size: 11.5 });
  card(s, x, TOP + 3.75, w, 1.65);
  T(s, "부모님이 혼자 할 수 있다 (n=15)", x + 0.35, TOP + 3.92, w - 0.7, 0.32, { size: 12, bold: true, color: CORAL });
  T(s, "알림 열기 73.3% · 사진 보내기 66.7% · 새 앱 설치 33.3% · 앱 가입 20.0%", x + 0.35, TOP + 4.35, w - 0.7, 0.8, { size: 12, color: GRAY, lsm: 1.45 });
}

// 38. 부록 · 두 번째 퍼소나 쌍
{
  const s = light(P5, "부록", "퍼소나 2쌍", "능숙하지만 [[회의적인]] 아빠와 함께 챙기는 아들", NT.x3);
  const cw = (CW - 0.25) / 2;
  const person = (x, name, meta, tg, rows, quote) => {
    card(s, x, TOP, cw, 4.35);
    T(s, name, x + 0.35, TOP + 0.28, cw - 0.7, 0.5, { size: 19, face: HV, valign: "middle" });
    T(s, meta, x + 0.35, TOP + 0.8, cw - 0.7, 0.3, { size: 11, color: GRAY });
    pill(s, tg, x + 0.35, TOP + 1.22, 2.6, { fill: BG, color: INK, h: 0.34, size: 10.5 });
    rows.forEach(([k, v], i) => {
      const y = TOP + 1.8 + i * 0.62;
      T(s, k, x + 0.35, y, 1.1, 0.55, { size: 11.5, bold: true, color: CORAL, valign: "middle" });
      T(s, v, x + 1.45, y, cw - 1.8, 0.55, { size: 11.5, color: GRAY, valign: "middle" });
      if (i < rows.length - 1) hl(s, x + 0.35, y + 0.6, cw - 0.7, LINE);
    });
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: x + 0.3, y: TOP + 3.65, w: cw - 0.6, h: 0.55, rectRadius: 0.1, fill: { color: PINK }, line: { type: "none" } });
    T(s, quote, x + 0.5, TOP + 3.65, cw - 1.0, 0.55, { size: 12, bold: true, color: RED, valign: "middle" });
  };
  person(MX, "이성호 · 68세 아빠", "은퇴 · PC 매일 사용 · 카톡 능숙 · 앱 설치 혼자 가능", "능숙하지만 회의적인 부모님", [["특징", "여행 · 손주 사진은 먼저 보냄 · 검사 중엔 무음"], ["목표", "스스로 관리하는 일상 · 사진 · 소식 나누기"], ["불편", "감시받는 느낌이 싫음 · 전화 · 카톡이 이미 편함"]], "“병원 일정은 내가 챙겨요. 일일이 알리고 싶진 않아요”");
  person(MX + cw + 0.25, "이준호 · 41세 아들", "타지 근무 · 누나와 함께 아버지를 챙김", "함께 챙기는 가족", [["특징", "누나와 역할 분담이 불분명 · 사진 올리기 담당"], ["목표", "자율성을 존중하며 안부 확인 · 담당을 한 명으로"], ["불편", "중복 동행 · 정보 불일치 · 무음일 때 불안"]], "“누나가 이미 시간 뺀 줄 모르고 저도 반차를 냈어요”");
  bar(s, "이 가족의 장면", "검진 날 누나와 준호가 둘 다 반차 → [[형제 간 담당자 지정]] 기능의 근거", 6.0, 0.75, { bigW: 2.2 });
}

// 39. 부록 · Force at Work · 4C
{
  const s = light(P5, "부록", "Force at Work · 4C", "시장 진입 [[종합 4.0 / 5.0]] (팀 평가)", NT.x4);
  const lw = 6.2;
  grid(s, MX, TOP, lw, [{ head: "요인", w: 1.4 }, { head: "기회 · 위협 요약", w: 3.8, color: GRAY }, { head: "평가", w: 0.8, align: "center", bold: true }],
    [["경제", "대리주문 · 생활비 지원 확대 / 유료 결제 저항", "3.5"], ["사회 · 기술", "비동거 · 맞벌이 증가 / 디지털 역량 편차", "[[4.5]]"], ["정부 정책", "고령친화 산업 육성 / 개인정보 규제", "3.5"], ["의료 · 복지", "정기 진료 · 복약 관리 증가 / 의료법 제한", "4.0"], ["시장 · 고객", "확인 불안 · 사진 니즈 / 기존 습관 관성", "[[4.5]]"], ["경쟁", "가족 전용 앱 공백 / 대형 플랫폼 시니어 모드", "4.0"], ["채널", "카톡 링크 초대 / 앱스토어 인증 장벽", "3.8"]], { rowH: 0.62, size: 11.5 });
  const x = MX + lw + 0.25, w = CW - lw - 0.25, hw = (w - 0.2) / 2;
  const four = [["Customer Value", "손주 사진 영구 보관 · 3초 안부 · 형제 간 같은 일정 · 자율성 존중"], ["Cost", "정보 불일치로 반차 낭비 · 무응답 반복 통화 · 맥락 없는 부탁 재확인"], ["Convenience", "자녀 대리 설치 + 프로필 터치 · 큰 버튼 · 자동화 · 원탭 전화"], ["Communication", "채팅형 가족방 · 마음 카드 · 목적별 글쓰기 · 답 대기 표시"]];
  four.forEach(([h, d], i) => {
    const bx = x + (i % 2) * (hw + 0.2), by = TOP + Math.floor(i / 2) * 2.55;
    card(s, bx, by, hw, 2.35);
    T(s, h, bx + 0.3, by + 0.22, hw - 0.6, 0.32, { size: 13, bold: true, color: CORAL });
    T(s, d, bx + 0.3, by + 0.68, hw - 0.6, 1.5, { size: 11.5, color: GRAY, lsm: 1.5 });
  });
}

// 40. 참고문헌 (교수님 안내: 제출 PPT에 참고문헌 포함)
{
  const s = light(P5, "참고문헌", "참고문헌", "자료명을 누르면 [[원문]]이 열립니다", NT.ref);
  const groups = [
    ["기업 공식자료", [["카카오 · 2025년 4분기 및 연간 실적발표(IR)", "https://t1.kakaocdn.net/kakaocorp/admin/ir/results-announcement/5931.pdf"], ["카카오 · 2025년 2분기 실적 보도자료", "https://www.kakaocorp.com/page/detail/11651?lang=KOR"], ["카카오 · if(kakao)25 개편 발표", "https://www.kakaocorp.com/page/detail/11725"], ["카카오 · 2025년 4분기 실적 보도자료", "https://www.kakaocorp.com/page/detail/11931"]]],
    ["조사 · 학술", [["KT나스미디어 · 2025 NPR, 42쪽", "https://www.nasmedia.co.kr/wp-content/uploads/2025/05/2025_NPR_%EC%9A%94%EC%95%BD%EB%B3%B4%EA%B3%A0%EC%84%9C_f.pdf#page=42"], ["한국언론진흥재단 · 미디어 서베이 2025년 6호", "https://media.kpf.or.kr/web/media/main.do?dbComFileId=TR10158441"], ["Rochet & Tirole (2003) · Platform Competition in Two-Sided Markets", "https://doi.org/10.1162/154247603322493212"], ["팀 설문 · 가족 일상 공유 (자녀 19 · 부모님 15, 2026.11)", null]]],
    ["국내 보도", [["연합뉴스 · 개편 직후 앱마켓 리뷰 분석, 2025.09.28", "https://www.yna.co.kr/view/AKR20250926115300017"], ["한국일보 · 구글플레이 평점 보도, 2025.09.28", "https://www.hankookilbo.com/news/article/amp/A2025092813430005638"], ["연합뉴스 · 친구 목록 복원 방침, 2025.09.30", "https://www.yna.co.kr/amp/view/AKR20250930053051017"], ["이데일리 · 목록형 복원 업데이트, 2025.12.16", "https://www.edaily.co.kr/News/Read?mediaCodeNo=257&newsId=03227526642399176"]]],
    ["해외 선례 · 벤치마킹 · 팀 자료", [["Wikipedia · Instagram (July 2022 updates)", "https://en.wikipedia.org/wiki/Instagram"], ["Wikipedia · Snapchat (2017년 개편)", "https://en.wikipedia.org/wiki/Snapchat"], ["Amazon · Subscribe & Save 공식 안내", "https://www.aboutamazon.com/news/retail/how-you-can-save-time-and-money-with-amazon-subscribe-save"], ["쿠팡 파트너스 · 이용 가이드, 2025년 7월", "https://partners.coupangcdn.com/partners-guide/partners-guide-20250714121952.pdf#page=42"], ["팀 디지털제품기획 자료 · 시장환경 · 경쟁사 · STP · 퍼소나", null]]],
  ];
  const cw = (CW - 0.25) / 2;
  groups.forEach(([g, items], gi) => {
    const x = MX + (gi % 2) * (cw + 0.25), y = TOP + Math.floor(gi / 2) * 2.75;
    card(s, x, y, cw, 2.55);
    T(s, g, x + 0.35, y + 0.2, cw - 0.7, 0.32, { size: 12.5, bold: true, color: CORAL });
    items.forEach(([t, url], i) => T(s, t, x + 0.35, y + 0.62 + i * 0.37, cw - 0.7, 0.32, { size: 11, color: url ? RED : GRAY, link: url || undefined, valign: "middle" }));
  });
}

(async () => {
  await pres.writeFile({ fileName: OUT });
  await applyTheme(OUT, THEME);
  console.log("written", OUT);
})();
