// 추가 장표 12장 생성기(4차) — 교수님 필수 장표: FAW 환경 분석 · 포토다이어리 · FGD/FGI 요약 · 페르소나 · 고객여정 맵 · 컨셉리포트 · 여정별 시제품 6장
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

const OUT = process.env.OUT || path.join(__dirname, "추가장표4.pptx");
const IMG = (f) => path.join(__dirname, "images", f);
const NOTES = JSON.parse(fs.readFileSync(path.join(__dirname, "notes_add4.json"), "utf8"));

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
  "qr_prototype.png": [1000, 1000], "app2_logo.png": [550, 445],
  ...Object.fromEntries([1,2,3,4,5,6].map((i) => [`diary_${i}.png`, [800, 800]])),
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


// ======================================================================
// 공통 도우미 (4차)
const R = "고객 조사", D = "대안 설계";
function seg(s, x1, y1, x2, y2, color, pt) {
  s.addShape(pres.shapes.LINE, { x: x1, y: Math.min(y1, y2), w: x2 - x1, h: Math.abs(y2 - y1) || 0.001, flipV: y2 < y1, line: { color: color || OURS, width: pt || 2 } });
}
function dot(s, x, y, r, fill) { s.addShape(pres.shapes.OVAL, { x: x - r, y: y - r, w: r * 2, h: r * 2, fill: { color: fill || OURS }, line: { color: "FFFFFF", width: 1.5 } }); }
function avatar(s, ch, x, y, d, fill) {
  s.addShape(pres.shapes.OVAL, { x, y, w: d, h: d, fill: { color: fill || OURS }, line: { type: "none" } });
  T(s, ch, x, y, d, d, { size: d * 22, bold: true, color: C.background1, align: "center", valign: "middle" });
}

// R1. 환경 분석 (FAW)
{
  const s = body(R, "R1", { pill: R, t: "환경 분석 · FAW" });
  lead(s, "구조적 수요는 강하고, [[카톡을 대체하지 않는 보완재]] 자리는 비어 있음", MX, TOP, CW);
  const rows = [
    ["경제", "실버 · 에이지테크 시장 연 12% 성장\n자녀 세대 대리주문 · 생활비 지원 확대", "경기 둔화로 유료 구독 결제 저항\n무료 메신저 대비 지불 의사 낮음", "커머스 연계 수익으로 무료 진입 장벽 해소", "3.5"],
    ["사회 · 기술", "비동거 가족 증가 · 맞벌이 보편화\n푸시 알림 · 원터치 UX 기술 성숙", "고령층 디지털 활용 역량 편차\n사생활 노출 · 감시 인식 우려", "초고령화 · 핵가족화가 구조적 수요 형성", "[[4.5]]"],
    ["정부 정책", "디지털 포용 · 고령친화 산업 육성\n지역사회 통합돌봄 정책 확대", "가족 건강 · 일정 데이터 개인정보 규제\n공공 돌봄 앱과 역할 중복 가능성", "정책 지원이 규제 부담을 상회", "3.5"],
    ["의료 · 복지", "만성질환 정기 진료 · 복약 관리 증가\n비대면 건강 확인 수요 급증", "의료법상 진단 · 처방 기능 제한\n병원 예약 연동 표준 부재", "의료 행위가 아닌 일상 · 복약 알림 특화", "4.0"],
    ["시장 · 고객", "자녀의 확인 불안 · 부모님의 사진 니즈\n1회 응답 · 일정 동기화 잠재 수요", "전화 · 카톡 습관의 강한 관성\n초기 가입 · 설치 과정의 이탈 위험", "자녀 대리 설치 · 프로필 선택으로 관성 극복", "[[4.5]]"],
    ["경쟁", "세대 통합형 가족 소통 앱 공백\n기존 앱은 감시형 · 육아형에 편중", "카카오톡 톡캘린더 · 알림 기능 확장\n대형 플랫폼의 시니어 모드 도입", "카톡 옆 보완재 포지션으로 빈자리 확보", "4.0"],
    ["채널", "카톡 초대 링크로 가족방 합류\n자녀 주도 확산 (형제 · 배우자 초대)", "부모님 앱스토어 검색 · 인증 장벽\n알림 차단 시 재방문 급락", "초대 링크 + 마음 카드 푸시로 재방문", "3.8"],
  ];
  table(s, ["요인", "기회 (Opportunity)", "위협 (Threat)", "영향", "평가"], rows, MX, 2.32, [1.3, 3.55, 3.55, 2.88, 0.85], { rowH: 0.5, size: 9, tintRows: [1, 4] });
  callout(s, "종합 [[4.0 / 5.0]] · 사회 · 기술과 시장 · 고객 요인이 가장 강함 → 기존 카톡의 한계(정보 유실 · 무응답 불안)를 보완하는 가족 전용 앱의 진입 적기", MX, 6.3, CW, 0.6, { size: 11.5 });
}

