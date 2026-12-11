"""사용자가 손본 28장 PPT(압축 해제 폴더)의 글자만 고친다. 디자인 · 도형 · 그림은 그대로 둔다.
사용: python3 edit_user.py <해제 폴더>
수익 모델: 판매 수수료(주) + 자녀 구독 월 3,900원(보조, 전환 10% 가정). 04 자동화 → 자녀에게 가는 알림."""
import copy, sys
from lxml import etree

D = sys.argv[1]
A = 'http://schemas.openxmlformats.org/drawingml/2006/main'
P = 'http://schemas.openxmlformats.org/presentationml/2006/main'
NS = {'a': A, 'p': P}
EMU = 914400
cache = {}


def doc(n):
    if n not in cache:
        cache[n] = etree.parse(f'{D}/ppt/slides/slide{n}.xml')
    return cache[n]


def shape(n, sid):
    for el in doc(n).iter('{%s}sp' % P, '{%s}graphicFrame' % P, '{%s}cxnSp' % P, '{%s}pic' % P):
        c = el.find('.//p:cNvPr', NS)
        if c is not None and c.get('id') == str(sid):
            return el
    raise KeyError(f'slide {n} shape {sid}')


def set_runs(p, texts):
    """문단 p의 run 글자를 texts로 바꾼다. run이 모자라면 마지막 run 서식을 복제, 남으면 지운다."""
    rs = p.findall('a:r', NS)
    while len(rs) < len(texts):
        new = copy.deepcopy(rs[-1]); rs[-1].addnext(new); rs.append(new)
    for r, t in zip(rs, texts):
        r.find('a:t', NS).text = t
    for r in rs[len(texts):]:
        p.remove(r)


def para(n, sid, idx, *texts):
    ps = [p for p in shape(n, sid).iter('{%s}p' % A) if p.findall('a:r', NS)]
    set_runs(ps[idx], list(texts))


def cell(n, sid, row, col, *texts):
    tr = shape(n, sid).findall('.//a:tr', NS)[row]
    tc = tr.findall('a:tc', NS)[col]
    ps = [p for p in tc.iter('{%s}p' % A) if p.findall('a:r', NS)]
    set_runs(ps[0], list(texts))
    for extra in ps[1:]:
        extra.getparent().remove(extra)


def add_rows(n, sid, copy_from, rows):
    """표 sid의 copy_from 행을 서식 틀로 행을 덧붙이고 표 높이를 늘린다."""
    fr = shape(n, sid)
    trs = fr.findall('.//a:tr', NS)
    tmpl = trs[copy_from]
    last = trs[-1]
    old_last = last
    last_pr = [copy.deepcopy(tc.find('a:tcPr', NS)) for tc in old_last.findall('a:tc', NS)]
    tmpl_pr = [copy.deepcopy(tc.find('a:tcPr', NS)) for tc in tmpl.findall('a:tc', NS)]
    added = 0
    for values in rows:
        new = copy.deepcopy(tmpl)
        last.addnext(new); last = new
        added += int(new.get('h'))
        for tc, v in zip(new.findall('a:tc', NS), values):
            ps = [p for p in tc.iter('{%s}p' % A) if p.findall('a:r', NS)]
            set_runs(ps[0], [v])
    # 마지막 행만 아래 테두리가 없으므로: 원래 마지막 행에는 보통 행 서식을, 새 마지막 행에는 마지막 행 서식을
    if tmpl is not old_last:
        for tc, pr in zip(old_last.findall('a:tc', NS), tmpl_pr):
            tc.replace(tc.find('a:tcPr', NS), copy.deepcopy(pr))
        for tc, pr in zip(last.findall('a:tc', NS), last_pr):
            tc.replace(tc.find('a:tcPr', NS), copy.deepcopy(pr))
    ext = fr.find('p:xfrm/a:ext', NS)
    ext.set('cy', str(int(ext.get('cy')) + added))
    return added


def swap_style(n, sid, c1, c2):
    """표 열 c1 · c2의 칸 서식(채움 · 글자색 · 굵기)을 맞바꾼다. 글자는 그대로."""
    for tr in shape(n, sid).findall('.//a:tr', NS):
        tcs = tr.findall('a:tc', NS)
        a, b = tcs[c1], tcs[c2]
        pa, pb = a.find('a:tcPr', NS), b.find('a:tcPr', NS)
        a.replace(pa, copy.deepcopy(pb)); b.replace(pb, copy.deepcopy(pa))
        ra, rb = a.find('.//a:r/a:rPr', NS), b.find('.//a:r/a:rPr', NS)
        if ra is not None and rb is not None:
            ra.getparent().replace(ra, copy.deepcopy(rb)); rb.getparent().replace(rb, copy.deepcopy(ra))


