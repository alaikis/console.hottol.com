import React, { useRef, useEffect, useState } from 'react'
import * as UI from 'antd'
import {
  UploadOutlined, SaveOutlined, EyeOutlined, ReloadOutlined,
  ColumnWidthOutlined, FontSizeOutlined, BgColorsOutlined,
  TableOutlined, BorderTopOutlined, BorderBottomOutlined,
  LinkOutlined, SettingOutlined,
} from '@ant-design/icons'
import apis from '../../../utils/apis'

// ── helpers ───────────────────────────────────────────────────────────────────
const colAlphaToIndex = (alpha) => {
  let idx = 0
  for (let i = 0; i < alpha.length; i++) idx = idx * 26 + (alpha.charCodeAt(i) - 64)
  return idx - 1
}

const getCellText = (sheet, r, c) => {
  const row = sheet.cellData?.[r]
  if (!row?.[c]) return ''
  const v = row[c].v
  return typeof v === 'string' ? v : (v != null ? String(v) : '')
}

const getCellStyle = (workbookData, r, c) => {
  const row = workbookData.sheets?.sheet1?.cellData?.[r]
  if (!row?.[c]?.s) return null
  const s = workbookData.styles?.[row[c].s] || null
  if (!s) return null
  const hex = (v) => {
    if (!v) return ''
    if (typeof v === 'string') return v.replace('#', '')
    if (v && v.rgb) return String(v.rgb).replace('#', '')
    return ''
  }
  return {
    bg: hex(s.bg),
    color: hex(s.cl),
    bold: !!s.bl,
    size: s.fs || 11,
    align: s.align || 'left',
  }
}

