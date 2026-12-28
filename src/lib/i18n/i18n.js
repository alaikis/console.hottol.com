'use client';

// i18n.js — 对齐 user.shipzy.me 的 Laker 多语言服务（同一翻译配置 token/senseId/baseUrl）
// - 语言列表：https://api.hottol.com/op/open/language/list（24h localStorage 缓存 + 兜底列表）
// - 语言选择优先级：用户显式配置（lanCode + lanCodeSource=user） > 自动匹配浏览器语言 > 兜底 en
// - 支持 followBrowser（取消用户选择、重新跟随浏览器）
// - 翻译 SDK 使用 vendored LakerTranslation（IIFE），开启 IndexedDB 缓存与后台批量更新

import { useEffect, useReducer } from 'react';
import {
  TRANSLATION_TOKEN,
  TRANSLATION_SENSE_ID,
  TRANSLATION_BASE_URL,
} from './translation-config';

var LANG_KEY = 'lanCode';
var SOURCE_KEY = 'lanCodeSource';
var LANG_CACHE_KEY = 'hottol_languages_cache_v1';
var LANG_CACHE_TTL_MS = 24 * 60 * 60 * 1000;
var IIFE_URL = '/vendor/laker-translation.iife.js';

function getLanguageApiUrl() {
  var base = (typeof process !== 'undefined' && process.env && process.env.NEXT_PUBLIC_GW_API_URL)
    ? process.env.NEXT_PUBLIC_GW_API_URL
    : 'https://api.hottol.com/op';
  return base.replace(/\/+$/, '') + '/open/language/list';
}

export var FALLBACK_LANGUAGES = [
  { Code: 'en', code: 'en', Name: 'English', name: 'English', nameEn: 'English', sort: 1, sub_language: [] },
  { Code: 'zh-CN', code: 'zh-CN', Name: '中文(简体)', name: '中文(简体)', nameEn: 'Chinese (Simplified)', sort: 2, sub_language: [] },
  { Code: 'zh-TW', code: 'zh-TW', Name: '中文(繁体)', name: '中文(繁体)', nameEn: 'Chinese (Traditional)', sort: 3, sub_language: [] },
  { Code: 'nl', code: 'nl', Name: 'Nederlands', name: 'Nederlands', nameEn: 'Dutch', sort: 4, sub_language: [] },
];

function isValidLanguageList(value) {
  if (!Array.isArray(value) || value.length === 0) return false;
  return value.every(function (item) {
    return item && typeof item === 'object' && (typeof item.code === 'string' || typeof item.Code === 'string');
  });
}

function readLanguageCache() {
  if (typeof window === 'undefined') return null;
  try {
    var raw = localStorage.getItem(LANG_CACHE_KEY);
    if (!raw) return null;
    var parsed = JSON.parse(raw);
    if (!parsed || typeof parsed.ts !== 'number' || !isValidLanguageList(parsed.languages)) return null;
    return { languages: parsed.languages, fresh: Date.now() - parsed.ts < LANG_CACHE_TTL_MS };
  } catch (e) {
    return null;
  }
}

function writeLanguageCache(languages) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(LANG_CACHE_KEY, JSON.stringify({ ts: Date.now(), languages: languages }));
  } catch (e) {}
}

function collectLanguageCodes(languages) {
  var map = {};
  (languages || []).forEach(function (lang) {
    var code = lang.code || lang.Code;
    if (code) map[String(code).toLowerCase()] = code;
    (lang.sub_language || []).forEach(function (sub) {
      var sc = sub.code || sub.Code;
      if (sc) map[String(sc).toLowerCase()] = sc;
    });
  });
  return map;
}

