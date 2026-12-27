// /user/finance/recharge（无参）→ 重定向 /user/finance/invoice（对齐 v1 routes.js 的 <Navigate replace>）
// v1 原路由：path: '/user/finance/recharge' → <Navigate to="/user/finance/invoice" replace />
import { redirect } from 'next/navigation';

export default function RechargeIndexPage() {
  redirect('/user/finance/invoice');
}
