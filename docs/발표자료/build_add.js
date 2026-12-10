// 추가 장표 8장 생성기 — 사용자가 직접 손본 발표자료에 끼워 넣을 장표만 만든다 (transplant.py로 이식)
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

const OUT = process.env.OUT || path.join(__dirname, "추가장표.pptx");
const IMG = (f) => path.join(__dirname, "images", f);
const NOTES = JSON.parse(fs.readFileSync(path.join(__dirname, "notes_add.json"), "utf8"));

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
// 새 장표 A~H (각 장은 별도 장표로 만든 뒤 transplant.py가 사용자 PPT의 정해진 위치에 넣는다)
const S2 = "대안 설계", S3 = "맺음";
pres.addSection({ title: S2 });
const card = (s, x, y, w, h, o = {}) => rect(s, x, y, w, h, { fill: o.fill || "FFFFFF", line: o.line || LINE, lineW: o.lineW, r: 0.08, ush: true, name: o.name });

// A. 시장 환경
{
  const s = body(S2, "A", { pill: S2, t: "시장 환경" });
  lead(s, "부모님은 [[이미 스마트폰]]을 쓰지만, 새 앱은 혼자 깔기 어려운 시장", MX, TOP, CW);
  const st = [["20.3", "%", "65세 이상 고령인구 비율", "초고령사회 진입 · 1,000만 명 돌파"], ["78.2", "%", "독거 · 부부 노인가구", "자녀와 따로 사는 독립 생활 가구"], ["91.4", "%", "6070 스마트폰 보유율", "메신저 · 사진 전송 중심의 모바일 일상"]];
  const cw = (CW - 0.6) / 3;
  st.forEach(([b, u, l, d], i) => {
    const x = MX + i * (cw + 0.3);
    card(s, x, 2.4, cw, 1.75, { name: `지표 ${l}` });
    s.addText([{ text: b, options: { fontSize: 32, fontFace: HEAVY, color: C.text1 } }, { text: " " + u, options: { fontSize: 16, fontFace: MED, color: C.text1 } }], { x: x + 0.3, y: 2.5, w: cw - 0.6, h: 0.75, margin: 0, valign: "middle", isTextBox: true });
    T(s, l, x + 0.3, 3.28, cw - 0.6, 0.3, { size: 12, bold: true });
    T(s, d, x + 0.3, 3.62, cw - 0.6, 0.3, { size: 10, color: GRAY });
  });
  card(s, MX, 4.4, CW, 1.85, { name: "활용 격차" });
  T(s, "스마트폰 보유 대비 실제 활용 격차", MX + 0.3, 4.52, 6, 0.3, { size: 11.5, bold: true, valign: "middle" });
  const bars = [["메신저 · 사진 전송", 88.0, C.accent1], ["생활 · 건강 관리 앱", 34.2, C.text1], ["혼자 회원가입 · 앱 설치", 21.5, C.accent6]];
  const bx = MX + 3.2, bw = 7.6;
  bars.forEach(([l, v, col], i) => {
    const y = 4.98 + i * 0.4;
    T(s, l, MX + 0.3, y, 2.8, 0.3, { size: 10.5, bold: true, valign: "middle" });
    rect(s, bx, y + 0.07, bw, 0.16, { fill: THEME.colors.lt2, r: 0.08 });
    rect(s, bx, y + 0.07, bw * v / 100, 0.16, { fill: col, r: 0.08, name: `막대 ${l}` });
    T(s, v.toFixed(1) + "%", bx + bw + 0.15, y, 0.9, 0.3, { size: 11, bold: true, valign: "middle", color: i === 0 ? C.accent2 : C.text1 });
  });
  callout(s, "메신저는 쓰지만 새 앱 설치는 21.5% → 설치 · 가입은 [[자녀가 대신]], 부모님은 고르기만", MX, 6.4, CW, 0.5, { size: 12 });
  s.addNotes(NOTES.A);
}

