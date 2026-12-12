import { useState } from 'react'
import { CARD_DESIGNS, DAY_LABELS, QUESTION_PRESETS, type Routine, type RoutineMode, cardOf, routineModeOf, describeDays, describeTime, memberOf, nameOf } from '../../domain/models'
import * as R from '../../domain/rules'
import { useStore } from '../../store/store'
import { type CardValue, CardSlot } from '../components/cards'
import { AudiencePicker, Avatar, Modal, TopBar } from '../components/common'
import { Icon, type IconName, iconForText } from '../components/icons'
import { cardFields, cardValueOf, defaultTargets } from '../components/questions'

/*
 * 안부 알림 (자녀 화면 탭) — 핸드폰 알람처럼
 * 자녀가 "언제 · 무엇을 · 누구에게 · 어떻게"를 정한다. 어떻게는 만들 때 고른다:
 *  - 나에게 알려 주기(기본): 그 시간에 자녀에게 "여쭤볼 시간이에요"를 알려 주고, 보내기는 자녀가 직접.
 *  - 자동으로 보내기: 그 시간에 앱이 부모님께 바로 보낸다. 부모님 화면에는 '자동 안부'라고 표시한다.
 */

type Action = 'question' | 'card' | 'reminder'

interface Draft {
  id?: string
  days: number[]
  times: string[]
  action: Action
  text: string
  options: string[]
  card?: CardValue
  targets: string[]
  mode?: RoutineMode
}

const MODE_INFO: Record<RoutineMode, { icon: string; label: string; desc: string }> = {
  nudge: { icon: '🔔', label: '나에게 알려 주기', desc: '그 시간에 나에게 알려 줘요. 보내기는 내가 직접' },
  auto: { icon: '⏱️', label: '자동으로 보내기', desc: "그 시간에 바로 보내요. 부모님 화면엔 '자동 안부'로 보여요" },
}

const ALL = [0, 1, 2, 3, 4, 5, 6]
const TEMPLATES: { label: string; icon: IconName; draft: Omit<Draft, 'targets'> }[] = [
  { label: '아침·저녁 약 확인', icon: 'pill', draft: { days: ALL, times: ['08:00', '20:00'], action: 'question', text: '약 드셨어요?', options: [...QUESTION_PRESETS[0].options], card: cardValueOf('pill') } },
  { label: '점심 식사 확인', icon: 'bowl', draft: { days: ALL, times: ['12:30'], action: 'question', text: '점심 드셨어요?', options: ['먹었어요', '아직이요'], card: cardValueOf('meal') } },
  { label: '물 마실 시간 알림', icon: 'water', draft: { days: ALL, times: ['10:00', '15:00'], action: 'reminder', text: '💧 물 한 잔 드실 시간이에요', options: [] } },
  { label: '저녁 잘 자요 카드', icon: 'moon', draft: { days: ALL, times: ['21:00'], action: 'card', text: '잘 자요', options: ['고마워 ❤️', '나도 사랑해 😊'], card: cardValueOf('night') } },
]

const ACTION_INFO: Record<Action, { icon: string; label: string; desc: string }> = {
  question: { icon: '❓', label: '질문 + 답 버튼', desc: '예: 약 드셨어요? → 먹었어요 / 아직이요' },
  card: { icon: '💌', label: '카드 보내기', desc: '예쁜 카드에 마음을 담아 보내요' },
  reminder: { icon: '🔔', label: '알림만', desc: '예: 물 드실 시간이에요 (답은 "알겠어요" 하나)' },
}

const actionOf = (r: Routine): Action => (r.reminder ? 'reminder' : r.card && r.text === cardOf(r.card)?.title ? 'card' : 'question')

