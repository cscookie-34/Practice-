import { useState, useEffect, useRef } from 'react'
// useState: 컴포넌트 내부 상태 관리
// useEffect: 특정 값이 변할 때 실행할 코드 등록 (side effect 처리)
// useRef: 리렌더링 없이 값을 기억할 때 사용 (여기선 타이머 저장용)

// 앱 최초 실행 시 보여줄 기본 데이터
const defaultData = {
  "cash": 1613508,
  "savings": 1100000,
  "stocks": [
    {
      "ticker": "",
      "name": "한화에어로 ",
      "quantity": 20,        // 보유 수량
      "avgPrice": 798826,    // 평균 매수가
      "currentPrice": 1413000, // 현재가
      "prevPrice": 1455000,  // 전일가 (등락 계산용)
      "id": 1773211871207    // 고유 ID (Date.now()로 생성)
    },
    {
      "ticker": "",
      "name": "메리츠금융지주",
      "quantity": 2,
      "avgPrice": 111100,
      "currentPrice": 115000,
      "prevPrice": 113000,
      "id": 1773211959560
    }
  ],
  "expenses": [
    { "id": 11, "date": "2026-02-15", "category": "식비", "amount": 55000, "note": "외식" },
    { "id": 12, "date": "2026-02-20", "category": "쇼핑", "amount": 120000, "note": "전자제품" },
    { "id": 13, "date": "2026-02-25", "category": "교통비", "amount": 35000, "note": "주유" },
    { "id": 14, "date": "2026-02-28", "category": "문화/여가", "amount": 45000, "note": "공연" }
  ]
}

// Electron 환경인지 브라우저 환경인지 판별
// window.electronAPI는 Electron의 preload.js에서 주입됨
// 브라우저에서 실행 중이면 undefined → false
const isElectron = typeof window !== 'undefined' && !!window.electronAPI

// 브라우저 환경에서 localStorage에 저장된 데이터를 불러오는 함수
// 저장된 데이터가 없으면 defaultData 반환
function loadFromLocalStorage() {
  try {
    const saved = localStorage.getItem('financial-data')
    return saved ? JSON.parse(saved) : defaultData
  } catch {
    return defaultData  // JSON 파싱 실패 시 기본값으로 fallback
  }
}

// 앱 전체에서 사용하는 상태와 함수들을 모아놓은 커스텀 훅
export function useStore() {
  const [data, setData] = useState(defaultData) // 전체 금융 데이터
  const [ready, setReady] = useState(false)      // 데이터 로드 완료 여부
  const saveTimer = useRef(null)                 // 디바운스 타이머 저장용

  // 앱 시작 시 저장된 데이터 불러오기
  // Electron이면 파일에서, 브라우저면 localStorage에서 읽음
  useEffect(() => {
    if (isElectron) {
      window.electronAPI.readData().then(saved => {
        setData(saved || defaultData)
        setReady(true)
      })
    } else {
      setData(loadFromLocalStorage())
      setReady(true)
    }
  }, []) // [] → 최초 1회만 실행

  // data가 변경될 때마다 저장 (디바운스 300ms)
  // 디바운스: 변경이 연속으로 일어날 때 마지막 변경 후 300ms 뒤에 한 번만 저장
  // (타이핑할 때마다 저장하면 낭비이므로 잠깐 기다렸다가 저장)
  useEffect(() => {
    if (!ready) return  // 초기 로드 전엔 저장 안 함
    if (saveTimer.current) clearTimeout(saveTimer.current)  // 이전 타이머 취소
    saveTimer.current = setTimeout(() => {
      if (isElectron) {
        window.electronAPI.writeData(data)  // Electron: 파일에 저장
      } else {
        localStorage.setItem('financial-data', JSON.stringify(data))  // 브라우저: localStorage에 저장
      }
    }, 300)
  }, [data, ready]) // data 또는 ready가 바뀔 때마다 실행

  // 현금 업데이트
  // ...d : 기존 데이터를 복사한 뒤 cash만 덮어씀 (불변성 유지)
  const updateCash = (amount) => setData(d => ({ ...d, cash: amount }))

  // 저축 업데이트
  const updateSavings = (amount) => setData(d => ({ ...d, savings: amount }))

  // 주식 추가: id는 Date.now()로 고유값 생성
  const addStock = (stock) => setData(d => ({ ...d, stocks: [...d.stocks, { ...stock, id: Date.now() }] }))

  // 주식 수정: id가 일치하는 항목만 updates로 덮어씀, 나머지는 그대로
  const updateStock = (id, updates) => setData(d => ({ ...d, stocks: d.stocks.map(s => s.id === id ? { ...s, ...updates } : s) }))

  // 주식 삭제: id가 일치하는 항목을 제외한 나머지만 남김
  const deleteStock = (id) => setData(d => ({ ...d, stocks: d.stocks.filter(s => s.id !== id) }))

  // 지출 추가
  const addExpense = (expense) => setData(d => ({ ...d, expenses: [...d.expenses, { ...expense, id: Date.now() }] }))

  // 지출 수정
  const updateExpense = (id, updates) => setData(d => ({ ...d, expenses: d.expenses.map(e => e.id === id ? { ...e, ...updates } : e) }))

  // 지출 삭제
  const deleteExpense = (id) => setData(d => ({ ...d, expenses: d.expenses.filter(e => e.id !== id) }))

  // 데이터를 JSON 파일로 내보내기 (백업용)
  // Blob으로 파일 생성 → 가상 링크 클릭으로 다운로드
  const exportData = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)   // 임시 다운로드 URL 생성
    const a = document.createElement('a')
    a.href = url
    a.download = `financial-backup-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)  // 메모리 해제
  }

  // JSON 파일을 읽어서 데이터 복원 (가져오기)
  const importData = (file) => {
    const reader = new FileReader()
    reader.onload = (e) => {
      try {
        setData(JSON.parse(e.target.result))  // 파일 내용을 파싱해서 상태로 설정
      } catch {
        alert('올바른 JSON 파일이 아닙니다.')
      }
    }
    reader.readAsText(file)  // 파일을 텍스트로 읽기 시작
  }

  // 컴포넌트에서 사용할 데이터와 함수들을 반환
  return { data, ready, updateCash, updateSavings, addStock, updateStock, deleteStock, addExpense, updateExpense, deleteExpense, exportData, importData }
}