// B. 기회 요인
{
  const s = body(S2, "B", { pill: S2, t: "기회 요인" });
  lead(s, "설문 · FGI에서 찾은 불편을 [[서비스 아이디어]]로 바꾼 표", MX, TOP, CW);
  table(s, ["고객 인사이트", "기회 요인", "서비스 아이디어"], [
    ["사진 기반 재방문 동기", "단톡방에서 묻히던 가족 사진을 모아 보는 경험", "채팅형 가족방 + 사진 모아보기"],
    ["온보딩 · 가입 장벽 해소", "자녀가 초기 설정, 부모님은 바로 들어오는 구조", "‘오늘은 누구세요?’ 프로필 원터치 시작"],
    ["무응답 불안 · 통화 부담", "버튼 응답과 미응답 표시로 심리적 안심", "먹었어요 / 아직이요 / 이따 3초 응답"],
    ["자율성 존중 · 감시 탈피", "선택적 공유와 감성 메시지 결합", "응답 공유 범위 선택 + 마음 카드 11종"],
    ["형제 간 일정 · 역할 불일치", "같은 일정을 모두 보고 담당자 명시", "가족 달력 + ‘제가 갈게요’ 담당 표시"],
    ["[[맥락이 살아 있는 대리구매 부탁]]", "부모님의 사진 부탁과 자녀의 구매를 한 흐름으로", "[[사진 · 글 부탁 카드 + 상품 확인 · 완료 알림]]"],
  ], MX, TOP + 0.6, [3.2, 4.6, 4.33], { rowH: 0.5, size: 11, tintRows: [5] });
  callout(s, "여섯 번째 기회 = [[수익 모델의 출발점]] · 부탁이 구매로 이어지는 순간에 판매 수수료", MX, 6.2, CW, 0.6, { size: 12 });
  s.addNotes(NOTES.B);
}

// C. 타깃과 포지셔닝
{
  const s = body(S2, "C", { pill: S2, t: "타깃과 포지셔닝" });
  lead(s, "우선 타깃은 [[설치 도움이 필요한 부모님]]과 그 부모님을 챙기는 자녀", MX, TOP, CW);
  table(s, ["부모님 숙련도 \\ 자녀 케어 유형", "전담 케어형 (외동 · 주담당 자녀)", "형제 분담형 (다자녀 공동 케어)"], [
    ["설치 도움 필요형\n60대 후반~70대", "[[★ 우선 타깃 1]]\n자녀 대리 설치 + 손주 사진 + 큰 버튼 3초 응답", "[[★ 우선 타깃 2]]\n같은 진료 일정 공유 + 형제 간 담당자 분담"],
    ["디지털 능숙 · 회의형\n60대 은퇴 · PC/카톡 능숙", "보조 타깃 1\n감시감 없이, 부모님이 공유 범위 직접 설정", "보조 타깃 2\n검진일 중복 반차 방지, 자율적 사진 · 안부"],
  ], MX, TOP + 0.6, [3.1, 4.5, 4.53], { rowH: 0.78, size: 11, tintRows: [0] });
  block(s, MX, 5.2, 6.4, "비즈니스모델에서의 역할", ["부모님 · 자녀는 무료 사용자, 구매 결정은 자녀", "돈을 내는 고객은 제휴 판매처 (구매 성사 시 수수료)", "우선 타깃 1 · 2는 대리주문이 가장 잦은 가족"]);
  rect(s, 7.35, 5.2, W - MX - 7.35, 1.45, { fill: C.text1, ush: true, name: "포지셔닝" });
  T(s, "포지셔닝", 7.6, 5.3, 3, 0.28, { size: 10, bold: true, color: C.accent1 });
  T(s, ["“따로 사는 부모님과 성인 자녀를 위한,", "[[카톡 옆에서]] 같은 오늘을 맞추는 가족 전용 안부 앱”"], 7.6, 5.6, W - MX - 7.85, 0.6, { size: 12, bold: true, color: C.background1, em: C.accent1, lsm: 1.35 });
  T(s, "감시 ✕ → 존중 ○   ·   전화 압박 ✕ → 3초 응답 ○", 7.6, 6.25, W - MX - 7.85, 0.28, { size: 10, color: C.accent5 });
  s.addNotes(NOTES.C);
}

