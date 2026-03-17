import { useState, useMemo } from 'react'
// useMemo: 값을 캐싱해서 불필요한 재계산 방지 (의존값이 바뀔 때만 재계산)
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts'
import { fmt, fmtNum, CATEGORY_COLORS, EXPENSE_CATEGORIES } from '../utils/format'
import { Plus, Pencil, Trash2, X, Check } from 'lucide-react'

// 새 지출 추가 시 입력 폼의 초기 상태 (날짜는 오늘로 기본 설정)
const EMPTY = { date: new Date().toISOString().slice(0, 10), category: '식비', amount: '', note: '' }

// 주어진 날짜가 속한 주의 월요일~일요일 범위를 반환
// 주별 필터링에 사용
function getWeekRange(date) {
  const d = new Date(date)
  const day = d.getDay()  // 0: 일요일, 1: 월요일, ..., 6: 토요일
  const diff = d.getDate() - day + (day === 0 ? -6 : 1)  // 월요일로 이동
  const mon = new Date(d.setDate(diff))
  const sun = new Date(mon)
  sun.setDate(sun.getDate() + 6)  // 월요일 + 6일 = 일요일
  return { start: mon.toISOString().slice(0, 10), end: sun.toISOString().slice(0, 10) }
}

// 바 차트 위에 마우스를 올렸을 때 나타나는 툴팁
function CustomBarTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null
  return (
    <div style={{ background: 'rgba(255,255,255,0.95)', borderRadius: 10, padding: '8px 14px', boxShadow: '0 4px 20px rgba(0,0,0,0.12)', fontSize: 13 }}>
      <div style={{ fontWeight: 600 }}>{label}</div>
      <div style={{ color: '#636366' }}>{fmt(payload[0].value)}</div>
    </div>
  )
}

