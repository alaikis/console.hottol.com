---
change: relocate-user-center-to-header-drop-admin-nav
design-doc: docs/superpowers/specs/2026-12-29-relocate-user-center-to-header-drop-admin-nav-design.md
base-ref: 50ede62b3b7344e1ad33b0fa4758060d68c37a1e
archived-with: 2026-12-29-relocate-user-center-to-header-drop-admin-nav
---

# 移除门户右上角「管理区」入口 + 用户中心按财务/团队/个人分组移到右上角 — 实施计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 把侧栏「用户中心」组移到门户顶栏右上角（财务/团队/个人 3 个纯 icon 按钮分组），并完全移除右上角「管理区」dropdown 与 MenuSearch 的超管 manage 合并项，超管改为纯 `/manage` 直访。

**Architecture:** 在 `portalNav.js` 新增 `HEADER_USER_GROUPS`（财务/团队/个人分组，每项 `{key,label,href,icon}`，icon 存 lucide 组件名），`PORTAL_NAV` 移除 user 组但 5 个 href 仍注册进 `KNOWN_HREFS` 白名单；`PortalHeader.jsx` 删管理区 dropdown、新增 3 个 icon dropdown；`PortalSidebar.jsx` filter 追加排除 user 组；`MenuSearch.jsx` 删 `isSuper` manage 合并。

**Tech Stack:** Next.js 14 + React 18、HeroUI（@heroui/react）Dropdown、lucide-react 图标、React Query、vitest + Testing Library（@testing-library/react + jsdom）、next build。

## Global Constraints

- 仅改 Next.js 版（顶层 `src/`、`app/`），**不动 `v1/`**（Vite 代）。
- 不改用户中心 5 个路由页面本身；不动租户/语言/用户头像 dropdown 行为。
- 不实现 `/manage/*` 路由级 superUser 守卫、不建独立后台壳、不填 `/manage` 落地页占位（均留后续 change）。
- 新增代码注释用中文（跟随本仓库规范）。
- 所有路由跳转沿用现有 `window.location.href = href` 模式（与现有租户/管理区 dropdown 一致，不引入 router.push）。
- i18n 走 `i18nText()`（即 `@/lib/i18n/i18n` 的 `t`）。

archived-with: 2026-12-29-relocate-user-center-to-header-drop-admin-nav
---

### Task 1: portalNav.js 新增 HEADER_USER_GROUPS + 移除 user 组

**Files:**
- Modify: `src/lib/portalNav.js`
- Test: `src/__tests__/portalNav.test.js`（新建，或扩展已有 portalNav 测试文件——若已有则扩展）

**Interfaces:**
- Consumes: 现有 `PORTAL_NAV`（L5-96）、`KNOWN_HREFS`/`HREF_GROUP_LABELS` 注册循环（L98-105）、`ADMIN_NAV_GROUPS`（保留）
- Produces: 导出 `HEADER_USER_GROUPS`（3 组：finance/team/personal，每组 `children` 为 `{key,label,href,icon?}` 数组；组级含 `icon` lucide 名），`PORTAL_NAV` 不再含 key==='user' 组；`KNOWN_HREFS` 仍含 5 个 user 中心 href

- [ ] **Step 1: 写失败测试**

新建/扩展 `src/__tests__/portalNav.test.js`：

