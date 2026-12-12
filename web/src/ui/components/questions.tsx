import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { formatRelative } from '../../domain/dates'
import { josa } from '../../domain/korean'
import {
  CALL_ME_OPTION,
  CARD_DESIGNS,
  CARD_REPLY_OPTIONS,
  type CardDesign,
  type FamilyQuestion,
  type FamilyState,
  QUESTION_PRESETS,
  cardOf,
  memberOf,
  nameOf,
} from '../../domain/models'
import * as R from '../../domain/rules'
import { useStore } from '../../store/store'
import { CallButton } from './call'
import { type CardValue, CardSlot, MessageCard } from './cards'
import { AudiencePicker, Avatar, InfoHint, Modal } from './common'
import { Icon, type IconName, iconForText } from './icons'

/** 질문 빠른 선택에 어울리는 카드 */
const PRESET_CARD: Record<string, CardDesign> = { '💊': 'pill', '🍚': 'meal', '😊': 'cheer', '🏥': 'cheer' }

export interface QuestionForm {
  text: string
  options: string[]
  card?: CardValue
  targets: string[]
}

/** 디자인으로 기본 카드 만들기 */
export const cardValueOf = (design?: CardDesign): CardValue | undefined => {
  const c = cardOf(design)
  return c ? { design: c.id, message: c.message, text: c.text } : undefined
}

/** 규칙에 넘길 카드 필드 */
export const cardFields = (c?: CardValue) => ({ card: c?.design, message: c?.message, cardPhoto: c?.photo, cardText: c?.text })

/** 기본 받는 사람: 부모님 (없으면 나 빼고 모두) */
export function defaultTargets(s: FamilyState): string[] {
  const parents = s.members.filter((m) => m.role === 'parent' && m.id !== s.currentUserId).map((m) => m.id)
  return parents.length ? parents : s.members.filter((m) => m.id !== s.currentUserId).map((m) => m.id)
}

/** 질문·카드·안부 알림이 함께 쓰는 입력 칸 (디자인 시안 '물어보기') */
export function QuestionFields({ form, setForm, cardMode = false }: { form: QuestionForm; setForm: (f: QuestionForm) => void; cardMode?: boolean }) {
  const { state } = useStore()
  const options = [...form.options, '', ''].slice(0, 3)
  return (
    <>
      <div className="d-field">
        <span className="d-label">
          카드 {!cardMode && <span className="d-label-sub">(선택)</span>}
        </span>
        <CardSlot
          value={form.card}
          required={cardMode}
          from={nameOf(state, state.currentUserId)}
          onChange={(card) => setForm({ ...form, card, text: cardMode && card ? cardOf(card.design)!.title : form.text })}
        />
      </div>
      {!cardMode && (
        <label className="d-field">
          <span className="d-label">질문</span>
          <input className="d-input d-input-q" value={form.text} onChange={(e) => setForm({ ...form, text: e.target.value })} placeholder="예: 오늘 산책 다녀오셨어요?" />
        </label>
      )}
      <fieldset className="d-field">
        <legend className="d-label">
          답 버튼 <span className="d-label-sub">(2~3개)</span>
        </legend>
        {options.map((o, i) => (
          <div key={i} className="d-num-row">
            <span className="d-num" aria-hidden>
              {i + 1}
            </span>
            <input
              className="d-input"
              value={o}
              aria-label={`답 버튼 ${i + 1}`}
              placeholder={i === 2 ? '세 번째 버튼 (선택)' : `버튼 ${i + 1}`}
              onChange={(e) => setForm({ ...form, options: options.map((x, j) => (j === i ? e.target.value : x)) })}
            />
          </div>
        ))}
      </fieldset>
      <fieldset className="d-field">
        <legend className="d-label">누구에게</legend>
        <AudiencePicker s={state} value={form.targets} onChange={(targets) => setForm({ ...form, targets })} />
      </fieldset>
    </>
  )
}