// 与 shipzy matchBrowserLanguage 一致：精确匹配 -> 主语言（zh 特判繁简）-> en
export function matchBrowserLanguage(languages) {
  var codeMap = collectLanguageCodes(languages);
  var rawList = (typeof navigator !== 'undefined' && navigator.languages && navigator.languages.length)
    ? navigator.languages
    : (typeof navigator !== 'undefined' && navigator.language ? [navigator.language] : []);
  var preferred = rawList.filter(Boolean).map(function (l) { return String(l).toLowerCase(); });

  for (var i = 0; i < preferred.length; i++) {
    var exact = codeMap[preferred[i]];
    if (exact) {
      // 浏览器仅返回 zh 时优先落到简体中文子语言，保证 Header 语言选择可回显
      if (String(exact).toLowerCase() === 'zh') {
        return codeMap['zh-cn'] || codeMap['zh-sg'] || exact;
      }
      return exact;
    }
  }
  for (var j = 0; j < preferred.length; j++) {
    var parts = preferred[j].split('-');
    var primary = parts[0];
    var region = parts[1];
    if (primary === 'zh') {
      if (region === 'tw' || region === 'hk' || region === 'mo') {
        return codeMap['zh-tw'] || codeMap['zh-hk'] || codeMap['zh'] || 'zh-TW';
      }
      return codeMap['zh-cn'] || codeMap['zh-sg'] || codeMap['zh'] || 'zh-CN';
    }
    if (codeMap[primary]) return codeMap[primary];
  }
  return 'en';
}

export function normalizeLocaleCode(code) {
  if (!code) return '';
  var c = String(code).trim();
  if (/^en([_-].*)?$/i.test(c)) return 'en';
  if (/^zh[_-](cn|sg)$/i.test(c)) return 'zh-CN';
  if (/^zh[_-](tw|hk|mo)$/i.test(c)) return 'zh-TW';
  return c.replace(/_/g, '-');
}

export function getLanguageOptions(languages) {
  var out = [];
  (languages || []).forEach(function (lang) {
    var code = lang.code || lang.Code;
    if (!code) return;
    if (code === 'zh' && lang.sub_language && lang.sub_language.length) {
      lang.sub_language.forEach(function (sub) {
        var sc = sub.code || sub.Code;
        if (sc) out.push({ code: sc, name: sub.name || sub.Name || sc, nameEn: sub.nameEn || sub.name || sc, group: 'Chinese' });
      });
    } else {
      out.push({ code: code, name: lang.name || lang.Name || code, nameEn: lang.nameEn || lang.name || code });
    }
  });
  return out;
}

// 语言优先级：用户配置（含历史无 source 的 lanCode）> 自动匹配浏览器语言 > 兜底 en
export function resolvePreferredLocale(saved, source, languages) {
  var list = languages && languages.length > 0 ? languages : FALLBACK_LANGUAGES;
  var codeMap = collectLanguageCodes(list);
  var normalized = saved ? normalizeLocaleCode(saved) : '';
  if (normalized && (source === 'user' || !source) && codeMap[normalized.toLowerCase()]) {
    return { locale: codeMap[normalized.toLowerCase()], source: 'user' };
  }
  return { locale: matchBrowserLanguage(list), source: 'browser' };
}

function primaryLang(code) {
  return String(code || 'en').split(/[-_]/)[0].toLowerCase();
}

// ==================== 状态与 SDK 客户端 ====================

var listeners = new Set();
var client = null;
var loading = null;
var initialized = false;
var languages = [];
var languagesLoaded = false;
var currentLang = 'en';
var currentSource = 'browser';
var initializedFromStorage = false;

function initStateFromStorage() {
  if (initializedFromStorage || typeof window === 'undefined') return;
  initializedFromStorage = true;
  try {
    var saved = localStorage.getItem(LANG_KEY);
    var source = localStorage.getItem(SOURCE_KEY);
    // 兼容历史 lanCode：无 source 视为用户已选择
    if (saved && (source === 'user' || !source)) {
      currentLang = normalizeLocaleCode(saved);
      currentSource = 'user';
    } else if (saved && source === 'browser') {
      currentLang = normalizeLocaleCode(saved);
      currentSource = 'browser';
    }
  } catch (e) {}
}

function syncHtmlLang(lang) {
  if (typeof document !== 'undefined') {
    document.documentElement.lang = lang;
  }
}

function notify() {
  listeners.forEach(function (fn) {
    try {
      fn();
    } catch (e) {}
  });
}

export function subscribe(fn) {
  listeners.add(fn);
  return function () {
    listeners.delete(fn);
  };
}

export function getLocale() {
  initStateFromStorage();
  if (typeof window === 'undefined') return currentLang || 'en';
  return currentLang || 'en';
}

export function getSource() {
  initStateFromStorage();
  return currentSource;
}

