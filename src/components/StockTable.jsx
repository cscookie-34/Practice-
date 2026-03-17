import { useState } from 'react'
import { fmt, fmtNum, fmtPct } from '../utils/format'
// lucide-react: 아이콘 라이브러리
import { Plus, Pencil, Trash2, X, Check } from 'lucide-react'

// 새 주식 추가 시 입력 폼의 초기 빈 상태
const EMPTY_STOCK = { ticker: '', name: '', quantity: '', avgPrice: '', currentPrice: '', prevPrice: '' }

// StockTable: 보유 주식 목록을 테이블로 보여주는 컴포넌트
// stocks: 주식 배열, onAdd/onUpdate/onDelete: useStore의 함수들
export default function StockTable({ stocks, onAdd, onUpdate, onDelete }) {
  const [editId, setEditId] = useState(null)    // 현재 수정 중인 주식의 id (null이면 수정 모드 아님)
  const [editForm, setEditForm] = useState({})  // 수정 중인 주식의 임시 데이터
  const [adding, setAdding] = useState(false)   // 추가 폼 표시 여부
  const [newForm, setNewForm] = useState(EMPTY_STOCK) // 새 주식 입력 폼 데이터

  // 수정 시작: 해당 주식 데이터를 editForm에 복사
  const startEdit = (s) => { setEditId(s.id); setEditForm({ ...s }) }
  // 수정 취소: editId와 editForm 초기화
  const cancelEdit = () => { setEditId(null); setEditForm({}) }
  // 수정 저장: 입력값을 숫자로 변환 후 onUpdate 호출
  // input은 항상 문자열을 반환하므로 Number()로 변환 필요
  const saveEdit = () => {
    onUpdate(editId, {
      ...editForm,
      quantity: Number(editForm.quantity),
      avgPrice: Number(editForm.avgPrice),
      currentPrice: Number(editForm.currentPrice),
      prevPrice: Number(editForm.prevPrice),
    })
    cancelEdit()
  }

  // 새 주식 저장: 이름과 수량이 없으면 저장 안 함
  const saveNew = () => {
    if (!newForm.name || !newForm.quantity) return
    onAdd({
      ...newForm,
      quantity: Number(newForm.quantity),
      avgPrice: Number(newForm.avgPrice),
      currentPrice: Number(newForm.currentPrice),
      prevPrice: Number(newForm.prevPrice),
    })
    setNewForm(EMPTY_STOCK) // 폼 초기화
    setAdding(false)        // 추가 폼 닫기
  }

  return (
    <div style={card}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <span style={{ fontSize: 16, fontWeight: 600 }}>보유 주식</span>
        <button onClick={() => setAdding(true)} style={iconBtn}>
          <Plus size={16} /> 추가
        </button>
      </div>

      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
          <thead>
            <tr style={{ borderBottom: '1px solid #f2f2f7' }}>
              {['종목', '수량', '평균단가', '현재가', '총 가치', '전일대비', ''].map(h => (
                <th key={h} style={th}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {stocks.map(s => {
              const totalVal = s.quantity * s.currentPrice              // 총 평가금액
              const dayChange = s.currentPrice - s.prevPrice            // 전일 대비 단가 변화
              const dayChangePct = s.prevPrice > 0 ? (dayChange / s.prevPrice) * 100 : 0  // 변화율 (%)
              const isUp = dayChange >= 0  // 상승 여부

              if (editId === s.id) {
                return (
                  <tr key={s.id} style={{ background: '#f9f9fb' }}>
                    <td style={td}><input style={inp} value={editForm.name} onChange={e => setEditForm(f => ({ ...f, name: e.target.value }))} placeholder="종목명" /></td>
                    <td style={td}><input style={{ ...inp, width: 70 }} type="number" value={editForm.quantity} onChange={e => setEditForm(f => ({ ...f, quantity: e.target.value }))} /></td>
                    <td style={td}><input style={{ ...inp, width: 90 }} type="number" value={editForm.avgPrice} onChange={e => setEditForm(f => ({ ...f, avgPrice: e.target.value }))} /></td>
                    <td style={td}><input style={{ ...inp, width: 90 }} type="number" value={editForm.currentPrice} onChange={e => setEditForm(f => ({ ...f, currentPrice: e.target.value }))} /></td>
                    <td style={td}><input style={{ ...inp, width: 90 }} type="number" value={editForm.prevPrice} onChange={e => setEditForm(f => ({ ...f, prevPrice: e.target.value }))} placeholder="전일종가" /></td>
                    <td style={td} colSpan={2}>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button onClick={saveEdit} style={{ ...actionBtn, background: '#007AFF', color: '#fff' }}><Check size={13} /></button>
                        <button onClick={cancelEdit} style={{ ...actionBtn, background: '#f2f2f7' }}><X size={13} /></button>
                      </div>
                    </td>
                  </tr>
                )
              }

              return (
                <tr key={s.id} style={{ borderBottom: '1px solid #f2f2f7' }}
                  onMouseEnter={e => e.currentTarget.style.background = '#f9f9fb'}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                  <td style={td}>
                    <div style={{ fontWeight: 600 }}>{s.name}</div>
                    <div style={{ fontSize: 11, color: '#aeaeb2' }}>{s.ticker}</div>
                  </td>
                  <td style={{ ...td, textAlign: 'right' }}>{fmtNum(s.quantity)}주</td>
                  <td style={{ ...td, textAlign: 'right', color: '#636366' }}>{fmt(s.avgPrice)}</td>
                  <td style={{ ...td, textAlign: 'right', fontWeight: 500 }}>{fmt(s.currentPrice)}</td>
                  <td style={{ ...td, textAlign: 'right', fontWeight: 600 }}>{fmt(totalVal)}</td>
                  <td style={{ ...td, textAlign: 'right' }}>
                    <div style={{ color: isUp ? '#34C759' : '#FF3B30', fontWeight: 600 }}>
                      {isUp ? '+' : ''}{fmt(dayChange * s.quantity)}
                    </div>
                    <div style={{ fontSize: 11, color: isUp ? '#34C759' : '#FF3B30' }}>
                      {fmtPct(dayChangePct)}
                    </div>
                  </td>
                  <td style={{ ...td, textAlign: 'right' }}>
                    <div style={{ display: 'flex', gap: 4, justifyContent: 'flex-end' }}>
                      <button onClick={() => startEdit(s)} style={actionBtn}><Pencil size={13} /></button>
                      <button onClick={() => onDelete(s.id)} style={{ ...actionBtn, color: '#FF3B30' }}><Trash2 size={13} /></button>
                    </div>
                  </td>
                </tr>
              )
            })}

            {adding && (
              <tr style={{ background: '#f0f8ff', borderBottom: '1px solid #f2f2f7' }}>
                <td style={td}><input style={inp} value={newForm.name} onChange={e => setNewForm(f => ({ ...f, name: e.target.value }))} placeholder="종목명" /></td>
                <td style={td}><input style={{ ...inp, width: 70 }} type="number" value={newForm.quantity} onChange={e => setNewForm(f => ({ ...f, quantity: e.target.value }))} placeholder="수량" /></td>
                <td style={td}><input style={{ ...inp, width: 90 }} type="number" value={newForm.avgPrice} onChange={e => setNewForm(f => ({ ...f, avgPrice: e.target.value }))} placeholder="평균단가" /></td>
                <td style={td}><input style={{ ...inp, width: 90 }} type="number" value={newForm.currentPrice} onChange={e => setNewForm(f => ({ ...f, currentPrice: e.target.value }))} placeholder="현재가" /></td>
                <td style={td}><input style={{ ...inp, width: 90 }} type="number" value={newForm.prevPrice} onChange={e => setNewForm(f => ({ ...f, prevPrice: e.target.value }))} placeholder="전일종가" /></td>
                <td style={td} colSpan={2}>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button onClick={saveNew} style={{ ...actionBtn, background: '#007AFF', color: '#fff' }}><Check size={13} /></button>
                    <button onClick={() => setAdding(false)} style={{ ...actionBtn, background: '#f2f2f7' }}><X size={13} /></button>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}

const card = {
  background: '#ffffff',
  borderRadius: 20,
  padding: '20px 24px',
  boxShadow: '0 2px 12px rgba(0,0,0,0.07)',
}
const th = { textAlign: 'left', padding: '0 12px 12px', fontSize: 12, fontWeight: 500, color: '#8e8e93', whiteSpace: 'nowrap' }  // 테이블 헤더 셀
const td = { padding: '12px', verticalAlign: 'middle' }                                                                           // 테이블 데이터 셀
const inp = { border: '1px solid #e5e5ea', borderRadius: 8, padding: '5px 8px', fontSize: 13, outline: 'none', width: 100 }      // 인라인 수정 input
const actionBtn = { border: 'none', background: '#f2f2f7', borderRadius: 7, padding: '5px 7px', cursor: 'pointer', display: 'flex', alignItems: 'center', color: '#636366' }  // 수정/삭제 버튼
const iconBtn = { display: 'flex', alignItems: 'center', gap: 5, border: 'none', background: '#007AFF', color: '#fff', borderRadius: 10, padding: '7px 14px', fontSize: 13, fontWeight: 500, cursor: 'pointer' }  // 추가 버튼