def move(n, sids, dy):
    for sid in sids:
        off = shape(n, sid).find('.//a:off', NS)
        off.set('y', str(int(off.get('y')) + dy))


def delete(n, sids):
    for sid in sids:
        el = shape(n, sid)
        el.getparent().remove(el)


# 16. 타깃과 포지셔닝 · 비즈니스모델에서의 역할
para(16, 9, 1, '돈을 내는 쪽은 제휴 판매처(수수료) · 자녀(구독, 보조)')

# 17. 서비스와 핵심 기능 · 04 자동화 → 자녀에게 가는 알림 (안부는 사람이 보낸다)
para(17, 20, 0, '04 잊지 않게 알림')
para(17, 21, 0, '정한 시간에 자녀에게 안부 · 약 확인 알림, 안부는 사람이')
para(17, 26, 0, '근거 · 사진 부탁 33.3% · ', '수수료 연결')

# 20. 수익 구조 · 셋째 수익원을 자녀 구독으로
cell(20, 6, 3, 0, '자녀 구독')
cell(20, 6, 3, 1, '형제 담당 · 사진 보관을 원할 때 월 3,900원')
cell(20, 6, 3, 2, '보조 수익')

# 21. 수익 추정 · 수수료 + 구독 보조
para(21, 7, 0, '»  ', '1만 가구 기준 수수료 1,800만 + 구독 390만 = 월 ', '2,190만 원')
for c, h in enumerate(['이용 가구', '월 수수료 (3%)', '월 구독 (보조)', '월 합계']):
    cell(21, 17, 0, c, h)
for r, vals in enumerate([['1만 가구', '1,800만 원', '390만 원', '2,190만 원'],
                          ['5만 가구', '9,000만 원', '1,950만 원', '1억 950만 원'],
                          ['10만 가구', '1억 8,000만 원', '3,900만 원', '2억 1,900만 원']], 1):
    for c, v in enumerate(vals):
        cell(21, 17, r, c, v)
swap_style(21, 17, 2, 3)   # 강조(분홍 · 빨강)는 월 합계 열로
para(21, 10, 2, '구독은 무료 이용 가구의 10%가 월 3,900원 낸다는 가정')
dy = add_rows(21, 33, 3, [['구독료', '3,900원', '월 요금 · 이모티콘 플러스 6,900원보다 낮게'],
                          ['구독 전환율', '10%', '형제 둘이 나누면 1인 1,950원']])
move(21, [13, 14], dy)

# 22. 비즈니스모델 캔버스 · 고객 세그먼트 · 수익원
para(22, 27, 1, '지불자 · 제휴 판매처(수수료) · 자녀(구독)')
para(22, 33, 0, '판매 수수료(주) · 재주문 수수료(반복) · 자녀 구독 월 3,900원(보조)')

# 23. 벤치마킹 · 구독 근거 한 줄 추가
dy = add_rows(23, 18, 5, [['카카오 이모티콘 플러스', '이용자가 내는 월 구독 (2021~)', '월 6,900원 · 무료 메신저 이용자도 구독에 지불', '주 수익이 아닌 보조, 가족 단위 요금']])
move(23, [9, 10], dy)

# 26. 리스크와 대응 → 리스크와 한계 (아래 단계 알약은 새 실행 로드맵 장으로 옮김)
para(26, 4, 0, '리스크와 한계')
para(26, 7, 0, '»  ', '대응책이 있는 리스크와 ', '끝까지 막지 못하는 한계')
delete(26, [9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 6, 21, 22, 23])  # 20은 표
add_rows(26, 20, 1, [['카카오가 직접 하면', '카카오는 가족방 · 선물하기 · 구독을 모두 보유', '완전히 막을 수 없음(한계) · 광고 없는 화면으로 차별화'],
                     ['자녀의 구독 의향', '설문 자녀 19명 · 지불 의향은 미검증', '무료 단계에서 결제 테스트로 확인(한계)']])

# 28. 맺음 · 질문 1
para(28, 14, 1, '구매 연결 수수료와 자녀 구독만으로 운영이 가능할까?')