export function hasUserLanguageChoice() {
  if (typeof window === 'undefined') return false;
  try {
    return localStorage.getItem(SOURCE_KEY) === 'user' && !!localStorage.getItem(LANG_KEY);
  } catch (e) {
    return false;
  }
}

export function getLanguages() {
  return languages;
}

export function isSupportedLang(code) {
  if (!code) return false;
  var list = languages.length > 0 ? languages : FALLBACK_LANGUAGES;
  return !!collectLanguageCodes(list)[String(code).toLowerCase()];
}

// ==================== SDK 加载与翻译池 ====================

function loadScript(src) {
  return new Promise(function (resolve, reject) {
    var existing = document.querySelector('script[data-translation-sdk="1"]');
    if (existing) {
      existing.addEventListener('load', function () { resolve(); });
      existing.addEventListener('error', function () { reject(new Error('failed to load translation sdk')); });
      if (window.LakerTranslation) resolve();
      return;
    }
    var script = document.createElement('script');
    script.src = src;
    script.async = true;
    script.setAttribute('data-translation-sdk', '1');
    script.onload = function () { resolve(); };
    script.onerror = function () { reject(new Error('failed to load translation sdk')); };
    document.head.appendChild(script);
  });
}

function ensureClient() {
  if (typeof window === 'undefined' || client || loading) return;
  loading = (async function () {
    if (!window.LakerTranslation) {
      await loadScript(IIFE_URL);
    }
    var global = window.LakerTranslation;
    if (!global || !global.TranslationClient) throw new Error('translation sdk global not found');
    var active = new global.TranslationClient({
      token: TRANSLATION_TOKEN,
      senseId: TRANSLATION_SENSE_ID,
      baseUrl: TRANSLATION_BASE_URL,
      defaultFromLang: 'en',
      crossTab: { enabled: true },
      useIndexedDB: true,
      backgroundUpdate: { enabled: true, batchSize: 50, staleThresholdMs: 10 * 60 * 1000 },
    });
    client = active;
    active.onTranslationUpdated(function () {
      notify();
    });
    if (!initialized) {
      initialized = true;
      await initializeTranslationPool(currentLang, resolveFingerprint(currentPath()));
    }
    notify();
  })().catch(function (error) {
    loading = null;
    console.warn('[translation] Failed to initialize translation sdk:', error);
  });
}

function getClient() {
  if (typeof window === 'undefined') return null;
  if (!client) {
    ensureClient();
    return null;
  }
  return client;
}

function currentPath() {
  if (typeof window === 'undefined') return 'common';
  return window.location.pathname.replace(/\//g, '.').substring(1) || 'common';
}

function resolveFingerprint(fp) {
  return fp || 'common';
}

async function initializeTranslationPool(lang, fingerprint) {
  if (typeof window === 'undefined') return;
  getClient();
  if (!client) {
    // 等待脚本/客户端就绪后重试一次
    for (var i = 0; i < 20 && !client; i++) {
      await new Promise(function (resolve) { setTimeout(resolve, 100); });
    }
  }
  if (!client || !client.pool || !client.pool.setCurrentLanguage) return;
  try {
    await client.pool.setCurrentLanguage(lang, fingerprint || resolveFingerprint(currentPath()));
    notify();
  } catch (error) {
    console.warn('[translation] Failed to initialize translation pool:', error);
  }
}

// ==================== 语言列表 ====================

export async function loadLanguages(force) {
  if (languagesLoaded && !force) return languages;
  var cached = readLanguageCache();
  if (cached && cached.fresh && !force) {
    languages = cached.languages;
    languagesLoaded = true;
    return languages;
  }
  try {
    var res = await fetch(getLanguageApiUrl(), { method: 'GET' });
    if (res && res.ok) {
      var data = await res.json();
      if (data && data.code === 200 && isValidLanguageList(data.data)) {
        languages = data.data;
        languagesLoaded = true;
        writeLanguageCache(data.data);
        return languages;
      }
    }
  } catch (e) {
    // 静默失败：使用过期缓存或兜底列表
  }
  if (!languagesLoaded || languages.length === 0) {
    languages = cached && cached.languages && cached.languages.length > 0 ? cached.languages : FALLBACK_LANGUAGES;
    languagesLoaded = true;
  }
  return languages;
}

// ==================== 语言设置 ====================

async function applyLanguage(lang, source, persistSource) {
  initStateFromStorage();
  var normalized = normalizeLocaleCode(lang) || 'en';
  currentLang = normalized;
  currentSource = source;
  syncHtmlLang(normalized);
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(LANG_KEY, normalized);
      localStorage.setItem(SOURCE_KEY, persistSource ? source : source);
    } catch (e) {}
  }
  notify();
  await initializeTranslationPool(normalized, resolveFingerprint(currentPath()));
}