// R2. 포토다이어리
{
  const s = body(R, "R2", { pill: R, t: "포토다이어리 요약" });
  lead(s, "자녀 · 부모님의 하루를 [[사진 일기]]로 따라가 본 가족 연락의 장면", MX, TOP, 9.2);
  T(s, "설문 · FGI 응답을 바탕으로 재구성한 예시 기록", MX + 9.3, TOP, CW - 9.3, 0.4, { size: 9, color: C.accent6, align: "right", valign: "middle" });
  const items = [
    ["1", "연결 · 가입", "지현 · 일요일 오후", "비밀번호가 또 틀렸대요 결국 주말에 가서 깔아 드림", "막막함"],
    ["2", "일정 공유", "엄마 · 냉장고 달력", "달력엔 11시 동생은 10시로 알고 있었다", "불확실"],
    ["3", "확인 · 응답", "지현 · 오전 10시 42분", "전화 두 번 안 받으셔서 동생한테까지 전화", "불안"],
    ["4", "담당 정하기", "가족 단톡방 · 밤 9시", "둘 다 반차를 냈다 엄마는 한 사람만 오라고", "혼란"],
    ["5", "부탁 · 구매", "엄마 → 지현 · 오전 8시", "세제 사진만 와서 용량을 다시 물어봤다", "번거로움"],
    ["6", "사진 · 일상", "엄마 · 단톡방 사진함", "운동회 사진은 못 찾고 꽃 사진은 반가웠다", "반가움"],
  ];
  const g = 0.14, cw = (CW - g * 5) / 6, y0 = 2.38;
  items.forEach(([n, st, who, cap, feel], i) => {
    const x = MX + i * (cw + g), last = i === 5;
    card(s, x, y0, cw, 3.72, { name: `사진 일기 ${n}` });
    pill(s, `${n}  ${st}`, x + 0.12, y0 + 0.12, cw - 0.24, { h: 0.3, size: 9, fill: last ? C.accent1 : C.text1 });
    s.addImage({ path: IMG(`diary_${n}.png`), x: x + 0.12, y: y0 + 0.52, w: cw - 0.24, h: cw - 0.24, altText: `사진 일기 ${n} ${st} 예시 장면` });
    const ty = y0 + 0.52 + cw - 0.24 + 0.1;
    T(s, who, x + 0.14, ty, cw - 0.28, 0.24, { size: 8, color: C.accent6, valign: "middle" });
    T(s, `“${cap}”`, x + 0.14, ty + 0.26, cw - 0.28, 0.62, { size: 9.5, bold: true, lsm: 1.25 });
    T(s, feel, x + 0.14, y0 + 3.72 - 0.34, cw - 0.28, 0.24, { size: 9, bold: true, color: last ? C.accent2 : C.text2, valign: "middle" });
  });
  callout(s, "기록에서 보인 것 · 정보는 [[여러 곳에 흩어지고]], 확인은 결국 [[다시 전화]]로 돌아감", MX, 6.27, CW, 0.62, { size: 12.5 });
}

