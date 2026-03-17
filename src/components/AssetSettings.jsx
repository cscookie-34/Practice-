import { useState } from 'react'
import { fmt } from '../utils/format'
import { Pencil, Check, X } from 'lucide-react'

// EditableAmount: 클릭하면 수정 가능한 금액 항목 컴포넌트
// label: 항목명(현금/적금), value: 현재 금액, onSave: 저장 함수
function EditableAmount({ label, value, onSave }) {
  const [editing, setEditing] = useState(false)  // 수정 모드 여부
  const [val, setVal] = useState(value)           // 수정 중인 임시 값

  // 저장: 입력값을 숫자로 변환 후 onSave 호출, 수정 모드 종료
  const save = () => { onSave(Number(val)); setEditing(false) }
  // 취소: 원래 value로 복원, 수정 모드 종료
  const cancel = () => { setVal(value); setEditing(false) }

  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 0', borderBottom: '1px solid #f2f2f7' }}>
      <span style={{ fontSize: 14, color: '#636366' }}>{label}</span>
      {/* editing이 true면 input 표시, false면 금액 텍스트 + 수정 버튼 표시 */}
      {editing ? (
        <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
          <input
            style={{ border: '1px solid #e5e5ea', borderRadius: 8, padding: '5px 10px', fontSize: 14, outline: 'none', width: 140, textAlign: 'right' }}
            type="number"
            value={val}
            onChange={e => setVal(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter') save(); if (e.key === 'Escape') cancel() }}  // 키보드 단축키
            autoFocus  // 수정 모드 진입 시 자동 포커스
          />
          <button onClick={save} style={ab}><Check size={13} color="#007AFF" /></button>
          <button onClick={cancel} style={ab}><X size={13} color="#636366" /></button>
        </div>
      ) : (
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <span style={{ fontSize: 15, fontWeight: 600 }}>{fmt(value)}</span>
          <button onClick={() => setEditing(true)} style={ab}><Pencil size={13} color="#8e8e93" /></button>
        </div>
      )}
    </div>
  )
}

// AssetSettings: 현금/적금 수정 + 데이터 내보내기/가져오기 섹션
export default function AssetSettings({ cash, savings, onUpdateCash, onUpdateSavings, onExport, onImport }) {
  return (
    <div style={card}>
      <div style={{ fontSize: 16, fontWeight: 600, marginBottom: 4 }}>자산 설정</div>
      <EditableAmount label="현금" value={cash} onSave={onUpdateCash} />
      <EditableAmount label="적금" value={savings} onSave={onUpdateSavings} />
      <div style={{ marginTop: 16, display: 'flex', gap: 8 }}>
        <button onClick={onExport} style={outBtn}>내보내기 (JSON)</button>
        {/* label로 감싸서 input[type=file] 클릭을 트리거
            파일 선택 시 onChange → onImport 호출
            input은 숨김 처리(display:none) */}
        <label style={{ ...outBtn, cursor: 'pointer' }}>
          불러오기
          <input type="file" accept=".json" style={{ display: 'none' }} onChange={e => e.target.files[0] && onImport(e.target.files[0])} />
        </label>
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
const ab = { border: 'none', background: 'transparent', cursor: 'pointer', padding: 4, display: 'flex', alignItems: 'center', borderRadius: 6 }       // 수정/확인/취소 아이콘 버튼
const outBtn = { border: '1px solid #e5e5ea', background: 'transparent', borderRadius: 10, padding: '7px 16px', fontSize: 13, fontWeight: 500, cursor: 'pointer', color: '#636366' }  // 내보내기/불러오기 버튼