# 19. 경쟁 구도 · 네이버 밴드 등 무료 대체재와의 차이는 기능이 아니라 돈 구조
para(19, 6, 0, '»  ', '기능이 겹치는 무료 대체재는 많음 · 차이는 ', '누가 돈을 내는가')
cell(19, 5, 3, 1, '카톡 단톡방 · 네이버 밴드 · 전화')
cell(19, 5, 3, 3, '기능 경쟁 대신 ', '광고 없는 돈 구조', ' + 카카오 친구 목록 활용')
para(19, 9, 0, '카카오톡 단톡방 · 전화')
para(19, 10, 0, '부탁 · 사진이 대화에 밀리고, 전화는 동시에 받아야 하는 부담')
para(19, 12, 0, '네이버 밴드 · 가족 밴드')
para(19, 13, 0, '일정 · 앨범 · 공지는 무료, 새글 피드 · 게시글 하단에 광고')

# 26. 리스크와 한계 · 무료 대체재 한 줄 (행이 늘어 행 높이를 줄임)
add_rows(26, 20, 1, [['무료 대체재 (밴드 · 단톡방)', '일정 · 앨범 · 대화는 이미 무료로 가능', '기능 경쟁은 안 함 · 돈 구조와 카카오 자산으로 차별화(한계)']])
fr = shape(26, 20)
trs = fr.findall('.//a:tr', NS)
for tr in trs:
    tr.set('h', '420624')
fr.find('p:xfrm/a:ext', NS).set('cy', str(420624 * len(trs)))

for n, t in cache.items():
    t.write(f'{D}/ppt/slides/slide{n}.xml', xml_declaration=True, encoding='UTF-8', standalone=True)
print('edited slides', sorted(cache))


# ---- 발표자 노트 ----------------------------------------------------------
import glob, re


def notes_path(n):
    rels = open(f'{D}/ppt/slides/_rels/slide{n}.xml.rels', encoding='utf-8').read()
    m = re.search(r'notesSlides/(notesSlide\d+\.xml)', rels)
    return f'{D}/ppt/notesSlides/{m.group(1)}' if m else None


def notes_t(path):
    t = etree.parse(path)
    best = max(t.iter('{%s}t' % A), key=lambda e: len(e.text or ''), default=None)
    return t, best


def dedupe(text):
    h = len(text) // 2
    return text[:h] if len(text) % 2 == 0 and text[:h] == text[h:] else text


def edit_notes(n, fn):
    path = notes_path(n)
    t, el = notes_t(path)
    el.text = fn(dedupe(el.text))
    t.write(path, xml_declaration=True, encoding='UTF-8', standalone=True)


def script(new, extra=()):
    """첫 줄(발표자 · 시간)과 출처 줄은 두고 둘째 줄(대본)만 바꾼다."""
    def f(text):
        lines = text.split('\n')
        return '\n'.join([lines[0], new] + lines[2:] + list(extra))
    return f


def sub(old, new):
    def f(text):
        assert old in text, old
        return text.replace(old, new)
    return f


# 모든 노트: 같은 글이 두 번 붙은 것 정리
for path in glob.glob(f'{D}/ppt/notesSlides/notesSlide*.xml'):
    t, el = notes_t(path)
    if el is not None and el.text and dedupe(el.text) != el.text:
        el.text = dedupe(el.text)
        t.write(path, xml_declaration=True, encoding='UTF-8', standalone=True)