```js
import { describe, test, expect } from 'vitest';
import { PORTAL_NAV, HEADER_USER_GROUPS, isKnownPortalHref } from '@/lib/portalNav';

describe('portalNav HEADER_USER_GROUPS', () => {
  test('PORTAL_NAV no longer contains user group', () => {
    expect(PORTAL_NAV.some(function (g) { return g.key === 'user'; })).toBe(false);
  });

  test('HEADER_USER_GROUPS has finance/team/personal with correct hrefs', () => {
    var keys = HEADER_USER_GROUPS.map(function (g) { return g.key; });
    expect(keys).toEqual(['finance', 'team', 'personal']);
    var hrefs = [];
    HEADER_USER_GROUPS.forEach(function (g) {
      g.children.forEach(function (c) { hrefs.push(c.href); });
    });
    expect(hrefs).toEqual([
      '/user/finance/bills',
      '/user/manage',
      '/user/eiam/product',
      '/corp/info',
      '/case/workorder',
    ]);
    // 工单管理归 personal 组
    var personal = HEADER_USER_GROUPS.find(function (g) { return g.key === 'personal'; });
    expect(personal.children.map(function (c) { return c.href; })).toEqual(['/corp/info', '/case/workorder']);
    // 每组有 icon 字段（lucide 名）
    HEADER_USER_GROUPS.forEach(function (g) {
      expect(typeof g.icon).toBe('string');
      expect(g.icon.length).toBeGreaterThan(0);
    });
  });

  test('KNOWN_HREFS still registers the 5 user-center hrefs', () => {
    ['/user/finance/bills', '/user/manage', '/user/eiam/product', '/corp/info', '/case/workorder']
      .forEach(function (h) { expect(isKnownPortalHref(h)).toBe(true); });
  });
});
```

- [ ] **Step 2: 运行确认失败**

Run: `npx vitest run src/__tests__/portalNav.test.js -v`
Expected: FAIL（`HEADER_USER_GROUPS` 未导出；`PORTAL_NAV` 仍含 user 组）

- [ ] **Step 3: 实现 portalNav.js 改动**

1. 在 `PORTAL_NAV`（L5-96）中**删除** `key: 'user'` 组（L11-21 的 `{ key: 'user', label: '用户中心', children: [...] }`）。
2. 在 `ADMIN_NAV_GROUPS` 定义之前（或文件合适位置）新增导出：

```js
// 右上角「用户中心」分组（财务/团队/个人），每项 { key, label, href }，组级 icon 为 lucide 组件名
// icon 字段在 PortalHeader 侧映射为实际 lucide 组件，避免 portalNav 引入 lucide 依赖
export var HEADER_USER_GROUPS = [
  {
    key: 'finance',
    label: '财务',
    icon: 'CreditCard',
    children: [
      { key: 'finance', label: '财务中心', href: '/user/finance/bills' },
    ],
  },
  {
    key: 'team',
    label: '团队',
    icon: 'Users',
    children: [
      { key: 'user-manage', label: '用户管理', href: '/user/manage' },
      { key: 'eiam', label: '授权管理', href: '/user/eiam/product' },
    ],
  },
  {
    key: 'personal',
    label: '个人',
    icon: 'Building2',
    children: [
      { key: 'corp', label: '企业信息', href: '/corp/info' },
      { key: 'workorder', label: '工单管理', href: '/case/workorder' },
    ],
  },
];
```

3. 在 `PORTAL_NAV.forEach` 注册 `KNOWN_HREFS`/`HREF_GROUP_LABELS` 的循环（L98-105）之后，追加对 `HEADER_USER_GROUPS` 的注册（保持 5 个 user 中心 href 在白名单内，group label 用「用户中心」）：

```js
// 用户中心 5 项移到右上角后仍需可搜索/可达，保持白名单与 group label 稳定
HEADER_USER_GROUPS.forEach(function (group) {
  group.children.forEach(function (item) {
    KNOWN_HREFS[item.href] = true;
    HREF_GROUP_LABELS[item.href] = '用户中心';
  });
});
```

- [ ] **Step 4: 运行确认通过**

Run: `npx vitest run src/__tests__/portalNav.test.js -v`
Expected: PASS

archived-with: 2026-12-29-relocate-user-center-to-header-drop-admin-nav
---

### Task 2: PortalHeader.jsx 删管理区 dropdown + 新增用户中心 3 icon

**Files:**
- Modify: `src/components/PortalHeader.jsx`
- Test: 新增/扩展 `src/__tests__/PortalHeader.test.jsx`（若不存在则新建）

