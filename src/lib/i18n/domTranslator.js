'use client';

// domTranslator.js — 将 Laker SDK 翻译应用到现有页面的静态/动态 DOM 文本
// 背景：现有业务页为中文硬编码，先通过统一的 DOM 文本翻译桥接层确保全站文案经过 SDK；
// 新代码应优先使用 useT()/t()。
import { t, getLocale, subscribe, isTranslationOutput } from './i18n';

var SKIP_TAGS = {
  SCRIPT: 1,
  STYLE: 1,
  NOSCRIPT: 1,
  CODE: 1,
  PRE: 1,
  TEXTAREA: 1,
  INPUT: 1,
  SVG: 1,
};
var ATTRS = ['placeholder', 'title'];
var LETTER_RE = /[A-Za-z\u3400-\u9fff]/;

var textStates = new WeakMap();
var attrStates = new WeakMap();
var observer = null;
var scanTimer = null;
var started = false;
var unsubscribe = null;

function shouldSkipNode(node) {
  var el = node && node.nodeType === 1 ? node : node && node.parentNode;
  while (el && el.nodeType === 1) {
    if (SKIP_TAGS[el.tagName]) return true;
    if (el.getAttribute && (el.getAttribute('translate') === 'no' || el.hasAttribute('data-no-translate'))) return true;
    el = el.parentNode;
  }
  return false;
}

function translateTextNode(node) {
  if (!node || node.nodeType !== 3) return;
  if (shouldSkipNode(node)) return;
  var cur = node.nodeValue;
  if (!cur || !cur.trim()) return;
  var locale = getLocale();
  var state = textStates.get(node);
  // 已应用过译文且文本未被 React 修改、语言未变化：跳过，避免自我触发循环
  if (state && state.translated !== state.original && cur === state.translated && state.locale === locale) {
    return;
  }
  var original = cur;
  if (state && (cur === state.original || cur === state.translated)) {
    original = state.original;
  }
  var m = original.match(/^(\s*)([\s\S]*?)(\s*)$/);
  var lead = m[1];
  var core = m[2];
  var trail = m[3];
  if (!core || !LETTER_RE.test(core)) return;
  if (isTranslationOutput(core)) {
    textStates.set(node, { original: original, translated: cur, locale: locale });
    return;
  }
  var translated = t(core);
  var next = lead + (translated || core) + trail;
  textStates.set(node, { original: original, translated: next, locale: locale });
  if (next !== cur) {
    node.nodeValue = next;
  }
}

function translateAttrs(el) {
  if (!el || el.nodeType !== 1) return;
  if (shouldSkipNode(el)) return;
  var locale = getLocale();
  var map = attrStates.get(el);
  if (!map) {
    map = {};
    attrStates.set(el, map);
  }
  for (var i = 0; i < ATTRS.length; i++) {
    var name = ATTRS[i];
    if (!el.hasAttribute || !el.hasAttribute(name)) continue;
    var cur = el.getAttribute(name);
    if (!cur || !cur.trim()) continue;
    var state = map[name];
    if (state && state.translated !== state.original && cur === state.translated && state.locale === locale) {
      continue;
    }
    var original = cur;
    if (state && (cur === state.original || cur === state.translated)) original = state.original;
    if (!LETTER_RE.test(original)) continue;
    if (isTranslationOutput(original)) {
      map[name] = { original: original, translated: cur, locale: locale };
      continue;
    }
    var translated = t(original);
    var next = translated || original;
    map[name] = { original: original, translated: next, locale: locale };
    if (next !== cur) el.setAttribute(name, next);
  }
}

function walk(node) {
  if (!node) return;
  if (node.nodeType === 3) {
    translateTextNode(node);
    return;
  }
  if (node.nodeType !== 1) return;
  if (shouldSkipNode(node)) return;
  translateAttrs(node);
  var child = node.firstChild;
  while (child) {
    walk(child);
    child = child.nextSibling;
  }
}

export function translateDom(root) {
  if (typeof document === 'undefined') return;
  var target = root || document.body;
  if (!target) return;
  walk(target);
}

export function scheduleDomTranslation() {
  if (!started || typeof document === 'undefined') return;
  if (scanTimer) return;
  scanTimer = setTimeout(function () {
    scanTimer = null;
    translateDom(document.body);
  }, 40);
}

export function startDomTranslator() {
  if (typeof window === 'undefined' || typeof document === 'undefined') return function () {};
  if (started) return stopDomTranslator();
  started = true;
  if (typeof MutationObserver !== 'undefined' && document.body) {
    observer = new MutationObserver(function () {
      scheduleDomTranslation();
    });
    observer.observe(document.body, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: ATTRS,
    });
  }
  unsubscribe = subscribe(function () {
    scheduleDomTranslation();
  });
  scheduleDomTranslation();
  return stopDomTranslator;
}

export function stopDomTranslator() {
  started = false;
  if (observer) {
    observer.disconnect();
    observer = null;
  }
  if (unsubscribe) {
    unsubscribe();
    unsubscribe = null;
  }
  if (scanTimer) {
    clearTimeout(scanTimer);
    scanTimer = null;
  }
}