// R3. FGD · FGI 요약
{
  const s = body(R, "R3", { pill: R, t: "FGD · FGI 요약" });
  lead(s, "체면이 끼면 본심이 숨는 주제라 [[개별 심층면접(FGI)]] + 부모님 · 자녀 분리 설문으로 진행", MX, TOP, CW);
  const lw = 3.75, y0 = 2.38;
  card(s, MX, y0, lw, 4.5, { name: "조사 개요" });
  T(s, "조사 개요", MX + 0.22, y0 + 0.15, lw - 0.44, 0.3, { size: 11.5, bold: true, valign: "middle" });
  const hw = (lw - 0.44 - 0.12) / 2;
  [["19명", "자녀 설문 · FGI", C.accent2], ["15명", "부모님 설문 · FGI", C.text1]].forEach(([b, l, c], i) => {
    const x = MX + 0.22 + i * (hw + 0.12);
    rect(s, x, y0 + 0.55, hw, 0.95, { fill: THEME.colors.lt2, r: 0.06 });
    T(s, b, x, y0 + 0.6, hw, 0.5, { size: 22, face: HEAVY, color: c, align: "center", valign: "middle" });
    T(s, l, x, y0 + 1.1, hw, 0.3, { size: 9, color: GRAY, align: "center", valign: "middle" });
  });
  T(s, ["[[기간]]  2026.11.22 ~ 11.30", "[[방식]]  온라인 분리 설문 + 개별 FGI", "[[측정]]  일정 공유 수단 · 무응답 대처 · 희망 기능 · 우려 요인 · 디지털 친숙도"], MX + 0.22, y0 + 1.65, lw - 0.44, 1.2, { size: 9.5, lsm: 1.4, em: C.text1 });
  hline(s, MX + 0.22, y0 + 2.92, lw - 0.44);
  T(s, "FGD 대신 FGI를 고른 이유", MX + 0.22, y0 + 3.02, lw - 0.44, 0.28, { size: 10, bold: true, color: C.accent2, valign: "middle" });
  T(s, "부양 갈등 · 연락 빈도 · 감시 부담은 여럿이 모이면 체면 때문에 왜곡되기 쉬움 → 한 사람씩 듣고, 짝지은 가족 10쌍을 교차 확인 (9쌍이 같은 방향)", MX + 0.22, y0 + 3.32, lw - 0.44, 1.05, { size: 9.5, color: GRAY, lsm: 1.35 });
  const rx = MX + lw + 0.25, rw = W - MX - rx, g = 0.15, fw = (rw - g * 2) / 3, fh = 1.22;
  const F = [
    ["사진이 부모님을 부른다", "부모님 1순위 기능 사진첩 40% · 사진 다시 찾아봄 66.7%"],
    ["설치는 자녀가 대신", "혼자 앱 설치 33.3% · 혼자 가입 20%"],
    ["능숙할수록 회의적", "혼자 설치 가능한 부모님의 버튼 응답 의향 0/5"],
    ["카톡을 대체하지 않는다", "달력 · 알림 앱 0% · 부모님 걱정 1위 ‘기존 방식’ 46.7%"],
    ["진짜 문제는 정보 불일치", "형제마다 다른 진료 시간 · 검진에 중복 반차"],
    ["부탁은 사진으로", "상품 골라 보내기 0% · 사진 보내기 33.3%"],
  ];
  F.forEach(([h, d], i) => {
    const x = rx + (i % 3) * (fw + g), y = y0 + Math.floor(i / 3) * (fh + g);
    card(s, x, y, fw, fh, { name: `발견 ${i + 1}`, fill: i === 4 ? PINK : "FFFFFF", line: i === 4 ? C.accent1 : undefined });
    T(s, `0${i + 1}`, x + 0.18, y + 0.12, 0.5, 0.26, { size: 10, face: HEAVY, color: C.accent1, valign: "middle" });
    T(s, h, x + 0.18, y + 0.4, fw - 0.36, 0.3, { size: 11.5, bold: true, valign: "middle" });
    T(s, d, x + 0.18, y + 0.74, fw - 0.36, 0.42, { size: 9, color: GRAY, lsm: 1.25 });
  });
  const qy = y0 + 2 * (fh + g) + 0.05;
  T(s, "대표 응답", rx, qy, 2, 0.26, { size: 10, bold: true, valign: "middle" });
  [["진료 시간이 바뀌었는데 형제마다 다른 시간으로 알고 있어요", "자녀"], ["검사 중 무음이면 자녀는 불안해서 다시 전화하게 돼요", "자녀"], ["손주 사진도, 세제 사진 부탁도 다시 찾기 어려워요", "부모님"]].forEach(([q, w], i) => {
    const x = rx + i * (fw + g), y = qy + 0.32;
    rect(s, x, y, fw, 1.12, { fill: PINK, r: 0.06, name: `대표 응답 ${i + 1}` });
    T(s, `“${q}”`, x + 0.18, y + 0.1, fw - 0.36, 0.7, { size: 10, bold: true, color: C.accent2, lsm: 1.3, valign: "middle" });
    T(s, `— ${w}`, x + 0.18, y + 0.8, fw - 0.36, 0.24, { size: 8.5, color: GRAY, align: "right", valign: "middle" });
  });
}

