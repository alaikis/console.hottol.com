'use client';
import { t as i18nText, useT as useI18nTick } from '@/lib/i18n/i18n';

// /sso — SSO code 兑换页（'use client' 函数组件 + HeroUI + React Query）
// 逐行对齐 extract/SSO.js 兑换逻辑：
//   - verify_type=none 直接兑换；slide 走滑动拼图；captcha 走图形验证码
//   - 兑换成功写 localStorage.appToken + cookie 镜像 + currentTenantId（claim 双读）
//   - 3s 倒计时后回跳 appendSsoCode(redirectUrl, code)（外部系统补带 code）
//   - 失败回 SSO_CONFIG.GRAPH_URL 重新登录
// 包装件：HeroUI Card/Spinner/Alert/Button/Input + SlideCaptcha 滑动拼图
import { useEffect, useState, useRef, useCallback } from 'react';
import { useSearchParams } from 'next/navigation';
import { Card, Spinner, Alert, Button } from '@heroui/react';
import { Input } from '@/components/FormControls';
import { useMutation } from '@/lib/query';
import HttpPost from '@/lib/request';
import { SSO_CONFIG, appendSsoCode, getPortalOrigin } from '@/lib/ssoConfig';
import { clearSsoRedirectGuard } from '@/lib/request';
import { mirrorAppTokenToCookie, clearAppTokenCookie } from '@/lib/cookieAuth';
import { decodeJwtClaims, getClaimTenantId } from '@/lib/auth';
import { SlideCaptcha } from '@/components/Verify/SlideCaptcha';

const STATUS_LOADING = 'loading';
const STATUS_SUCCESS = 'success';
const STATUS_ERROR = 'error';