// D. 서비스와 핵심 기능
{
  const s = body(S2, "D", { pill: S2, t: "서비스와 핵심 기능" });
  lead(s, "카톡을 대신하지 않고 [[곁에 두는]] 가족 전용 앱의 6가지 기능", MX, TOP, 8.6);
  const fs6 = [["01 가족방", "카톡처럼 익숙한 채팅형 피드에 사진 · 소식 · 질문 카드", "근거 · 기존 방식 선호 46.7%"],
    ["02 물어보기 · 버튼 응답", "약 · 식사 프리셋 질문, 먹었어요 / 아직이요 / 이따", "근거 · 자녀 1순위 기능 47.4%"],
    ["03 마음 카드", "11종 카드에 한 줄 메시지를 담아 안부를 따뜻하게", "근거 · 부모님 1순위 사진첩 40%"],
    ["04 자동화", "아침 · 저녁 약, 점심, 물, 잘 자요 인사를 정한 시간에", "근거 · 무응답 시 재전화 36.8%"],
    ["05 소식 올리기 · 부탁", "그냥 소식 · 일정 제안 · [[가족에게 부탁]] 중 골라 올리기", "근거 · 사진 부탁 33.3% · [[수익 연결]]"],
    ["06 가족 달력 · 담당", "같은 일정을 모두 보고 ‘제가 갈게요’로 담당 표시", "근거 · 정보 불일치 · 중복 반차"]];
  const cw = 2.72, ch = 1.62, g = 0.22;
  fs6.forEach(([h, d, r], i) => {
    const x = MX + (i % 3) * (cw + g), y = 2.4 + Math.floor(i / 3) * (ch + g), hot = i === 4;
    card(s, x, y, cw, ch, { fill: hot ? THEME.colors.accent3 : "FFFFFF", line: hot ? C.accent1 : LINE, lineW: hot ? 1.25 : 0.75, name: `기능 ${h}` });
    T(s, h, x + 0.2, y + 0.15, cw - 0.4, 0.32, { size: 12, bold: true, color: C.accent2, valign: "middle" });
    T(s, d, x + 0.2, y + 0.52, cw - 0.4, 0.62, { size: 10, color: C.text1, lsm: 1.35 });
    T(s, r, x + 0.2, y + 1.2, cw - 0.4, 0.3, { size: 9, color: C.accent6, valign: "middle" });
  });
  const pr = [["가볍게", "묻고 답하는 데 3초"], ["익숙하게", "카톡처럼, 카톡과 함께"], ["존중하며", "감시가 아닌 안부"]];
  pr.forEach(([a, b], i) => {
    const x = MX + i * (cw + g);
    rect(s, x, 5.95, cw, 0.5, { fill: C.text1, r: 0.25, ush: true, name: `원칙 ${a}` });
    T(s, [`${a}  ·  [[${b}]]`], x, 5.95, cw, 0.5, { size: 10.5, bold: true, color: C.background1, align: "center", valign: "middle", em: C.accent1 });
  });
  phone(s, "app2_post_request.png", 9.9, 2.15, 4.1, "소식 올리기 · 가족에게 부탁", { label: "소식 올리기 → 가족에게 부탁" });
  s.addNotes(NOTES.D);
}

// E. 경쟁 구도
{
  const s = body(S2, "E", { pill: S2, t: "경쟁 구도" });
  lead(s, "직접 경쟁자는 드물지만, 가장 큰 상대는 [[카톡 · 전화의 관성]]", MX, TOP, CW);
  table(s, ["5 Forces", "주요 대상", "위협", "대응 전략"], [
    ["기존 경쟁", "패밀리앨범, 타임트리, 실버케어 앱", "낮음", "자녀 – 부모 양방향 케어 특화 서비스 부재 → 먼저 자리 잡기"],
    ["신규 진입자", "메신저 플랫폼, 헬스케어 스타트업", "중간", "부모 – 자녀 짝 온보딩과 마음 카드로 이탈 방지"],
    ["대체재", "카카오톡 단톡방, 전화, 냉장고 달력", "[[높음 (관성)]]", "카톡을 대체하지 않고 [[옆에서]] 정보 불일치 · 답 대기만 해결"],
    ["공급자", "클라우드, 푸시 알림, 커머스 제휴사", "낮음", "범용 인프라 사용, 판매처는 여러 곳과 제휴"],
    ["구매자", "결정하는 자녀 & 쓰는 부모님", "중간", "사진 · 일정 기록이 쌓일수록 다른 서비스로 옮기기 어려움"],
  ], MX, TOP + 0.6, [1.6, 3.4, 1.4, 5.73], { rowH: 0.46, size: 10.5, tintRows: [2] });
  const sub = [["카카오톡 단톡방", "손주 사진 · 진료 시간 · 생필품 부탁이 대화에 밀려 다시 찾기 어려움"], ["음성 전화", "동시에 받아야 하는 부담, 형제마다 따로 통화해 일정 불일치"], ["공유 캘린더 · 돌봄 앱", "가입 절차와 감시감 · 부모님 실사용 0%"]];
  const cw = (CW - 0.6) / 3;
  sub.forEach(([h, d], i) => {
    const x = MX + i * (cw + 0.3);
    card(s, x, 5.45, cw, 1.15, { name: `대체재 ${h}` });
    T(s, h, x + 0.2, 5.55, cw - 0.4, 0.3, { size: 11.5, bold: true, valign: "middle" });
    T(s, d, x + 0.2, 5.9, cw - 0.4, 0.6, { size: 10, color: GRAY, lsm: 1.35 });
  });
  s.addNotes(NOTES.E);
}

