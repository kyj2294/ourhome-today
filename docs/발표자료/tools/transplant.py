"""build_add.js로 만든 장표를 사용자가 손본 PPT(압축 해제 폴더)에 끼워 넣는다.
사용: python3 transplant.py <사용자 PPT 해제 폴더> <추가 장표 해제 폴더> "<새장 순서:뒤에 올 기존 sldId,...>"
두 파일은 같은 생성기에서 나와 레이아웃 1~4(DEFAULT·BODY·DARK·PHOTO)가 같다는 전제."""
import os, re, shutil, sys
U, T, plan = sys.argv[1], sys.argv[2], sys.argv[3]
after = [int(x) for x in plan.split(',')]          # 추가 장표 k(1부터)를 어떤 기존 sldId 뒤에 넣을지
P = lambda *a: os.path.join(*a)
slides = sorted(int(re.findall(r'\d+', f)[0]) for f in os.listdir(P(U, 'ppt/slides')) if f.endswith('.xml'))
base = max(slides)
ct = open(P(U, '[Content_Types].xml')).read()
prels = open(P(U, 'ppt/_rels/presentation.xml.rels')).read()
pres = open(P(U, 'ppt/presentation.xml')).read()
rid = max(int(x) for x in re.findall(r'Id="rId(\d+)"', prels))
sid = max(int(x) for x in re.findall(r'<p:sldId id="(\d+)"', pres))
new_ids = {}
for k in range(1, len(after) + 1):
    n = base + k
    s = open(P(T, f'ppt/slides/slide{k}.xml')).read()
    rels = open(P(T, f'ppt/slides/_rels/slide{k}.xml.rels')).read()
    def media(m):
        src = m.group(1); dst = f'add{k}_{src}'
        shutil.copy(P(T, 'ppt/media', src), P(U, 'ppt/media', dst))
        return f'Target="../media/{dst}"'
    rels = re.sub(r'Target="\.\./media/([^"]+)"', media, rels)
    rels = rels.replace(f'notesSlides/notesSlide{k}.xml', f'notesSlides/notesSlide{n}.xml')
    open(P(U, f'ppt/slides/slide{n}.xml'), 'w').write(s)
    open(P(U, f'ppt/slides/_rels/slide{n}.xml.rels'), 'w').write(rels)
    ns = open(P(T, f'ppt/notesSlides/notesSlide{k}.xml')).read()
    nr = open(P(T, f'ppt/notesSlides/_rels/notesSlide{k}.xml.rels')).read().replace(f'slides/slide{k}.xml', f'slides/slide{n}.xml')
    open(P(U, f'ppt/notesSlides/notesSlide{n}.xml'), 'w').write(ns)
    open(P(U, f'ppt/notesSlides/_rels/notesSlide{n}.xml.rels'), 'w').write(nr)
    ct = ct.replace('</Types>', f'<Override PartName="/ppt/slides/slide{n}.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slide+xml"/>'
                    f'<Override PartName="/ppt/notesSlides/notesSlide{n}.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.notesSlide+xml"/></Types>')
    rid += 1; sid += 1; new_ids[k] = sid
    prels = prels.replace('</Relationships>', f'<Relationship Id="rId{rid}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slide" Target="slides/slide{n}.xml"/></Relationships>')
    tag = f'<p:sldId id="{sid}" r:id="rId{rid}"/>'
    # 같은 기존 장 뒤에 여러 장을 넣으면 앞서 넣은 장 뒤로 이어 붙인다
    prev = [new_ids[j] for j in range(1, k) if after[j - 1] == after[k - 1]]
    anchor_id = prev[-1] if prev else after[k - 1]
    m = re.search(rf'<p:sldId id="{anchor_id}" r:id="rId\d+"/>', pres)
    pres = pres[:m.end()] + tag + pres[m.end():]
    m = re.search(rf'<p14:sldId id="{anchor_id}"/>', pres)
    if m: pres = pres[:m.end()] + f'<p14:sldId id="{sid}"/>' + pres[m.end():]
open(P(U, '[Content_Types].xml'), 'w').write(ct)
open(P(U, 'ppt/_rels/presentation.xml.rels'), 'w').write(prels)
open(P(U, 'ppt/presentation.xml'), 'w').write(pres)
app = open(P(U, 'docProps/app.xml')).read()
total = base + len(after)
app = re.sub(r'<Slides>\d+</Slides>', f'<Slides>{total}</Slides>', app)
app = re.sub(r'<Notes>\d+</Notes>', f'<Notes>{total}</Notes>', app)
open(P(U, 'docProps/app.xml'), 'w').write(app)
print('added', len(after), 'slides; total', total)