const PRESET_ICON: Record<string, IconName> = { '💊': 'pill', '🍚': 'bowl', '😊': 'smile', '🏥': 'hospital' }

/**
 * 엄마·아빠께 물어보기 (자녀 화면 맨 위)
 * "약 드셨어요?" 같은 질문, 마음 카드, 안부 알림으로 들어가는 입구.
 */
export function AskParentsCard() {
  const { state } = useStore()
  const navigate = useNavigate()
  const [draft, setDraft] = useState<{ form: QuestionForm; cardMode: boolean } | null>(null)
  const parents = state.members.filter((m) => m.role === 'parent' && m.id !== state.currentUserId)
  const title = parents.length ? `${parents.map((p) => p.name).join('·')}께 물어보기` : '가족에게 물어보기'

  const open = (form: Omit<QuestionForm, 'targets'>, cardMode = false) => setDraft({ form: { ...form, targets: defaultTargets(state) }, cardMode })

  return (
    <section className="d-box d-ask">
      <h2 className="d-box-title">
        <Icon name="speech" size={20} stroke="var(--accent)" width={2.2} />
        {title}
      </h2>
      <div className="d-chips">
        {QUESTION_PRESETS.map((p) => (
          <button key={p.text} type="button" className="d-chip" onClick={() => open({ text: p.text, options: [...p.options], card: cardValueOf(PRESET_CARD[p.icon]) })}>
            <Icon name={PRESET_ICON[p.icon] ?? 'smile'} size={16} stroke="var(--accent)" width={2.2} />
            {p.text}
          </button>
        ))}
        <button type="button" className="d-chip d-chip-dashed" onClick={() => open({ text: '', options: ['네', '아니요'] })}>
          <Icon name="edit" size={16} stroke="#4A4A4A" width={2.2} />
          직접 쓰기
        </button>
      </div>
      <div className="d-grid2">
        <button
          type="button"
          className="d-big-btn accent"
          onClick={() => open({ text: CARD_DESIGNS[0].title, options: [...CARD_REPLY_OPTIONS], card: cardValueOf(CARD_DESIGNS[0].id) }, true)}
        >
          <Icon name="cardHeart" size={20} stroke="#1A1A1A" width={2.2} />
          마음 카드
        </button>
        <button type="button" className="d-big-btn dark" onClick={() => navigate('/routines')}>
          <Icon name="alarm" size={20} stroke="#FFFFFF" width={2.2} />
          안부 알림
        </button>
      </div>
      {draft && <AskDialog initial={draft.form} cardMode={draft.cardMode} onClose={() => setDraft(null)} />}
    </section>
  )
}

function AskDialog({ initial, cardMode, onClose }: { initial: QuestionForm; cardMode: boolean; onClose: () => void }) {
  const { state, run } = useStore()
  const [form, setForm] = useState(initial)
  const names = form.targets.map((t) => nameOf(state, t)).join('·')
  const send = () => {
    const o = run(
      (s, c) => R.askQuestion(s, c, { text: form.text, options: form.options, targetIds: form.targets, ...cardFields(form.card) }),
      cardMode ? `${names}께 카드를 보냈어요` : `${names}께 물어봤어요`,
    )
    if (o.ok) onClose()
  }
  return (
    <Modal
      title={cardMode ? '마음 카드 보내기' : '물어보기'}
      onClose={onClose}
      footer={
        <>
          <button type="button" className="btn btn-text" onClick={onClose}>
            닫기
          </button>
          <button type="button" className="btn btn-primary" onClick={send} disabled={form.targets.length === 0}>
            <Icon name="send" size={18} stroke="var(--accent)" width={2.4} />
            {form.targets.length ? `${form.targets.length}명에게 보내기` : '받을 사람을 골라 주세요'}
          </button>
        </>
      }
    >
      <QuestionFields form={form} setForm={setForm} cardMode={cardMode} />
      <InfoHint>
        {names || '부모님'} 화면에 {form.card ? '카드와 ' : ''}큰 버튼으로 떠요. 하나만 누르면 답이 와요.
      </InfoHint>
    </Modal>
  )
}