// R4. 페르소나
{
  const s = body(R, "R4", { pill: R, t: "페르소나" });
  lead(s, "혼자 사는 엄마와, [[월 2~3회 대리주문]]하는 딸 · 함께 챙기는 두 번째 가족", MX, TOP, CW);
  const y0 = 2.35, pw = 4.6, g = 0.2;
  const P = [
    { ch: "엄", fill: C.accent1, name: "김정희 · 72세 엄마", tag: "사진으로 들어오는 부모님", prof: "혼자 거주 · PC 거의 안 씀 · 카톡 사진 보내기는 혼자",
      rows: [["특징", ["알림 열기 · 사진 보내기는 혼자 함", "새 앱 설치 · 가입은 자녀 도움", "예약 문자를 실수로 지움"]], ["목표", ["손주 사진을 언제든 다시 보기", "자식들 걱정 덜 시키기"]], ["불편", ["사진 · 일정이 단톡방에 묻힘", "확인 질문이 잦으면 부담"]]],
      q: "손주 사진을 단톡방에서 다시 찾기가 어려워요" },
    { ch: "딸", fill: C.text1, name: "박지현 · 44세 딸", tag: "주로 챙기는 자녀", prof: "따로 거주 · 방문 주 1회 미만 · 대리주문 월 2~3회",
      rows: [["특징", ["병원 일정 · 약 챙김 담당", "쇼핑앱으로 생활용품 대리주문", "동생과 일정 정보가 자주 어긋남"]], ["목표", ["엄마의 오늘을 가볍게 확인", "동생과 같은 정보 나누기"]], ["불편", ["답이 없을 때 불안", "사진만 온 부탁은 맥락 부족"]]],
      q: "엄마가 답이 없으면 결국 다시 전화하게 돼요" },
  ];
  P.forEach((p, i) => {
    const x = MX + i * (pw + g);
    card(s, x, y0, pw, 3.95, { name: `페르소나 ${p.name}` });
    avatar(s, p.ch, x + 0.22, y0 + 0.2, 0.62, p.fill);
    T(s, p.name, x + 0.98, y0 + 0.18, pw - 1.2, 0.36, { size: 15, bold: true, valign: "middle" });
    T(s, p.prof, x + 0.98, y0 + 0.55, pw - 1.2, 0.28, { size: 8.5, color: GRAY, valign: "middle" });
    pill(s, p.tag, x + 0.22, y0 + 0.97, 2.3, { h: 0.3, size: 9, fill: THEME.colors.lt2, color: C.text1 });
    let yy = y0 + 1.4;
    p.rows.forEach(([lab, ls]) => {
      T(s, lab, x + 0.22, yy, 0.6, 0.24, { size: 9.5, bold: true, color: lab === "불편" ? C.accent2 : C.text1 });
      T(s, ls, x + 0.85, yy, pw - 1.05, ls.length * 0.23, { size: 9.5, color: GRAY, lsm: 1.15 });
      yy += ls.length * 0.23 + 0.1;
    });
    rect(s, x + 0.22, y0 + 3.3, pw - 0.44, 0.48, { fill: PINK, r: 0.05 });
    T(s, `“${p.q}”`, x + 0.32, y0 + 3.3, pw - 0.64, 0.48, { size: 10, bold: true, color: C.accent2, valign: "middle" });
  });
  rect(s, MX, y0 + 4.08, pw * 2 + g, 0.48, { fill: THEME.colors.lt2, r: 0.05, name: "장면" });
  T(s, "[[장면]]  진료 시간이 바뀌었는데 지현은 새 시간, 동생은 예전 시간으로 알고 있어 전날 셋이 다시 통화했다", MX + 0.2, y0 + 4.08, pw * 2 + g - 0.4, 0.48, { size: 10, valign: "middle", em: C.accent2 });
  const sx = MX + pw * 2 + g * 2, sw = W - MX - sx;
  card(s, sx, y0, sw, 4.56, { name: "두 번째 가족", fill: THEME.colors.lt2 });
  T(s, "두 번째 가족", sx + 0.2, y0 + 0.15, sw - 0.4, 0.28, { size: 10, bold: true, color: C.accent2, valign: "middle" });
  [["아", "이성호 · 68세 아빠", "능숙하지만 회의적인 부모님", C.text2], ["아들", "이준호 · 41세 아들", "누나와 함께 챙기는 가족", C.text1]].forEach(([ch, n, t, f], i) => {
    const yy = y0 + 0.55 + i * 0.85;
    avatar(s, ch, sx + 0.2, yy, 0.5, f);
    T(s, n, sx + 0.8, yy, sw - 1.0, 0.26, { size: 10.5, bold: true, valign: "middle" });
    T(s, t, sx + 0.8, yy + 0.26, sw - 1.0, 0.24, { size: 8.5, color: GRAY, valign: "middle" });
  });
  T(s, "검진 날 누나와 준호가 둘 다 반차를 냈고, 아버지는 “다음엔 한 사람만 와도 된다”고 했다", sx + 0.2, y0 + 2.3, sw - 0.4, 1.0, { size: 9.5, lsm: 1.35 });
  hline(s, sx + 0.2, y0 + 3.4, sw - 0.4);
  T(s, ["[[설계에 준 것]]", "누가 갈지 담당 표시", "공유 범위는 부모님이 정하기"], sx + 0.2, y0 + 3.5, sw - 0.4, 0.9, { size: 9.5, color: GRAY, lsm: 1.35, em: C.text1 });
}

