'use client';

// i18n.js — Laker i18n 封装（移植自 e2c-cms admin/src/lib/i18n.ts，token/senseId 同源）
// 依赖 public/vendor/laker-translation.iife.js 全局 LakerTranslation。
// Next.js 下 IIFE 由根 layout 的 <Script> 注入（而非 v1 index.html 的 script 标签）。
// 导出：getLocale / setLocale / initI18n / t / useT

import { useEffect, useReducer } from 'react';
import { BOSS_TRANSLATION_TOKEN, BOSS_TRANSLATION_SENSE_ID } from './translation-config';

var TOKEN = BOSS_TRANSLATION_TOKEN;
var SENSE_ID = BOSS_TRANSLATION_SENSE_ID;
var IIFE_URL = '/vendor/laker-translation.iife.js';

var listeners = new Set();
var client = null;
var loading = null;
var initialized = false;

export function getLocale() {
  if (typeof window === 'undefined') return 'en_US';
  return localStorage.getItem('lanCode') || 'en_US';
}

function currentPath() {
  if (typeof window === 'undefined') return 'common';
  return window.location.pathname.replace(/\//g, '.').substring(1) || 'common';
}

// Set 迭代辅助（避免 for..of，用 forEach）
function forEachListener(fn) {
  listeners.forEach(fn);
}

function notify() {
  forEachListener(function (fn) { fn(); });
}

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

async function setPoolLanguage(active, langCode, fingerprint) {
  try {
    if (active.pool && active.pool.setCurrentLanguage) {
      await active.pool.setCurrentLanguage(langCode, fingerprint);
      forEachListener(function (fn) { fn(); });
    }
  } catch (error) {
    console.warn('[translation] Failed to initialize translation pool:', error);
  }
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
      token: TOKEN,
      senseId: SENSE_ID,
      defaultFromLang: 'en',
      crossTab: { enabled: true },
      backgroundUpdate: { enabled: true },
    });
    client = active;
    active.onTranslationUpdated(function () {
      forEachListener(function (fn) { fn(); });
    });
    if (!initialized) {
      initialized = true;
      var langCode = getLocale().split('_')[0];
      await setPoolLanguage(active, langCode, currentPath());
    }
    forEachListener(function (fn) { fn(); });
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
  if (!initialized) {
    initialized = true;
    var langCode = getLocale().split('_')[0];
    void setPoolLanguage(client, langCode, currentPath());
  }
  return client;
}

export async function setLocale(locale) {
  if (typeof window === 'undefined') return;
  localStorage.setItem('lanCode', locale);
  var active = getClient();
  if (!active) return;
  var langCode = locale.split('_')[0];
  await setPoolLanguage(active, langCode, currentPath());
  forEachListener(function (fn) { fn(); });
}

export async function initI18n() {
  getClient();
}

export function t(txt, scope, fromLang) {
  if (!txt) return txt;
  var active = getClient();
  if (!active) return txt;

  var userLanCode = getLocale().split('_')[0];
  var actualFromLang = fromLang !== undefined ? fromLang : 'en';
  var fingerprint = scope || currentPath();

  if (actualFromLang === userLanCode) {
    return txt;
  }

  try {
    var hit = active.lookupSync(txt, userLanCode, actualFromLang, fingerprint);
    if (hit && hit.found) return hit.translation || txt;
  } catch (e) {
    // cache miss -> 触发后台翻译
  }

  void (async function () {
    var retries = 0;
    var maxRetries = 2;
    while (retries < maxRetries) {
      try {
        await active.translate(txt, userLanCode, actualFromLang, fingerprint);
        return;
      } catch (error) {
        retries += 1;
        if (retries >= maxRetries) {
          console.warn('[translation] Failed to translate in background after', maxRetries, 'retries:', error);
        } else {
          console.warn('[translation] Retry', retries, 'after failure:', error);
          await new Promise(function (resolve) { setTimeout(resolve, 1000); });
        }
      }
    }
  })();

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