// G. 비즈니스모델 캔버스
{
  const s = body(S2, "G", { pill: S2, t: "비즈니스모델 캔버스" });
  lead(s, "가치는 가족이 받고, 돈은 [[제휴 판매처]]가 내는 구조", MX, TOP, CW);
  const c5 = (CW - 0.4) / 5, y0 = 2.35, hTop = 3.3, gp = 0.1;
  const box = (x, y, w, h, head, lines, hot) => {
    card(s, x, y, w, h, { fill: hot ? THEME.colors.accent3 : "FFFFFF", line: hot ? C.accent1 : LINE, lineW: hot ? 1.25 : 0.75, name: `캔버스 ${head}` });
    T(s, head, x + 0.15, y + 0.1, w - 0.3, 0.28, { size: 10.5, bold: true, color: hot ? C.accent2 : C.text1, valign: "middle" });
    T(s, lines, x + 0.15, y + 0.42, w - 0.3, h - 0.5, { size: 9.5, color: C.text1, lsm: 1.35 });
  };
  const X = (i) => MX + i * (c5 + gp);
  box(X(0), y0, c5, hTop, "핵심 파트너", ["제휴 판매처", "(생활용품 · 소모품)", "클라우드 · 푸시 알림", "카드 콘텐츠"]);
  box(X(1), y0, c5, (hTop - gp) / 2, "핵심 활동", ["부탁 → 구매 연결", "교체 시기 알림"]);
  box(X(1), y0 + (hTop + gp) / 2, c5, (hTop - gp) / 2, "핵심 자원", ["가족방 · 부탁 기록", "부모님 배송지 · 교체 주기"]);
  box(X(2), y0, c5, hTop, "가치 제안", ["부모님 · 버튼 하나로 답하고 사진으로 부탁", "자녀 · 같은 오늘을 보고 부탁을 한 번에 해결", "가족방 광고 0개"], true);
  box(X(3), y0, c5, (hTop - gp) / 2, "고객 관계", ["마음 카드 · 정기 질문 자동화로 매일 들르는 이유"]);
  box(X(4 - 1), y0 + (hTop + gp) / 2, c5, (hTop - gp) / 2, "채널", ["카톡 초대 링크 원클릭 합류", "자녀 주도 확산 (형제 · 배우자)"]);
  box(X(4), y0, c5, hTop, "고객 세그먼트", ["사용자 · 설치 도움이 필요한 부모님과 챙기는 자녀 (우선 타깃 1 · 2)", "지불자 · 제휴 판매처"]);
  const yb = y0 + hTop + gp, hb = 1.15, half = (CW - gp) / 2;
  box(MX, yb, half, hb, "비용 구조 (항목만 · 금액은 시범 운영 후 산정)", ["서버 · 푸시 인프라 · 앱 개발 · 운영", "판매처 제휴 영업 · 부모님 설치 도움 고객 지원"]);
  box(MX + half + gp, yb, half, hb, "수익원", ["판매 수수료(주) · 재주문 수수료(반복) · 선물 · 마음 카드(보조)", "부모님 · 자녀는 무료, 광고 수익 없음"], true);
  s.addNotes(NOTES.G);
}

