import { PortalShell } from '@/components/PortalShell';

// (portal) 外层组 layout：全站 SaaS 布局壳（Header + 全局侧栏 + 流式内容区）
export default function PortalLayout({ children }) {
  return <PortalShell>{children}</PortalShell>;
}
