import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { eventsOnDay } from '../../domain/calendar'
import { formatDate, formatDateTime, todayKey, toLocalDateTime } from '../../domain/dates'
import { josa } from '../../domain/korean'
import {
  AVAILABILITY_LABEL,
  type Availability,
  type FamilyQuestion,
  type FamilyRequest,
  type FamilyState,
  type Post,
  REACTIONS,
  type SchedulePlan,
  cardOf,
  currentResponse,
  describeTime,
  memberOf,
  nameOf,
  needsReconfirm,
} from '../../domain/models'
import * as R from '../../domain/rules'
import { compressImage } from '../../store/images'
import { useStore } from '../../store/store'
import { useCall } from '../components/call'
import { MessageCard } from '../components/cards'
import { Avatar, Photo } from '../components/common'
import { Icon, Logo, iconForText } from '../components/icons'
import { MonthCalendar } from '../components/MonthCalendar'

/*
 * 부모님 화면 — 디자인 시안 '엄마 화면 1 · 가족방'
 * 가족이 올린 사진·글·카드·질문이 말풍선으로 흘러가고, 말풍선 안 버튼으로 바로 답한다.
 * 말풍선을 누르면 공감(이모지)을 남길 수 있다.
 */

type ReactTarget = { kind: 'post' | 'question'; id: string }

interface ChatItem {
  at: string
  key: string
  from: string
  /** 이름 옆 설명 (예: 카드를 보냈어요) */
  note?: string
  node: ReactNode
  react?: { target: ReactTarget; reactions?: Record<string, string> }
}

const timeOf = (iso: string) => {
  const t = toLocalDateTime(new Date(iso)).slice(11, 16)
  const [h, m] = t.split(':').map(Number)
  return `${h < 12 ? '오전' : '오후'} ${h % 12 === 0 ? 12 : h % 12}:${String(m).padStart(2, '0')}`
}
const dayOf = (iso: string) => toLocalDateTime(new Date(iso)).slice(0, 10)

function buildItems(s: FamilyState): ChatItem[] {
  const me = s.currentUserId
  const today = todayKey()
  const items: ChatItem[] = []
  for (const p of s.posts)
    items.push({ at: p.createdAt, key: `p-${p.id}`, from: p.authorId, node: <PostBubble post={p} mine={p.authorId === me} />, react: { target: { kind: 'post', id: p.id }, reactions: p.reactions } })
  for (const q of s.questions) {
    if (!q.targetIds.includes(me)) continue
    items.push({
      at: q.createdAt,
      key: `q-${q.id}`,
      from: q.askerId,
      note: q.card ? '카드를 보냈어요' : undefined,
      node: <QuestionBubble q={q} s={s} />,
      react: { target: { kind: 'question', id: q.id }, reactions: q.reactions },
    })
  }
  for (const p of s.schedules) {
    if (!p.canceled && p.audienceIds.includes(me) && p.startAt.slice(0, 10) >= today)
      items.push({ at: p.createdAt, key: `s-${p.id}`, from: p.proposerId, note: '일정을 물어봐요', node: <ScheduleBubble p={p} s={s} /> })
  }
  for (const r of s.requests) {
    const toMe = r.requesterId !== me && r.audienceIds.includes(me) && (r.status === 'OPEN' || (r.assigneeId === me && (r.status === 'CLAIMED' || r.status === 'IN_PROGRESS')))
    if (toMe) items.push({ at: r.createdAt, key: `r-${r.id}`, from: r.requesterId, note: '부탁했어요', node: <RequestBubble r={r} s={s} /> })
    if (r.requesterId === me && r.status !== 'CANCELED') items.push({ at: r.createdAt, key: `m-${r.id}`, from: me, node: <MyRequestBubble r={r} s={s} /> })
  }
  return items.sort((a, b) => a.at.localeCompare(b.at))
}

