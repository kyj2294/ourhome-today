import { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import * as R from '../../domain/rules'
import { compressImage } from '../../store/images'
import { useStore } from '../../store/store'
import { InfoHint, Photo, TopBar } from '../components/common'
import { Icon, type IconName } from '../components/icons'

const MAX_PHOTOS = 5

type Next = 'share' | 'schedule' | 'request'
const OPTIONS: { key: Next; label: string; desc: string; icon: IconName }[] = [
  { key: 'share', label: '그냥 소식', desc: '가족 소식으로만 올려요', icon: 'speech' },
  { key: 'schedule', label: '일정 제안', desc: '이 글로 가족 일정을 제안해요', icon: 'calendar' },
  { key: 'request', label: '가족에게 부탁', desc: '이 글의 사진·설명으로 부탁을 만들어요', icon: 'heart' },
]

/**
 * 소식 올리기. 기본은 일상 게시이며, 제목·기한·담당을 요구하지 않는다.
 * 글쓴이가 원할 때만 '일정 제안'이나 '가족에게 부탁'으로 이어간다.
 */
export function ComposePage() {
  const { run, toast, uploadImage } = useStore()
  const navigate = useNavigate()
  const [text, setText] = useState('')
  const [photos, setPhotos] = useState<string[]>([])
  const [next, setNext] = useState<Next>('share')
  const [busy, setBusy] = useState(false)
  const fileInput = useRef<HTMLInputElement>(null)

  async function onFiles(files: FileList | null) {
    if (!files) return
    setBusy(true)
    try {
      const picked = Array.from(files).filter((f) => f.type.startsWith('image/')).slice(0, MAX_PHOTOS - photos.length)
      const urls = await Promise.all(picked.map((f) => compressImage(f).then(uploadImage)))
      setPhotos((p) => [...p, ...urls].slice(0, MAX_PHOTOS))
    } catch {
      toast('사진을 불러오지 못했어요')
    } finally {
      setBusy(false)
      if (fileInput.current) fileInput.current.value = ''
    }
  }

  function submit() {
    const o = run((s, ctx) => R.createPost(s, ctx, text, photos), next === 'share' ? '가족 소식을 올렸어요' : undefined)
    if (!o.ok) return
    if (next === 'share') navigate('/', { replace: true })
    else navigate(`/${next}/new?postId=${o.id}`, { replace: true })
  }

  return (
    <div className="d-screen">
      <TopBar title="소식 올리기" back />
      <main className="d-compose">
        <section className="d-box d-compose-box">
          <label htmlFor="story" className="sr-only">
            소식 내용
          </label>
          <textarea id="story" className="d-story" placeholder="오늘 있었던 일을 가족과 나눠 보세요" value={text} onChange={(e) => setText(e.target.value)} autoFocus />
          <div className="d-compose-photos">
            {photos.map((p, i) => (
              <div key={i} className="thumb">
                <Photo src={p} className="photo-thumb" />
                <button className="thumb-remove" onClick={() => setPhotos(photos.filter((_, j) => j !== i))} aria-label="사진 빼기">
                  <Icon name="close" size={14} stroke="#fff" />
                </button>
              </div>
            ))}
            {photos.length < MAX_PHOTOS && (
              <button type="button" className="thumb-add" onClick={() => fileInput.current?.click()} disabled={busy} aria-label={`사진 추가, ${photos.length}장 / 최대 ${MAX_PHOTOS}장`}>
                <Icon name="camera" size={22} stroke="#4A4A4A" width={2} />
                <span>{busy ? '불러오는 중' : `사진 ${photos.length}/${MAX_PHOTOS}`}</span>
              </button>
            )}
            <input ref={fileInput} type="file" accept="image/*" multiple hidden onChange={(e) => onFiles(e.target.files)} />
          </div>
        </section>

        <h2 className="d-h2">이 글로 무엇을 할까요?</h2>
        <div role="radiogroup" aria-label="글 종류" className="d-radios">
          {OPTIONS.map((o) => {
            const on = next === o.key
            return (
              <button key={o.key} type="button" role="radio" aria-checked={on} className={`d-radio ${on ? 'on' : ''}`} onClick={() => setNext(o.key)}>
                <span className="tile44">
                  <Icon name={o.icon} size={22} stroke="var(--accent)" width={2.2} />
                </span>
                <span className="d-radio-text">
                  <b>{o.label}</b>
                  <span>{o.desc}</span>
                </span>
                <span className="d-radio-dot" aria-hidden>
                  {on && <Icon name="check" size={14} stroke="#fff" width={3.5} />}
                </span>
              </button>
            )
          })}
        </div>
        <InfoHint>소식은 소식으로 끝나도 괜찮아요. 일정이나 부탁은 나중에 글 상세에서도 연결할 수 있어요.</InfoHint>
      </main>
      <footer className="d-foot">
        <button type="button" className="d-foot-btn" disabled={busy || (!text.trim() && photos.length === 0)} onClick={submit}>
          {next === 'share' ? '올리기' : next === 'schedule' ? '올리고 일정 제안하기' : '올리고 부탁 만들기'}
        </button>
      </footer>
    </div>
  )
}
