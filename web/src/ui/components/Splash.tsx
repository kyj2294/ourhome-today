import { Logo } from './icons'

/** 스플래시 (디자인 시안: 코랄 바탕 + 흰 로고) */
export function Splash() {
  return (
    <div className="d-splash" role="status" aria-label="우리집 오늘 불러오는 중">
      <span className="d-splash-ring a" aria-hidden />
      <span className="d-splash-ring b" aria-hidden />
      <Logo size={148} color="#FFFFFF" weight={6} />
      <div className="d-splash-text">
        <h1>
          <span className="w5">우리집 </span>
          <span className="w9">오늘</span>
          <span className="w9" style={{ color: '#FFFFFF' }}>
            ,
          </span>
        </h1>
        <p>따로 살아도, 오늘을 함께</p>
      </div>
    </div>
  )
}