// R5. 고객여정 맵
{
  const s = body(R, "R5", { pill: R, t: "고객여정 맵" });
  lead(s, "지현과 엄마의 지금 여정 · 감정이 가장 낮은 곳은 [[답이 없을 때]]", MX, TOP, CW);
  const lx = MX, lw = 1.2, cx = MX + lw + 0.05, cw = (W - MX - cx) / 6;
  const st = ["연결 · 가입", "일정 공유", "확인 · 응답", "담당 정하기", "부탁 · 구매", "사진 · 일상"];
  const doing = ["자녀가 앱을 소개하고 부모님 폰에 설치 시도", "진료 예약 · 변경을 가족에게 각자 전화로 전달", "약 · 식사 · 병원 다녀왔는지 확인 질문", "누가 병원에 같이 갈지 통화로 조율", "부모님이 사진으로 물건 요청 → 자녀가 대리주문", "손주 사진을 주고받고 나중에 다시 찾아봄"];
  const touch = ["전화 · 대면 · 앱스토어", "전화 · 카톡 · 냉장고 달력", "카톡 · 전화", "전화 · 가족 단톡방", "카톡 사진 · 쇼핑앱", "가족 단톡방 · 갤러리"];
  const think = ["엄마 “가입은 어렵네, 네가 해 줘”", "지현 “동생한테도 말했었나?”", "지현 “왜 답이 없지?”", "동생 “누나가 가는 줄 몰랐어”", "지현 “용량이 안 보이네”", "엄마 “운동회 사진 어디 갔지?”"];
  const feel = [["막막함", -1], ["불확실", -1], ["불안", -2], ["혼란", -1.5], ["번거로움", -1], ["반가움", 1.5]];
  const pain = ["혼자 가입 20% · 설치 33%", "형제마다 다른 시간으로 앎", "무응답이면 다시 전화 36.8%", "중복 반차 · 중복 동행", "부탁의 맥락 부족", "사진이 단톡방에 묻힘"];
  const ours = ["자녀가 설치 · 초대, 부모님은 이름만 고르기", "한 번 올리면 모두 같은 일정", "버튼 한 번 응답 + 확인 상태 표시", "“제가 할게요” 담당자 표시", "사진 · 글 부탁 + 자녀가 상품 확인 · 주문", "첫 화면 사진 소식 · 마음 카드"];
  const Y = { head: 2.3, doing: 2.72, touch: 3.38, think: 3.76, feel: 4.42, pain: 5.36, ours: 5.86, end: 6.78 };
  const labs = [["하는 일", "doing", "touch"], ["접점", "touch", "think"], ["생각", "think", "feel"], ["감정", "feel", "pain"], ["불편", "pain", "ours"], ["우리집 오늘", "ours", "end"]];
  rect(s, cx, Y.ours, W - MX - cx, Y.end - Y.ours, { fill: PINK, name: "우리집 오늘 줄" });
  labs.forEach(([l, a, b], i) => {
    rect(s, lx, Y[a] + 0.03, lw, Y[b] - Y[a] - 0.06, { fill: l === "우리집 오늘" ? C.accent1 : THEME.colors.lt2, name: `줄 이름 ${l}` });
    T(s, l, lx, Y[a], lw, Y[b] - Y[a], { size: 9.5, bold: true, align: "center", valign: "middle", color: l === "우리집 오늘" ? C.background1 : C.text1 });
    if (i > 0) hline(s, cx, Y[a], W - MX - cx);
  });
  st.forEach((t, i) => {
    const x = cx + i * cw;
    pill(s, `${i + 1}  ${t}`, x + 0.06, Y.head, cw - 0.12, { h: 0.32, size: 9.5, fill: i === 2 ? C.accent1 : C.text1 });
    T(s, doing[i], x + 0.1, Y.doing, cw - 0.2, Y.touch - Y.doing, { size: 9, lsm: 1.2, valign: "middle" });
    T(s, touch[i], x + 0.1, Y.touch, cw - 0.2, Y.think - Y.touch, { size: 8.5, color: C.accent6, valign: "middle" });
    T(s, think[i], x + 0.1, Y.think, cw - 0.2, Y.feel - Y.think, { size: 9, color: GRAY, lsm: 1.2, valign: "middle" });
    T(s, pain[i], x + 0.1, Y.pain, cw - 0.2, Y.ours - Y.pain, { size: 9, bold: true, color: C.accent2, valign: "middle" });
    T(s, ours[i], x + 0.1, Y.ours, cw - 0.2, Y.end - Y.ours, { size: 9, bold: true, lsm: 1.2, valign: "middle" });
  });
  // 감정 곡선: 0선 기준 위(+) 아래(−)
  const mid = Y.feel + 0.42, k = 0.2;
  s.addShape(pres.shapes.LINE, { x: cx, y: mid, w: W - MX - cx, h: 0, line: { color: LINE, width: 0.75, dashType: "dash" } });
  const pts = feel.map(([, v], i) => [cx + i * cw + cw / 2, mid - v * k]);
  for (let i = 0; i < 5; i++) seg(s, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], C.text2, 1.75);
  feel.forEach(([w, v], i) => {
    const [x, y] = pts[i], low = v === -2;
    dot(s, x, y, 0.07, v > 0 ? C.accent1 : (low ? C.accent2 : C.text1));
    T(s, w, x + 0.1, v < -1 ? y - 0.3 : y + 0.02, cw / 2 - 0.12, 0.24, { size: 8.5, bold: true, color: v > 0 || low ? C.accent2 : C.text1, valign: "middle" });
  });
}