WIKI = 'Wikipedia, 「KakaoTalk」 (Emoticon Plus 월 구독, 2021)  https://en.wikipedia.org/wiki/KakaoTalk'
edit_notes(17, sub('정한 시간에 자동으로 묻는 자동화', '정한 시간에 자녀에게 안부와 약 확인을 잊지 않게 알려 주는 알림'))
edit_notes(17, sub('각 기능 아래에', '알림은 부모님이 아니라 자녀에게 갑니다. 안부를 앱이 대신 보내지 않고 사람이 보내게 하려는 것입니다. 각 기능 아래에'))
edit_notes(17, sub('‘가족에게 부탁’이 수익으로 이어지는 기능', '‘가족에게 부탁’이 판매 수수료로 이어지는 기능'))
edit_notes(20, sub('마음 카드와 선물은 보조 수익 후보입니다.', '여기에 보조 수익으로, 형제 간 담당 나누기나 사진 보관 같은 기능을 원하는 자녀가 월 3,900원을 내는 구독을 붙였습니다. 주 수익은 어디까지나 판매 수수료입니다.'))
edit_notes(21, script('숫자로 계산해 봤습니다. 모든 입력은 가정입니다. 주 수익인 수수료는 1만 가구가 한 달에 두 건, 평균 3만 원을 사고 수수료가 3%라면 월 1,800만 원입니다. 보조 수익인 구독은 1만 가구 중 10%가 월 3,900원을 낸다고 보면 월 390만 원이고, 합치면 월 2,190만 원, 1년이면 약 2억 6,280만 원입니다. 비용 차감 전입니다. 월 2건은 퍼소나의 대리주문 월 2~3회, 3%는 쿠팡 파트너스 가이드의 기본 예시 요율로 저희의 계약 요율은 아닙니다. 3,900원은 카카오 이모티콘 플러스 월 6,900원보다 낮게 잡은 가족 단위 요금이고, 형제 둘이 나누면 한 사람 1,950원입니다. 전환율 10%는 아직 검증하지 않은 가정입니다. 오른쪽 아래 주의할 숫자도 함께 말씀드립니다. 부모님이 ‘필요한 물건 알리기’를 1순위로 고른 비율은 6.7%뿐이라, 실제 부탁 빈도는 시범 운영에서 가장 먼저 확인해야 합니다.', [WIKI]))
edit_notes(22, sub('수익은 판매 수수료와 재주문 수수료이며 광고 수익은 없습니다.', '수익은 판매 수수료와 재주문 수수료가 주이고, 형제 담당이나 사진 보관을 원하는 자녀의 월 3,900원 구독이 보조입니다. 광고 수익은 없습니다.'))
edit_notes(23, sub('디지털제품기획 과제에서', '마지막 줄은 보조 수익인 구독의 근거입니다. 카카오는 2021년부터 이모티콘 플러스를 월 6,900원에 팔고 있어, 무료 메신저 이용자도 원하는 기능에는 구독료를 낸다는 것을 보여 줍니다. 디지털제품기획 과제에서'))
edit_notes(23, lambda t: t + '\n' + WIKI)
edit_notes(26, script('리스크와 한계입니다. 위의 다섯 줄은 대응책이 있는 리스크입니다. 부모님이 혼자 앱을 설치할 수 있다는 응답은 33.3%, 혼자 가입은 20%여서 설치와 초대는 자녀가 맡고 부모님은 프로필만 고르게 했습니다. 걱정 1위가 ‘기존 방식이 편함’ 46.7%라 카톡을 대신하지 않고 곁에 두는 가족방으로 설계했습니다. 부탁 빈도가 낮을 수 있다는 위험은 시범 운영에서 월 부탁 건수부터 검증하고, 쇼핑을 권하는 부담은 부모 화면에 광고를 두지 않는 것으로, 약과 건강식품은 제외하고 생필품부터 시작합니다. 아래 세 줄은 끝까지 막지 못하는 한계입니다. 첫째, 카카오가 똑같이 하면 어떻게 하느냐는 질문입니다. 카카오는 가족방도, 선물하기도, 구독도 다 갖고 있어 완전히 막을 수는 없습니다. 다만 광고가 매출의 절반이 넘는 회사가 광고 없는 화면을 만들기는 어렵다고 보고, 그 점을 차별점으로 삼습니다. 둘째, 자녀가 정말 구독료를 낼지는 설문 19명으로 증명하지 못합니다. 무료 단계에서 결제 테스트로 직접 확인하겠습니다. 셋째, 밴드나 단톡방처럼 무료 대체재가 많아 기능만으로는 이기기 어렵습니다. 그래서 기능 경쟁은 하지 않고 돈 구조와 카카오의 자산으로 차별화합니다. 단계마다 확인할 숫자는 앞의 실행 로드맵 장에 정리했습니다.'))
edit_notes(19, script('5 Forces로 경쟁 구도를 봤습니다. 자녀와 부모를 양방향으로 잇는 직접 경쟁자는 드물지만, 대체재의 위협은 높습니다. 카톡 단톡방, 네이버 밴드의 가족 밴드, 전화처럼 이미 무료로 쓰는 수단이 많습니다. 솔직히 일정 공유나 사진 앨범 같은 기능만 놓고 보면 밴드로도 됩니다. 그래서 저희는 기능으로 경쟁하지 않습니다. 밴드는 새글 피드와 게시글 하단에 광고가 붙는 광고 모델이고, 단톡방도 카카오 광고 모델 위에 있습니다. 저희의 차이는 광고 없이 부탁이 해결될 때만 돈을 버는 구조와, 카카오가 이미 가진 친구 목록과 초대 링크로 설치 장벽을 넘는다는 점입니다. 위협 수준은 팀의 평가입니다.', ['네이버 밴드 광고 지면(새글 피드 · 게시글 하단 · 밴드 홈), AMPM 인사이트  https://inside.ampm.co.kr/insight/10819']))
edit_notes(28, sub('구매 연결 수수료만으로', '구매 연결 수수료와 자녀 구독만으로'))
print('notes edited')
