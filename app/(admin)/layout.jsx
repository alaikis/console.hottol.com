import { Suspense } from 'react';

// (admin) 组 layout：平台管理（superUser 门禁）
// 服务端组件，渲染 children；流式 Suspense 边界
export default function AdminLayout({ children }) {
  return <Suspense fallback={null}>{children}</Suspense>;
}
