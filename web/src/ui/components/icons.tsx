/** 아이콘 모음 — 디자인 시안(우리집 오늘 리디자인)의 선 아이콘과 같은 모양 */
const shapes = {
  home: '<path d="M3.5 11L12 4l8.5 7"/><path d="M6 9.5V20h4.5v-4.5a1.5 1.5 0 0 1 3 0V20H18V9.5"/>',
  list: '<path d="M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01"/>',
  calendar: '<rect x="3.5" y="5" width="17" height="15" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
  calendarLine: '<rect x="3.5" y="5" width="17" height="15" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/><path d="M8 14h3"/>',
  alarm: '<circle cx="12" cy="13" r="7.5"/><path d="M12 9.5V13l2.5 1.5"/><path d="M4 5l3-2.5M20 5l-3-2.5"/>',
  family: '<circle cx="9" cy="8.5" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><circle cx="17" cy="9.5" r="2.8"/><path d="M16.5 14.5a5 5 0 0 1 5 5.5"/>',
  bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 21h4"/>',
  back: '<path d="M15 5l-7 7 7 7"/>',
  next: '<path d="M9 5l7 7-7 7"/>',
  chevronRight: '<path d="M9 6l6 6-6 6"/>',
  chevronDown: '<path d="M7 10l5 5 5-5"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  send: '<path d="M4 12l16-8-6 16-3-7z"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
  camera: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
  palette: '<path d="M12 3a9 9 0 1 0 0 18c1.2 0 1.6-1 1.1-2-.6-1.1.2-2.5 1.5-2.5H17a4 4 0 0 0 4-4C21 7 17 3 12 3z"/><path d="M7.5 11h.01M10 7.5h.01M14.5 7.5h.01"/>',
  cardHeart: '<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M12 15.5s-3.2-1.9-3.2-4.2a1.7 1.7 0 0 1 3.2-.8 1.7 1.7 0 0 1 3.2.8c0 2.3-3.2 4.2-3.2 4.2z"/>',
  pill: '<rect x="2.5" y="8.5" width="19" height="7" rx="3.5" transform="rotate(-40 12 12)"/><path d="M9.3 8.7l5.4 6.6"/>',
  bowl: '<path d="M3 11h18a9 7 0 0 1-18 0z"/><path d="M9 21h6"/><path d="M7 11c0-3 2.2-5 5-5s5 2 5 5"/>',
  water: '<path d="M12 3.5s6 6.4 6 11a6 6 0 0 1-12 0c0-4.6 6-11 6-11z"/>',
  moon: '<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>',
  smile: '<circle cx="12" cy="12" r="9"/><path d="M8.5 14a4.5 4.5 0 0 0 7 0"/><path d="M9 9.5h.01M15 9.5h.01"/>',
  hospital: '<rect x="4" y="4" width="16" height="17" rx="2"/><path d="M12 8v6M9 11h6"/>',
  edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/>',
  phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>',
  smilePlus: '<path d="M20.5 11A8.5 8.5 0 1 1 13 3.5"/><path d="M8.5 14.5a4.5 4.5 0 0 0 7 0"/><path d="M9 9.5h.01M15 9.5h.01"/><path d="M19 2.5v5M16.5 5h5"/>',
  speech: '<path d="M4 5h16v11H9l-5 4z"/>',
  heart: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
  share: '<path d="M8 12h8M14 8l4 4-4 4M6 5v14"/>',
  trash: '<path d="M5 7h14M10 11v6M14 11v6M7 7l1 13h8l1-13M9 7V4h6v3"/>',
  together: '<rect x="3.5" y="5" width="17" height="15" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/><path d="M9 14.5l2 2 4-4"/>',
} as const

export type IconName = keyof typeof shapes

export function Icon({ name, size = 24, stroke = 'currentColor', width = 2.2 }: { name: IconName; size?: number; stroke?: string; width?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={stroke}
      strokeWidth={width}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      dangerouslySetInnerHTML={{ __html: shapes[name] }}
    />
  )
}

/** 우리집 오늘 로고 (집 + 지붕 위 하트) */
export function Logo({ size = 30, color = 'var(--accent)', weight = 9 }: { size?: number; color?: string; weight?: number }) {
  return (
    <svg width={size} height={(size * 104) / 120} viewBox="0 0 120 104" fill="none" aria-hidden>
      <path d="M60 24 L49 13 A7.2 7.2 0 0 1 60 4.5 A7.2 7.2 0 0 1 71 13 Z" stroke={color} strokeWidth={weight} strokeLinejoin="round" strokeLinecap="round" />
      <path d="M8 50 L60 24 L112 50" stroke={color} strokeWidth={weight} strokeLinejoin="round" strokeLinecap="round" />
      <path d="M24 42 V96 H50 V80 A10 10 0 0 1 70 80 V96 H96 V42" stroke={color} strokeWidth={weight} strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  )
}

/** "우리집 오늘," 글자 로고 */
export function Wordmark({ size = 20, second = '오늘', comma = true }: { size?: number; second?: string; comma?: boolean }) {
  return (
    <span className="wordmark" style={{ fontSize: size }}>
      <span className="w5">우리집 </span>
      <span className="w9">{second}</span>
      {comma && <span className="w9 accent">,</span>}
    </span>
  )
}

/** 질문·자동화 글에 어울리는 아이콘 (글 내용으로 고른다) */
export function iconForText(text: string): IconName {
  if (/약/.test(text)) return 'pill'
  if (/식사|밥|점심|저녁|아침/.test(text)) return 'bowl'
  if (/물/.test(text)) return 'water'
  if (/자요|주무|잘 자/.test(text)) return 'moon'
  if (/병원/.test(text)) return 'hospital'
  return 'smile'
}
