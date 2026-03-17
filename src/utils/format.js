// fmt: 숫자를 한국 원화 형식으로 변환
// Intl.NumberFormat: 브라우저 내장 국제화 API
// 예) 1613508 → "₩1,613,508"
export const fmt = (n) =>
  new Intl.NumberFormat('ko-KR', { style: 'currency', currency: 'KRW', maximumFractionDigits: 0 }).format(n)

// fmtNum: 숫자에 천단위 콤마만 추가 (통화 기호 없음)
// 예) 20 → "20" / 1000 → "1,000"
export const fmtNum = (n) =>
  new Intl.NumberFormat('ko-KR', { maximumFractionDigits: 0 }).format(n)

// fmtPct: 퍼센트 표시 (양수면 + 기호 추가, 소수점 2자리)
// 예) 2.345 → "+2.35%" / -1.5 → "-1.50%"
export const fmtPct = (n) => {
  const sign = n >= 0 ? '+' : ''
  return `${sign}${n.toFixed(2)}%`
}

// 지출 카테고리별 색상 (바 차트, 카테고리 배지에 사용)
export const CATEGORY_COLORS = {
  '식비':     '#FF6B6B',  // 빨강
  '교통비':   '#4ECDC4',  // 청록
  '쇼핑':     '#FFD93D',  // 노랑
  '문화/여가': '#A29BFE', // 보라
  '의료':     '#74B9FF',  // 하늘
  '통신':     '#55EFC4',  // 민트
  '기타':     '#B2BEC3',  // 회색
}

// 자산 종류별 색상 (파이 차트, 자산 구성 요약에 사용)
export const ASSET_COLORS = {
  '현금': '#007AFF',  // 파랑
  '주식': '#34C759',  // 초록
  '적금': '#FF9F0A',  // 주황
}

// 지출 카테고리 목록 (select 드롭다운 옵션으로 사용)
export const EXPENSE_CATEGORIES = ['식비', '교통비', '쇼핑', '문화/여가', '의료', '통신', '기타']