export function ParentChat() {
  const { state, run, uploadImage, signOut, toast } = useStore()
  const { startCall } = useCall()
  const navigate = useNavigate()
  const me = state.currentUserId
  const meMember = memberOf(state, me)
  const [text, setText] = useState('')
  const [sendingPhoto, setSendingPhoto] = useState(false)
  const [calOpen, setCalOpen] = useState(false)
  const [menu, setMenu] = useState(false)
  const [reacting, setReacting] = useState<string | null>(null)
  const fileInput = useRef<HTMLInputElement>(null)
  const bottom = useRef<HTMLDivElement>(null)
  const items = buildItems(state)
  const family = state.members.filter((m) => m.id !== me)

  const count = items.length
  useLayoutEffect(() => {
    bottom.current?.scrollIntoView({ block: 'end' })
  }, [count])

  function sendText() {
    if (!text.trim()) return
    if (run((s, c) => R.createPost(s, c, text, [])).ok) setText('')
  }

  async function sendPhotos(files: FileList | null) {
    if (!files?.length) return
    setSendingPhoto(true)
    try {
      const urls = await Promise.all(
        Array.from(files)
          .filter((f) => f.type.startsWith('image/'))
          .slice(0, 5)
          .map((f) => compressImage(f).then(uploadImage)),
      )
      if (run((s, c) => R.createPost(s, c, text, urls), '가족에게 사진을 보냈어요').ok) setText('')
    } catch {
      toast('사진을 보내지 못했어요. 다시 해 주세요.')
    } finally {
      setSendingPhoto(false)
      if (fileInput.current) fileInput.current.value = ''
    }
  }

  let lastDay = ''
  return (
    <div className="mom">
      <header className="mom-head">
        <div className="row between">
          <div className="row gap8">
            <Logo size={30} />
            <h1 className="wordmark" style={{ fontSize: 20 }}>
              <span className="w5">우리집 </span>
              <span className="w9">가족방</span>
            </h1>
          </div>
          <div className="mom-me-wrap">
            <button type="button" className="d-me" onClick={() => setMenu((v) => !v)} aria-expanded={menu}>
              <Avatar member={meMember} size={26} />
              <b>{meMember?.name}</b>
              <Icon name="chevronDown" size={14} stroke="#6B6B6B" width={2.5} />
            </button>
            {menu && (
              <div className="d-menu" role="menu">
                <button role="menuitem" onClick={() => signOut()}>
                  다른 사람으로 바꾸기
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="mom-calls">
          {family.map((m) => (
            <button key={m.id} type="button" className="mom-call" onClick={() => startCall(m.id)} aria-label={`${m.name}에게 전화`}>
              <Icon name="phone" size={16} stroke="var(--accent)" width={2.4} />
              {m.name}
            </button>
          ))}
        </div>

        <button type="button" className={`mom-cal-bar ${calOpen ? 'open' : ''}`} onClick={() => setCalOpen((v) => !v)} aria-expanded={calOpen}>
          <Icon name="calendar" size={18} stroke="#FFFFFF" width={2.2} />
          <span className="grow">가족 달력 보기</span>
          <span className="mom-cal-chev">
            <Icon name="chevronRight" size={16} stroke="#FFFFFF" width={2.4} />
          </span>
        </button>
        <div className={`chat-cal ${calOpen ? 'open' : ''}`}>
          <div className="chat-cal-inner">{calOpen && <FamilyCalendar s={state} />}</div>
        </div>
      </header>

      <main className="mom-list" onClick={() => setReacting(null)}>
        {items.map((it) => {
          const day = dayOf(it.at)
          const sep = day !== lastDay ? <div className="mom-day">{formatDate(day)}</div> : null
          lastDay = day
          const mine = it.from === me
          const sender = memberOf(state, it.from)
          const myReaction = it.react?.reactions?.[me]
          const others = Object.entries(it.react?.reactions ?? {}).filter(([who]) => who !== me)
          const open = reacting === it.key
          return (
            <div key={it.key} className="mom-item">
              {sep}
              <section className={`mom-msg ${mine ? 'me' : 'other'}`}>
                {!mine && <Avatar member={sender} size={36} />}
                <div className="mom-msg-body" onClick={(e) => e.stopPropagation()}>
                  <span className="mom-name">
                    {mine ? '나' : sender?.name}
                    {mine ? <span className="dim"> · {sender?.name}</span> : it.note && <span className="dim"> · {it.note}</span>}
                  </span>
                  {open && it.react && (
                    <div className="react-pop" role="group" aria-label="공감 고르기">
                      {REACTIONS.map((r) => (
                        <button
                          key={r.emoji}
                          type="button"
                          aria-label={r.label}
                          onClick={() => {
                            run((s) => R.react(s, it.react!.target, r.emoji))
                            setReacting(null)
                          }}
                        >
                          {r.emoji}
                        </button>
                      ))}
                    </div>
                  )}
                  <div className="mom-bubble-wrap" onClick={() => it.react && setReacting(open ? null : it.key)}>
                    {it.node}
                  </div>
                  <div className="mom-meta">
                    <span className="mom-time">{timeOf(it.at)}</span>
                    {it.react &&
                      (myReaction ? (
                        <button type="button" className="react-chip mine" onClick={() => setReacting(open ? null : it.key)} aria-label="내 공감 바꾸기">
                          <span className="react-emoji">{myReaction}</span> {meMember?.name}
                        </button>
                      ) : (
                        <button type="button" className="react-chip" onClick={() => setReacting(open ? null : it.key)}>
                          <Icon name="smilePlus" size={18} stroke="#6B6B6B" width={1.8} />
                          공감
                        </button>
                      ))}
                    {others.map(([who, e]) => (
                      <span key={who} className="react-other">
                        {e} {nameOf(state, who)}
                      </span>
                    ))}
                  </div>
                </div>
              </section>
            </div>
          )
        })}
        <div ref={bottom} />
      </main>

      <footer className="mom-foot">
        <button type="button" className="mom-photo" onClick={() => fileInput.current?.click()} disabled={sendingPhoto} aria-label="사진 보내기">
          {sendingPhoto ? '…' : <Icon name="camera" size={22} stroke="#1A1A1A" width={2} />}
        </button>
        <label htmlFor="msg" className="sr-only">
          메시지
        </label>
        <input
          id="msg"
          className="mom-input"
          type="text"
          value={text}
          placeholder={sendingPhoto ? '사진 보내는 중…' : '메시지 쓰기'}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && !e.nativeEvent.isComposing && sendText()}
        />
        {text.trim() ? (
          <button type="button" className="mom-accent-btn" onClick={sendText}>
            <Icon name="send" size={18} stroke="#1A1A1A" width={2.4} />
            보내기
          </button>
        ) : (
          <button type="button" className="mom-accent-btn" onClick={() => navigate('/request/new')}>
            <Icon name="heart" size={18} stroke="#1A1A1A" width={2.4} />
            부탁
          </button>
        )}
        <input ref={fileInput} type="file" accept="image/*" multiple hidden onChange={(e) => sendPhotos(e.target.files)} />
      </footer>
    </div>
  )
}

/* ─────────── 말풍선 ─────────── */

function PostBubble({ post, mine }: { post: Post; mine: boolean }) {
  return (
    <div className={`bub ${mine ? 'bub-me' : 'bub-other'} ${post.photos.length ? 'bub-media' : 'bub-text-only'}`}>
      {post.photos.length > 0 && (
        <div className={`bub-photos n${Math.min(post.photos.length, 3)}`}>
          {post.photos.slice(0, 3).map((ph, i) => (
            <Photo key={i} src={ph} className="bub-photo" />
          ))}
        </div>
      )}
      {post.text && <p className="bub-text">{post.text}</p>}
      {post.comments.length > 0 && (
        <Link to={`/post/${post.id}`} className="bub-comments" onClick={(e) => e.stopPropagation()}>
          💬 댓글 {post.comments.length}개 보기
        </Link>
      )}
    </div>
  )
}

function AnswerButtons({ options, onPick }: { options: string[]; onPick: (o: string) => void }) {
  return (
    <div className={`ans ans-${options.length}`}>
      {options.map((o, i) => (
        <button
          key={o}
          type="button"
          className={i === 0 ? 'ans-primary' : 'ans-secondary'}
          onClick={(e) => {
            e.stopPropagation()
            onPick(o)
          }}
        >
          {o}
        </button>
      ))}
    </div>
  )
}

function Answered({ label, onChange }: { label: string; onChange: () => void }) {
  return (
    <div className="answered">
      <div className="answered-box">
        <span className="answered-check">
          <Icon name="check" size={12} stroke="#fff" width={3.5} />
        </span>
        {label}
      </div>
      <button
        type="button"
        className="ans-secondary tall"
        onClick={(e) => {
          e.stopPropagation()
          onChange()
        }}
      >
        답 바꾸기
      </button>
    </div>
  )
}

function QuestionBubble({ q, s }: { q: FamilyQuestion; s: FamilyState }) {
  const { run } = useStore()
  const me = s.currentUserId
  const answered = q.answers[me]
  const [changing, setChanging] = useState(false)
  const who = nameOf(s, q.askerId)
  const cardOnly = !!q.card && q.text === cardOf(q.card)?.title
  const pick = (o: string) => {
    if (run((st, c) => R.answerQuestion(st, c, q.id, o), `${who}에게 "${o}"라고 알렸어요`).ok) setChanging(false)
  }
  const body =
    answered && !changing ? (
      <Answered label={q.reminder ? '확인했어요' : `"${answered.option}"라고 답했어요`} onChange={() => setChanging(true)} />
    ) : (
      <AnswerButtons options={q.options} onPick={pick} />
    )

  if (q.card) {
    return (
      <div className="bub bub-other bub-card">
        <MessageCard design={q.card} message={q.message} photo={q.cardPhoto} textStyle={q.cardText} from={who} size="lg" />
        <div className="bub-card-body">
          {q.auto && <span className="bub-q-label">자동 안부</span>}
          {!cardOnly && <span className="bub-q-title">{q.text}</span>}
          {body}
        </div>
      </div>
    )
  }
  return (
    <div className="bub bub-other bub-q">
      <div className="bub-q-head">
        <span className="tile44">
          <Icon name={iconForText(q.text)} size={24} stroke="var(--accent)" width={2.2} />
        </span>
        <span className="bub-q-titles">
          <span className="bub-q-label">{q.auto ? '자동 안부' : q.reminder ? '알림' : '오늘 챙길 일'}</span>
          <span className="bub-q-title">{q.text}</span>
        </span>
      </div>
      {body}
    </div>
  )
}

const ANSWERS: { a: Availability; label: string }[] = [
  { a: 'AVAILABLE', label: '좋아요' },
  { a: 'RESCHEDULE', label: '다른 시간이 좋아요' },
  { a: 'UNAVAILABLE', label: '이번엔 어려워요' },
]

function ScheduleBubble({ p, s }: { p: SchedulePlan; s: FamilyState }) {
  const { run } = useStore()
  const me = s.currentUserId
  const answered = currentResponse(p, me)
  const [changing, setChanging] = useState(false)
  const who = nameOf(s, p.proposerId)
  return (
    <div className="bub bub-other bub-q">
      <div className="bub-q-head">
        <span className="tile44">
          <Icon name="calendarLine" size={24} stroke="var(--accent)" width={2.2} />
        </span>
        <span className="bub-q-titles">
          <span className="bub-q-label">{needsReconfirm(p, me) ? '시간이 바뀌었어요' : p.confirmed ? '정해진 일정' : '일정'}</span>
          <span className="bub-q-title">{p.title}</span>
          <span className="bub-q-sub">
            {formatDateTime(p.startAt)}
            {p.place && ` · ${p.place}`}
          </span>
        </span>
      </div>
      {answered && !changing ? (
        <Answered label={`"${AVAILABILITY_LABEL[answered.availability]}"라고 답했어요`} onChange={() => setChanging(true)} />
      ) : (
        <AnswerButtons
          options={ANSWERS.map((x) => x.label)}
          onPick={(label) => {
            const a = ANSWERS.find((x) => x.label === label)!.a
            if (run((st, c) => R.respondSchedule(st, c, p.id, a), `${who}에게 "${label}"라고 알렸어요`).ok) setChanging(false)
          }}
        />
      )}
    </div>
  )
}

function RequestBubble({ r, s }: { r: FamilyRequest; s: FamilyState }) {
  const { run } = useStore()
  const who = nameOf(s, r.requesterId)
  const mine = r.assigneeId === s.currentUserId
  return (
    <div className="bub bub-other bub-q">
      <div className="bub-q-head">
        <span className="tile44">
          <Icon name="heart" size={24} stroke="var(--accent)" width={2.2} />
        </span>
        <span className="bub-q-titles">
          <span className="bub-q-label">{mine ? '제가 하기로 했어요' : '부탁'}</span>
          <span className="bub-q-title">{r.title}</span>
          {r.detail && <span className="bub-q-sub">{r.detail}</span>}
        </span>
      </div>
      {r.status === 'OPEN' && <AnswerButtons options={['제가 할게요']} onPick={() => run((st, c) => R.claimRequest(st, c, r.id), `${who}에게 "제가 할게요"라고 알렸어요`)} />}
      {mine && r.status === 'CLAIMED' && r.purchase && <AnswerButtons options={['주문했어요']} onPick={() => run((st, c) => R.markInProgress(st, c, r.id), '주문했다고 알렸어요')} />}
      {mine && !r.purchase && <AnswerButtons options={['다 했어요']} onPick={() => run((st, c) => R.markDone(st, c, r.id), '다 했다고 알렸어요')} />}
      {mine && r.purchase && r.status === 'IN_PROGRESS' && <div className="answered-box">주문했어요. {josa(who, '이', '가')} 받으면 끝나요.</div>}
    </div>
  )
}

function plainStatus(r: FamilyRequest, s: FamilyState): string {
  const who = r.assigneeId ? nameOf(s, r.assigneeId) : ''
  switch (r.status) {
    case 'OPEN':
      return '아직 아무도 안 맡았어요'
    case 'CLAIMED':
      return `${josa(who, '이', '가')} 하기로 했어요`
    case 'IN_PROGRESS':
      return r.purchase ? `${josa(who, '이', '가')} 주문했어요. 받으시면 눌러 주세요` : `${josa(who, '이', '가')} 하고 있어요`
    case 'DONE':
      return '다 됐어요'
    case 'CANCELED':
      return '취소했어요'
  }
}

function MyRequestBubble({ r, s }: { r: FamilyRequest; s: FamilyState }) {
  const { run } = useStore()
  return (
    <div className="bub bub-me bub-q">
      <div className="bub-q-head">
        <span className="tile44">
          <Icon name="heart" size={24} stroke="var(--accent)" width={2.2} />
        </span>
        <span className="bub-q-titles">
          <span className="bub-q-label">내 부탁</span>
          <span className="bub-q-title">{r.title}</span>
          <span className="bub-q-sub">{plainStatus(r, s)}</span>
        </span>
      </div>
      {r.purchase && r.status === 'IN_PROGRESS' && <AnswerButtons options={['받았어요']} onPick={() => run((st, c) => R.markDone(st, c, r.id), '받았다고 알렸어요. 고마워요!')} />}
    </div>
  )
}

/** 펼침 달력: 날짜를 누르면 그날 일정을 쉬운 말로 */
function FamilyCalendar({ s }: { s: FamilyState }) {
  const [selected, setSelected] = useState(todayKey())
  const day = eventsOnDay(s, selected)
  return (
    <div className="family-cal">
      <MonthCalendar s={s} selected={selected} onSelect={setSelected} simple />
      <div className="family-cal-day">
        <b>{selected === todayKey() ? `오늘 · ${formatDate(selected)}` : formatDate(selected)}</b>
        {day.schedules.length + day.requests.length === 0 && <p className="dim">이 날은 가족 일정이 없어요.</p>}
        {day.schedules.map((p) => (
          <div key={p.id} className="family-cal-item">
            <span className="family-cal-time">{describeTime(p.startAt.slice(11, 16))}</span>
            <span className="grow">
              <b>{p.title}</b>
              {p.place && <span className="dim"> · {p.place}</span>}
              <span className={`family-cal-status ${p.confirmed ? 'ok' : ''}`}>{p.confirmed ? '정해졌어요' : '아직 정하는 중'}</span>
            </span>
          </div>
        ))}
        {day.requests.map((r) => (
          <div key={r.id} className="family-cal-item">
            <span className="family-cal-time">부탁</span>
            <span className="grow">
              <b>{r.title}</b>
              <span className="family-cal-status">{nameOf(s, r.requesterId)}님 부탁 · 이 날까지</span>
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}
