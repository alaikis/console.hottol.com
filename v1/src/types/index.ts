/**
 * HOTTOL 前端 TypeScript 类型定义
 */

// API 响应基础类型
export interface ApiResponse<T = any> {
  code: number
  msg: string
  data: T
  timestamp?: number
}

export interface PaginatedData<T> {
  total: number
  currpage: number
  pageSize: number
  data: T[]
}

// 菜单类型
export interface Menu {
  id: number
  name: string
  code: string
  router: string
  sort: number
  level: number
  icon: string
  top: number
  redirect_url?: string
  group?: number
}

// 用户类型
export interface User {
  id: number
  name: string
  email: string
  company_id: number
  role?: string
}

// 报表模板类型
export interface ReportTemplate {
  id: number
  name: string
  code: string
  header_json?: string
  body_json?: string
  footer_json?: string
  created_at?: string
  updated_at?: string
}

// 报表数据记录类型
export interface ReportRecord {
  id: number
  template_id: number
  record: string
  status: string
  file_url?: string
  created_at?: string
  template?: ReportTemplate
}

// 订单类型
export interface Order {
  id: number
  order_no: string
  status: string
  total_amount: number
  created_at: string
  items?: OrderItem[]
}

export interface OrderItem {
  id: number
  order_id: number
  item_code: string
  quantity: number
  price: number
}

// 财务类型
export interface Invoice {
  id: number
  order_id: number
  amount: number
  status: string
  created_at: string
}

// 表单字段类型
export interface FormField {
  type: 'input' | 'select' | 'number' | 'textarea' | 'switch' | 'date' | 'time'
  key: string
  label: string
  placeholder?: string
  options?: { label: string; value: any }[]
  required?: boolean
  defaultValue?: any
}