export function RoutinesPage() {
  const { state } = useStore()
  const [draft, setDraft] = useState<Draft | null>(null)
  const mine = state.routines.filter((r) => r.ownerId === state.currentUserId)
  const others = state.routines.filter((r) => r.ownerId !== state.currentUserId)

  const startNew = (t?: (typeof TEMPLATES)[number]) =>
    setDraft(
      t
        ? { ...t.draft, days: [...t.draft.days], times: [...t.draft.times], options: [...t.draft.options], targets: defaultTargets(state) }
        : { days: ALL, times: ['09:00'], action: 'question', text: '', options: ['네', '아니요'], targets: defaultTargets(state) },
    )
  const edit = (r: Routine) =>
    setDraft({
      id: r.id,
      days: [...r.days],
      times: [...r.times],
      action: actionOf(r),
      text: r.text,
      options: [...r.options],
      card: r.card ? { design: r.card, message: r.message ?? '', photo: r.cardPhoto, text: r.cardText } : undefined,
      targets: [...r.targetIds],
      mode: routineModeOf(r),
    })

  return (
    <>
      <TopBar title="안부 알림" desc="시간을 정해 두고, 만들 때 고르세요. 그때 나에게 알려 주거나, 자동으로 보내요." />
      <main className="d-auto">
        <DueNudges />
        {mine.length === 0 ? (
          <section className="d-box d-auto-empty">
            <span className="tile56">
              <Icon name="alarm" size={28} stroke="var(--accent)" width={2.2} />
            </span>
            <p>아직 만든 안부 알림이 없어요</p>
            <button type="button" className="d-big-btn dark wide" onClick={() => startNew()}>
              <Icon name="plus" size={20} stroke="var(--accent)" width={3} />새 안부 알림 만들기
            </button>
          </section>
        ) : (
          <section className="d-auto-mine">
            {mine.map((r) => (
              <AlarmRow key={r.id} r={r} onEdit={() => edit(r)} />
            ))}
            <button type="button" className="d-big-btn dark wide" onClick={() => startNew()}>
              <Icon name="plus" size={20} stroke="var(--accent)" width={3} />새 안부 알림 만들기
            </button>
          </section>
        )}

        <section className="d-auto-sec">
          <h2 className="d-h2">추천</h2>
          <div className="d-grid2">
            {TEMPLATES.map((t) => (
              <button key={t.label} type="button" className="d-tpl" onClick={() => startNew(t)}>
                <span className="tile36">
                  <Icon name={t.icon} size={20} stroke="var(--accent)" width={2.2} />
                </span>
                <span className="d-tpl-text">
                  <b>{t.label}</b>
                  <span>
                    {describeDays(t.draft.days)} · {t.draft.times.map(describeTime).join(', ')}
                  </span>
                </span>
              </button>
            ))}
          </div>
        </section>

        {others.length > 0 && (
          <section className="d-auto-sec">
            <h2 className="d-h2">다른 가족이 만든 안부 알림</h2>
            {others.map((r) => (
              <article key={r.id} className="d-box d-other-auto">
                <div className="d-other-main">
                  <span className="d-other-time">{r.times.map(describeTime).join(' · ')}</span>
                  <span className="d-other-what">
                    <b>{describeDays(r.days)}</b>·
                    <Icon name={iconForText(r.text)} size={16} stroke="var(--accent)" width={2.2} />
                    {r.text}
                  </span>
                </div>
                <span className="d-owner">
                  <Avatar member={memberOf(state, r.ownerId)} size={24} />
                  {nameOf(state, r.ownerId)}
                </span>
              </article>
            ))}
          </section>
        )}
      </main>
      {draft && <AutomationWizard initial={draft} onClose={() => setDraft(null)} />}
    </>
  )
}

/** 시간이 되어 알려 준 안부: 내가 직접 보내거나, 이미 연락했으면 넘긴다 */
export function DueNudges() {
  const { state, run } = useStore()
  const due = state.routines.filter((r) => r.ownerId === state.currentUserId && r.enabled && r.dueAt)
  if (due.length === 0) return null
  return (
    <section className="d-box d-due">
      <h2 className="d-box-title">
        <Icon name="alarm" size={20} stroke="var(--accent)" width={2.2} />
        여쭤볼 시간이에요
      </h2>
      {due.map((r) => (
        <div key={r.id} className="d-due-row">
          <div className="d-due-what">
            <b>{r.targetIds.map((t) => nameOf(state, t)).join('·')}께</b> {r.text}
            <span className="muted small"> · {describeTime(new Date(r.dueAt!).toTimeString().slice(0, 5))}</span>
          </div>
          <div className="row gap8">
            <button className="btn btn-primary" onClick={() => run((s, c) => R.sendRoutineNow(s, c, r.id), '보냈어요')}>
              지금 보내기
            </button>
            <button className="btn btn-text" onClick={() => run((s) => R.dismissRoutineDue(s, r.id), '이번엔 넘겼어요')}>
              이미 연락했어요
            </button>
          </div>
        </div>
      ))}
    </section>
  )
}

