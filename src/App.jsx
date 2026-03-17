// useStore: 앱 전체 데이터와 함수를 제공하는 커스텀 훅
import { useStore } from './store/useStore'
// 각 섹션 컴포넌트 import
import AssetSummary from './components/AssetSummary'
import StockTable from './components/StockTable'
import ExpenseSection from './components/ExpenseSection'
import AssetSettings from './components/AssetSettings'

// App: 최상위 컴포넌트. 전체 레이아웃을 구성하고 하위 컴포넌트에 데이터를 전달
export default function App() {
  // useStore에서 필요한 데이터와 함수를 구조분해로 꺼냄
  // data: 전체 금융 데이터 (cash, savings, stocks, expenses)
  // ready: 데이터 로드 완료 여부
  const {
    data, ready,
    updateCash, updateSavings,
    addStock, updateStock, deleteStock,
    addExpense, updateExpense, deleteExpense,
    exportData, importData,
  } = useStore()

  // 데이터 로드 전에는 로딩 화면 표시
  // ready가 false인 동안 아래 return을 먼저 실행 (early return 패턴)
  if (!ready) return (
    <div style={{ minHeight: '100vh', background: '#f2f2f7', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <span style={{ color: '#8e8e93', fontSize: 15 }}>불러오는 중...</span>
    </div>
  )

  return (
    // 전체 페이지 컨테이너
    <div style={{ minHeight: '100vh', background: '#f2f2f7', padding: '32px 24px' }}>
      {/* 최대 너비 1100px로 중앙 정렬, 세로 방향으로 20px 간격 */}
      <div style={{ maxWidth: 1100, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 20 }}>

        {/* 헤더: 제목 + 오늘 날짜 */}
        <div style={{ marginBottom: 4 }}>
          <h1 style={{ fontSize: 28, fontWeight: 700, letterSpacing: -0.5, color: '#1c1c1e' }}>재무 현황</h1>
          <p style={{ fontSize: 13, color: '#8e8e93', marginTop: 2 }}>
            {/* toLocaleDateString: 날짜를 한국어 형식으로 변환 (예: 2026년 3월 13일 금요일) */}
            {new Date().toLocaleDateString('ko-KR', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' })}
          </p>
        </div>

        {/* 총 자산 요약 + 파이 차트: 현금/저축/주식 데이터 전달 */}
        <AssetSummary
          cash={data.cash}
          savings={data.savings}
          stocks={data.stocks}
        />

        {/* 주식 테이블: 주식 목록 + 추가/수정/삭제 함수 전달 */}
        <StockTable
          stocks={data.stocks}
          onAdd={addStock}
          onUpdate={updateStock}
          onDelete={deleteStock}
        />

        {/* 소비 내역: 지출 목록 + 추가/수정/삭제 함수 전달 */}
        <ExpenseSection
          expenses={data.expenses}
          onAdd={addExpense}
          onUpdate={updateExpense}
          onDelete={deleteExpense}
        />

        {/* 자산 설정: 현금/저축 수정 + 데이터 내보내기/가져오기 */}
        <AssetSettings
          cash={data.cash}
          savings={data.savings}
          onUpdateCash={updateCash}
          onUpdateSavings={updateSavings}
          onExport={exportData}
          onImport={importData}
        />

      </div>
    </div>
  )
}