export async function setLocale(locale, source) {
  if (typeof window === 'undefined') return;
  await applyLanguage(locale, source || 'user', true);
}

// 取消用户选择，重新跟随浏览器语言
export async function followBrowser() {
  if (typeof window === 'undefined') return;
  await loadLanguages();
  var matched = matchBrowserLanguage(languages.length ? languages : FALLBACK_LANGUAGES);
  try {
    localStorage.removeItem(SOURCE_KEY);
  } catch (e) {}
  await applyLanguage(matched, 'browser', true);
}

// 初始化：加载语言列表 -> 用户配置优先，否则自动匹配浏览器语言 -> 初始化翻译池
export async function initI18n() {
  initStateFromStorage();
  if (typeof window === 'undefined') return { locale: currentLang, languages: languages };
  await loadLanguages();
  var saved;
  var source;
  try {
    saved = localStorage.getItem(LANG_KEY);
    source = localStorage.getItem(SOURCE_KEY);
  } catch (e) {}

  var resolved = resolvePreferredLocale(saved, source, languages);
  var target = resolved.locale;
  var targetSource = resolved.source;

  currentLang = normalizeLocaleCode(target) || 'en';
  currentSource = targetSource;
  syncHtmlLang(currentLang);
  try {
    localStorage.setItem(LANG_KEY, currentLang);
    localStorage.setItem(SOURCE_KEY, targetSource);
  } catch (e) {}
  notify();
  // 显式初始化翻译池，避免首帧回退原文
  getClient();
  await initializeTranslationPool(currentLang, resolveFingerprint(currentPath()));
  return { locale: currentLang, languages: languages };
}

// ==================== 翻译查询与批量补翻 ====================

var pendingTexts = new Set();
var missBatch = {};
var translationOutputs = {};

function recordTranslationOutput(lang, text) {
  if (!lang || !text) return;
  var set = translationOutputs[lang];
  if (!set) {
    set = new Set();
    translationOutputs[lang] = set;
  }
  if (set.size > 3000) set.clear();
  set.add(text);
}

export function isTranslationOutput(text) {
  initStateFromStorage();
  var set = translationOutputs[currentLang];
  return !!(set && set.has(text));
}
var flushTimer = null;

function hasCjk(text) {
  return /[\u3400-\u9fff]/.test(String(text || ''));
}

function resolveFromLang(txt, fromLang) {
  if (fromLang) return fromLang;
  // 当前页面源文案为中文：含 CJK 时按 zh 作为源语言，否则按 en
  return hasCjk(txt) ? 'zh' : 'en';
}

function extractTranslatedEntries(resp) {
  var entries = [];
  var map = resp && (resp.translation !== undefined ? resp.translation : (resp.data && resp.data.translation));
  if (map && typeof map === 'object' && !Array.isArray(map)) {
    Object.keys(map).forEach(function (src) {
      if (typeof src === 'string' && src && typeof map[src] === 'string' && map[src]) {
        entries.push([src, map[src]]);
      }
    });
    return entries;
  }
  if (typeof map === 'string' && map) {
    var source = resp.originalText || resp.text || resp.sourceText;
    if (typeof source === 'string' && source) entries.push([source, map]);
    return entries;
  }
  var src = resp && (resp.originalText || resp.text || resp.sourceText);
  var tr = resp && (resp.translatedText || resp.translate);
  if (typeof src === 'string' && src && typeof tr === 'string' && tr) entries.push([src, tr]);
  return entries;
}

function scheduleMissFlush() {
  if (flushTimer) return;
  flushTimer = setTimeout(function () {
    flushTimer = null;
    void flushMisses();
  }, 16);
}