**Interfaces:**
- Consumes: `HEADER_USER_GROUPS`（Task 1 产出，来自 `@/lib/portalNav`）；lucide-react 的 `CreditCard`/`Users`/`Building2` 图标；现有 HeroUI `Dropdown` API
- Produces: 顶栏不再渲染「管理区」；渲染 3 个用户中心 icon trigger（finance/team/personal）

- [ ] **Step 1: 写失败测试**

新建/扩展 `src/__tests__/PortalHeader.test.jsx`（参考现有组件测试的 mock 方式；PortalHeader 依赖 useAuth/useTenant/useQuery，需 mock `@/lib/auth`、`@/lib/query`、`@/lib/apis`、`@/lib/request`、`@/app/providers`）：

```jsx
import { describe, test, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';

vi.mock('@/lib/auth', () => ({
  useAuth: () => ({ isAuthed: true, claims: { User: 'tester' }, currentTenantId: '1', logout: vi.fn() }),
  useTenant: () => ({ tenantId: '1', switchTenant: vi.fn() }),
}));
vi.mock('@/lib/query', () => ({
  useQuery: (opt) => ({ data: null, ...((opt && opt.queryKey && opt.queryKey[0] === 'userCurrent') ? {} : {}) }),
  useMutation: () => ({ mutate: vi.fn() }),
  useQueryClient: () => ({ invalidateQueries: vi.fn() }),
}));
vi.mock('@/lib/apis', () => ({ default: { getTenantList: () => Promise.resolve({ data: { code: 200, data: [] } }), switchTenant: () => Promise.resolve({}) } }));
vi.mock('@/lib/request', () => ({ default: vi.fn().mockResolvedValue({ data: { code: 200, data: {} } }), clearSsoRedirectGuard: vi.fn() }));
vi.mock('@/app/providers', () => ({ useLakerI18n: () => ({ languages: [], locale: 'zh-CN', t: (s) => s, followBrowser: vi.fn(), setLocale: vi.fn() }) }));

import { PortalHeader } from '@/components/PortalHeader';

describe('PortalHeader 用户中心右上角分组', () => {
  test('不再渲染「管理区」dropdown', () => {
    render(<PortalHeader />);
    // 管理区 trigger 文案与 icon 不应出现
    expect(screen.queryByTitle('管理区')).toBeNull();
    expect(screen.queryByText('管理区')).toBeNull();
  });

  test('渲染财务/团队/个人 3 个用户中心 icon trigger', () => {
    render(<PortalHeader />);
    expect(screen.getByTitle('财务')).not.toBeNull();
    expect(screen.getByTitle('团队')).not.toBeNull();
    expect(screen.getByTitle('个人')).not.toBeNull();
  });
});
```

> 注：若现有 PortalHeader 测试已存在并 mock 了上述依赖，则直接扩展断言，不重复建文件。先 `ls src/__tests__ | grep -i portal` 确认。

- [ ] **Step 2: 运行确认失败**

Run: `npx vitest run src/__tests__/PortalHeader.test.jsx -v`
Expected: FAIL（当前仍渲染「管理区」；无财务/团队/个人 trigger）

- [ ] **Step 3: 实现 PortalHeader.jsx 改动**

