#!/usr/bin/env node
// 从 e2c-cms admin 拷贝 Laker i18n 实现到 web.hottol.com，token 机制沿用相同值。
const fs = require('fs');
const path = require('path');
const SRC = process.env.LAKER_SRC || 'E:/workspace/e2c-cms/admin/src';
const DST = process.env.LAKER_DST || 'E:/workspace/web.hottol.com/src/lib';

// 拷贝 i18n.ts / translation-config.ts（保留原内容，仅作为参考来源）
function copyIfExists(rel) {
  const s = path.join(SRC, rel);
  if (fs.existsSync(s)) {
    const target = path.join(DST, rel.replace(/\.ts$/, '.js'));
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.copyFileSync(s, target);
    console.log('copied', rel, '->', target.replace(DST, ''));
  } else {
    console.log('MISSING source:', rel);
  }
}
copyIfExists('lib/i18n.ts');
copyIfExists('lib/translation-config.ts');

// 在 index.html 注入 Laker IIFE（SSR 流式：脚本在 head 同步加载，保证首屏可用）
const htmlPath = path.join(process.cwd(), 'index.html');
if (fs.existsSync(htmlPath)) {
  let html = fs.readFileSync(htmlPath, 'utf8');
  if (!html.includes('LakerTranslation')) {
    const sdk = '<script src="/vendor/laker-translation.iife.js"></script>';
    html = html.replace(/(<\/title>)/, '$1\n    ' + sdk + '\n    <!-- Laker i18n 全局变量（token 复用 e2c-cms） -->');
    fs.writeFileSync(htmlPath, html, 'utf8');
    console.log('injected Laker IIFE into index.html');
  } else {
    console.log('index.html 已含 Laker, 跳过');
  }
}
