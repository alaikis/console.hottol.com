import { Suspense } from 'react';

// (public) 组 layout：免鉴权公开页（/sso /login /no-permission）
// 服务端组件，渲染 children；流式 Suspense 边界（外壳先到、内容后补）
export default function PublicLayout({ children }) {
  return <Suspense fallback={null}>{children}</Suspense>;
}
