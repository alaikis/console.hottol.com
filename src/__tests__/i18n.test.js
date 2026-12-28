import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
  matchBrowserLanguage,
  normalizeLocaleCode,
  getLanguageOptions,
  resolvePreferredLocale,
  FALLBACK_LANGUAGES,
} from '../lib/i18n/i18n';

var SAMPLE_LANGUAGES = [
  {
    code: 'en',
    name: '英语',
    nameEn: 'English',
    sub_language: [{ code: 'en-US', name: '英语(美国)', nameEn: 'English (US)' }],
  },
  {
    code: 'zh',
    name: '中文',
    nameEn: 'Chinese',
    sub_language: [
      { code: 'zh-CN', name: '中文(简体)', nameEn: 'Chinese (Simplified)' },
      { code: 'zh-HK', name: '中文(香港)', nameEn: 'Chinese (Hong Kong)' },
      { code: 'zh-TW', name: '中文(繁体)', nameEn: 'Chinese (Traditional)' },
    ],
  },
  { code: 'nl', name: '荷兰语', nameEn: 'Dutch', sub_language: [] },
];

function setNavigatorLanguages(list) {
  Object.defineProperty(navigator, 'languages', { value: list, configurable: true });
  Object.defineProperty(navigator, 'language', { value: list[0], configurable: true });
}

describe('i18n 语言服务（对齐 shipzy + 同一翻译配置）', () => {
  afterEach(function () {
    vi.restoreAllMocks();
  });

  it('normalizeLocaleCode 兼容历史 lanCode（en_US/zh_CN/zh_TW）', () => {
    expect(normalizeLocaleCode('en_US')).toBe('en');
    expect(normalizeLocaleCode('zh_CN')).toBe('zh-CN');
    expect(normalizeLocaleCode('zh_TW')).toBe('zh-TW');
    expect(normalizeLocaleCode('zh-HK')).toBe('zh-TW');
    expect(normalizeLocaleCode('nl')).toBe('nl');
  });

  it('matchBrowserLanguage 精确匹配/主语言/中文繁简', () => {
    setNavigatorLanguages(['zh-CN', 'en']);
    expect(matchBrowserLanguage(SAMPLE_LANGUAGES)).toBe('zh-CN');

    setNavigatorLanguages(['zh-HK']);
    expect(matchBrowserLanguage(SAMPLE_LANGUAGES)).toBe('zh-HK');

    setNavigatorLanguages(['zh']);
    expect(matchBrowserLanguage(SAMPLE_LANGUAGES)).toBe('zh-CN');

    setNavigatorLanguages(['en-GB']);
    expect(matchBrowserLanguage(SAMPLE_LANGUAGES)).toBe('en');

    setNavigatorLanguages(['fr-FR']);
    expect(matchBrowserLanguage(SAMPLE_LANGUAGES)).toBe('en');
  });

  it('resolvePreferredLocale：用户配置优先，未选择时自动匹配浏览器', () => {
    setNavigatorLanguages(['en-US']);
    expect(resolvePreferredLocale('zh-TW', 'user', SAMPLE_LANGUAGES)).toEqual({ locale: 'zh-TW', source: 'user' });
    // 历史无 source 的 lanCode 视为用户配置
    expect(resolvePreferredLocale('zh_CN', undefined, SAMPLE_LANGUAGES)).toEqual({ locale: 'zh-CN', source: 'user' });
    // 未选择 / source=browser：自动匹配浏览器
    expect(resolvePreferredLocale(null, null, SAMPLE_LANGUAGES)).toEqual({ locale: 'en-US', source: 'browser' });
    expect(resolvePreferredLocale('zh-TW', 'browser', SAMPLE_LANGUAGES)).toEqual({ locale: 'en-US', source: 'browser' });
    // 不再支持的语言回退浏览器匹配
    expect(resolvePreferredLocale('xx-YY', 'user', SAMPLE_LANGUAGES)).toEqual({ locale: 'en-US', source: 'browser' });
  });

  it('getLanguageOptions 展开中文子语言并保留其他语言', () => {
    var opts = getLanguageOptions(SAMPLE_LANGUAGES);
    var codes = opts.map(function (o) { return o.code; });
    expect(codes).toEqual(['en', 'zh-CN', 'zh-HK', 'zh-TW', 'nl']);
    expect(opts[1].nameEn).toBe('Chinese (Simplified)');
  });

  it('兜底语言列表包含 en / zh-CN / zh-TW / nl', () => {
    expect(FALLBACK_LANGUAGES.map(function (l) { return l.code; })).toEqual(['en', 'zh-CN', 'zh-TW', 'nl']);
  });
});
