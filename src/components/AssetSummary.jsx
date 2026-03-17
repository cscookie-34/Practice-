// fmt: 금액을 "1,234,567원" 형식으로 포맷
// fmtPct: 퍼센트 포맷
// ASSET_COLORS: 현금/주식/적금 색상 상수
import { fmt, fmtNum, fmtPct, ASSET_COLORS } from '../utils/format'
// recharts: React용 차트 라이브러리
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts'

// 파이 차트 위에 마우스를 올렸을 때 나타나는 툴팁 컴포넌트
// active: 툴팁이 활성화됐는지, payload: 해당 조각의 데이터
function CustomTooltip({ active, payload }) {
  if (!active || !payload?.length) return null  // 비활성 상태면 아무것도 렌더링 안 함
  const { name, value } = payload[0].payload    // 조각의 이름과 값 추출
  return (
    <div style={{ background: 'rgba(255,255,255,0.95)', borderRadius: 12, padding: '8px 14px', boxShadow: '0 4px 20px rgba(0,0,0,0.12)', fontSize: 13 }}>
      <div style={{ fontWeight: 600 }}>{name}</div>
      <div style={{ color: '#636366' }}>{fmt(value)}</div>
    </div>
  )
}

// AssetSummary: 총 자산 카드 + 파이 차트 카드를 렌더링하는 컴포넌트
// cash: 현금, savings: 적금, stocks: 주식 배열
export default function AssetSummary({ cash, savings, stocks }) {
  // 주식 평가금액 합계: 수량 × 현재가
  const stockTotal = stocks.reduce((s, st) => s + st.quantity * st.currentPrice, 0)
  // 주식 전일 평가금액 합계: 수량 × 전일가 (등락 계산용)
  const stockPrevTotal = stocks.reduce((s, st) => s + st.quantity * st.prevPrice, 0)
  const total = cash + savings + stockTotal          // 오늘 총 자산
  const prevTotal = cash + savings + stockPrevTotal  // 전일 총 자산
  const change = total - prevTotal                   // 전일 대비 변화액
  const changePct = prevTotal > 0 ? (change / prevTotal) * 100 : 0  // 변화율 (%)
  const isUp = change >= 0  // 상승 여부 (색상 분기용)

  // 파이 차트 데이터: 값이 0인 항목은 제외
  const pieData = [
    { name: '현금', value: cash },
    { name: '주식', value: stockTotal },
    { name: '적금', value: savings },
  ].filter(d => d.value > 0)

  return (
    <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap' }}>
      {/* 총 자산 카드 */}
      <div style={card}>
        <div style={{ fontSize: 13, fontWeight: 500, color: '#8e8e93', marginBottom: 8, letterSpacing: 0.3 }}>총 자산</div>
        <div style={{ fontSize: 36, fontWeight: 700, letterSpacing: -1, color: '#1c1c1e' }}>
          {fmt(total)}
        </div>
        {/* 전일 대비 등락 표시: 상승이면 초록, 하락이면 빨강 */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 6 }}>
          <span style={{
            fontSize: 14, fontWeight: 600,
            color: isUp ? '#34C759' : '#FF3B30',
            background: isUp ? 'rgba(52,199,89,0.1)' : 'rgba(255,59,48,0.1)',
            borderRadius: 6, padding: '2px 8px'
          }}>
            {fmtPct(changePct)}
          </span>
          <span style={{ fontSize: 14, color: isUp ? '#34C759' : '#FF3B30', fontWeight: 500 }}>
            {isUp ? '+' : ''}{fmt(change)}
          </span>
          <span style={{ fontSize: 12, color: '#aeaeb2' }}>전일 대비</span>
        </div>

        {/* 자산 구성 요약: 현금/주식/적금 각각의 비율과 금액 */}
        <div style={{ marginTop: 20, display: 'flex', flexDirection: 'column', gap: 8 }}>
          {[{ label: '현금', value: cash }, { label: '주식', value: stockTotal }, { label: '적금', value: savings }].map(item => (
            <div key={item.label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                {/* 색상 점: ASSET_COLORS에서 해당 항목 색상 가져옴 */}
                <div style={{ width: 8, height: 8, borderRadius: 4, background: ASSET_COLORS[item.label] }} />
                <span style={{ fontSize: 14, color: '#636366' }}>{item.label}</span>
              </div>
              <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                {/* 비율: 해당 자산 / 총 자산 × 100, 소수점 1자리 */}
                <span style={{ fontSize: 12, color: '#aeaeb2' }}>{total > 0 ? ((item.value / total) * 100).toFixed(1) : 0}%</span>
                <span style={{ fontSize: 14, fontWeight: 500 }}>{fmt(item.value)}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 파이 차트 카드 */}
      <div style={{ ...card, display: 'flex', flexDirection: 'column', alignItems: 'center', minWidth: 220 }}>
        <div style={{ fontSize: 13, fontWeight: 500, color: '#8e8e93', marginBottom: 8, letterSpacing: 0.3, alignSelf: 'flex-start' }}>자산 구성</div>
        {/* ResponsiveContainer: 부모 너비에 맞게 차트 크기를 자동 조절 */}
        <ResponsiveContainer width="100%" height={200}>
          <PieChart>
            <Pie
              data={pieData}
              cx="50%"         // 차트 중심 x 위치
              cy="50%"         // 차트 중심 y 위치
              innerRadius={55} // 도넛 차트의 안쪽 반지름
              outerRadius={85} // 도넛 차트의 바깥쪽 반지름
              paddingAngle={3} // 조각 사이 간격
              dataKey="value"  // 차트 크기 기준 필드
              strokeWidth={0}  // 조각 테두리 없음
            >
              {/* 각 조각에 ASSET_COLORS의 색상 적용 */}
              {pieData.map((entry) => (
                <Cell key={entry.name} fill={ASSET_COLORS[entry.name]} />
              ))}
            </Pie>
            {/* 마우스 오버 시 CustomTooltip 표시 */}
            <Tooltip content={<CustomTooltip />} />
          </PieChart>
        </ResponsiveContainer>
        {/* 범례: 색상 점 + 항목명 */}
        <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', justifyContent: 'center' }}>
          {pieData.map(d => (
            <div key={d.name} style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
              <div style={{ width: 8, height: 8, borderRadius: 4, background: ASSET_COLORS[d.name] }} />
              <span style={{ fontSize: 12, color: '#636366' }}>{d.name}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

// 카드 공통 스타일 (총 자산 카드, 파이 차트 카드 둘 다 사용)
const card = {
  background: '#ffffff',
  borderRadius: 20,
  padding: '20px 24px',
  boxShadow: '0 2px 12px rgba(0,0,0,0.07)',
  flex: 1,       // 남은 공간을 균등하게 차지
  minWidth: 280, // 너무 좁아지지 않도록 최소 너비 설정
}