// R6. 컨셉리포트
{
  const s = body(D, "R6", { pill: D, t: "컨셉리포트" });
  lead(s, "카톡을 대신하지 않고 [[곁에 두는]] 가족 전용 앱", MX, TOP, CW);
  const lw = 7.45, y0 = 2.35;
  card(s, MX, y0, lw, 1.3, { name: "컨셉", fill: C.text1 });
  T(s, "따로 살아도, 함께하는 오늘", MX + 0.3, y0 + 0.14, lw - 0.6, 0.6, { size: 24, face: HEAVY, color: C.background1, valign: "middle" });
  T(s, "부모님은 [[버튼 하나]]로 답하고, 가족은 [[한 곳]]에서 같은 오늘을 본다", MX + 0.3, y0 + 0.78, lw - 0.6, 0.36, { size: 12, color: C.background1, valign: "middle", em: C.accent1 });
  table(s, ["항목", "내용"], [
    ["누구에게", "따로 사는 부모님과, 그 부모님을 챙기는 성인 자녀 (형제 함께)"],
    ["무엇이 문제", "일정 · 확인 · 부탁이 단톡방과 전화에 흩어져 서로 다른 정보를 앎"],
    ["무엇을 약속", "부모님은 고르고 누르기만, 자녀는 같은 일정 · 응답 · 부탁을 한 화면에서"],
    ["어떻게 버나", "부탁이 구매로 이어질 때 판매처 수수료 + 자녀 구독 ‘가족 집사’ · 광고 0개"],
  ], MX, y0 + 1.45, [1.45, lw - 1.45], { rowH: 0.37, size: 10 });
  const pw = (lw - 0.3) / 3, py = y0 + 3.45;
  [["가볍게", "묻고 답하는 데 3초", "자녀 1순위 기능 일과 알림 47.4%"], ["익숙하게", "카톡처럼, 카톡과 함께", "부모님 걱정 1위 ‘기존 방식’ 46.7%"], ["존중하며", "감시가 아닌 안부", "능숙한 부모님 응답 의향 0/5"]].forEach(([h, d, e], i) => {
    const x = MX + i * (pw + 0.15);
    card(s, x, py, pw, 1.08, { name: `원칙 ${h}` });
    T(s, h, x + 0.18, py + 0.08, pw - 0.36, 0.3, { size: 12, bold: true, color: C.accent2, valign: "middle" });
    T(s, d, x + 0.18, py + 0.38, pw - 0.36, 0.26, { size: 10, bold: true, valign: "middle" });
    T(s, `근거 · ${e}`, x + 0.18, py + 0.64, pw - 0.36, 0.4, { size: 8.5, color: GRAY, lsm: 1.15 });
  });
  const rx = MX + lw + 0.25, rw = W - MX - rx;
  card(s, rx, y0, rw, 4.55, { name: "브랜드" });
  T(s, "브랜드", rx + 0.22, y0 + 0.14, 2, 0.28, { size: 10, bold: true, color: C.accent2, valign: "middle" });
  const lgw = 1.7, lgh = lgw * 445 / 550;
  s.addImage({ path: IMG("app2_logo.png"), x: rx + 0.22, y: y0 + 0.5, w: lgw, h: lgh, altText: "우리집 오늘 로고" });
  T(s, ["집 = 가족이 모이는 곳", "지붕 위 하트 = 안부", "‘오늘,’의 쉼표 = 이어지는 하루"], rx + 0.22 + lgw + 0.2, y0 + 0.5, rw - lgw - 0.64, lgh, { size: 9.5, color: GRAY, lsm: 1.45, valign: "middle" });
  T(s, "색", rx + 0.22, y0 + 2.05, 1, 0.26, { size: 9.5, bold: true, valign: "middle" });
  const sw = (rw - 0.44 - 0.3) / 4;
  [["FF5A5A", "코랄"], ["1A1A1A", "검정"], ["F6F5F3", "바탕"], ["FFFFFF", "흰색"]].forEach(([c, n], i) => {
    const x = rx + 0.22 + i * (sw + 0.1);
    rect(s, x, y0 + 2.36, sw, 0.5, { fill: c, line: LINE, r: 0.05, name: `색 ${n}` });
    T(s, `${n}\n#${c}`, x, y0 + 2.9, sw, 0.42, { size: 8, color: GRAY, align: "center", lsm: 1.15 });
  });
  T(s, "글꼴  [[Noto Sans KR]] · 큰 글씨 · 큰 버튼", rx + 0.22, y0 + 3.45, rw - 0.44, 0.28, { size: 9.5, valign: "middle", em: C.text1 });
  hline(s, rx + 0.22, y0 + 3.85, rw - 0.44);
  T(s, "포지셔닝  따로 사는 부모님과 성인 자녀를 위한, 카톡 옆에서 같은 오늘을 맞추는 가족 전용 안부 앱", rx + 0.22, y0 + 3.92, rw - 0.44, 0.58, { size: 9, color: GRAY, lsm: 1.3 });
}