/** 내가 물어본 것과 받은 답 (자녀 화면) */
export function MyQuestions({ s }: { s: FamilyState }) {
  const mine = s.questions.filter((q) => q.askerId === s.currentUserId).slice(0, 3)
  if (mine.length === 0) return null
  return (
    <>
      {mine.map((q) => (
        <section key={q.id} className="d-box d-qres">
          <div className="d-qres-head">
            <h2 className="d-box-title">
              <span className="tile32">
                <Icon name={iconForText(q.text)} size={18} stroke="var(--accent)" width={2.2} />
              </span>
              <span className="d-qres-title">{q.text}</span>
            </h2>
            <span className="d-qres-date">
              {q.auto && '자동 · '}
              {formatRelative(q.createdAt)}
            </span>
          </div>
          <div className="d-qres-rows">
            {q.targetIds.map((t) => {
              const a = q.answers[t]
              const tone = !a ? '' : a.option === CALL_ME_OPTION ? 'alert' : a.option === q.options[0] ? 'good' : 'soft'
              return (
                <div key={t} className="d-qres-row">
                  <span className="d-qres-who">
                    <Avatar member={memberOf(s, t)} size={30} />
                    {nameOf(s, t)}
                  </span>
                  <span className="row gap8">
                    {a?.option === CALL_ME_OPTION && <CallButton memberId={t} className="btn btn-tonal call-small" />}
                    <span className={`d-status ${tone}`}>{a ? (q.reminder ? '확인했어요' : a.option) : q.reminder ? '아직 확인 전' : '아직 답 전'}</span>
                  </span>
                </div>
              )
            })}
          </div>
        </section>
      ))}
    </>
  )
}

/** 부모님 화면: 질문(또는 카드) 하나에 큰 답 버튼 */
export function ParentQuestionAsk({ q, s }: { q: FamilyQuestion; s: FamilyState }) {
  const { run } = useStore()
  const me = s.currentUserId
  const answered = q.answers[me]
  const [changing, setChanging] = useState(false)
  const who = nameOf(s, q.askerId)
  const isCardOnly = !!q.card && q.text === cardOf(q.card)?.title

  if (answered && !changing) {
    return (
      <section className="p-card">
        {q.card && <MessageCard design={q.card} photo={q.cardPhoto} size="sm" />}
        <div className="p-ask-title">{q.text}</div>
        <p className="p-answered">{q.reminder ? '✓ 확인했어요' : `✓ "${answered.option}"라고 답했어요`}</p>
        <button className="p-btn p-btn-soft" onClick={() => setChanging(true)}>
          답 바꾸기
        </button>
      </section>
    )
  }
  return (
    <section className="p-card p-ask">
      <div className="p-who">
        {q.auto && '자동 안부 · '}
        {q.reminder ? `🔔 ${josa(who, '이', '가')} 알려 줘요` : q.card ? `${josa(who, '이', '가')} 카드를 보냈어요` : `${josa(who, '이', '가')} 물어봐요`}
      </div>
      {q.card && <MessageCard design={q.card} message={q.message} photo={q.cardPhoto} textStyle={q.cardText} from={who} size="lg" />}
      {!isCardOnly && <div className="p-ask-title p-question">{q.text}</div>}
      <div className="p-answers">
        {q.options.map((o, i) => (
          <button
            key={o}
            className={`p-btn ${i === 0 ? 'p-btn-primary' : 'p-btn-soft'}`}
            onClick={() => run((st, c) => R.answerQuestion(st, c, q.id, o), `${who}에게 "${o}"라고 알렸어요`).ok && setChanging(false)}
          >
            {o}
          </button>
        ))}
      </div>
    </section>
  )
}
