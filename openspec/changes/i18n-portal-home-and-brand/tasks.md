# Tasks — 门户品牌字 i18n 白名单

## A. 品牌白名单

- [x] A1 `src/components/PortalHeader.jsx:139` `a.portal-brand` 加 `translate="no"` + `data-no-translate`（覆盖 `H`/`HOTTOL`/`IAM Portal`）
- [x] A2 `app/(public)/sso/page.jsx:204` 品牌区容器加 `translate="no"` + `data-no-translate`（覆盖 `H` 方块与 `HOTTOL` h1）
- [x] A3 `app/(portal)/(grant)/developer/page.jsx:204` hero eyebrow 品牌 span 加 `translate="no"` + `data-no-translate`

## B. 验证

- [x] B1 `npm test` 全绿（14 文件 / 53 用例通过，PortalHeader 既有用例不回归）
- [x] B2 `npm run build` 通过
- [ ] B3 人工核对：切英文后品牌原样、页面其余文案随语言切换；切回中文恢复（需 Laker 服务在线，留 verify 阶段执行）
