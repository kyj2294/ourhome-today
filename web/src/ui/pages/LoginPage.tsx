import { useState } from 'react'
import { ROLE_LABEL } from '../../domain/models'
import { login } from '../../remote/api'
import { ACCOUNTS, DEMO_PIN } from '../../remote/config'
import { Icon, Logo } from '../components/icons'

const AVATAR: Record<string, [string, string]> = {
  m_mom: ['#FF5A5A', '#FFFFFF'],
  m_dad: ['#1A1A1A', '#FFFFFF'],
  m_minsu: ['#FFE4E2', '#C93434'],
  m_jieun: ['#F1F1F1', '#1A1A1A'],
}
const WITH: Record<string, string> = { m_mom: '엄마로', m_dad: '아빠로', m_minsu: '민수로', m_jieun: '지은으로' }

/**
 * 프로필 선택 (디자인 시안 '오늘은 누구세요?')
 * 나를 고르고 "○○로 시작하기"를 누르면 들어간다.
 * 프로토타입 계정은 예시 비밀번호로 바로 로그인하고, 비밀번호가 바뀐 계정이면 4자리를 묻는다.
 */
export function LoginPage({ onLogin }: { onLogin: (memberId: string) => Promise<void> }) {
  const [picked, setPicked] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [askPin, setAskPin] = useState(false)
  const [pin, setPin] = useState('')
  const [error, setError] = useState('')

  async function tryLogin(id: string, code: string) {
    setBusy(true)
    setError('')
    const err = await login(id, code)
    if (err) {
      setBusy(false)
      if (err === '비밀번호가 달라요') {
        if (askPin) setError(err)
        setAskPin(true)
        setPin('')
      } else setError(err)
      return
    }
    await onLogin(id)
  }

  const press = (d: string) => {
    if (busy || !picked) return
    const next = (pin + d).slice(0, 4)
    setPin(next)
    if (next.length === 4) void tryLogin(picked, next)
  }

  return (
    <main className="d-login">
      <span className="d-login-blob" aria-hidden />
      <div className="d-login-brand">
        <div className="row gap10">
          <Logo size={52} weight={7} />
          <span className="wordmark" style={{ fontSize: 24 }}>
            <span className="w5">우리집 </span>
            <span className="w9">오늘</span>
            <span className="w9 accent">,</span>
          </span>
        </div>
        <p>따로 살아도, 오늘을 함께</p>
      </div>

      <div className="d-login-title">
        <h1>오늘은 누구세요?</h1>
        <p>나를 선택하고 가족의 오늘을 확인해 보세요</p>
      </div>

      <div className="d-profiles">
        {ACCOUNTS.map((a) => {
          const on = picked === a.memberId
          const [bg, fg] = AVATAR[a.memberId] ?? [a.color, '#fff']
          return (
            <button
              key={a.memberId}
              type="button"
              className={`d-profile ${on ? 'on' : ''}`}
              aria-pressed={on}
              onClick={() => {
                setPicked(on ? null : a.memberId)
                setAskPin(false)
                setError('')
                setPin('')
              }}
            >
              <span className="d-profile-avatar" style={{ background: bg, color: fg }}>
                {a.name.slice(0, 1)}
              </span>
              <span className="d-profile-name">
                <b>{a.name}</b>
                <span>{ROLE_LABEL[a.role]}</span>
              </span>
              {on && (
                <span className="d-check" aria-hidden>
                  <Icon name="check" size={14} stroke="#fff" width={3.5} />
                </span>
              )}
            </button>
          )
        })}
      </div>

      <button type="button" className="d-invite" onClick={() => setError('가족 초대는 다음 단계에서 열려요')}>
        <Icon name="plus" size={16} width={2.5} />
        가족 초대하기
      </button>

      <div className="grow" />
      {error && !askPin && <p className="d-login-error">{error}</p>}

      {picked ? (
        <button type="button" className="d-primary" disabled={busy} onClick={() => tryLogin(picked, DEMO_PIN)}>
          {busy ? '들어가는 중…' : `${WITH[picked]} 시작하기`}
        </button>
      ) : (
        <button type="button" className="d-primary" disabled>
          나를 선택해 주세요
        </button>
      )}

      {askPin && picked && (
        <div className="d-sheet-backdrop" onClick={() => setAskPin(false)}>
          <section className="d-sheet d-pin" role="dialog" aria-label="비밀번호" onClick={(e) => e.stopPropagation()}>
            <span className="d-grabber" aria-hidden />
            <h2>비밀번호 4자리를 눌러 주세요</h2>
            <div className={`pin-dots ${error ? 'shake' : ''}`}>
              {[0, 1, 2, 3].map((i) => (
                <span key={i} className={i < pin.length ? 'on' : ''} />
              ))}
            </div>
            <p className="pin-msg">{busy ? '들어가는 중…' : error}</p>
            <div className="pin-pad">
              {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((d) => (
                <button key={d} onClick={() => press(d)}>
                  {d}
                </button>
              ))}
              <span />
              <button onClick={() => press('0')}>0</button>
              <button onClick={() => setPin((p) => p.slice(0, -1))} aria-label="지우기">
                ⌫
              </button>
            </div>
          </section>
        </div>
      )}
    </main>
  )
}