// ── Component ─────────────────────────────────────────────────────────────────
const TemplateDesigner = ({ template, open, onClose, onSave }) => {
  const [loading, setLoading] = useState(false)
  const [workbookData, setWorkbookData] = useState(null)
  const [headerConfig, setHeaderConfig] = useState({ rows: [] })
  const [bodyConfig, setBodyConfig] = useState(null)
  const [footerConfig, setFooterConfig] = useState({ rows: [] })
  const [activeTab, setActiveTab] = useState('body')
  const [previewUrl, setPreviewUrl] = useState(null)
  const [saving, setSaving] = useState(false)
  const [fileName, setFileName] = useState('')
  const [selectedRange, setSelectedRange] = useState(null)
  const [aiLoading, setAiLoading] = useState(false)
  const [isSelecting, setIsSelecting] = useState(false)
  const [selectionStart, setSelectionStart] = useState(null)
  const [showHeaderEditor, setShowHeaderEditor] = useState(false)
  const [showFooterEditor, setShowFooterEditor] = useState(false)
  // inline cell editor
  const [editCell, setEditCell] = useState(null)

  const editCellRef = useRef(null)
  const isMountedRef = useRef(true)
  const templateId = template?.id || null

  useEffect(() => {
    isMountedRef.current = true
    return () => { isMountedRef.current = false }
  }, [])

  useEffect(() => {
    if (!editCell) return
    const handler = (e) => {
      if (editCellRef.current && editCellRef.current.contains(e.target)) return
      setEditCell(null)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [editCell])

  // ── analyze structure ────────────────────────────────────────────────────────
  const analyzeStructure = (data) => {
    const sheet = data.sheets['sheet1'] || data.sheets[Object.keys(data.sheets || {})[0]]
    if (!sheet) return
    const merges = (sheet.merges || []).map(ref => {
      const p = ref.match(/^([A-Z]+)(\d+):([A-Z]+)(\d+)$/)
      if (p) return { startRow: +p[2]-1, endRow: +p[4]-1, startCol: colAlphaToIndex(p[1]), endCol: colAlphaToIndex(p[3]) }
      return null
    }).filter(Boolean)

    const rowKeyCount = r => { const row = sheet.cellData?.[r]; return row ? Object.keys(row).length : 0 }
    const rowCellCount = r => { const row = sheet.cellData?.[r]; return row ? Object.keys(row).filter(c => { const v = row[c]?.v; return v !== '' && v != null }).length : 0 }

    const colCount = sheet.columnCount || 11
    const rowCount = sheet.rowCount || 0

    let headerRow = -1
    for (let r = 0; r < Math.min(rowCount, 40); r++) {
      if (rowCellCount(r) >= 2 && rowCellCount(r) >= colCount - 2) { headerRow = r; break }
    }
    if (headerRow === -1) { UI.message.warning('未能自动识别数据表头行，请检查文件结构'); return }
    const bodyStartRow = headerRow + 1

    const isDataRow = r => {
      if (rowKeyCount(r) < colCount - 1) return false
      return !merges.some(x => r >= x.startRow && r <= x.endRow && (x.endCol - x.startCol) >= Math.floor(colCount / 2))
    }
    let footerStartRow = -1
    for (let r = bodyStartRow; r < rowCount; r++) {
      if (rowKeyCount(r) === 0) continue
      if (!isDataRow(r)) { footerStartRow = r; break }
    }

    // build header config
    const headerRows = []
    for (let r = 0; r < headerRow; r++) {
      if (rowKeyCount(r) === 0) continue
      const cells = []; let col = 0
      while (col < colCount) {
        const text = getCellText(sheet, r, col)
        if (text !== '') cells.push({ value: text, colspan: undefined, rowspan: undefined, dataKey: '', style: 'label' })
        col++
      }
      if (cells.length > 0) headerRows.push({ height: undefined, cells })
    }
    setHeaderConfig({ rows: headerRows })

    // build body config
    const cols = []
    for (let c = 0; c < colCount; c++) {
      const label = getCellText(sheet, headerRow, c) || ('列' + (c + 1))
      const st = getCellStyle(data, headerRow, c)
      cols.push({
        key: 'col' + (c + 1), label, dataKey: '',
        width: Math.round((sheet.colProps?.[c]?.w || 14)),
        align: st?.align || 'center',
        header_background: st?.bg || '',
        header_color: st?.color || '',
        header_bold: st?.bold,
        header_font_size: st?.size || 11,
      })
    }
    const dh = Math.round(sheet.rowProps?.[headerRow]?.h || 26)
    const bh = Math.round(sheet.rowProps?.[bodyStartRow]?.h || 22)
    setBodyConfig({
      columns: cols, row_height: bh, header_height: dh,
      background: (getCellStyle(data, bodyStartRow, 0)?.bg) || '',
      color: (getCellStyle(data, bodyStartRow, 0)?.color) || '',
    })

    // build footer config
    const footerRows = []
    if (footerStartRow >= 0) {
      for (let r = footerStartRow; r < rowCount; r++) {
        if (rowKeyCount(r) === 0) continue
        const cells = []; let col = 0
        while (col < colCount) {
          const text = getCellText(sheet, r, col)
          if (text !== '') cells.push({ value: text, colspan: undefined, rowspan: undefined, dataKey: '', style: 'footer' })
          col++
        }
        if (cells.length > 0) footerRows.push({ height: undefined, cells })
      }
    }
    setFooterConfig({ rows: footerRows })
    setActiveTab('body')
  }

  // ── upload ───────────────────────────────────────────────────────────────────
  const handleUpload = async (file) => {
    const formData = new FormData()
    formData.append('file', file)
    if (!isMountedRef.current) return
    setLoading(true); setFileName(file.name)
    try {
      const resp = await apis.reportTemplateParse(formData)
      if (!isMountedRef.current) return
      const json = resp.data
      if (json.code === 200 && json.data?.workbook) {
        const data = JSON.parse(json.data.workbook)
        setWorkbookData(data)
        analyzeStructure(data)
        UI.message.success('解析成功，已自动识别表格区域')
      } else { UI.message.error('解析失败: ' + (json.msg || '未知错误')) }
    } catch (err) {
      if (!isMountedRef.current) return
      UI.message.error('上传失败: ' + (err.message || '未知错误'))
    } finally { if (isMountedRef.current) setLoading(false) }
  }

  // ── selection ────────────────────────────────────────────────────────────────
  const isInSelection = (r, c) => {
    if (!selectedRange) return false
    const { startRow, endRow, startCol, endCol } = selectedRange
    return r >= startRow && r <= endRow && c >= startCol && c <= endCol
  }
  const handleMouseDown = (r, c, e) => {
    e.preventDefault(); setIsSelecting(true)
    setSelectionStart({ row: r, col: c })
    setSelectedRange({ startRow: r, endRow: r, startCol: c, endCol: c })
  }
  const handleMouseEnter = (r, c) => {
    if (!isSelecting || !selectionStart) return
    setSelectedRange({
      startRow: Math.min(selectionStart.row, r), endRow: Math.max(selectionStart.row, r),
      startCol: Math.min(selectionStart.col, c), endCol: Math.max(selectionStart.col, c),
    })
  }
  const handleMouseUp = () => setIsSelecting(false)

  // ── mark region ──────────────────────────────────────────────────────────────
  const markAsHeader = () => {
    if (!selectedRange) { UI.message.warning('请先在表格中框选区域'); return }
    const sheet = workbookData.sheets['sheet1'] || workbookData.sheets[Object.keys(workbookData.sheets)[0]]
    if (!sheet) return
    const colCount = sheet.columnCount || 11
    const rows = []
    for (let r = selectedRange.startRow; r <= selectedRange.endRow; r++) {
      const cells = []; let col = 0
      while (col < colCount) {
        const text = getCellText(sheet, r, col)
        if (text !== '') cells.push({ value: text, colspan: undefined, rowspan: undefined, dataKey: '', style: 'label' })
        col++
      }
      if (cells.length > 0) rows.push({ height: undefined, cells })
    }
    setHeaderConfig({ rows }); UI.message.success(`Header 已设置（${rows.length} 行）`)
  }
  const markAsFooter = () => {
    if (!selectedRange) { UI.message.warning('请先在表格中框选区域'); return }
    const sheet = workbookData.sheets['sheet1'] || workbookData.sheets[Object.keys(workbookData.sheets)[0]]
    if (!sheet) return
    const colCount = sheet.columnCount || 11
    const rows = []
    for (let r = selectedRange.startRow; r <= selectedRange.endRow; r++) {
      const cells = []; let col = 0
      while (col < colCount) {
        const text = getCellText(sheet, r, col)
        if (text !== '') cells.push({ value: text, colspan: undefined, rowspan: undefined, dataKey: '', style: 'footer' })
        col++
      }
      if (cells.length > 0) rows.push({ height: undefined, cells })
    }
    setFooterConfig({ rows }); UI.message.success(`Footer 已设置（${rows.length} 行）`)
  }
  const clearHeader = () => { setHeaderConfig({ rows: [] }); UI.message.success('Header 已清除') }
  const clearFooter = () => { setFooterConfig({ rows: [] }); UI.message.success('Footer 已清除') }

  // ── AI analyze ───────────────────────────────────────────────────────────────
  const handleAiAnalyze = async () => {
    if (!selectedRange) { UI.message.warning('请先框选区域'); return }
    if (!isMountedRef.current) return
    setAiLoading(true)
    try {
      const resp = await apis.reportTemplateAiAnalyze({ row_count: selectedRange.endRow - selectedRange.startRow + 1 })
      if (!isMountedRef.current) return
      const json = resp.data
      if (json.code === 200 && json.data) {
        if (json.data.header_json) setHeaderConfig(JSON.parse(json.data.header_json))
        if (json.data.footer_json) setFooterConfig(JSON.parse(json.data.footer_json))
        UI.message.success('AI 分析完成')
      } else { UI.message.error('AI 分析失败: ' + (json.msg || '未知错误')) }
    } catch (err) { if (isMountedRef.current) UI.message.error('AI 分析请求失败') }
    finally { if (isMountedRef.current) setAiLoading(false) }
  }

  // ── inline cell editor ──────────────────────────────────────────────────────
  const gridRowToConfigRowIdx = (configRows, r) => {
    if (r < configRows.length) return r
    return Math.max(0, configRows.length - 1)
  }
  const findCellInConfigRow = (cells, c) => {
    let configCol = 0
    for (let ci = 0; ci < cells.length; ci++) {
      const span = cells[ci].colspan || 1
      if (c >= configCol && c < configCol + span) return ci
      configCol += span
    }
    return -1
  }

  const handleDoubleClickCell = (r, c, e) => {
    e.preventDefault(); e.stopPropagation()
    if (!workbookData) return
    const sheet = workbookData.sheets['sheet1'] || workbookData.sheets[Object.keys(workbookData.sheets)[0]]
    if (!sheet) return
    const colCount = sheet.columnCount || 11
    const rowCount = sheet.rowCount || 0
    const rowKeyCount = rr => { const row = sheet.cellData?.[rr]; return row ? Object.keys(row).length : 0 }
    let headerRow = -1
    for (let rr = 0; rr < Math.min(rowCount, 40); rr++) {
      if (rowKeyCount(rr) >= 2 && rowKeyCount(rr) >= colCount - 2) { headerRow = rr; break }
    }
    if (headerRow === -1) return

    const allLabels = bodyConfig?.columns.map(col => col.label).filter(Boolean) || []

    if (r < headerRow) {
      const configRowIdx = gridRowToConfigRowIdx(headerConfig.rows, r)
      const cellIdx = findCellInConfigRow(headerConfig.rows[configRowIdx]?.cells || [], c)
      const cell = headerConfig.rows[configRowIdx]?.cells?.[cellIdx]
      setEditCell({
        type: 'header', rowIdx: configRowIdx, cellIdx: cellIdx >= 0 ? cellIdx : -1,
        value: cell?.value || '', dataKey: cell?.dataKey || '',
        options: allLabels, el: e.currentTarget, isNew: cellIdx < 0,
      })
    } else if (r >= headerRow + 1) {
      const isDataRow = rr => {
        if (rowKeyCount(rr) < colCount - 1) return false
        const merges2 = (sheet.merges || []).map(ref => {
          const p2 = ref.match(/^([A-Z]+)(\d+):([A-Z]+)(\d+)$/)
          if (p2) return { startRow: +p2[2]-1, endRow: +p2[4]-1, startCol: colAlphaToIndex(p2[1]), endCol: colAlphaToIndex(p2[3]) }
          return null
        }).filter(Boolean)
        return !merges2.some(x => rr >= x.startRow && rr <= x.endRow && (x.endCol - x.startCol) >= Math.floor(colCount / 2))
      }
      let footerStartRow2 = -1
      for (let rr = headerRow + 1; rr < rowCount; rr++) {
        if (rowKeyCount(rr) === 0) continue
        if (!isDataRow(rr)) { footerStartRow2 = rr; break }
      }
      if (footerStartRow2 >= 0 && r >= footerStartRow2) {
        const configRowIdx = gridRowToConfigRowIdx(footerConfig.rows, r)
        const cellIdx = findCellInConfigRow(footerConfig.rows[configRowIdx]?.cells || [], c)
        const cell = footerConfig.rows[configRowIdx]?.cells?.[cellIdx]
        setEditCell({
          type: 'footer', rowIdx: configRowIdx, cellIdx: cellIdx >= 0 ? cellIdx : -1,
          value: cell?.value || '', dataKey: cell?.dataKey || '',
          options: allLabels, el: e.currentTarget, isNew: cellIdx < 0,
        })
      }
    }
  }

  const applyEditCell = (field, value) => {
    if (!editCell) return
    const { type, rowIdx, cellIdx, isNew, options } = editCell
    const dataKeyValue = field === 'dataKey' ? value : (editCell.dataKey || '')
    const valueValue = field === 'value' ? value : (editCell.value || '')
    if (type === 'header') {
      if (isNew && cellIdx < 0) {
        setHeaderConfig(prev => {
          const rows = [...prev.rows]
          if (!rows[rowIdx]) rows[rowIdx] = { height: undefined, cells: [] }
          rows[rowIdx] = { ...rows[rowIdx], cells: [...rows[rowIdx].cells, { value: valueValue, colspan: undefined, rowspan: undefined, dataKey: dataKeyValue, style: 'label' }] }
          return { rows }
        })
      } else {
        updateHeaderCell(rowIdx, cellIdx, field, value)
      }
    } else if (type === 'footer') {
      if (isNew && cellIdx < 0) {
        setFooterConfig(prev => {
          const rows = [...prev.rows]
          if (!rows[rowIdx]) rows[rowIdx] = { height: undefined, cells: [] }
          rows[rowIdx] = { ...rows[rowIdx], cells: [...rows[rowIdx].cells, { value: valueValue, colspan: undefined, rowspan: undefined, dataKey: dataKeyValue, style: 'footer' }] }
          return { rows }
        })
      } else {
        updateFooterCell(rowIdx, cellIdx, field, value)
      }
    }
    setEditCell(null)
  }

  const renderInlineEditor = () => {
    if (!editCell) return null
    const { type, value, dataKey, el } = editCell
    let posX = 0, posY = 0
    if (el) {
      const rect = el.getBoundingClientRect()
      posX = rect.left + rect.width / 2
      posY = rect.bottom + 4
    }
    return (
      <div ref={editCellRef} style={{ position: 'fixed', zIndex: 9999, left: posX, top: posY, background: '#fff', border: '2px solid #1890ff', borderRadius: 6, padding: 8, boxShadow: '0 4px 16px rgba(0,0,0,.18)', minWidth: 220 }}>
        <div style={{ fontSize: 11, color: '#888', marginBottom: 4, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 1 }}>
          {type === 'header' ? '📋 Header 单元格' : '📄 Footer 单元格'}
        </div>
        <div style={{ display: 'flex', gap: 6, alignItems: 'center', marginBottom: 6 }}>
          <span style={{ fontSize: 11, color: '#666', width: 32, flexShrink: 0 }}>内容:</span>
          <UI.Input size="small" value={value} autoFocus
            onChange={e => setEditCell(prev => ({ ...prev, value: e.target.value }))}
            onPressEnter={() => applyEditCell('value', value)}
            onBlur={() => applyEditCell('value', value)}
            style={{ flex: 1 }} />
        </div>
        <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
          <span style={{ fontSize: 11, color: '#666', width: 32, flexShrink: 0 }}>取值:</span>
          <UI.Select size="small" value={dataKey || undefined}
            onChange={v => setEditCell(prev => ({ ...prev, dataKey: v }))}
            onBlur={() => applyEditCell('dataKey', dataKey)}
            style={{ flex: 1 }} placeholder="固定文本"
            options={[{ value: '', label: '— 固定文本 —' }, ...(editCell.options || []).map(l => ({ value: l, label: `📌 ${l}` })), { value: '__custom__', label: '✏️ 自定义字段...' }]}
            dropdownRender={menu => (<><>{menu}</><UI.Divider style={{ margin: '4px 0' }} /><UI.Input size="small" placeholder="输入字段名..." onChange={e => setEditCell(prev => ({ ...prev, dataKey: e.target.value }))} onPressEnter={() => { applyEditCell('dataKey', editCell.dataKey) }} /></>)} />
        </div>
        <div style={{ marginTop: 6, display: 'flex', gap: 4, justifyContent: 'flex-end' }}>
          <UI.Button size="small" onClick={() => setEditCell(null)}>取消</UI.Button>
          <UI.Button size="small" type="primary" onClick={() => applyEditCell('value', editCell.value)}>保存</UI.Button>
        </div>
      </div>
    )
  }

  // ── update helpers ───────────────────────────────────────────────────────────
  const updateColumn = (idx, field, value) => {
    setBodyConfig(prev => prev ? { ...prev, columns: prev.columns.map((c, i) => i === idx ? { ...c, [field]: value } : c) } : prev)
  }
  const updateBodyStyle = (field, value) => { setBodyConfig(prev => prev ? { ...prev, [field]: value } : prev) }
  const updateHeaderCell = (rowIdx, cellIdx, field, value) => {
    setHeaderConfig(prev => ({ rows: prev.rows.map((r, i) => i === rowIdx ? { ...r, cells: r.cells.map((c, j) => j === cellIdx ? { ...c, [field]: value } : c) } : r) }))
  }
  const updateFooterCell = (rowIdx, cellIdx, field, value) => {
    setFooterConfig(prev => ({ rows: prev.rows.map((r, i) => i === rowIdx ? { ...r, cells: r.cells.map((c, j) => j === cellIdx ? { ...c, [field]: value } : c) } : r) }))
  }

  // ── save / preview ───────────────────────────────────────────────────────────
  const handleSave = async () => {
    if (!bodyConfig) { UI.message.error('请先上传并分析模板'); return }
    if (!isMountedRef.current) return
    setSaving(true)
    try {
      const resp = await apis.reportTemplateCreate({
        id: templateId, name: template?.name || (fileName ? fileName.replace(/\.(xlsx|xls)$/i, '') : '可视化模板'),
        code: template?.code || 'visual_template_' + Date.now(),
        header_json: JSON.stringify(headerConfig), body_json: JSON.stringify(bodyConfig), footer_json: JSON.stringify(footerConfig),
      })
      if (!isMountedRef.current) return
      const json = resp.data
      if (json.code === 200) { UI.message.success('保存成功'); if (onSave) onSave(json.data) }
      else { UI.message.error('保存失败: ' + (json.msg || '未知错误')) }
    } catch (err) { if (isMountedRef.current) UI.message.error('保存失败: ' + (err.message || '未知错误')) }
    finally { if (isMountedRef.current) setSaving(false) }
  }

  const handlePreview = async () => {
    if (!templateId) { UI.message.warning('请先保存模板后再预览'); return }
    if (!isMountedRef.current) return
    try {
      const resp = await apis.reportTemplateTestGenerate({ template_id: templateId, row_count: 3 })
      if (!isMountedRef.current) return
      const json = resp.data
      if (json.code === 200 && json.data?.file_url) { setPreviewUrl(json.data.file_url); UI.message.success('预览生成成功') }
      else { UI.message.error('预览失败: ' + (json.msg || '未知错误')) }
    } catch (err) { if (isMountedRef.current) UI.message.error('预览请求失败') }
  }

  // ── render Excel preview (1:1还原) ─────────────────────────────────────────
  const renderExcelPreview = () => {
    if (!workbookData?.sheets) return null
    const sheet = workbookData.sheets['sheet1'] || workbookData.sheets[Object.keys(workbookData.sheets)[0]]
    if (!sheet?.cellData) return null
    const colCount = Math.min(sheet.columnCount || 11, 15)
    const rowCount = Math.min(sheet.rowCount || 20, 50)
    const merges = (sheet.merges || []).map(ref => {
      const p = ref.match(/^([A-Z]+)(\d+):([A-Z]+)(\d+)$/)
      if (p) return { startRow: +p[2]-1, endRow: +p[4]-1, startCol: colAlphaToIndex(p[1]), endCol: colAlphaToIndex(p[3]) }
      return null
    }).filter(Boolean)
    const getMergeSpan = (r, c) => {
      const m = merges.find(x => r >= x.startRow && r <= x.endRow && c >= x.startCol && c <= x.endCol)
      if (!m) return null
      return r === m.startRow && c === m.startCol ? { rowSpan: m.endRow - m.startRow + 1, colSpan: m.endCol - m.startCol + 1 } : null
    }
    const merged = (r, c) => merges.find(x => r >= x.startRow && r <= x.endRow && c >= x.startCol && c <= x.endCol)

    const colWidths = []
    for (let c = 0; c < colCount; c++) {
      colWidths.push(sheet.colProps?.[c]?.w ? sheet.colProps[c].w * 18 : 80)
    }

    const rows = []
    for (let r = 0; r < rowCount; r++) {
      const rowH = Math.max(Math.round(sheet.rowProps?.[r]?.h || 20), 20)
      const cells = []
      for (let c = 0; c < colCount; c++) {
        const span = getMergeSpan(r, c)
        const m = merged(r, c)
        const st = getCellStyle(workbookData, r, c)
        const width = colWidths[c] || 80
        const baseStyle = {
          width, minWidth: width, height: rowH,
          border: '1px solid #b4b4b4', padding: '2px 6px',
          fontSize: st?.size || 11,
          fontWeight: st?.bold ? 'bold' : 'normal',
          textAlign: st?.align || 'left',
          cursor: 'pointer',
        }
        if (st?.bg) baseStyle.backgroundColor = '#' + st.bg
        if (st?.color) baseStyle.color = '#' + st.color
        const selStyle = isInSelection(r, c) ? { backgroundColor: '#e6f7ff', outline: '2px solid #1890ff', outlineOffset: '-2px' } : {}
        const tdStyle = { ...baseStyle, ...selStyle }
        const attrs = {
          onMouseDown: e => handleMouseDown(r, c, e),
          onMouseEnter: () => handleMouseEnter(r, c),
          onDoubleClick: e => handleDoubleClickCell(r, c, e),
        }
        if (span) {
          cells.push(<td key={c} rowSpan={span.rowSpan} colSpan={span.colSpan} style={tdStyle} {...attrs}>{getCellText(sheet, r, c)}</td>)
        } else if (!m) {
          cells.push(<td key={c} style={tdStyle} {...attrs}>{getCellText(sheet, r, c)}</td>)
        }
      }
      rows.push(<tr key={r} style={{ height: rowH }}>{cells}</tr>)
    }

    return (
      <div style={{ display: 'flex', flexDirection: 'column', flex: 1, overflow: 'hidden', border: '1px solid #b4b4b4' }}>
        <div style={{ display: 'flex', borderBottom: '1px solid #b4b4b4' }}>
          <div style={{ width: 40, minWidth: 40, background: '#f0f0f0', borderRight: '1px solid #b4b4b4' }} />
          <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
            {Array.from({ length: colCount }, (_, c) => (
              <div key={c} style={{ width: colWidths[c] || 80, minWidth: colWidths[c] || 80, background: '#f0f0f0', borderRight: '1px solid #b4b4b4', fontSize: 10, color: '#666', textAlign: 'center', lineHeight: '22px' }}>
                {String.fromCharCode(65 + c)}
              </div>
            ))}
          </div>
        </div>
        <div style={{ padding: '4px 8px', background: '#f6f8ff', borderBottom: '1px solid #b4b4b4', fontSize: 11, color: '#667eea', fontWeight: 600 }}>
          拖拽框选 · 双击 Header/Footer 单元格可编辑内容+取值字段
        </div>
        <div style={{ flex: 1, overflow: 'auto' }} onMouseUp={handleMouseUp} onMouseLeave={handleMouseUp}>
          <table style={{ borderCollapse: 'collapse', tableLayout: 'fixed' }}><tbody>{rows}</tbody></table>
        </div>
      </div>
    )
  }

  // ── render column editor ─────────────────────────────────────────────────────
  const renderColumnEditor = () => {
    if (!bodyConfig) return null
    const allLabels = bodyConfig.columns.map(c => c.label).filter(Boolean)
    return (
      <UI.Card title={<span><TableOutlined style={{ marginRight: 6 }} />列配置</span>} size="small" style={{ marginBottom: 8 }}>
        <div style={{ maxHeight: 380, overflowY: 'auto' }}>
          {bodyConfig.columns.map((col, idx) => (
            <div key={idx} style={{ marginBottom: 6, padding: '6px 8px', background: '#fafafa', borderRadius: 4, border: '1px solid #f0f0f0' }}>
              <div style={{ display: 'flex', gap: 6, alignItems: 'center', marginBottom: 4 }}>
                <UI.Input value={col.label} onChange={e => updateColumn(idx, 'label', e.target.value)}
                  style={{ flex: 1 }} size="small" placeholder="列名"
                  prefix={<FontSizeOutlined style={{ color: '#999' }} />} />
                <UI.Select value={col.dataKey || undefined} onChange={v => updateColumn(idx, 'dataKey', v)}
                  style={{ width: 130 }} size="small" placeholder="取值字段"
                  options={[{ value: col.label, label: col.label }, ...allLabels.filter(l => l !== col.label).map(l => ({ value: l, label: l })), { value: '__custom__', label: '✏️ 自定义...' }]}
                  dropdownRender={menu => (<><>{menu}</><UI.Divider style={{ margin: '4px 0' }} /><UI.Input size="small" placeholder="输入自定义字段名..." onChange={e => { const val = e.target.value; if (val && val !== col.dataKey) updateColumn(idx, 'dataKey', val) }} onPressEnter={() => updateColumn(idx, 'dataKey', col.dataKey)} /></>)} />
              </div>
              <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                <span style={{ fontSize: 11, color: '#999', width: 36 }}>宽:</span>
                <UI.InputNumber value={col.width} onChange={v => updateColumn(idx, 'width', v)}
                  min={5} max={60} size="small" style={{ width: 70 }}
                  formatter={v => `${v}列`} parser={v => v.replace('列', '')} />
                <span style={{ fontSize: 11, color: '#999', marginLeft: 8 }}>对齐:</span>
                <UI.Select value={col.align} onChange={v => updateColumn(idx, 'align', v)}
                  style={{ width: 70 }} size="small"
                  options={[{ value: 'left', label: '左' }, { value: 'center', label: '中' }, { value: 'right', label: '右' }]} />
                <span style={{ fontSize: 11, color: '#999', marginLeft: 8 }}>字号:</span>
                <UI.InputNumber value={col.header_font_size || 11} onChange={v => updateColumn(idx, 'header_font_size', v)}
                  min={8} max={24} size="small" style={{ width: 55 }} />
                <UI.Checkbox checked={!!col.header_bold} onChange={e => updateColumn(idx, 'header_bold', e.target.checked)}>粗体</UI.Checkbox>
                <UI.ColorPicker size="small" title="背景色"
                  value={col.header_background ? '#' + col.header_background : null}
                  onChange={(_, c) => updateColumn(idx, 'header_background', c.toHexString().slice(1))} />
                <UI.ColorPicker size="small" title="字体色"
                  value={col.header_color ? '#' + col.header_color : null}
                  onChange={(_, c) => updateColumn(idx, 'header_color', c.toHexString().slice(1))} />
              </div>
            </div>
          ))}
        </div>
      </UI.Card>
    )
  }

  // ── render header editor ─────────────────────────────────────────────────────
  const renderHeaderEditor = () => {
    if (!showHeaderEditor) {
      return <UI.Card title={<span><BorderTopOutlined /> Header 区域</span>} size="small" style={{ marginBottom: 8 }}>
        <div style={{ padding: 12, textAlign: 'center', color: '#999' }}>
          <UI.Button type="dashed" block onClick={() => setShowHeaderEditor(true)} icon={<SettingOutlined />}>展开配置 Header</UI.Button>
        </div>
      </UI.Card>
    }
    return <UI.Card title={<span><BorderTopOutlined /> Header 配置 <UI.Button type="link" size="small" onClick={() => setShowHeaderEditor(false)} style={{ float: 'right' }}>收起</UI.Button></span>} size="small" style={{ marginBottom: 8 }}>
      <div style={{ fontSize: 12, color: '#888', marginBottom: 8 }}>共 {headerConfig.rows.length} 行 · 双击左侧表格可编辑 · 每格可设置取值字段</div>
      <div style={{ maxHeight: 280, overflowY: 'auto' }}>
        {headerConfig.rows.map((row, rowIdx) => (
          <div key={rowIdx} style={{ marginBottom: 8, padding: 8, background: '#fffbe6', borderRadius: 4, border: '1px solid #ffe58f' }}>
            <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 4 }}>第 {rowIdx + 1} 行</div>
            <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
              {row.cells.map((cell, cellIdx) => (
                <div key={cellIdx} style={{ display: 'flex', flexDirection: 'column', gap: 2, padding: 4, background: '#fff', borderRadius: 4, border: '1px solid #e8e8e8', minWidth: 90 }}>
                  <UI.Input size="small" value={cell.value} onChange={e => updateHeaderCell(rowIdx, cellIdx, 'value', e.target.value)} placeholder="内容" />
                  <UI.Select size="small" value={cell.dataKey || undefined} onChange={v => updateHeaderCell(rowIdx, cellIdx, 'dataKey', v)}
                    style={{ width: 90 }} placeholder="取值"
                    options={[{ value: '', label: '固定值' }, ...(bodyConfig?.columns.map(c => ({ value: c.label, label: c.label })) || [])]} />
                  <div style={{ display: 'flex', gap: 2 }}>
                    <UI.InputNumber size="small" value={cell.colspan || 1} onChange={v => updateHeaderCell(rowIdx, cellIdx, 'colspan', v || 1)} min={1} max={10} style={{ width: 40 }} />
                    <span style={{ fontSize: 10, color: '#888', alignSelf: 'center' }}>列</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </UI.Card>
  }

  // ── render footer editor ─────────────────────────────────────────────────────
  const renderFooterEditor = () => {
    if (!showFooterEditor) {
      return <UI.Card title={<span><BorderBottomOutlined /> Footer 区域</span>} size="small" style={{ marginBottom: 8 }}>
        <div style={{ padding: 12, textAlign: 'center', color: '#999' }}>
          <UI.Button type="dashed" block onClick={() => setShowFooterEditor(true)} icon={<SettingOutlined />}>展开配置 Footer</UI.Button>
        </div>
      </UI.Card>
    }
    return <UI.Card title={<span><BorderBottomOutlined /> Footer 配置 <UI.Button type="link" size="small" onClick={() => setShowFooterEditor(false)} style={{ float: 'right' }}>收起</UI.Button></span>} size="small" style={{ marginBottom: 8 }}>
      <div style={{ fontSize: 12, color: '#888', marginBottom: 8 }}>共 {footerConfig.rows.length} 行 · 双击左侧表格可编辑 · 每格可设置取值字段</div>
      <div style={{ maxHeight: 280, overflowY: 'auto' }}>
        {footerConfig.rows.map((row, rowIdx) => (
          <div key={rowIdx} style={{ marginBottom: 8, padding: 8, background: '#f6f6f6', borderRadius: 4, border: '1px solid #d9d9d9' }}>
            <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 4 }}>第 {rowIdx + 1} 行</div>
            <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
              {row.cells.map((cell, cellIdx) => (
                <div key={cellIdx} style={{ display: 'flex', flexDirection: 'column', gap: 2, padding: 4, background: '#fff', borderRadius: 4, border: '1px solid #e8e8e8', minWidth: 90 }}>
                  <UI.Input size="small" value={cell.value} onChange={e => updateFooterCell(rowIdx, cellIdx, 'value', e.target.value)} placeholder="内容" />
                  <UI.Select size="small" value={cell.dataKey || undefined} onChange={v => updateFooterCell(rowIdx, cellIdx, 'dataKey', v)}
                    style={{ width: 90 }} placeholder="取值"
                    options={[{ value: '', label: '固定值' }, ...(bodyConfig?.columns.map(c => ({ value: c.label, label: c.label })) || [])]} />
                  <div style={{ display: 'flex', gap: 2 }}>
                    <UI.InputNumber size="small" value={cell.colspan || 1} onChange={v => updateFooterCell(rowIdx, cellIdx, 'colspan', v || 1)} min={1} max={10} style={{ width: 40 }} />
                    <span style={{ fontSize: 10, color: '#888', alignSelf: 'center' }}>列</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </UI.Card>
  }

  // ── render body style card ───────────────────────────────────────────────────
  const renderBodyStyle = () => {
    if (!bodyConfig) return null
    return <UI.Card title={<span><SettingOutlined /> Body 全局样式</span>} size="small" style={{ marginBottom: 8 }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {[{ label: '数据行高', field: 'row_height', min: 18, max: 80, unit: 'px' }, { label: '表头行高', field: 'header_height', min: 18, max: 60, unit: 'px' }].map(({ label, field, min, max, unit }) => (
          <div key={field} style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <span style={{ fontSize: 12, width: 64, color: '#666' }}>{label}:</span>
            <UI.InputNumber value={bodyConfig[field]} onChange={v => updateBodyStyle(field, v)} min={min} max={max} size="small" style={{ flex: 1 }}
              formatter={v => `${v}${unit}`} parser={v => Number(v.replace(unit, ''))} />
          </div>
        ))}
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <span style={{ fontSize: 12, width: 64, color: '#666' }}>数据背景:</span>
          <UI.ColorPicker value={bodyConfig.background ? '#' + bodyConfig.background : null}
            onChange={(_, c) => updateBodyStyle('background', c.toHexString().slice(1))} size="small" />
          <span style={{ fontSize: 11, color: '#999' }}>{bodyConfig.background ? '#' + bodyConfig.background : '默认'}</span>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <span style={{ fontSize: 12, width: 64, color: '#666' }}>数据字体:</span>
          <UI.ColorPicker value={bodyConfig.color ? '#' + bodyConfig.color : null}
            onChange={(_, c) => updateBodyStyle('color', c.toHexString().slice(1))} size="small" />
          <span style={{ fontSize: 11, color: '#999' }}>{bodyConfig.color ? '#' + bodyConfig.color : '默认'}</span>
        </div>
      </div>
    </UI.Card>
  }

  // ── render ───────────────────────────────────────────────────────────────────
  return (
    <UI.Modal open={open} title="可视化模板设计器" onCancel={onClose} footer={null} width="95vw" styles={{ body: { padding: 0, height: '90vh' } }} centered>
      <div style={{ display: 'flex', height: '100%', padding: 12, gap: 12 }}>
        {/* ── left: Excel preview ── */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
          <div style={{ marginBottom: 8, display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
            <UI.Upload accept=".xlsx,.xls" showUploadList={false} beforeUpload={f => { handleUpload(f); return false }}>
              <UI.Button loading={loading} icon={<UploadOutlined />}>{fileName || '上传 Excel'}</UI.Button>
            </UI.Upload>
            <UI.Button type="primary" icon={<SaveOutlined />} onClick={handleSave} disabled={!bodyConfig || saving} loading={saving}>保存</UI.Button>
            <UI.Button icon={<EyeOutlined />} onClick={handlePreview} disabled={!templateId}>预览生成</UI.Button>
            {previewUrl && <UI.Button href={previewUrl} target="_blank" type="link" icon={<LinkOutlined />}>查看结果</UI.Button>}
            <UI.Button icon={<ReloadOutlined />} onClick={() => { setWorkbookData(null); setHeaderConfig({ rows: [] }); setBodyConfig(null); setFooterConfig({ rows: [] }); setFileName(''); setPreviewUrl(null) }}>重置</UI.Button>
          </div>
          {workbookData && (
            <div style={{ marginBottom: 8, padding: '6px 12px', background: '#f6f8ff', borderRadius: 6, border: '1px dashed #667eea', display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
              <span style={{ fontSize: 12, color: '#667eea', fontWeight: 600 }}>框选工具:</span>
              <UI.Button size="small" type="primary" ghost disabled={!selectedRange} onClick={markAsHeader}>设为 Header</UI.Button>
              <UI.Button size="small" type="primary" ghost disabled={!selectedRange} onClick={markAsFooter}>设为 Footer</UI.Button>
              <UI.Button size="small" loading={aiLoading} disabled={!selectedRange} onClick={handleAiAnalyze}>AI 分析</UI.Button>
              <UI.Button size="small" onClick={clearHeader}>清 Header</UI.Button>
              <UI.Button size="small" onClick={clearFooter}>清 Footer</UI.Button>
              {selectedRange && <span style={{ fontSize: 11, color: '#888' }}>R{selectedRange.startRow+1}-R{selectedRange.endRow+1} C{selectedRange.startCol+1}-C{selectedRange.endCol+1}</span>}
            </div>
          )}
          {workbookData ? renderExcelPreview() : (
            <div style={{ flex: 1, border: '1px solid #d9d9d9', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#bbb' }}>
              请上传 Excel 文件
            </div>
          )}
        </div>

        {/* ── right: config panel ── */}
        <div style={{ width: 340, display: 'flex', flexDirection: 'column', gap: 0, flexShrink: 0, overflowY: 'auto' }}>
          <UI.Tabs activeKey={activeTab} onChange={setActiveTab} items={[
            { key: 'body', label: 'Body (数据区)', icon: <TableOutlined /> },
            { key: 'header', label: 'Header', icon: <BorderTopOutlined /> },
            { key: 'footer', label: 'Footer', icon: <BorderBottomOutlined /> },
          ]} />
          {activeTab === 'body' && <>
            {renderColumnEditor()}
            {renderBodyStyle()}
          </>}
          {activeTab === 'header' && renderHeaderEditor()}
          {activeTab === 'footer' && renderFooterEditor()}
        </div>
      </div>
      {renderInlineEditor()}
    </UI.Modal>
  )
}

export default TemplateDesigner