async function flushMisses() {
  var active = getClient();
  if (!active) return;
  var buckets = {};
  Object.keys(missBatch).forEach(function (key) {
    var item = missBatch[key];
    if (!item) return;
    var bkey = item.toLang + '\u0001' + item.fromLang + '\u0001' + item.fingerprint;
    if (!buckets[bkey]) {
      buckets[bkey] = { toLang: item.toLang, fromLang: item.fromLang, fingerprint: item.fingerprint, texts: [] };
    }
    buckets[bkey].texts.push(item.text);
  });
  missBatch = {};
  var changed = false;
  for (var i = 0; i < Object.keys(buckets).length; i++) {
    var b = buckets[Object.keys(buckets)[i]];
    try {
      if (typeof active.translateBatchUncached === 'function') {
        var stream = active.translateBatchUncached(
          b.texts.map(function (text) { return { text: text, fromLang: b.fromLang }; }),
          b.toLang,
          b.fingerprint
        );
        if (stream && typeof stream[Symbol.asyncIterator] === 'function') {
          for await (var resp of stream) {
            var entries = extractTranslatedEntries(resp);
            entries.forEach(function (pair) {
              changed = true;
              try {
                if (active.pool && typeof active.pool.addTranslationToFingerprint === 'function') {
                  active.pool.addTranslationToFingerprint(pair[0], pair[1], b.fingerprint, b.toLang);
                  recordTranslationOutput(b.toLang, pair[1]);
                }
              } catch (e) {}
            });
          }
        } else if (active.translate) {
          await Promise.all(
            b.texts.map(function (text) { return active.translate(text, b.toLang, b.fromLang, b.fingerprint); })
          );
          changed = true;
        }
      } else if (active.translate) {
        await Promise.all(
          b.texts.map(function (text) { return active.translate(text, b.toLang, b.fromLang, b.fingerprint); })
        );
        changed = true;
      }
    } catch (error) {
      console.warn('[translation] Batch translation failed:', error);
    } finally {
      b.texts.forEach(function (text) { pendingTexts.delete(b.toLang + '\u0000' + b.fromLang + '\u0000' + b.fingerprint + '\u0000' + text); });
    }
  }
  if (changed) notify();
}

export function t(txt, scope, fromLang) {
  if (!txt) return txt;
  initStateFromStorage();
  var active = getClient();
  if (!active) return txt;

  var targetLang = currentLang || 'en';
  var sourceLang = resolveFromLang(txt, fromLang);
  if (primaryLang(sourceLang) === primaryLang(targetLang)) {
    return txt;
  }
  var fingerprint = resolveFingerprint(scope || currentPath());

  try {
    if (typeof active.lookupSync === 'function') {
      var hit = active.lookupSync(txt, targetLang, sourceLang, fingerprint);
      if (hit && hit.found) {
        var hitText = hit.translation || txt;
        recordTranslationOutput(targetLang, hitText);
        return hitText;
      }
      if (scope) {
        var fallback = active.lookupSync(txt, targetLang, sourceLang, '');
        if (fallback && fallback.found) {
          var fbText = fallback.translation || txt;
          recordTranslationOutput(targetLang, fbText);
          return fbText;
        }
      }
    }
  } catch (e) {}

  // 未命中：加入批量补翻队列（去重）
  var key = targetLang + '\u0000' + sourceLang + '\u0000' + fingerprint + '\u0000' + txt;
  if (!pendingTexts.has(key)) {
    pendingTexts.add(key);
    missBatch[key] = { text: txt, toLang: targetLang, fromLang: sourceLang, fingerprint: fingerprint };
    scheduleMissFlush();
  }
  return txt;
}

export function useT() {
  var force = useReducer(function (v) { return v + 1; }, 0)[1];
  useEffect(function () {
    var listener = function () { force(); };
    listeners.add(listener);
    getClient();
    return function () {
      listeners.delete(listener);
    };
  }, []);
  return t;
}

// 供测试/调试：重置模块内部状态
export function __resetI18nForTest() {
  listeners = new Set();
  client = null;
  loading = null;
  initialized = false;
  languages = [];
  languagesLoaded = false;
  currentLang = 'en';
  currentSource = 'browser';
  initializedFromStorage = false;
  pendingTexts = new Set();
  missBatch = {};
  translationOutputs = {};
  if (flushTimer) clearTimeout(flushTimer);
  flushTimer = null;
}
