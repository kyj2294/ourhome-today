import type { FamilyRequest, VendorChoice } from './models'

/** 제휴 판매처 수수료율 (수익 추정과 같은 3% 가정) */
export const COMMISSION_RATE = 0.03

/**
 * 판매처 비교 (시제품): 실제 쇼핑몰과 연결하지 않은 예시 판매처 3곳.
 * 가격은 부탁 제목으로 정해지는 예시 값이고, 화면에 '예시'라고 표시한다.
 */
export function vendorOptions(r: FamilyRequest): VendorChoice[] {
  let h = 0
  for (const ch of r.title) h = (h * 31 + ch.charCodeAt(0)) >>> 0
  const base = 18000 + (h % 25) * 1000
  const qty = r.purchase?.quantity ?? 1
  const price = (k: number) => Math.round((base * k * qty) / 100) * 100
  return [
    { name: '생활마트 (예시)', price: price(1), delivery: '내일 도착' },
    { name: '오픈마켓 (예시)', price: price(0.95), delivery: '모레 도착' },
    { name: '정기배송몰 (예시)', price: price(0.92), delivery: '정기배송 · 다음 교체 때 알림' },
  ]
}

export const commissionOf = (price: number) => Math.round((price * COMMISSION_RATE) / 10) * 10