/** 알람 앱처럼: 큰 시간, 요일 글자, 켜기/끄기 */
function AlarmRow({ r, onEdit }: { r: Routine; onEdit: () => void }) {
  const { state, run } = useStore()
  const action = actionOf(r)
  return (
    <div className={`alarm ${r.enabled ? '' : 'alarm-off'}`}>
      <div className="alarm-top">
        <button className="alarm-main" onClick={onEdit} aria-label="고치기">
          <div className="alarm-times">{r.times.map(describeTime).join(' · ')}</div>
          <div className="alarm-days">
            {[1, 2, 3, 4, 5, 6, 0].map((d) => (
              <span key={d} className={r.days.includes(d) ? 'on' : ''}>
                {DAY_LABELS[d]}
              </span>
            ))}
          </div>
          <div className="alarm-what">
            {ACTION_INFO[action].icon} {r.card && action !== 'reminder' && `${cardOf(r.card)?.emoji} `}
            {r.text}
            <span className="muted"> → {r.targetIds.map((t) => nameOf(state, t)).join('·')}</span>
          </div>
          <div className={`alarm-mode ${routineModeOf(r) === 'auto' ? 'auto' : ''}`}>
            {MODE_INFO[routineModeOf(r)].icon} {MODE_INFO[routineModeOf(r)].label}
          </div>
        </button>
        <input
          type="checkbox"
          className="switch"
          checked={r.enabled}
          aria-label="켜기/끄기"
          onChange={(e) => run((s, c) => R.setRoutineEnabled(s, c, r.id, e.target.checked), e.target.checked ? '켰어요' : '껐어요')}
        />
      </div>
      <div className="row gap8">
        <button className="btn btn-text" onClick={onEdit}>
          고치기
        </button>
        <button className="btn btn-text" onClick={() => run((s, c) => R.sendRoutineNow(s, c, r.id), '보냈어요')}>
          지금 보내기
        </button>
        <button className="btn btn-text danger" onClick={() => confirm('이 안부 알림을 지울까요?') && run((s) => R.deleteRoutine(s, r.id), '지웠어요')}>
          지우기
        </button>
      </div>
    </div>
  )
}

