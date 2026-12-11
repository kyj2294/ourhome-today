"""사용자 최신 PPT(압축 해제 폴더)에 수정 장표를 반영한다. 장은 제목으로 찾는다.
사용: python3 apply_v2.py <해제 폴더>
- 대안 시나리오: '경영진' 문구만 바꿈 / 경쟁 구도: 네이버 밴드 반영 / 리스크와 한계: 무료 대체재 한 줄
- 참고문헌: 오른쪽 표를 새 출처까지 담도록 압축"""
import copy, re, sys
from lxml import etree

D = sys.argv[1]
A = 'http://schemas.openxmlformats.org/drawingml/2006/main'
P = 'http://schemas.openxmlformats.org/presentationml/2006/main'
NS = {'a': A, 'p': P}


def ordered():
    pres = open(f'{D}/ppt/presentation.xml', encoding='utf-8').read()
    rels = open(f'{D}/ppt/_rels/presentation.xml.rels', encoding='utf-8').read()
    rid = {}
    for m in re.finditer(r'<Relationship [^>]*>', rels):
        t = m.group(0)
        i = re.search(r'Id="([^"]+)"', t).group(1)
        tg = re.search(r'Target="([^"]+)"', t).group(1)
        rid[i] = tg
    return [f"{D}/ppt/{rid[r]}" for r in re.findall(r'<p:sldId id="\d+" r:id="(rId\d+)"/>', pres)]


def find(title):
    for path in ordered():
        t = etree.parse(path)
        texts = [''.join(x.text or '' for x in p.iter('{%s}t' % A)) for p in t.iter('{%s}p' % A)]
        if title in texts[:6]:
            return path, t
    raise KeyError(title)


def shape(t, sid):
    for el in t.iter('{%s}sp' % P, '{%s}graphicFrame' % P):
        c = el.find('.//p:cNvPr', NS)
        if c is not None and c.get('id') == str(sid):
            return el
    raise KeyError(sid)


def shape_by_text(t, text):
    for el in t.iter('{%s}sp' % P, '{%s}graphicFrame' % P):
        if el.tag.endswith('graphicFrame'):
            continue
        s = ''.join(x.text or '' for x in el.iter('{%s}t' % A))
        if s == text:
            return el
    raise KeyError(text)


def set_runs(p, texts):
    rs = p.findall('a:r', NS)
    while len(rs) < len(texts):
        new = copy.deepcopy(rs[-1]); rs[-1].addnext(new); rs.append(new)
    for r, x in zip(rs, texts):
        r.find('a:t', NS).text = x
    for r in rs[len(texts):]:
        p.remove(r)


def first_para(el):
    return [p for p in el.iter('{%s}p' % A) if p.findall('a:r', NS)][0]


def table_of(t):
    return [el for el in t.iter('{%s}graphicFrame' % P) if el.find('.//a:tbl', NS) is not None]


def cell(fr, row, col, *texts):
    tc = fr.findall('.//a:tr', NS)[row].findall('a:tc', NS)[col]
    ps = [p for p in tc.iter('{%s}p' % A) if p.findall('a:r', NS)]
    set_runs(ps[0], list(texts))
    for extra in ps[1:]:
        extra.getparent().remove(extra)


def save(path, t):
    t.write(path, xml_declaration=True, encoding='UTF-8', standalone=True)


# 1) 대안 시나리오: 직접 넣은 표는 그대로, 요지 문구만
path, t = find('대안 시나리오')
lead = shape_by_text(t, '»  2025년 9월, 우리가 카카오 경영진이었다면')
set_runs(first_para(lead), ['»  ', '같은 갈림길, 카카오가 고를 수 있었던 ', '다른 설계'])
save(path, t)

# 2) 경쟁 구도: 무료 대체재(네이버 밴드)와의 차이는 돈 구조
path, t = find('경쟁 구도')
set_runs(first_para(shape_by_text(t, '»  직접 경쟁자는 드물지만, 가장 큰 상대는 카톡 · 전화의 관성')),
         ['»  ', '기능이 겹치는 무료 대체재는 많음 · 차이는 ', '누가 돈을 내는가'])
