## 1. 前端页面组件

- [x] 1.1 创建工单页面组件 `src/pages/Case/WorkOrder.js`
- [x] 1.2 实现工单列表视图（表格展示、分页）
- [x] 1.3 实现工单提交表单（标题、分类、描述）
- [x] 1.4 实现工单详情页（信息展示）
- [x] 1.5 添加样式文件 `src/pages/Case/workorder.css`

## 2. 路由注册

- [x] 2.1 在 `src/routes/router.js` 注册 `/case/workorder` 路由
- [x] 2.2 使用 asyncComponent 懒加载工单组件

## 3. 菜单配置

- [ ] 3.1 在 `src/utils/fixmenu.js` 添加工单菜单项

## 4. API 封装

- [ ] 4.1 在 `src/utils/apis.js` 添加工单相关 API 函数

## 5. 后端实现

- [x] 5.1 创建工单数据模型 `models/Base/WorkOrder.go`
- [x] 5.2 实现工单控制器 `controllers/self/WorkOrderController.go`
- [x] 5.3 注册路由 `/case/workorder/*`