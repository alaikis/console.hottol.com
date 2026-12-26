// 删除「翻译服务」与「工作流」两个功能分组：
// 1. router.js 去掉 /ai/translate 路由 + AsyncCorpus/AsyncCorpusGroup 懒加载
// 2. router.js 去掉 /biz/flow 路由 + AsyncWorkflow* 懒加载
// 3. fixmenu.js 去掉 SERVICE_GROUP_DEFS 里的 translate 与 workflow 分组定义
// 4. 删除对应页面文件
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');

// ---- router.js ----
const rf = path.join(ROOT, 'src/routes/router.js');
let r = fs.readFileSync(rf, 'utf8');
const lines = r.split('\n');
const out = [];
let skipUntil = 0; // 跳过 /ai 与 /biz 两个块
for (let i = 0; i < lines.length; i++) {
    const l = lines[i];
    // 跳掉懒加载定义行
    if (l.includes('AsyncCorpus ') || l.includes('AsyncCorpusGroup ') ||
        l.includes('AsyncWorkflowManage ') || l.includes('AsyncWorkflowNodes ') ||
        l.includes('AsyncWorkflowForms ')) {
        continue;
    }
    // 跳过 /ai 块（path: '/ai' 起，到该块闭合 }）
    if (l.includes("path: '/ai'") || l.includes("path: '/biz'")) {
        // 从当前行起累计大括号深度，到 0 时结束块
        let depth = 0;
        let j = i;
        // 回退到块起始 {
        while (j >= 0 && !/\{\s*$/.test(lines[j].trim()) && lines[j].includes("path:")) {
            j--;
        }
        // 简化：从当前行起累计深度
        depth = (l.match(/\{/g) || []).length - (l.match(/\}/g) || []).length;
        i++;
        while (i < lines.length && depth > 0) {
            depth += (lines[i].match(/\{/g) || []).length - (lines[i].match(/\}/g) || []).length;
            i++;
        }
        i--; // for 循环会 i++
        console.log('删除块:', l.trim());
        continue;
    }
    out.push(l);
}
r = out.join('\n');
fs.writeFileSync(rf, r, 'utf8');
console.log('router.js 已删除 translate + workflow 路由');

// ---- fixmenu.js ----
const ff = path.join(ROOT, 'src/utils/fixmenu.js');
let f = fs.readFileSync(ff, 'utf8');
// 删除 translate 与 workflow 两个 SERVICE_GROUP_DEFS 项（整行）
f = f.split('\n').filter(l => !l.includes("key: 'translate'") && !l.includes("key: 'workflow'")).join('\n');
fs.writeFileSync(ff, f, 'utf8');
console.log('fixmenu.js 已删除 translate + workflow 分组定义');

// ---- 删除页面文件 ----
const del = [
    'src/pages/Services/Translate',
    'src/pages/Services/Workflow',
];
for (const d of del) {
    const p = path.join(ROOT, d);
    if (fs.existsSync(p)) {
        fs.rmSync(p, { recursive: true, force: true });
        console.log('删除目录:', d);
    }
}
console.log('完成');