fr = table_of(t)[0]
cell(fr, 3, 1, '카톡 단톡방 · 네이버 밴드 · 전화')
cell(fr, 3, 3, '기능 경쟁 대신 ', '광고 없는 돈 구조', ' + 카카오 친구 목록 활용')
for old, new in [('카카오톡 단톡방', '카카오톡 단톡방 · 전화'),
                 ('손주 사진 · 진료 시간 · 생필품 부탁이 대화에 밀려 다시 찾기 어려움', '부탁 · 사진이 대화에 밀리고, 전화는 동시에 받아야 하는 부담'),
                 ('음성 전화', '네이버 밴드 · 가족 밴드'),
                 ('동시에 받아야 하는 부담, 형제마다 따로 통화해 일정 불일치', '일정 · 앨범 · 공지는 무료, 새글 피드 · 게시글 하단에 광고')]:
    set_runs(first_para(shape_by_text(t, old)), [new])
save(path, t)

# 3) 리스크와 한계: 무료 대체재 한 줄 (행 높이 줄여 한 장에)
path, t = find('리스크와 한계')
fr = table_of(t)[0]
trs = fr.findall('.//a:tr', NS)
last = trs[-1]
last_pr = [copy.deepcopy(tc.find('a:tcPr', NS)) for tc in last.findall('a:tc', NS)]
mid_pr = [copy.deepcopy(tc.find('a:tcPr', NS)) for tc in trs[1].findall('a:tc', NS)]
new = copy.deepcopy(last)
last.addnext(new)
for tc, v in zip(new.findall('a:tc', NS), ['무료 대체재 (밴드 · 단톡방)', '일정 · 앨범 · 대화는 이미 무료로 가능', '기능 경쟁은 안 함 · 돈 구조와 카카오 자산으로 차별화(한계)']):
    set_runs([p for p in tc.iter('{%s}p' % A) if p.findall('a:r', NS)][0], [v])
for tc, pr in zip(last.findall('a:tc', NS), mid_pr):
    tc.replace(tc.find('a:tcPr', NS), copy.deepcopy(pr))
trs = fr.findall('.//a:tr', NS)
for tr in trs:
    tr.set('h', '420624')
fr.find('p:xfrm/a:ext', NS).set('cy', str(420624 * len(trs)))
save(path, t)

# 4) 참고문헌: 오른쪽 표를 압축하고 새 출처 반영 (9행 유지)
path, t = find('참고문헌')
fr = table_of(t)[1]
rows = [['보도', '연합뉴스 (2025.09.28 · 09.30) · 한국일보 (2025.09.28)'],
        ['보도', '이데일리 · 뉴시스, 친구 목록 복원 보도 (2025.12.16)'],
        ['해외 사례', 'Wikipedia, KakaoTalk · Kakao · Instagram · Snapchat 문서'],
        ['벤치마킹', 'Life360, Q4 2025 실적 발표 · Wikipedia 「Life360」'],
        ['벤치마킹', 'MIXI, みてね 3,000만 명 발표 (2026.05) · AdverTimes (2025.08)'],
        ['벤치마킹', 'Amazon S&S · 쿠팡 파트너스 · Bring! · Instacart 공식 자료'],
        ['경쟁', 'AMPM, 네이버 밴드 광고 지면 안내'],
        ['시제품', '‘우리집 오늘’ 시제품 (팀 제작)']]
trs = fr.findall('.//a:tr', NS)
for i, (a, b) in enumerate(rows, 1):
    cell(fr, i, 0, a); cell(fr, i, 1, b)
# 남는 마지막 행(9번째)은 지우고, 8번째 행에 마지막 행 서식을
body = trs[1:]
keep_last_pr = [copy.deepcopy(tc.find('a:tcPr', NS)) for tc in body[-1].findall('a:tc', NS)]
body[-1].getparent().remove(body[-1])
for tc, pr in zip(body[-2].findall('a:tc', NS), keep_last_pr):
    tc.replace(tc.find('a:tcPr', NS), copy.deepcopy(pr))
ext = fr.find('p:xfrm/a:ext', NS)
ext.set('cy', str(int(ext.get('cy')) - int(body[-1].get('h'))))
save(path, t)
print('applied')
