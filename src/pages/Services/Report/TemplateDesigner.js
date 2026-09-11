import React, { useRef, useEffect, useState } from 'react'
import { createUniver } from '@univerjs/presets'
import { UniverSheetsCorePreset } from '@univerjs/preset-sheets-core'
import * as UI from 'antd'
import { UploadOutlined } from '@ant-design/icons'
import apis from '../../../utils/apis'

const TemplateDesigner = ({ template, open, onClose, onSave }) => {
  const containerRef = useRef(null)
  const univerRef = useRef(null)
  const isMountedRef = useRef(true)
  const [loading, setLoading] = useState(false)
  const [workbookData, setWorkbookData] = useState(null)
  const [headerConfig, setHeaderConfig] = useState({ rows: [] })
  const [bodyConfig, setBodyConfig] = useState(null)
  const [footerConfig, setFooterConfig] = useState({ rows: [] })
  const [activeSection, setActiveSection] = useState('body')
  const [previewUrl, setPreviewUrl] = useState(null)
  const [saving, setSaving] = useState(false)
  const [fileName, setFileName] = useState('')
  const [selectedRange, setSelectedRange] = useState(null)
  const [aiLoading, setAiLoading] = useState(false)

  const templateId = template?.id || null

  useEffect(() => {
    isMountedRef.current = true
    return () => {
      isMountedRef.current = false
      if (univerRef.current) {
        try { univerRef.current.univer.dispose() } catch (e) { /* noop */ }
        univerRef.current = null
      }
    }
  }, [])

  useEffect(() => {
    if (!open || !workbookData) return
    
    const timer = setTimeout(() => {
      if (!isMountedRef.current) return
      
      if (containerRef.current) {
        if (!univerRef.current) {
          try {
            initUniver(workbookData)
          } catch (err) {
            console.error('Univer init error:', err)
            UI.message.error('预览初始化失败: ' + err.message)
          }
        }
      } else {
        console.warn('Container not ready, retrying...')
        // 容器未就绪，稍后重试
        setTimeout(() => {
          if (isMountedRef.current && containerRef.current && !univerRef.current) {
            try {
              initUniver(workbookData)
            } catch (err) {
              console.error('Univer init error (retry):', err)
            }
          }
        }, 200)
      }
    }, 100)
    
    return () => clearTimeout(timer)
  }, [open, workbookData])

  const handleUpload = async (file) => {
    const formData = new FormData()
    formData.append('file', file)
    if (!isMountedRef.current) return
    setLoading(true)
    setFileName(file.name)
    try {
      const resp = await apis.reportTemplateParse(formData)
      if (!isMountedRef.current) return
      const json = resp.data
      if (json.code === 200 && json.data && json.data.workbook) {
        const data = JSON.parse(json.data.workbook)
        setWorkbookData(data)
        analyzeStructure(data)
        UI.message.success('解析成功，已自动识别表格区域')
      } else {
        UI.message.error('解析失败: ' + (json.msg || '未知错误'))
      }
    } catch (err) {
      if (!isMountedRef.current) return
      UI.message.error('上传失败: ' + (err.message || err.msg || '未知错误'))
    } finally {
      if (isMountedRef.current) {
        setLoading(false)
      }
    }
  }

  const colAlphaToIndex = (alpha) => {
    let idx = 0
    for (let i = 0; i < alpha.length; i++) {
      idx = idx * 26 + (alpha.charCodeAt(i) - 64)
    }
    return idx - 1
  }

  const analyzeStructure = (data) => {
    const sheet = data.sheets['sheet1'] || data.sheets[Object.keys(data.sheets || {})[0]]
    if (!sheet) return

    const merges = sheet.merges || []
    const cellData = sheet.cellData || {}
    const rowProps = sheet.rowProps || {}
    const colProps = sheet.colProps || {}
    const styles = data.styles || {}
    const colCount = sheet.columnCount || 11
    const rowCount = sheet.rowCount || 0

    const getCell = (r, c) => {
      const row = cellData[r]
      if (!row || !row[c]) return null
      return row[c]
    }
    const getText = (r, c) => {
      const cell = getCell(r, c)
      if (!cell) return ''
      const v = cell.v
      return typeof v === 'string' ? v : (v != null ? String(v) : '')
    }
    const styleOf = (r, c) => {
      const cell = getCell(r, c)
      return cell && cell.s ? (styles[cell.s] || null) : null
    }
    const hex = (v) => {
      if (!v) return ''
      if (typeof v === 'string') return v.replace('#', '')
      if (v && v.rgb) return String(v.rgb).replace('#', '')
      return ''
    }
    const bgOf = (r, c) => hex(styleOf(r, c)?.bg)
    const colorOf = (r, c) => hex(styleOf(r, c)?.cl)
    const boldOf = (r, c) => !!(styleOf(r, c)?.bl)
    const sizeOf = (r, c) => styleOf(r, c)?.fs || 11

    // 解析合并区域
    const regions = []
    merges.forEach(ref => {
      const parts = ref.match(/^([A-Z]+)(\d+):([A-Z]+)(\d+)$/)
      if (parts) {
        regions.push({
          startRow: parseInt(parts[2]) - 1,
          endRow: parseInt(parts[4]) - 1,
          startCol: colAlphaToIndex(parts[1]),
          endCol: colAlphaToIndex(parts[3]),
          ref
        })
      }
    })
    const regionOf = (r, c) => regions.find(x => r >= x.startRow && r <= x.endRow && c >= x.startCol && c <= x.endCol)

    const rowCellCount = (r) => {
      const row = cellData[r]
      if (!row) return 0
      return Object.keys(row).filter(c => {
        const v = row[c] && row[c].v
        return v !== '' && v != null
      }).length
    }
    // 数据行判据：cellData 中该行的列 key 数量（数据行结构完整，即使值为空也保留样式）
    const rowKeyCount = (r) => {
      const row = cellData[r]
      return row ? Object.keys(row).length : 0
    }

    // 找到 body 表头行：第一个包含 >= 2 个非空单元格且列数接近 colCount 的行
    let headerRow = -1
    for (let r = 0; r < Math.min(rowCount, 40); r++) {
      const cnt = rowCellCount(r)
      if (cnt >= 2 && cnt >= colCount - 2) {
        headerRow = r
        break
      }
    }
    if (headerRow === -1) {
      UI.message.warning('未能自动识别数据表头行，请检查文件结构')
      return
    }
    const bodyStartRow = headerRow + 1

    // 数据行判据：完整列结构（rowKeys >= colCount-1）且行内无跨列大合并
    // （合计行/备注行/签章行等 footer 内容常以大跨列 merge 呈现，如 A30:F30）
    const isDataRow = (r) => {
      if (rowKeyCount(r) < colCount - 1) return false
      const wideMerge = regions.some(x =>
        r >= x.startRow && r <= x.endRow && (x.endCol - x.startCol) >= Math.floor(colCount / 2)
      )
      return !wideMerge
    }
    let footerStartRow = -1
    for (let r = bodyStartRow; r < rowCount; r++) {
      if (rowKeyCount(r) === 0) continue
      if (!isDataRow(r)) {
        footerStartRow = r
        break
      }
    }

    // header：表头行之前的所有非空行，保留原始样式
    // 用 col 指针遍历，保留空单元格位置（避免合并间 gap 错位）
    const headerRows = []
    for (let r = 0; r < headerRow; r++) {
      if (rowKeyCount(r) === 0) continue
      const cells = []
      let col = 0
      while (col < colCount) {
        const reg = regionOf(r, col)
        if (reg && r === reg.startRow && col === reg.startCol) {
          const colspan = reg.endCol - reg.startCol + 1
          const rowspan = reg.endRow - reg.startRow + 1
          const text = getText(r, col)
          const isTitle = colspan >= 2 && text.length > 0
          cells.push({
            value: text,
            style: isTitle ? 'title' : 'label',
            colspan,
            rowspan,
            background: bgOf(r, col),
            color: colorOf(r, col),
            bold: boldOf(r, col) !== undefined ? boldOf(r, col) : isTitle,
            font_size: Math.round(sizeOf(r, col)),
            align: 'center'
          })
          col = reg.endCol + 1
        } else if (reg) {
          col++
        } else {
          const text = getText(r, col)
          cells.push({
            value: text,
            style: 'label',
            background: bgOf(r, col),
            color: colorOf(r, col),
            bold: boldOf(r, col),
            font_size: Math.round(sizeOf(r, col)),
            align: 'left'
          })
          col++
        }
      }
      headerRows.push({
        height: Math.round(rowProps[r]?.h || 0) || undefined,
        cells
      })
    }
    setHeaderConfig({ rows: headerRows })

    // body columns
    const cols = []
    for (let c = 0; c < colCount; c++) {
      const label = getText(headerRow, c)
      const bg = bgOf(headerRow, c)
      const cl = colorOf(headerRow, c)
      // 智能生成 dataKey：如果是中文用拼音首字母，英文用小写
      const rawLabel = label || '列' + (c + 1)
      const dataKey = rawLabel.replace(/[^a-zA-Z0-9\u4e00-\u9fa5]/g, '').toLowerCase()
      cols.push({
        key: 'col' + (c + 1),
        label: label || '列' + (c + 1),
        dataKey: dataKey,
        width: Math.round(colProps[c]?.w || 14),
        align: 'center',
        header_background: bg,
        header_color: cl,
        header_bold: boldOf(headerRow, c),
        header_font_size: Math.round(sizeOf(headerRow, c))
      })
    }

    // 数据行样式：取第一个数据行的样式
    const dataRow = bodyStartRow
    const body = {
      columns: cols,
      row_height: Math.round(rowProps[dataRow]?.h || 22),
      header_height: Math.round(rowProps[headerRow]?.h || 26),
      background: bgOf(dataRow, 0),
      color: colorOf(dataRow, 0)
    }
    setBodyConfig(body)

    // footer：footer 开始行到末尾
    const footerRows = []
    if (footerStartRow >= 0) {
      for (let r = footerStartRow; r < rowCount; r++) {
        if (rowKeyCount(r) === 0) continue
        const cells = []
        let col = 0
        while (col < colCount) {
          const reg = regionOf(r, col)
          if (reg && r === reg.startRow && col === reg.startCol) {
            const colspan = reg.endCol - reg.startCol + 1
            const text = getText(r, col)
            if (text !== '') {
              cells.push({
                value: text,
                style: 'footer-label',
                colspan,
                background: bgOf(r, col),
                color: colorOf(r, col),
                bold: boldOf(r, col),
                font_size: Math.round(sizeOf(r, col)),
                align: 'left'
              })
            }
            col = reg.endCol + 1
          } else if (reg) {
            col++
          } else {
            const text = getText(r, col)
            if (text !== '') {
              cells.push({
                value: text,
                style: 'footer-label',
                background: bgOf(r, col),
                color: colorOf(r, col),
                bold: boldOf(r, col),
                font_size: Math.round(sizeOf(r, col)),
                align: 'left'
              })
            }
            col++
          }
        }
        if (cells.length > 0) {
          footerRows.push({
            height: Math.round(rowProps[r]?.h || 0) || undefined,
            cells
          })
        }
      }
    }
    setFooterConfig({ rows: footerRows })
    setActiveSection('body')
  }

  const initUniver = (data) => {
    if (!containerRef.current) {
      console.error('Container not ready')
      return
    }
    if (!data || !data.sheets) {
      console.error('Invalid workbook data:', data)
      UI.message.error('工作表数据格式错误')
      return
    }
    if (univerRef.current) {
      try { univerRef.current.univer.dispose() } catch (e) { /* noop */ }
      univerRef.current = null
    }
    try {
      const { univer, univerAPI } = createUniver({
        locale: 'zh-CN',
        presets: [UniverSheetsCorePreset({ container: containerRef.current })],
      })
      univerRef.current = { univer, univerAPI }
      
      const workbook = univerAPI.createWorkbook(data)
      try {
        if (typeof workbook.activate === 'function') {
          workbook.activate()
        }
      } catch (e) { /* activate 可能不存在 */ }
      UI.message.success('表格预览已加载')

      // 监听框选变化
      try {
        univerAPI.onSelectionChange((selection) => {
          if (!isMountedRef.current) return
          const activeRange = selection?.getActiveRange?.()
          if (activeRange) {
            const r = activeRange.getRange?.()
            if (r) {
              setSelectedRange({
                startRow: r.startRow,
                endRow: r.endRow,
                startCol: r.startColumn,
                endCol: r.endColumn
              })
            }
          } else {
            setSelectedRange(null)
          }
        })
      } catch (e) { /* onSelectionChange 不可用时忽略 */ }
    } catch (err) {
      console.error('Univer init error:', err)
      UI.message.error('表格预览初始化失败: ' + (err.message || err.msg || '未知错误'))
    }
  }

  // 简单表格预览（支持框选 - Excel 风格拖拽）
  const [isSelecting, setIsSelecting] = useState(false)
  const [selectionStart, setSelectionStart] = useState(null)
  
  const isInSelection = (r, c) => {
    if (!selectionStart || !selectedRange) return false
    const { startRow, endRow, startCol, endCol } = selectedRange
    return r >= startRow && r <= endRow && c >= startCol && c <= endCol
  }
  
  const handleMouseDown = (r, c, e) => {
    e.preventDefault()
    setIsSelecting(true)
    setSelectionStart({ row: r, col: c })
    setSelectedRange({
      startRow: r,
      endRow: r,
      startCol: c,
      endCol: c
    })
  }
  
  const handleMouseEnter = (r, c) => {
    if (isSelecting && selectionStart) {
      const minRow = Math.min(selectionStart.row, r)
      const maxRow = Math.max(selectionStart.row, r)
      const minCol = Math.min(selectionStart.col, c)
      const maxCol = Math.max(selectionStart.col, c)
      setSelectedRange({
        startRow: minRow,
        endRow: maxRow,
        startCol: minCol,
        endCol: maxCol
      })
    }
  }
  
  const handleMouseUp = () => {
    setIsSelecting(false)
  }
  
  const renderSimplePreview = () => {
    if (!workbookData || !workbookData.sheets) return null
    const sheet = workbookData.sheets['sheet1'] || workbookData.sheets[Object.keys(workbookData.sheets || {})[0]]
    if (!sheet || !sheet.cellData) return null
    
    const rowCount = Math.min(sheet.rowCount || 20, 50)
    const colCount = Math.min(sheet.columnCount || 11, 15)
    const merges = (sheet.merges || []).map(ref => {
      const parts = ref.match(/^([A-Z]+)(\d+):([A-Z]+)(\d+)$/)
      if (parts) {
        return {
          startRow: parseInt(parts[2]) - 1,
          endRow: parseInt(parts[4]) - 1,
          startCol: colAlphaToIndex(parts[1]),
          endCol: colAlphaToIndex(parts[3]),
          ref
        }
      }
      return null
    }).filter(Boolean)
    
    const isMerged = (r, c) => merges.find(m => r >= m.startRow && r <= m.endRow && c >= m.startCol && c <= m.endCol)
    const getMergeSpan = (r, c) => {
      const m = isMerged(r, c)
      if (!m) return null
      if (r === m.startRow && c === m.startCol) {
        return { rowSpan: m.endRow - m.startRow + 1, colSpan: m.endCol - m.startCol + 1 }
      }
      return null
    }
    
    const getCellValue = (r, c) => {
      const row = sheet.cellData[r]
      if (!row || !row[c]) return ''
      const v = row[c].v
      return typeof v === 'string' ? v : (v != null ? String(v) : '')
    }
    
    const getCellStyle = (r, c) => {
      const row = sheet.cellData[r]
      const isSelected = isInSelection(r, c)
      let baseStyle = {}
      if (row && row[c] && row[c].s) {
        const style = workbookData.styles?.[row[c].s] || {}
        baseStyle = {
          backgroundColor: style.bg ? '#' + String(style.bg).replace('#', '') : undefined,
          color: style.cl ? '#' + String(style.cl).replace('#', '') : undefined,
          fontWeight: style.bl ? 'bold' : undefined,
          fontSize: style.fs ? style.fs + 'px' : undefined,
          textAlign: style.ht || 'left',
        }
      }
      return {
        ...baseStyle,
        border: '1px solid #d9d9d9',
        padding: '4px 8px',
        minWidth: 60,
        cursor: 'pointer',
        backgroundColor: isSelected ? '#e6f7ff' : baseStyle.backgroundColor,
        outline: isSelected ? '2px solid #1890ff' : 'none',
        outlineOffset: '-2px',
      }
    }
    
    const rows = []
    for (let r = 0; r < rowCount; r++) {
      const cells = []
      for (let c = 0; c < colCount; c++) {
        const span = getMergeSpan(r, c)
        const merged = isMerged(r, c)
        if (span) {
          cells.push(<td 
            key={c} 
            rowSpan={span.rowSpan} 
            colSpan={span.colSpan} 
            style={getCellStyle(r, c)}
            onMouseDown={(e) => handleMouseDown(r, c, e)}
            onMouseEnter={() => handleMouseEnter(r, c)}
          >{getCellValue(r, c)}</td>)
        } else if (!merged) {
          cells.push(<td 
            key={c} 
            style={getCellStyle(r, c)}
            onMouseDown={(e) => handleMouseDown(r, c, e)}
            onMouseEnter={() => handleMouseEnter(r, c)}
          >{getCellValue(r, c)}</td>)
        }
      }
      rows.push(<tr key={r}>{cells}</tr>)
    }
    
    return (
      <div 
        style={{ overflow: 'auto', flex: 1, border: '1px solid #d9d9d9', userSelect: 'none' }}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
      >
        <div style={{ padding: '8px', background: '#f5f5f5', borderBottom: '1px solid #d9d9d9', fontSize: 12, color: '#666' }}>
          按住鼠标拖拽框选区域
          {selectedRange && <span style={{ marginLeft: 16 }}>已选: R{selectedRange.startRow + 1}-R{selectedRange.endRow + 1}, C{selectedRange.startCol + 1}-C{selectedRange.endCol + 1}</span>}
        </div>
        <table style={{ borderCollapse: 'collapse', width: '100%' }}>
          <tbody>{rows}</tbody>
        </table>
      </div>
    )
  }

  // 从选中区域读取单元格数据，生成 header/footer config
  const readSelectionCells = (range, style) => {
    if (!workbookData || !range) return null
    const sheet = workbookData.sheets['sheet1'] || workbookData.sheets[Object.keys(workbookData.sheets || {})[0]]
    if (!sheet) return null

    const cellData = sheet.cellData || {}
    const styles = workbookData.styles || {}
    const colCount = sheet.columnCount || 11
    const rowProps = sheet.rowProps || {}

    const merges = (sheet.merges || []).map(ref => {
      const parts = ref.match(/^([A-Z]+)(\d+):([A-Z]+)(\d+)$/)
      if (parts) {
        return {
          startRow: parseInt(parts[2]) - 1,
          endRow: parseInt(parts[4]) - 1,
          startCol: colAlphaToIndex(parts[1]),
          endCol: colAlphaToIndex(parts[3])
        }
      }
      return null
    }).filter(Boolean)
    const regionOf = (r, c) => merges.find(x => r >= x.startRow && r <= x.endRow && c >= x.startCol && c <= x.endCol)

    const getCell = (r, c) => {
      const row = cellData[r]
      if (!row || !row[c]) return null
      return row[c]
    }
    const getText = (r, c) => {
      const cell = getCell(r, c)
      if (!cell) return ''
      const v = cell.v
      return typeof v === 'string' ? v : (v != null ? String(v) : '')
    }
    const styleOf = (r, c) => {
      const cell = getCell(r, c)
      return cell && cell.s ? (styles[cell.s] || null) : null
    }
    const hex = (v) => {
      if (!v) return ''
      if (typeof v === 'string') return v.replace('#', '')
      if (v && v.rgb) return String(v.rgb).replace('#', '')
      return ''
    }
    const bgOf = (r, c) => hex(styleOf(r, c)?.bg)
    const colorOf = (r, c) => hex(styleOf(r, c)?.cl)
    const boldOf = (r, c) => !!(styleOf(r, c)?.bl)
    const sizeOf = (r, c) => styleOf(r, c)?.fs || 11

    const rows = []
    for (let r = range.startRow; r <= range.endRow; r++) {
      const cells = []
      let col = range.startCol
      while (col <= range.endCol) {
        const reg = regionOf(r, col)
        if (reg && r === reg.startRow && col === reg.startCol) {
          const colspan = Math.min(reg.endCol, range.endCol) - col + 1
          const text = getText(r, col)
          const isTitle = colspan >= 2 && text.length > 0
          cells.push({
            value: text,
            style: isTitle ? 'title' : 'label',
            colspan,
            background: bgOf(r, col),
            color: colorOf(r, col),
            bold: boldOf(r, col) !== undefined ? boldOf(r, col) : isTitle,
            font_size: Math.round(sizeOf(r, col)),
            align: 'center'
          })
          col = Math.min(reg.endCol, range.endCol) + 1
        } else if (reg) {
          col++
        } else {
          const text = getText(r, col)
          cells.push({
            value: text,
            style: style || 'label',
            background: bgOf(r, col),
            color: colorOf(r, col),
            bold: boldOf(r, col),
            font_size: Math.round(sizeOf(r, col)),
            align: 'left'
          })
          col++
        }
      }
      if (cells.length > 0) {
        rows.push({
          height: Math.round(rowProps[r]?.h || 0) || undefined,
          cells
        })
      }
    }
    return { rows }
  }

  // 手动框选设为 Header
  const markAsHeader = () => {
    if (!selectedRange) { UI.message.warning('请先在 Excel 中框选区域'); return }
    const config = readSelectionCells(selectedRange, 'label')
    if (config) {
      setHeaderConfig(config)
      UI.message.success('Header 已设置（' + config.rows.length + ' 行）')
    }
  }

  // 手动框选设为 Footer
  const markAsFooter = () => {
    if (!selectedRange) { UI.message.warning('请先在 Excel 中框选区域'); return }
    const config = readSelectionCells(selectedRange, 'footer-label')
    if (config) {
      setFooterConfig(config)
      UI.message.success('Footer 已设置（' + config.rows.length + ' 行）')
    }
  }

  const clearHeader = () => { setHeaderConfig({ rows: [] }); UI.message.success('Header 已清除') }
  const clearFooter = () => { setFooterConfig({ rows: [] }); UI.message.success('Footer 已清除') }

  // AI 分析选中区域
  const handleAiAnalyze = async () => {
    if (!selectedRange) { UI.message.warning('请先框选区域'); return }
    if (!isMountedRef.current) return
    setAiLoading(true)
    try {
      const config = readSelectionCells(selectedRange, 'label')
      if (!config) return
      const resp = await apis.reportTemplateAiAnalyze({ cells: config.rows, row_count: selectedRange.endRow - selectedRange.startRow + 1 })
      if (!isMountedRef.current) return
      const json = resp.data
      if (json.code === 200 && json.data) {
        if (json.data.header_json) setHeaderConfig(JSON.parse(json.data.header_json))
        if (json.data.footer_json) setFooterConfig(JSON.parse(json.data.footer_json))
        UI.message.success('AI 分析完成')
      } else {
        UI.message.error('AI 分析失败: ' + (json.msg || '未知错误'))
      }
    } catch (err) {
      if (!isMountedRef.current) return
      UI.message.error('AI 分析请求失败')
    } finally {
      if (isMountedRef.current) {
        setAiLoading(false)
      }
    }
  }

  const updateColumn = (idx, field, value) => {
    setBodyConfig(prev => {
      if (!prev) return prev
      return {
        ...prev,
        columns: prev.columns.map((c, i) => i === idx ? { ...c, [field]: value } : c)
      }
    })
  }

  const updateBodyStyle = (field, value) => {
    setBodyConfig(prev => (prev ? { ...prev, [field]: value } : prev))
  }

  const handleSave = async () => {
    if (!bodyConfig) {
      UI.message.error('请先上传并分析模板')
      return
    }
    if (!isMountedRef.current) return
    setSaving(true)
    try {
      const resp = await apis.reportTemplateCreate({
        id: templateId,
        name: template?.name || (fileName ? fileName.replace(/\.(xlsx|xls)$/i, '') : '可视化模板'),
        code: template?.code || 'visual_template_' + Date.now(),
        header_json: JSON.stringify(headerConfig),
        body_json: JSON.stringify(bodyConfig),
        footer_json: JSON.stringify(footerConfig)
      })
      if (!isMountedRef.current) return
      const json = resp.data
      if (json.code === 200) {
        UI.message.success('保存成功')
        if (onSave) onSave(json.data)
      } else {
        UI.message.error('保存失败: ' + (json.msg || '未知错误'))
      }
    } catch (err) {
      if (!isMountedRef.current) return
      UI.message.error('保存失败: ' + (err.message || err.msg || '未知错误'))
    } finally {
      if (isMountedRef.current) {
        setSaving(false)
      }
    }
  }

  const handlePreview = async () => {
    if (!templateId) {
      UI.message.warning('请先保存模板后再预览')
      return
    }
    if (!isMountedRef.current) return
    try {
      const resp = await apis.reportTemplateTestGenerate({ template_id: templateId, row_count: 3 })
      if (!isMountedRef.current) return
      const json = resp.data
      if (json.code === 200 && json.data?.file_url) {
        setPreviewUrl(json.data.file_url)
        UI.message.success('预览生成成功')
      } else {
        UI.message.error('预览失败: ' + (json.msg || '未知错误'))
      }
    } catch (err) {
      if (!isMountedRef.current) return
      UI.message.error('预览请求失败')
    }
  }

  const renderColumnEditor = () => {
    if (!bodyConfig) return null
    return (
      <UI.Card title="列配置" size="small">
        <div style={{ maxHeight: 300, overflowY: 'auto' }}>
          {bodyConfig.columns.map((col, idx) => (
            <div key={idx} style={{ marginBottom: 8, padding: 8, background: '#fafafa', borderRadius: 4, border: '1px solid #f0f0f0' }}>
              <div style={{ display: 'flex', gap: 4, alignItems: 'center', marginBottom: 4 }}>
                <UI.Input
                  value={col.label}
                  onChange={e => updateColumn(idx, 'label', e.target.value)}
                  style={{ flex: 1 }}
                  size="small"
                  placeholder="列名"
                />
                <UI.InputNumber
                  value={col.width}
                  onChange={v => updateColumn(idx, 'width', v)}
                  style={{ width: 70 }}
                  size="small"
                  min={5}
                  max={60}
                  addonBefore="宽"
                />
                <UI.Select
                  value={col.align}
                  onChange={v => updateColumn(idx, 'align', v)}
                  size="small"
                  style={{ width: 60 }}
                  options={[
                    { value: 'left', label: '左' },
                    { value: 'center', label: '中' },
                    { value: 'right', label: '右' },
                  ]}
                />
              </div>
              <div style={{ display: 'flex', gap: 4, alignItems: 'center', marginBottom: 4 }}>
                <UI.Input
                  value={col.dataKey || ''}
                  onChange={e => updateColumn(idx, 'dataKey', e.target.value)}
                  style={{ flex: 1 }}
                  size="small"
                  placeholder="字段取值key (如: name, amount, date)"
                />
              </div>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                <UI.ColorPicker
                  value={col.header_background ? '#' + col.header_background : null}
                  onChange={(_, c) => updateColumn(idx, 'header_background', c.toHexString().slice(1))}
                  size="small"
                />
                <UI.ColorPicker
                  value={col.header_color ? '#' + col.header_color : null}
                  onChange={(_, c) => updateColumn(idx, 'header_color', c.toHexString().slice(1))}
                  size="small"
                />
                <UI.Checkbox
                  checked={!!col.header_bold}
                  onChange={e => updateColumn(idx, 'header_bold', e.target.checked)}
                >
                  粗体
                </UI.Checkbox>
              </div>
            </div>
          ))}
        </div>
      </UI.Card>
    )
  }

  return (
    <UI.Modal
      open={open}
      title="可视化模板设计器"
      onCancel={onClose}
      footer={null}
      width="95vw"
      styles={{ body: { padding: 0, height: '90vh' } }}
      centered
    >
      <div style={{ display: 'flex', height: '100%', padding: 12, gap: 12 }}>
        {/* 左侧：Excel 预览 */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
          <div style={{ marginBottom: 8, display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
            <UI.Upload
              accept=".xlsx,.xls"
              showUploadList={false}
              beforeUpload={(file) => { handleUpload(file); return false }}
            >
              <UI.Button loading={loading} icon={<UploadOutlined />}>
                {fileName || '上传 Excel'}
              </UI.Button>
            </UI.Upload>
            <UI.Button type="primary" onClick={handleSave} disabled={!bodyConfig || saving} loading={saving}>
              保存模板
            </UI.Button>
            <UI.Button onClick={handlePreview} disabled={!templateId}>
              预览生成
            </UI.Button>
            {previewUrl && (
              <UI.Button href={previewUrl} target="_blank" type="link">
                查看生成的 Excel
              </UI.Button>
            )}
          </div>
          {/* 框选工具栏 */}
          {workbookData && (
            <div style={{ marginBottom: 8, padding: '8px 12px', background: '#f6f8ff', borderRadius: 6, border: '1px dashed #667eea', display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
              <span style={{ fontSize: 12, color: '#667eea', fontWeight: 600 }}>框选工具:</span>
              <UI.Button size="small" type="primary" ghost disabled={!selectedRange} onClick={markAsHeader}>
                设为 Header
              </UI.Button>
              <UI.Button size="small" type="primary" ghost disabled={!selectedRange} onClick={markAsFooter}>
                设为 Footer
              </UI.Button>
              <UI.Button size="small" loading={aiLoading} disabled={!selectedRange} onClick={handleAiAnalyze}>
                AI 分析
              </UI.Button>
              <UI.Button size="small" onClick={clearHeader}>清除 Header</UI.Button>
              <UI.Button size="small" onClick={clearFooter}>清除 Footer</UI.Button>
              {selectedRange ? (
                <span style={{ fontSize: 11, color: '#888' }}>
                  选中: R{selectedRange.startRow + 1}-R{selectedRange.endRow + 1}, C{selectedRange.startCol + 1}-C{selectedRange.endCol + 1}
                </span>
              ) : (
                <span style={{ fontSize: 11, color: '#aaa' }}>在表格中拖拽框选区域</span>
              )}
            </div>
          )}
          {workbookData ? renderSimplePreview() : <div ref={containerRef} style={{ flex: 1, border: '1px solid #d9d9d9', minHeight: 400 }} />}
        </div>

        {/* 右侧：控制面板 */}
        <div style={{ width: 320, display: 'flex', flexDirection: 'column', gap: 8, flexShrink: 0, overflowY: 'auto' }}>
          <UI.Tabs
            activeKey={activeSection}
            onChange={setActiveSection}
            items={[
              { key: 'header', label: 'Header' },
              { key: 'body', label: 'Body' },
              { key: 'footer', label: 'Footer' },
            ]}
          />

          {activeSection === 'header' && (
            <UI.Card title="Header 配置" size="small">
              <div style={{ fontSize: 12, color: '#888', marginBottom: 8 }}>
                {headerConfig.rows.length > 0 ? '已识别 ' + headerConfig.rows.length + ' 行' : '未识别到 header 区域'}
              </div>
              <div style={{ maxHeight: 400, overflowY: 'auto' }}>
                {headerConfig.rows.map((row, rowIdx) => (
                  <div key={rowIdx} style={{ marginBottom: 12, padding: 8, background: '#fafafa', borderRadius: 4, border: '1px solid #f0f0f0' }}>
                    <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 8 }}>
                      <span style={{ fontSize: 12, fontWeight: 500 }}>第 {rowIdx + 1} 行</span>
                      <UI.InputNumber
                        size="small"
                        value={row.height}
                        onChange={v => {
                          const newRows = [...headerConfig.rows]
                          newRows[rowIdx] = { ...newRows[rowIdx], height: v }
                          setHeaderConfig({ rows: newRows })
                        }}
                        style={{ width: 70 }}
                        min={10}
                        max={100}
                        addonBefore="行高"
                      />
                    </div>
                    <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                      {row.cells.map((cell, cellIdx) => (
                        <div key={cellIdx} style={{ display: 'flex', flexDirection: 'column', gap: 2, padding: 4, background: '#fff', borderRadius: 4, border: '1px solid #e8e8e8', minWidth: 80 }}>
                          <UI.Input
                            size="small"
                            value={cell.value}
                            onChange={e => {
                              const newRows = [...headerConfig.rows]
                              newRows[rowIdx].cells[cellIdx] = { ...newRows[rowIdx].cells[cellIdx], value: e.target.value }
                              setHeaderConfig({ rows: newRows })
                            }}
                            style={{ width: 80 }}
                            placeholder="内容"
                          />
                          <UI.Select
                            size="small"
                            value={cell.style || 'label'}
                            onChange={v => {
                              const newRows = [...headerConfig.rows]
                              newRows[rowIdx].cells[cellIdx] = { ...newRows[rowIdx].cells[cellIdx], style: v }
                              setHeaderConfig({ rows: newRows })
                            }}
                            style={{ width: 80 }}
                            options={[
                              { value: 'title', label: '标题' },
                              { value: 'label', label: '标签' },
                            ]}
                          />
                          <div style={{ display: 'flex', gap: 2 }}>
                            <UI.InputNumber
                              size="small"
                              value={cell.colspan || 1}
                              onChange={v => {
                                const newRows = [...headerConfig.rows]
                                newRows[rowIdx].cells[cellIdx] = { ...newRows[rowIdx].cells[cellIdx], colspan: v || 1 }
                                setHeaderConfig({ rows: newRows })
                              }}
                              min={1}
                              max={10}
                              style={{ width: 50 }}
                            />
                            <span style={{ fontSize: 10, color: '#888' }}>x</span>
                            <UI.InputNumber
                              size="small"
                              value={cell.rowspan || 1}
                              onChange={v => {
                                const newRows = [...headerConfig.rows]
                                newRows[rowIdx].cells[cellIdx] = { ...newRows[rowIdx].cells[cellIdx], rowspan: v || 1 }
                                setHeaderConfig({ rows: newRows })
                              }}
                              min={1}
                              max={10}
                              style={{ width: 50 }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </UI.Card>
          )}

          {activeSection === 'body' && (
            bodyConfig ? (
              <>
                {renderColumnEditor()}
                <UI.Card title="Body 行样式" size="small">
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                      <span style={{ fontSize: 12, width: 60 }}>数据行高:</span>
                      <UI.InputNumber
                        value={bodyConfig.row_height}
                        onChange={v => updateBodyStyle('row_height', v)}
                        style={{ flex: 1 }}
                        min={18}
                        max={80}
                      />
                    </div>
                    <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                      <span style={{ fontSize: 12, width: 60 }}>表头行高:</span>
                      <UI.InputNumber
                        value={bodyConfig.header_height}
                        onChange={v => updateBodyStyle('header_height', v)}
                        style={{ flex: 1 }}
                        min={18}
                        max={60}
                      />
                    </div>
                    <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                      <span style={{ fontSize: 12, width: 60 }}>数据背景:</span>
                      <UI.ColorPicker
                        value={bodyConfig.background ? '#' + bodyConfig.background : null}
                        onChange={(_, c) => updateBodyStyle('background', c.toHexString().slice(1))}
                      />
                      <span style={{ fontSize: 11, color: '#999' }}>{bodyConfig.background || '默认'}</span>
                    </div>
                    <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                      <span style={{ fontSize: 12, width: 60 }}>数据字体:</span>
                      <UI.ColorPicker
                        value={bodyConfig.color ? '#' + bodyConfig.color : null}
                        onChange={(_, c) => updateBodyStyle('color', c.toHexString().slice(1))}
                      />
                      <span style={{ fontSize: 11, color: '#999' }}>{bodyConfig.color || '默认'}</span>
                    </div>
                  </div>
                </UI.Card>
              </>
            ) : (
              <UI.Empty description="请先上传 Excel 文件进行分析" style={{ marginTop: 40 }} />
            )
          )}

          {activeSection === 'footer' && (
            <UI.Card title="Footer 配置" size="small">
              <div style={{ fontSize: 12, color: '#888', marginBottom: 8 }}>
                {footerConfig.rows.length > 0 ? '已识别 ' + footerConfig.rows.length + ' 行' : '未识别到 footer 区域'}
              </div>
              <div style={{ maxHeight: 400, overflowY: 'auto' }}>
                {footerConfig.rows.map((row, rowIdx) => (
                  <div key={rowIdx} style={{ marginBottom: 12, padding: 8, background: '#fafafa', borderRadius: 4, border: '1px solid #f0f0f0' }}>
                    <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 8 }}>
                      <span style={{ fontSize: 12, fontWeight: 500 }}>第 {rowIdx + 1} 行</span>
                      <UI.InputNumber
                        size="small"
                        value={row.height}
                        onChange={v => {
                          const newRows = [...footerConfig.rows]
                          newRows[rowIdx] = { ...newRows[rowIdx], height: v }
                          setFooterConfig({ rows: newRows })
                        }}
                        style={{ width: 70 }}
                        min={10}
                        max={100}
                        addonBefore="行高"
                      />
                    </div>
                    <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                      {row.cells.map((cell, cellIdx) => (
                        <div key={cellIdx} style={{ display: 'flex', flexDirection: 'column', gap: 2, padding: 4, background: '#fff', borderRadius: 4, border: '1px solid #e8e8e8', minWidth: 80 }}>
                          <UI.Input
                            size="small"
                            value={cell.value}
                            onChange={e => {
                              const newRows = [...footerConfig.rows]
                              newRows[rowIdx].cells[cellIdx] = { ...newRows[rowIdx].cells[cellIdx], value: e.target.value }
                              setFooterConfig({ rows: newRows })
                            }}
                            style={{ width: 80 }}
                            placeholder="内容"
                          />
                          <UI.Select
                            size="small"
                            value={cell.style || 'label'}
                            onChange={v => {
                              const newRows = [...footerConfig.rows]
                              newRows[rowIdx].cells[cellIdx] = { ...newRows[rowIdx].cells[cellIdx], style: v }
                              setFooterConfig({ rows: newRows })
                            }}
                            style={{ width: 80 }}
                            options={[
                              { value: 'label', label: '标签' },
                              { value: 'footer', label: '脚注' },
                            ]}
                          />
                          <div style={{ display: 'flex', gap: 2 }}>
                            <UI.InputNumber
                              size="small"
                              value={cell.colspan || 1}
                              onChange={v => {
                                const newRows = [...footerConfig.rows]
                                newRows[rowIdx].cells[cellIdx] = { ...newRows[rowIdx].cells[cellIdx], colspan: v || 1 }
                                setFooterConfig({ rows: newRows })
                              }}
                              min={1}
                              max={10}
                              style={{ width: 50 }}
                            />
                            <span style={{ fontSize: 10, color: '#888' }}>x</span>
                            <UI.InputNumber
                              size="small"
                              value={cell.rowspan || 1}
                              onChange={v => {
                                const newRows = [...footerConfig.rows]
                                newRows[rowIdx].cells[cellIdx] = { ...newRows[rowIdx].cells[cellIdx], rowspan: v || 1 }
                                setFooterConfig({ rows: newRows })
                              }}
                              min={1}
                              max={10}
                              style={{ width: 50 }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </UI.Card>
          )}
        </div>
      </div>
    </UI.Modal>
  )
}

export default TemplateDesigner