1. 修改 import（L13）：`import { ADMIN_NAV_GROUPS } from "@/lib/portalNav";` → `import { HEADER_USER_GROUPS } from "@/lib/portalNav";`（若 `ADMIN_NAV_GROUPS` 无其它引用则替换；有则保留两者——当前仅管理区用，故替换为 `HEADER_USER_GROUPS`）。
2. 删除 `adminMenuOpen` state（L26 `var [adminMenuOpen, setAdminMenuOpen] = useState(false);`）。
3. 删除整块「管理区」dropdown（L146-182，`{auth && auth.isAuthed && isSuper && (<Dropdown ... 管理区 ... </Dropdown>)}`）。
4. 新增 icon 映射与渲染。在 `import { Globe } from "lucide-react";` 行（L8）改为：
   ```js
   import { Globe, CreditCard, Users, Building2 } from "lucide-react";
   ```
   在组件内（`localeLabel` 定义之后、`return` 之前）加 icon 映射与一个 group open state：
   ```js
   var USER_GROUP_ICONS = { CreditCard: CreditCard, Users: Users, Building2: Building2 };
   var [userGroupOpen, setUserGroupOpen] = useState({ finance: false, team: false, personal: false });
   ```
   在 `portal-header-actions` div 内、`<MenuSearch isSuper={isSuper} />`（L144）之后、租户切换块（L184）之前，插入：
   ```jsx
   {auth && auth.isAuthed && (
     HEADER_USER_GROUPS.map(function (group) {
       var Icon = USER_GROUP_ICONS[group.icon] || Globe;
       var open = !!userGroupOpen[group.key];
       return (
         <Dropdown
           key={group.key}
           isOpen={open}
           onOpenChange={function (v) { setUserGroupOpen(function (cur) { return Object.assign({}, cur, { [group.key]: v }); }); }}
         >
           <Dropdown.Trigger
             className="portal-header-btn portal-user-group-btn"
             aria-label={i18nText(group.label)}
             title={i18nText(group.label)}
           >
             <Icon size={14} strokeWidth={1.75} aria-hidden="true" />
           </Dropdown.Trigger>
           <Dropdown.Popover>
             <Dropdown.Menu
               onAction={function (key) {
                 setUserGroupOpen(function (cur) { return Object.assign({}, cur, { [group.key]: false }); });
                 if (typeof key === "string" && key.indexOf("/") === 0) window.location.href = key;
               }}
             >
               {group.children.map(function (item) {
                 return (
                   <Dropdown.Item key={item.key} id={item.href} textValue={item.label}>
                     <Label>{i18nText(item.label)}</Label>
                   </Dropdown.Item>
                 );
               })}
             </Dropdown.Menu>
           </Dropdown.Popover>
         </Dropdown>
       );
     })
   )}
   ```
5. 清理不再用的 import：若 `Fragment`、`Header`、`Separator` 仅管理区 block 使用，则从 L7 移除（`Separator` 仍被语言 dropdown 用 L264，故保留；`Header` 仅管理区用 L167，移除；`Fragment` 仅管理区用 L164，移除）。最终 L7：`import { Avatar, Dropdown, Label, Button, toast } from "@heroui/react";`（若 `Button` 也未被使用则一并移除——需全文搜索确认 `Button` 用法）。

- [ ] **Step 4: 运行确认通过**

Run: `npx vitest run src/__tests__/PortalHeader.test.jsx -v`
Expected: PASS

archived-with: 2026-12-29-relocate-user-center-to-header-drop-admin-nav
---

### Task 3: PortalSidebar.jsx filter 排除 user 组

**Files:**
- Modify: `src/components/PortalSidebar.jsx`（L322-329 groups filter）

**Interfaces:**
- Consumes: 现有 `groups` filter（L322-329）
- Produces: 侧栏不再渲染「用户中心」组（静态 PORTAL_NAV 已无 user 组，后端动态 menu 仍可能下发，需 key/label 双排除）

- [ ] **Step 1: 改 filter**

在 `PortalSidebar.jsx` 的 groups filter（L322-329）内，现有平台管理排除逻辑基础上追加 user 组排除：

```js
var groups = (menu.groups || PORTAL_NAV).filter(function (g) {
  if (!g) return false;
  // 平台管理已移至 /manage 直访，侧栏不再展示
  if (g.key === 'manage' || g.key === 'admin-manage') return false;
  if (g.label === '平台管理') return false;
  var manageChildren = g.children || [];
  if (manageChildren.length > 0 && manageChildren.every(function (n) { return n.href && n.href.indexOf('/manage') === 0; })) return false;
  // 用户中心已移至 Header 右上角，侧栏不再展示（静态 PORTAL_NAV 已移除 user 组，防后端动态 menu 下发）
  if (g.key === 'user' || g.label === '用户中心') return false;
  return true;
});
```