// P1~P6. 여정별 시제품
const PROTO = [
  { st: "연결 · 가입", pain: "혼자 앱 설치 33.3% · 혼자 가입 20%", painD: "새 앱 설치와 가입은 결국 자녀 몫",
    f: [["자녀가 가족방을 만들고 초대", "초대 코드와 메시지를 카톡으로 보냄"], ["부모님은 이름만 고르기", "‘오늘은 누구세요?’ 화면 · 비밀번호 없음"], ["들어오면 바로 가족방", "큰 글씨 · 큰 버튼, 물어보기 칩"]],
    shots: [["proto_c_invite.png", "자녀 · 가족 초대"], ["proto_login.png", "부모님 · 이름 고르기"], ["proto_p_home.png", "부모님 · 가족방"]],
    call: "부모님이 하는 일은 [[이름 한 번 누르기]]", qr: true },
  { st: "일정 공유", pain: "형제마다 다른 진료 시간", painD: "전화로 각자 전달하다 정보가 어긋남",
    f: [["소식 올리기에서 일정 제안", "날짜 · 시간 · 장소를 한 번만 적음"], ["모두 같은 가족 달력", "부탁 기한 · 일정이 한 달력에"], ["부모님 가족방에도 일정 카드", "바뀌면 모두의 화면이 같이 바뀜"]],
    shots: [["proto_c_compose.png", "자녀 · 일정 제안"], ["proto_c_calendar.png", "자녀 · 가족 달력"], ["proto_p_schedule.png", "부모님 · 일정 카드"]],
    call: "한 번 올리면 [[모두 같은 일정]]" },
  { st: "확인 · 응답", pain: "무응답이면 다시 전화 36.8%", painD: "답이 없으면 불안해서 또 전화",
    f: [["부모님은 버튼 하나로 답", "‘먹었어요 · 아직이요’ 큰 버튼"], ["누가 답했는지 한눈에", "엄마 · 아빠별 응답 상태 표시"], ["안부 알림은 자녀에게만", "‘여쭤볼 시간’ 알림 → 보내는 건 사람"]],
    shots: [["proto_p_answer.png", "부모님 · 버튼 응답"], ["proto_c_answers.png", "자녀 · 응답 확인"], ["proto_c_routines.png", "자녀 · 안부 알림"]],
    call: "자동 안부 대신 [[사람이 보내는 안부]]" },
  { st: "담당 정하기", pain: "중복 반차 · 중복 동행", painD: "누가 가는지 몰라 둘 다 휴가",
    f: [["오늘 함께할 일", "응답 대기 · 진행 중인 일을 한 목록에"], ["일정에 가족이 응답", "가능해요 · 시간 바꿔요 · 이번엔 어려워요"], ["부탁에 담당자 표시", "‘제가 할게요’ 누르면 모두에게 보임"]],
    shots: [["proto_c_together.png", "자녀 · 함께할 일"], ["proto_c_schedule.png", "자녀 · 일정 응답"], ["proto_c_request.png", "자녀 · 부탁 담당"]],
    call: "누가 맡았는지 [[모두가 같이]] 봄" },
  { st: "부탁 · 구매", pain: "상품 골라 보내기 0% · 사진 보내기 33.3%", painD: "사진만 와서 용량 · 모델을 다시 물음",
    f: [["부모님은 사진 · 글로 부탁", "‘사야 하는 물건인가요?’ 예 · 아니오"], ["자녀가 판매처 3곳 비교 후 주문", "주문이 성사되면 판매처가 수수료"], ["형제가 나눠 내는 ‘가족 집사’", "월 3,900원 구독 (시제품은 체험만)"]],
    shots: [["proto_p_request.png", "부모님 · 부탁하기"], ["proto_c_vendor.png", "자녀 · 판매처 비교"], ["proto_c_plan.png", "자녀 · 가족 집사"]],
    call: "부탁이 구매로 이어질 때 [[판매처 수수료]] · 가족방 광고 0개" },
  { st: "사진 · 일상", pain: "부모님 사진 다시 찾아봄 66.7%", painD: "사진이 단톡방에 묻혀 못 찾음",
    f: [["사진 소식 올리기", "사진과 한 줄, 가족만 봄"], ["부모님 가족방에 사진 소식", "첫 화면에서 바로 다시 보기"], ["마음 카드", "약 챙기세요 같은 카드를 한 번에"]],
    shots: [["proto_c_post.png", "자녀 · 사진 소식"], ["proto_p_photo.png", "부모님 · 사진 보기"], ["proto_c_card.png", "자녀 · 마음 카드"]],
    call: "첫 화면에 [[가족 사진과 소식]]" },
];
PROTO.forEach((p, k) => {
  const s = body(D, `P${k + 1}`, { pill: D, t: `시제품 ${k + 1} · ${p.st}` });
  lead(s, p.call, MX, TOP, CW);
  const lw = 4.55, y0 = 2.38;
  rect(s, MX, y0, lw, 0.95, { fill: PINK, r: 0.06, name: "여정의 불편" });
  T(s, `여정 ${k + 1}의 불편`, MX + 0.2, y0 + 0.08, 2.5, 0.26, { size: 9, bold: true, color: C.accent2, valign: "middle" });
  T(s, p.pain, MX + 0.2, y0 + 0.34, lw - 0.4, 0.3, { size: 12, bold: true, valign: "middle" });
  T(s, p.painD, MX + 0.2, y0 + 0.63, lw - 0.4, 0.26, { size: 9.5, color: GRAY, valign: "middle" });
  T(s, "핵심 기능", MX, y0 + 1.15, 2, 0.28, { size: 11, bold: true, valign: "middle" });
  p.f.forEach(([h, d], i) => {
    const y = y0 + 1.55 + i * 0.82;
    s.addShape(pres.shapes.OVAL, { x: MX, y, w: 0.36, h: 0.36, fill: { color: C.text1 }, line: { type: "none" } });
    T(s, String(i + 1), MX, y, 0.36, 0.36, { size: 10, bold: true, color: C.background1, align: "center", valign: "middle" });
    T(s, h, MX + 0.5, y - 0.02, lw - 0.5, 0.3, { size: 11.5, bold: true, valign: "middle" });
    T(s, d, MX + 0.5, y + 0.28, lw - 0.5, 0.3, { size: 9.5, color: GRAY, valign: "middle" });
  });
  if (p.qr) {
    const qy = y0 + 4.05;
    s.addImage({ path: IMG("qr_prototype.png"), x: MX, y: qy, w: 0.78, h: 0.78, altText: "시제품 QR 코드" });
    T(s, ["직접 써 보기", "ourhome-today.kimyj-financetest.workers.dev"], MX + 0.92, qy + 0.1, lw - 0.92, 0.6, { size: 9, color: GRAY, lsm: 1.35, link: undefined });
  }
  const ph = 4.15, pw = ph * 390 / 844, rx = MX + lw + 0.35, gap = (W - MX - rx - pw * 3) / 2;
  p.shots.forEach(([f, lab], i) => phone(s, f, rx + i * (pw + gap), y0 + 0.02, ph, lab, { label: lab }));
});

(async () => {
  await pres.writeFile({ fileName: OUT });
  await applyTheme(OUT, THEME);
  console.log("written", OUT);
})();