/** 만들기·고치기: ① 언제 → ② 무엇을 → ③ 누구에게 */
function AutomationWizard({ initial, onClose }: { initial: Draft; onClose: () => void }) {
  const { state, run } = useStore()
  const [d, setD] = useState(initial)
  const [step, setStep] = useState(initial.id ? 3 : 1)
  const set = (patch: Partial<Draft>) => setD((x) => ({ ...x, ...patch }))
  const quick = [
    { label: '매일', days: ALL },
    { label: '평일', days: [1, 2, 3, 4, 5] },
    { label: '주말', days: [0, 6] },
  ]
  const toggleDay = (n: number) => set({ days: d.days.includes(n) ? d.days.filter((x) => x !== n) : [...d.days, n] })

  const chooseAction = (action: Action) => {
    if (action === 'card') {
      const card = d.card ?? cardValueOf(CARD_DESIGNS[0].id)!
      set({ action, card, text: cardOf(card.design)!.title, options: ['고마워 ❤️', '나도 사랑해 😊'] })
    } else if (action === 'reminder') {
      set({ action, card: undefined, text: d.action === 'reminder' ? d.text : '', options: [] })
    } else {
      set({ action, text: d.action === 'question' ? d.text : '', options: d.action === 'question' ? d.options : ['네', '아니요'] })
    }
  }

  const save = () => {
    const draft = {
      text: d.text,
      options: d.options,
      targetIds: d.targets,
      ...cardFields(d.action === 'reminder' ? undefined : d.card),
      reminder: d.action === 'reminder',
      days: d.days,
      times: d.times,
      mode: d.mode ?? 'nudge',
    }
    const o = d.id ? run((s, c) => R.updateRoutine(s, c, d.id!, draft), '고쳤어요') : run((s, c) => R.createRoutine(s, c, draft), '안부 알림을 만들었어요')
    if (o.ok) onClose()
  }

  const options = [...d.options, '', ''].slice(0, 3)
  const steps = ['언제', '무엇을', '누구 · 어떻게']
  const mode = d.mode ?? 'nudge'

  return (
    <Modal
      title={d.id ? '안부 알림 고치기' : '새 안부 알림'}
      onClose={onClose}
      footer={
        <>
          {step > 1 ? (
            <button className="btn btn-text" onClick={() => setStep(step - 1)}>
              이전
            </button>
          ) : (
            <button className="btn btn-text" onClick={onClose}>
              닫기
            </button>
          )}
          {step < 3 ? (
            <button className="btn btn-primary" onClick={() => setStep(step + 1)}>
              다음
            </button>
          ) : (
            <button className="btn btn-primary" onClick={save}>
              {d.id ? '저장' : '만들기'}
            </button>
          )}
        </>
      }
    >
      <ol className="wizard-steps">
        {steps.map((label, i) => (
          <li key={label} className={i + 1 === step ? 'on' : i + 1 < step ? 'done' : ''}>
            <button onClick={() => setStep(i + 1)}>
              {i + 1}. {label}
            </button>
          </li>
        ))}
      </ol>

      {step === 1 && (
        <>
          <div className="field">
            <span>시간</span>
            {d.times.map((t, i) => (
              <div key={i} className="row gap8">
                <input className="input grow time-input" type="time" value={t} onChange={(e) => set({ times: d.times.map((x, j) => (j === i ? e.target.value : x)) })} aria-label={`시간 ${i + 1}`} />
                {d.times.length > 1 && (
                  <button className="btn btn-text" onClick={() => set({ times: d.times.filter((_, j) => j !== i) })}>
                    빼기
                  </button>
                )}
              </div>
            ))}
            {d.times.length < 4 && (
              <button className="btn btn-text" onClick={() => set({ times: [...d.times, '18:00'] })}>
                + 시간 추가
              </button>
            )}
          </div>
          <div className="field">
            <span>반복 · {describeDays(d.days) || '요일을 골라 주세요'}</span>
            <div className="chips">
              {quick.map((q) => (
                <button key={q.label} type="button" className={`chip ${describeDays(d.days) === q.label ? 'chip-on' : ''}`} onClick={() => set({ days: q.days })}>
                  {q.label}
                </button>
              ))}
            </div>
            <div className="day-picker">
              {[1, 2, 3, 4, 5, 6, 0].map((n) => (
                <button key={n} type="button" className={d.days.includes(n) ? 'on' : ''} onClick={() => toggleDay(n)}>
                  {DAY_LABELS[n]}
                </button>
              ))}
            </div>
          </div>
        </>
      )}

      {step === 2 && (
        <>
          <div className="action-choices">
            {(Object.keys(ACTION_INFO) as Action[]).map((a) => (
              <button key={a} className={`action-choice ${d.action === a ? 'on' : ''}`} onClick={() => chooseAction(a)}>
                <span className="action-icon">{ACTION_INFO[a].icon}</span>
                <span>
                  <b>{ACTION_INFO[a].label}</b>
                  <span className="muted small">{ACTION_INFO[a].desc}</span>
                </span>
              </button>
            ))}
          </div>
          {d.action !== 'reminder' && (
            <div className="field">
              <span>카드 {d.action === 'card' ? '' : '(선택)'}</span>
              <CardSlot
                value={d.card}
                required={d.action === 'card'}
                from={nameOf(state, state.currentUserId)}
                onChange={(card) => set({ card, text: d.action === 'card' && card ? cardOf(card.design)!.title : d.text })}
              />
            </div>
          )}
          {d.action !== 'card' && (
            <label className="field">
              <span>{d.action === 'reminder' ? '알릴 내용' : '질문'}</span>
              <input
                className="input"
                value={d.text}
                onChange={(e) => set({ text: e.target.value })}
                placeholder={d.action === 'reminder' ? '예: 💧 물 한 잔 드실 시간이에요' : '예: 약 드셨어요?'}
              />
            </label>
          )}
          {d.action !== 'reminder' && (
            <div className="field">
              <span>답 버튼 (2~3개)</span>
              {options.map((o, i) => (
                <input
                  key={i}
                  className="input"
                  value={o}
                  placeholder={i === 2 ? '세 번째 버튼 (선택)' : `버튼 ${i + 1}`}
                  onChange={(e) => set({ options: options.map((x, j) => (j === i ? e.target.value : x)) })}
                />
              ))}
            </div>
          )}
        </>
      )}

      {step === 3 && (
        <>
          <div className="field">
            <span>누구에게</span>
            <AudiencePicker s={state} value={d.targets} onChange={(targets) => set({ targets })} />
          </div>
          <div className="field">
            <span>어떻게 보낼까요?</span>
            <div className="action-choices">
              {(Object.keys(MODE_INFO) as RoutineMode[]).map((m) => (
                <button key={m} type="button" className={`action-choice ${mode === m ? 'on' : ''}`} onClick={() => set({ mode: m })}>
                  <span className="action-icon">{MODE_INFO[m].icon}</span>
                  <span>
                    <b>{MODE_INFO[m].label}</b>
                    <span className="muted small">{MODE_INFO[m].desc}</span>
                  </span>
                </button>
              ))}
            </div>
          </div>
          <div className="card soft wizard-summary">
            <b>{mode === 'auto' ? '이 시간에 자동으로 보내요 · 보낸 뒤 나에게 알려 줘요' : '이 시간에 나에게 알려 줘요 · 보내기는 내가 직접'}</b>
            <div>
              ⏰ {describeDays(d.days) || '요일 없음'} · {d.times.map(describeTime).join(', ')}
            </div>
            <div>
              {ACTION_INFO[d.action].icon} {d.text || '(내용 없음)'}
              {d.action !== 'reminder' && d.options.filter(Boolean).length > 0 && <span className="muted"> → {d.options.filter(Boolean).join(' / ')}</span>}
            </div>
            <div>👤 {d.targets.map((t) => nameOf(state, t)).join('·') || '받는 사람 없음'}</div>
          </div>
        </>
      )}
    </Modal>
  )
}
