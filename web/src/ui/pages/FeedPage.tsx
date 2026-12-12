import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { formatRelative } from '../../domain/dates'
import { type FamilyState, type Post, REACTIONS, memberOf, nameOf, requestOf, scheduleOf, unreadCount } from '../../domain/models'
import * as R from '../../domain/rules'
import { useStore } from '../../store/store'
import { Avatar, PhotoStrip, ProfileMenu, RequestCard, ScheduleCard } from '../components/common'
import { Icon, Logo } from '../components/icons'
import { AskParentsCard, MyQuestions } from '../components/questions'
import { DueNudges } from './RoutinesPage'

/** 자녀 화면 머리말: 로고 · 우리집 오늘, · 알림 · 프로필 */
export function HomeHeader() {
  const { state } = useStore()
  const unread = unreadCount(state)
  return (
    <header className="d-home-head">
      <div className="row gap8">
        <Logo size={30} />
        <h1 className="wordmark" style={{ fontSize: 20 }}>
          <span className="w5">우리집 </span>
          <span className="w9">오늘</span>
          <span className="w9 accent">,</span>
        </h1>
      </div>
      <div className="row" style={{ gap: 6 }}>
        <Link to="/notifications" className="d-bell" aria-label={unread ? `알림 ${unread}개` : '알림'}>
          <Icon name="bell" size={22} width={2} />
          {unread > 0 && <span className="d-bell-dot" />}
        </Link>
        <ProfileMenu />
      </div>
    </header>
  )
}

/**
 * 가족 소식 (자녀 첫 화면, 디자인 시안 '민수 소식 홈')
 * 맨 위 '엄마·아빠께 물어보기', 내가 물어본 것의 답, 그 아래 가족 소식.
 */
export function FeedPage() {
  const { state } = useStore()
  const posts = [...state.posts].sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  return (
    <>
      <HomeHeader />
      <main className="d-feed">
        <DueNudges />
        <AskParentsCard />
        <MyQuestions s={state} />
        {posts.map((p) => (
          <PostCard key={p.id} post={p} s={state} />
        ))}
        {posts.length === 0 && <div className="empty">첫 소식을 올려 보세요</div>}
      </main>
      <Link to="/compose" className="fab">
        <Icon name="plus" size={20} stroke="var(--accent)" width={3} /> 소식 올리기
      </Link>
    </>
  )
}

export function PostCard({ post, s }: { post: Post; s: FamilyState }) {
  const { run } = useStore()
  const navigate = useNavigate()
  const linkedRequest = requestOf(s, post.linkedRequestId)
  const linkedPlan = scheduleOf(s, post.linkedScheduleId)
  const [picking, setPicking] = useState(false)
  const reactions = Object.entries(post.reactions ?? {})
  const mine = post.reactions?.[s.currentUserId]
  const pick = (emoji: string) => {
    run((st) => R.react(st, { kind: 'post', id: post.id }, emoji))
    setPicking(false)
  }
  return (
    <article className="d-post">
      <Link to={`/post/${post.id}`} className="d-post-head">
        <Avatar member={memberOf(s, post.authorId)} size={40} />
        <span className="d-post-who">
          <b>{nameOf(s, post.authorId)}</b>
          <span>{formatRelative(post.createdAt)}</span>
        </span>
      </Link>
      <PhotoStrip photos={post.photos} />
      {post.text && (
        <Link to={`/post/${post.id}`} className="d-post-text clamp6">
          {post.text}
        </Link>
      )}
      {/* 원글과 연결된 부탁/일정: 담당·상태가 바뀌면 여기서도 같은 최신 정보를 보여준다. */}
      {linkedRequest && <RequestCard r={linkedRequest} s={s} />}
      {linkedPlan && <ScheduleCard p={linkedPlan} s={s} />}
      {reactions.length > 0 && (
        <div className="d-reacts" aria-label="공감한 가족">
          {reactions.map(([who, e]) => (
            <span key={who} className={`d-react ${who === s.currentUserId ? 'mine' : ''}`}>
              <span className="d-react-emoji">{e}</span>
              {who === s.currentUserId ? '나' : nameOf(s, who)}
            </span>
          ))}
        </div>
      )}
      <div className="d-post-foot">
        <span className="d-post-meta">
          읽음 {post.readBy.length}명{post.comments.length > 0 && ` · 댓글 ${post.comments.length}`}
        </span>
        <div className="row" style={{ gap: 6 }}>
          <div className="d-react-wrap">
            {picking && (
              <>
                <div className="d-react-shade" onClick={() => setPicking(false)} />
                <div className="react-pop d-react-pop" role="group" aria-label="공감 고르기">
                  {REACTIONS.map((r) => (
                    <button key={r.emoji} type="button" aria-label={r.label} className={mine === r.emoji ? 'on' : ''} onClick={() => pick(r.emoji)}>
                      {r.emoji}
                    </button>
                  ))}
                </div>
              </>
            )}
            <button type="button" className={`d-pill-btn ${mine ? 'on' : ''}`} aria-expanded={picking} onClick={() => setPicking((v) => !v)}>
              {mine ? <span className="d-react-emoji">{mine}</span> : <Icon name="smilePlus" size={16} stroke="#6B6B6B" width={2} />}
              공감{reactions.length > 0 && ` ${reactions.length}`}
            </button>
          </div>
          <button type="button" className="d-pill-btn" onClick={() => navigate(`/post/${post.id}`)}>
            <Icon name="speech" size={16} stroke="#6B6B6B" width={2} />
            댓글
          </button>
        </div>
      </div>
    </article>
  )
}