// F. 기회지수
{
  const s = body(S2, "F", { pill: S2, t: "기회지수" });
  lead(s, "경쟁 서비스가 약한 곳이 기회 · 기회지수 = 5.0 − [[경쟁 평균 점수]]", MX, TOP, CW);
  table(s, ["평가 항목", "핵심 기준", "경쟁 평균", "기회지수"], [
    ["원터치 안부 · 답 대기", "3초 버튼 응답과 미응답 상태 표시", "1.8", "[[3.2]]"],
    ["형제 간 담당자 지정", "병원 동행 · 대리구매 중복 방지 역할 분담", "2.0", "[[3.0]]"],
    ["무가입 시니어 온보딩", "자녀 초대 링크 + 프로필 선택 즉시 시작", "2.2", "[[2.8]]"],
    ["맥락 기반 사진 부탁", "사진 · 설명 첨부 요청과 구매 완료 공유", "2.5", "2.5"],
    ["가족 사진 · 소식 피드", "채팅형 타임라인과 지난 사진 모아보기", "3.8", "1.2"],
  ], MX, TOP + 0.6, [2.6, 3.9, 1.1, 1.1], { rowH: 0.52, size: 11, tintRows: [0, 1, 2] });
  const x = 9.65, w = W - MX - x;
  card(s, x, TOP + 0.6, w, 3.1, { name: "집중 공략" });
  T(s, "집중 공략", x + 0.25, TOP + 0.75, w - 0.5, 0.28, { size: 10.5, bold: true, color: C.accent2 });
  T(s, ["기회지수 2.8 이상", "3대 공백"], x + 0.25, TOP + 1.1, w - 0.5, 0.7, { size: 15, face: HEAVY, lsm: 1.25 });
  T(s, ["원터치 안부 3.2", "형제 담당 표시 3.0", "무가입 온보딩 2.8", "사진 피드는 기본 수준만"], x + 0.25, TOP + 1.95, w - 0.5, 1.2, { size: 10.5, color: GRAY, lsm: 1.5 });
  callout(s, "맥락 기반 사진 부탁(2.5) = 판매 수수료로 이어지는 [[수익의 입구]] · 점수는 13개 서비스 공개 자료 기준 팀 평가", MX, 5.75, CW, 0.6, { size: 11.5 });
  s.addNotes(NOTES.F);
}

// H. 시사점
pres.addSection({ title: S3 });
{
  const s = body(S3, "H", { pill: S3, t: "시사점" });
  lead(s, "두 모델을 나란히 놓고 얻은 세 가지", MX, TOP, CW);
  const L = [["01", "누가 돈을 내는지가 화면을 정한다", ["광고가 톡비즈 매출의 약 58%", "친구탭은 ‘머무는 화면’으로 기울었고", "이용자 반발에 6일 만에 복원 방침"]],
    ["02", "돈 버는 순간과 이용자의 목적을 맞춘다", ["판매처 수수료는 부탁이 해결될 때만 발생", "부탁이 늦어지면 수익도 0", "회사와 가족이 같은 방향으로 움직이는 구조"]],
    ["03", "무료 서비스에도 지불자는 있다", ["지불자를 고르는 것이 비즈니스모델 설계", "광고주 대신 판매처를 고른 대가는 거래 빈도", "부모님 ‘물건 알리기’ 1순위 6.7% · 시범 운영으로 검증"]]];
  const cw = (CW - 0.6) / 3;
  L.forEach(([n, h, ls], i) => {
    const x = MX + i * (cw + 0.3);
    card(s, x, 2.4, cw, 3.15, { name: `시사점 ${n}` });
    T(s, n, x + 0.3, 2.6, 1, 0.4, { size: 18, face: HEAVY, color: C.accent1, valign: "middle" });
    T(s, h, x + 0.3, 3.05, cw - 0.6, 0.65, { size: 14, bold: true, lsm: 1.3 });
    T(s, ls, x + 0.3, 3.85, cw - 0.6, 1.4, { size: 10.5, color: GRAY, lsm: 1.5 });
  });
  callout(s, "광고 모델은 이용자의 [[시간]]을 팔고, 거래 수수료 모델은 이용자의 [[해결]]을 판다", MX, 5.85, CW, 0.65, { size: 13 });
  s.addNotes(NOTES.H);
}

(async () => {
  await pres.writeFile({ fileName: OUT });
  await applyTheme(OUT, THEME);
  console.log("written", OUT);
})();