- [ ] **Step 2: 验证侧栏无用户中心（人工/渲染测试）**

若已有 `PortalSidebar` 渲染测试，扩展断言侧栏不出现「用户中心」组；若无，本步以 `npm run build` + 人工核对（task 5.3）覆盖，不新建侧栏测试（YAGNI，避免 mock 成本）。
Run: `npx vitest run -v`（确认现有测试无回归）

archived-with: 2026-12-29-relocate-user-center-to-header-drop-admin-nav
---

### Task 4: MenuSearch.jsx 删 isSuper manage 合并

**Files:**
- Modify: `src/components/MenuSearch.jsx`（L9 import、L54-64 entries useMemo、L47 签名）

**Interfaces:**
- Consumes: 现有 `entries` useMemo（L54-64）、`isSuper` prop
- Produces: Ctrl+K 不再能搜到 `/manage/*`；`isSuper` prop 不再被 MenuSearch 使用（PortalHeader 调用处同步去掉）

- [ ] **Step 1: 删 manage 合并与 isSuper**

1. L9：`import { PORTAL_NAV, ADMIN_NAV_GROUPS } from '@/lib/portalNav';` → `import { PORTAL_NAV } from '@/lib/portalNav';`
2. L47 签名：`export function MenuSearch({ isSuper }) {` → `export function MenuSearch() {`
3. L54-64 `entries` useMemo 改为只用 baseGroups（删 `isSuper` manage 合并段）：
   ```js
   var entries = useMemo(function () {
     var baseGroups = (menu.groups && menu.groups.length ? menu.groups : PORTAL_NAV).filter(function (g) { return !isManageGroup(g); });
     return flattenEntries(baseGroups);
   }, [menu.groups]);
   ```
   （`isManageGroup` 函数 L12-19 保留——仍用于过滤后端动态 menu 中的 manage 组；但门户已无管理入口，manage 组本就不会出现在 menu.groups，保留该 filter 无害且防未来。）

- [ ] **Step 2: PortalHeader 调用处去掉 isSuper prop**

`PortalHeader.jsx` L144：`<MenuSearch isSuper={isSuper} />` → `<MenuSearch />`
（`isSuper` 变量 L40 仍可保留——`userCurrent` 查询与未来超管判断可能需要；但已无 `isSuper` 的消费点则可选移除。保守起见保留 L40 的 `isSuper` 计算，仅去掉传参。）

- [ ] **Step 3: 验证 Ctrl+K 不含 /manage**

Run: `npx vitest run -v`（若有 MenuSearch 测试则断言 `isSuper=true` 时 entries 不含 `/manage/*`；若无则依赖 task 5 人工核对）

archived-with: 2026-12-29-relocate-user-center-to-header-drop-admin-nav
---

### Task 5: 全量验证

- [ ] **Step 1: 全量单测**

Run: `npm test`（vitest）
Expected: 全绿。若有失败，定位修复后重跑。

- [ ] **Step 2: 生产构建**

Run: `npm run build`（next build）
Expected: 通过（无编译错误）。

- [ ] **Step 3: 人工核对（task 5.3）**

在 dev 环境核对：
- 门户顶栏无「管理区」入口；
- 右上角出现 财务/团队/个人 3 个纯 icon 按钮，点击分别展开对应 1-2 项且可跳转；
- 侧栏无「用户中心」组；云服务/计算与报表/授权与应用/网络与消息组正常；
- 超管直访 `/manage` 可达（落地页为占位，属已知后续项，不在本 change 范围内填）；
- Ctrl+K 搜索不到 `/manage/*` 项。

- [ ] **Step 4: 最终 build 提交**

全部 task 通过、实现 Review 窗口用户确认「符合预期」后，按 `impetus/reference/commit-convention.md` 执行一次 change 级 build 提交（`issue_id` 为 null 时改动保留在工作区由用户手动处理，本 change `issue_id=null`，故默认不自动提交，仅提示用户提交命令）。