export default function SSOPage() { useI18nTick();
  var [searchParams] = useSearchParams();
  var [status, setStatus] = useState(STATUS_LOADING);
  var [message, setMessage] = useState('');
  var [description, setDescription] = useState('');
  var [redirectUrl, setRedirectUrl] = useState('/');
  var [code, setCode] = useState(null);
  var [verifyType, setVerifyType] = useState('none');
  var [verifyRequired, setVerifyRequired] = useState(false);
  var [countdown, setCountdown] = useState(3);
  var [captchaValue, setCaptchaValue] = useState('');
  var [captchaLoading, setCaptchaLoading] = useState(false);
  var redirectTimerRef = useRef(null);

  // SSO code 兑换（graph/exchangetoken，extract handleExchange 路径）
  var exchangeMutation = useMutation({
    mutationFn: function (c) {
      return HttpPost('graph/exchangetoken', { code: c });
    },
    onSuccess: function (res, c) {
      if (res.data && res.data.code === 200 && res.data.data) {
        localStorage.setItem('appToken', res.data.data);
        // 镜像 appToken 到 cookie（SameSite=Lax），供 Next.js middleware 边缘判断登录态
        mirrorAppTokenToCookie(res.data.data);
        // 多租户切换：currentTenantId 写 claim.tenant_id（新）或 merchant_id（旧兜底）
        if (!localStorage.getItem('currentTenantId')) {
          var claimTenantId = getClaimTenantId(decodeJwtClaims(res.data.data));
          if (claimTenantId) {
            localStorage.setItem('currentTenantId', claimTenantId);
          }
        }
        clearSsoRedirectGuard();
        setCode(c);
        setStatus(STATUS_SUCCESS);
        setMessage(i18nText('登录成功'));
        setDescription(i18nText('正在跳转至目标页面...'));
        setCountdown(3);
        // 3s 倒计时后回跳（对齐 extract handleRedirect + appendSsoCode 补带 code）
        redirectTimerRef.current = setTimeout(function () {
          var target = appendSsoCode(redirectUrl, c);
          window.location.href = target;
        }, 3000);
      } else {
        setStatus(STATUS_ERROR);
        setMessage(i18nText('登录失败'));
        setDescription((res.data && res.data.msg) || i18nText('Token 兑换失败，请返回重新登录。'));
      }
    },
    onError: function (err) {
      setStatus(STATUS_ERROR);
      setMessage(i18nText('网络错误'));
      setDescription((err && err.message) || i18nText('请求异常，请检查网络后重试。'));
    },
  });

  // 页面挂载：解析 verify_type + redirectUrl，按分支（对齐 extract componentDidMount）
  useEffect(function () {
    var params = new URLSearchParams(window.location.search);
    var vt = params.get('verify_type') || 'none';
    var rawRu = params.get('redirectUrl') || '/';
    // redirectUrl 域名自适应（双源共存）：
    //   - 相对路径（门户内部落地，如 '/user/manage'）保持现状；
    //   - 本域绝对 URL（console.hottol.com/... 或 devhub.hottol.com/...）保持；
    //   - 外部域绝对 URL（graph 回跳的 redirectUrl 为发起方本域地址）回落本域 '/'，
    //     避免 token 兑换后跨域回跳丢失（console/devhub 各自闭环）。
    var ru = rawRu;
    if (/^https?:\/\//i.test(rawRu)) {
      var portalOrigin = getPortalOrigin();
      if (rawRu.indexOf(portalOrigin) !== 0) ru = '/';
    } else if (!rawRu) {
      ru = '/';
    }
    var c = params.get('code');
    setVerifyType(vt);
    setRedirectUrl(ru);

    if (vt === 'none') {
      setVerifyRequired(false);
      if (localStorage.getItem('appToken')) {
        // 已有 token：直接跳目标页（对齐 extract handleExchange 首分支）
        window.location.href = ru;
        return;
      }
      if (!c) {
        // 无 code：跳 graph 登录表单页（对齐 extract 无 code 分支）
        try { localStorage.removeItem('sso_redirect_guard'); } catch (e) {}
        var sep = SSO_CONFIG.GRAPH_URL.indexOf('?') === -1 ? '?' : '&';
        window.location.replace(SSO_CONFIG.GRAPH_URL + sep + 'redirectUrl=' + encodeURIComponent(ru));
        return;
      }
      exchangeMutation.mutate(c);
    } else {
      setVerifyRequired(true);
      setStatus(STATUS_LOADING);
      setMessage(i18nText('安全验证'));
      setDescription(vt === 'slide' ? i18nText('请完成滑动拼图验证') : i18nText('请输入验证码'));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 组件卸载清倒计时
  useEffect(function () {
    return function () {
      if (redirectTimerRef.current) {
        clearTimeout(redirectTimerRef.current);
        redirectTimerRef.current = null;
      }
    };
  }, []);

  // 倒计时归零自动跳转（对齐 extract countdown → handleRedirect）
  useEffect(function () {
    if (status === STATUS_SUCCESS && countdown === 0) {
      var target = appendSsoCode(redirectUrl, code);
      window.location.href = target;
    } else if (status === STATUS_SUCCESS && countdown > 0) {
      var t = setTimeout(function () { setCountdown(function (n) { return n - 1; }); }, 1000);
      return function () { clearTimeout(t); };
    }
  }, [status, countdown, redirectUrl, code]);

  // 滑动拼图验证成功 → 兑换（对齐 extract onSlideVerify）
  var onSlideVerify = useCallback(function (success) {
    if (success) {
      setStatus(STATUS_LOADING);
      setMessage(i18nText('验证通过，正在登录...'));
      exchangeMutation.mutate(searchParams.get('code'));
    } else {
      setStatus(STATUS_ERROR);
      setMessage(i18nText('验证失败'));
      setDescription(i18nText('滑动拼图验证未通过，请重试。'));
    }
  }, [exchangeMutation, searchParams]);

  // 图形验证码提交（对齐 extract onCaptchaSubmit → system/verifycaptcha）
  var onCaptchaSubmit = function () {
    var val = captchaValue.trim();
    if (!val) {
      setDescription(i18nText('请输入验证码'));
      return;
    }
    setCaptchaLoading(true);
    HttpPost('system/verifycaptcha', { captcha: val }).then(function (res) {
      setCaptchaLoading(false);
      if (res.data && res.data.code === 200 && res.data.data === true) {
        setStatus(STATUS_LOADING);
        setMessage(i18nText('验证通过，正在登录...'));
        exchangeMutation.mutate(searchParams.get('code'));
      } else {
        setStatus(STATUS_ERROR);
        setMessage(i18nText('验证失败'));
        setDescription((res.data && res.data.msg) || i18nText('验证码错误，请重试。'));
      }
    }).catch(function (err) {
      setCaptchaLoading(false);
      setStatus(STATUS_ERROR);
      setMessage(i18nText('网络错误'));
      setDescription((err && err.message) || i18nText('验证请求异常，请重试。'));
    });
  };

  // 立即跳转（对齐 extract handleRedirect）
  var doRedirect = function () {
    var target = appendSsoCode(redirectUrl, code);
    window.location.href = target;
  };

  // 失败回登录页
  var backToLogin = function () {
    clearAppTokenCookie();
    window.location.href = SSO_CONFIG.GRAPH_URL;
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24, background: 'var(--bg-secondary, #fafafa)' }}>
      <Card style={{ minWidth: 360, maxWidth: 420 }}>
        {/* 品牌区（对齐 extract sso-brand）——专有名词，排除出 Laker DOM 桥接翻译扫描 */}
        <div style={{ textAlign: 'center', padding: 'var(--space-lg, 24px) var(--space-lg, 24px) 0' }} translate="no" data-no-translate>
          <div style={{ width: 48, height: 48, borderRadius: 10, background: 'var(--primary, #1a1a1a)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, fontWeight: 700, margin: '0 auto var(--space-sm, 8px)' }}>H</div>
          <h1 style={{ margin: 0, fontSize: 'var(--font-size-xl, 20px)', color: 'var(--text-primary, #171717)' }}>HOTTOL</h1>
        </div>
        <p style={{ margin: '0 0 4px', textAlign: 'center', fontSize: 'var(--font-size-sm, 12px)', color: 'var(--text-tertiary, #737373)' }}>{i18nText("河图洛书 · 云平台管理控制台")}</p>

        <div style={{ padding: 'var(--space-lg, 24px)' }}>
          {/* 加载中（兑换/验证） */}
          {status === STATUS_LOADING && (
            <div style={{ textAlign: 'center' }}>
              <Spinner size="lg" />
              <p style={{ margin: 'var(--space-md, 16px) 0 0', color: 'var(--text-secondary, #525252)', fontSize: 14 }}>
                {message || i18nText('正在验证登录信息...')}
              </p>

              {/* 滑动拼图验证分支（verify_type=slide） */}
              {verifyRequired && verifyType === 'slide' && (
                <div style={{ marginTop: 'var(--space-md, 16px)', textAlign: 'left' }}>
                  <p style={{ margin: 0, fontSize: 13, color: 'var(--text-tertiary, #737373)' }}>{i18nText("请完成滑动拼图验证")}</p>
                  <SlideCaptcha onVerify={onSlideVerify} />
                </div>
              )}

              {/* 图形验证码分支（verify_type=captcha） */}
              {verifyRequired && verifyType === 'captcha' && (
                <div style={{ marginTop: 'var(--space-md, 16px)', textAlign: 'left' }}>
                  <Input
                    label={i18nText("验证码")}
                    placeholder={i18nText("请输入图形验证码")}
                    maxLength={6}
                    value={captchaValue}
                    onValueChange={setCaptchaValue}
                  />
                  <Button
                    color="primary"
                    variant="solid"
                    fullWidth
                    isPending={captchaLoading}
                    isDisabled={captchaLoading}
                    onPress={onCaptchaSubmit}
                    style={{ marginTop: 'var(--space-sm, 8px)' }}
                  >
                    {i18nText("验证并登录")}
                  </Button>
                </div>
              )}
            </div>
          )}

          {/* 成功 + 倒计时（对齐 extract status=success） */}
          {status === STATUS_SUCCESS && (
            <div style={{ textAlign: 'center' }}>
              <Alert color="success" variant="soft" style={{ marginBottom: 'var(--space-md, 16px)' }}>
                {message}
              </Alert>
              <p style={{ margin: 0, color: 'var(--text-secondary, #525252)', fontSize: 14 }}>{description}</p>
              <p style={{ margin: 'var(--space-sm, 8px) 0', color: 'var(--text-tertiary, #737373)', fontSize: 12 }}>
                {countdown} {i18nText("秒后自动跳转...")}
              </p>
              <Button color="primary" variant="link" onPress={doRedirect} isDisabled={countdown > 0}>
                {i18nText("立即跳转")}
              </Button>
            </div>
          )}

          {/* 失败（对齐 extract status=error） */}
          {status === STATUS_ERROR && (
            <div style={{ textAlign: 'center' }}>
              <Alert color="danger" variant="soft" style={{ marginBottom: 'var(--space-md, 16px)' }}>
                {message}
              </Alert>
              <p style={{ margin: 0, color: 'var(--text-secondary, #525252)', fontSize: 14 }}>{description}</p>
              <div style={{ display: 'flex', gap: 'var(--space-sm, 8px)', justifyContent: 'center', marginTop: 'var(--space-md, 16px)' }}>
                <Button color="primary" variant="solid" size="sm" onPress={backToLogin}>
                  {i18nText("返回登录页")}
                </Button>
                <Button variant="flat" size="sm" onPress={function () { window.location.href = '/'; }}>
                  {i18nText("返回首页")}
                </Button>
              </div>
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}