// ExpenseSection: 소비 내역 섹션 컴포넌트
// expenses: 지출 배열, onAdd/onUpdate/onDelete: useStore의 함수들
export default function ExpenseSection({ expenses, onAdd, onUpdate, onDelete }) {
  const [view, setView] = useState('monthly') // 'weekly' | 'monthly' 토글
  const [editId, setEditId] = useState(null)  // 수정 중인 지출 id
  const [editForm, setEditForm] = useState({})
  const [adding, setAdding] = useState(false)
  const [newForm, setNewForm] = useState(EMPTY)

  const today = new Date().toISOString().slice(0, 10)  // "2026-03-13" 형식
  const thisMonth = today.slice(0, 7)                  // "2026-03" 형식
  const weekRange = getWeekRange(today)                 // 이번 주 월~일 범위

  // 현재 view(주별/월별)에 따라 지출 필터링
  // useMemo: expenses나 view가 바뀔 때만 재계산
  const filtered = useMemo(() => {
    if (view === 'weekly') {
      return expenses.filter(e => e.date >= weekRange.start && e.date <= weekRange.end)
    }
    return expenses.filter(e => e.date.startsWith(thisMonth))
  }, [expenses, view, thisMonth, weekRange])

  // 카테고리별 지출 합계를 내림차순으로 정렬
  // useMemo: filtered가 바뀔 때만 재계산
  const byCategory = useMemo(() => {
    const map = {}
    filtered.forEach(e => {
      map[e.category] = (map[e.category] || 0) + Number(e.amount)  // 카테고리별 누산
    })
    return Object.entries(map)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)  // 지출 많은 순 정렬
  }, [filtered])

  // 필터링된 지출의 총합
  const total = filtered.reduce((s, e) => s + Number(e.amount), 0)

  const startEdit = (e) => { setEditId(e.id); setEditForm({ ...e }) }
  const cancelEdit = () => { setEditId(null); setEditForm({}) }
  const saveEdit = () => {
    onUpdate(editId, { ...editForm, amount: Number(editForm.amount) })  // amount를 숫자로 변환
    cancelEdit()
  }
  const saveNew = () => {
    if (!newForm.amount) return  // 금액 없으면 저장 안 함
    onAdd({ ...newForm, amount: Number(newForm.amount) })
    setNewForm(EMPTY)
    setAdding(false)
  }

  return (
    <div style={card}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <span style={{ fontSize: 16, fontWeight: 600 }}>소비 내역</span>
          <div style={{ display: 'flex', background: '#f2f2f7', borderRadius: 10, padding: 3 }}>
            {['weekly', 'monthly'].map(v => (
              <button key={v} onClick={() => setView(v)} style={{
                border: 'none', borderRadius: 8, padding: '5px 14px', fontSize: 13, fontWeight: 500, cursor: 'pointer',
                background: view === v ? '#fff' : 'transparent',
                color: view === v ? '#1c1c1e' : '#8e8e93',
                boxShadow: view === v ? '0 1px 4px rgba(0,0,0,0.1)' : 'none',
                transition: 'all 0.15s'
              }}>
                {v === 'weekly' ? '주별' : '월별'}
              </button>
            ))}
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <span style={{ fontSize: 15, fontWeight: 600, color: '#FF3B30' }}>총 {fmt(total)}</span>
          <button onClick={() => setAdding(true)} style={iconBtn}><Plus size={16} /> 추가</button>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap' }}>
        {/* 카테고리 바 차트 */}
        <div style={{ flex: 1, minWidth: 220 }}>
          <div style={{ fontSize: 13, color: '#8e8e93', marginBottom: 10 }}>카테고리별 지출</div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={byCategory} layout="vertical" margin={{ left: 0, right: 20, top: 0, bottom: 0 }}>
              <XAxis type="number" hide />
              <YAxis type="category" dataKey="name" width={60} tick={{ fontSize: 12, fill: '#636366' }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomBarTooltip />} cursor={{ fill: 'rgba(0,0,0,0.04)' }} />
              <Bar dataKey="value" radius={[0, 6, 6, 0]} barSize={18}>
                {byCategory.map(entry => (
                  <Cell key={entry.name} fill={CATEGORY_COLORS[entry.name] || '#B2BEC3'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* 카테고리 요약 */}
        <div style={{ flex: 1, minWidth: 180 }}>
          <div style={{ fontSize: 13, color: '#8e8e93', marginBottom: 10 }}>구성 비율</div>
          {byCategory.map(c => (
            <div key={c.name} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
              <div style={{ width: 8, height: 8, borderRadius: 4, background: CATEGORY_COLORS[c.name] || '#B2BEC3', flexShrink: 0 }} />
              <span style={{ fontSize: 13, color: '#636366', flex: 1 }}>{c.name}</span>
              <span style={{ fontSize: 12, color: '#aeaeb2' }}>{total > 0 ? ((c.value / total) * 100).toFixed(0) : 0}%</span>
              <span style={{ fontSize: 13, fontWeight: 500, minWidth: 80, textAlign: 'right' }}>{fmt(c.value)}</span>
            </div>
          ))}
        </div>
      </div>

      {/* 내역 테이블 */}
      <div style={{ marginTop: 20, overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
          <thead>
            <tr style={{ borderBottom: '1px solid #f2f2f7' }}>
              {['날짜', '카테고리', '금액', '메모', ''].map(h => (
                <th key={h} style={th}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {adding && (
              <tr style={{ background: '#f0f8ff' }}>
                <td style={td}><input style={{ ...inp, width: 120 }} type="date" value={newForm.date} onChange={e => setNewForm(f => ({ ...f, date: e.target.value }))} /></td>
                <td style={td}>
                  <select style={inp} value={newForm.category} onChange={e => setNewForm(f => ({ ...f, category: e.target.value }))}>
                    {EXPENSE_CATEGORIES.map(c => <option key={c}>{c}</option>)}
                  </select>
                </td>
                <td style={td}><input style={{ ...inp, width: 100 }} type="number" value={newForm.amount} onChange={e => setNewForm(f => ({ ...f, amount: e.target.value }))} placeholder="금액" /></td>
                <td style={td}><input style={inp} value={newForm.note} onChange={e => setNewForm(f => ({ ...f, note: e.target.value }))} placeholder="메모" /></td>
                <td style={td}>
                  <div style={{ display: 'flex', gap: 4 }}>
                    <button onClick={saveNew} style={{ ...actionBtn, background: '#007AFF', color: '#fff' }}><Check size={13} /></button>
                    <button onClick={() => setAdding(false)} style={actionBtn}><X size={13} /></button>
                  </div>
                </td>
              </tr>
            )}
            {/* 날짜 내림차순 정렬 (최신순). 원본 배열 변경 방지를 위해 spread로 복사 후 sort */}
            {[...filtered].sort((a, b) => b.date.localeCompare(a.date)).map(e => {
              if (editId === e.id) {
                return (
                  <tr key={e.id} style={{ background: '#f9f9fb' }}>
                    <td style={td}><input style={{ ...inp, width: 120 }} type="date" value={editForm.date} onChange={ev => setEditForm(f => ({ ...f, date: ev.target.value }))} /></td>
                    <td style={td}>
                      <select style={inp} value={editForm.category} onChange={ev => setEditForm(f => ({ ...f, category: ev.target.value }))}>
                        {EXPENSE_CATEGORIES.map(c => <option key={c}>{c}</option>)}
                      </select>
                    </td>
                    <td style={td}><input style={{ ...inp, width: 100 }} type="number" value={editForm.amount} onChange={ev => setEditForm(f => ({ ...f, amount: ev.target.value }))} /></td>
                    <td style={td}><input style={inp} value={editForm.note} onChange={ev => setEditForm(f => ({ ...f, note: ev.target.value }))} /></td>
                    <td style={td}>
                      <div style={{ display: 'flex', gap: 4 }}>
                        <button onClick={saveEdit} style={{ ...actionBtn, background: '#007AFF', color: '#fff' }}><Check size={13} /></button>
                        <button onClick={cancelEdit} style={actionBtn}><X size={13} /></button>
                      </div>
                    </td>
                  </tr>
                )
              }
              return (
                <tr key={e.id} style={{ borderBottom: '1px solid #f2f2f7' }}
                  onMouseEnter={ev => ev.currentTarget.style.background = '#f9f9fb'}
                  onMouseLeave={ev => ev.currentTarget.style.background = 'transparent'}>
                  <td style={{ ...td, color: '#636366' }}>{e.date}</td>
                  <td style={td}>
                    {/* 카테고리 배지: 색상 + '20' = 20% 투명도의 배경색 */}
                    <span style={{
                      background: CATEGORY_COLORS[e.category] ? CATEGORY_COLORS[e.category] + '20' : '#f2f2f7',
                      color: CATEGORY_COLORS[e.category] || '#636366',
                      borderRadius: 6, padding: '2px 8px', fontSize: 12, fontWeight: 500
                    }}>{e.category}</span>
                  </td>
                  <td style={{ ...td, fontWeight: 600, color: '#FF3B30' }}>{fmt(e.amount)}</td>
                  <td style={{ ...td, color: '#636366' }}>{e.note}</td>
                  <td style={td}>
                    <div style={{ display: 'flex', gap: 4 }}>
                      <button onClick={() => startEdit(e)} style={actionBtn}><Pencil size={13} /></button>
                      <button onClick={() => onDelete(e.id)} style={{ ...actionBtn, color: '#FF3B30' }}><Trash2 size={13} /></button>
                    </div>
                  </td>
                </tr>
              )
            })}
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
const th = { textAlign: 'left', padding: '0 12px 12px', fontSize: 12, fontWeight: 500, color: '#8e8e93', whiteSpace: 'nowrap' }
const td = { padding: '10px 12px', verticalAlign: 'middle' }
const inp = { border: '1px solid #e5e5ea', borderRadius: 8, padding: '5px 8px', fontSize: 13, outline: 'none', width: 110 }
const actionBtn = { border: 'none', background: '#f2f2f7', borderRadius: 7, padding: '5px 7px', cursor: 'pointer', display: 'flex', alignItems: 'center', color: '#636366' }
const iconBtn = { display: 'flex', alignItems: 'center', gap: 5, border: 'none', background: '#007AFF', color: '#fff', borderRadius: 10, padding: '7px 14px', fontSize: 13, fontWeight: 500, cursor: 'pointer' }
