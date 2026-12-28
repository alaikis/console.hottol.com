"use client";

// PortalHeader — Linear 式科技简约风共享 Header 壳（发丝边框/磨砂暗栏）
// 右侧：租户/工作区切换 Dropdown + 语言切换 + 用户 Dropdown（个人信息/退出）
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Fragment, useState } from "react";
import { Avatar, Dropdown, Label, Button, Header, Separator, toast } from "@heroui/react";
import { useQuery, useMutation, useQueryClient } from "@/lib/query";
import { useAuth, useTenant } from "@/lib/auth";
import apis from "@/lib/apis";
import HttpPost, { clearSsoRedirectGuard } from "@/lib/request";
import { ADMIN_NAV_GROUPS } from "@/lib/portalNav";
import { useLakerI18n } from "@/app/providers";

export function PortalHeader() {
  var auth = useAuth();
  var tenantCtx = useTenant();
  var queryClient = useQueryClient();
  var router = useRouter();
  var i18n = useLakerI18n();
  var [userMenuOpen, setUserMenuOpen] = useState(false);
  var [tenantMenuOpen, setTenantMenuOpen] = useState(false);
  var [adminMenuOpen, setAdminMenuOpen] = useState(false);

  // 当前用户（判断超管：system/user/current.superUser）；与首页共用查询缓存
  var userQuery = useQuery({
    queryKey: ["userCurrent"],
    queryFn: function () {
      return HttpPost("system/user/current", {});
    },
    enabled: !!(auth && auth.isAuthed),
    staleTime: 5 * 60 * 1000,
    retry: false,
  });
  var currentUser = (userQuery.data && userQuery.data.data) || {};
  var isSuper = !!(currentUser && currentUser.superUser);

  // 可切换租户列表（/tenant/list）；未登录不请求
  var tenantsQuery = useQuery({
    queryKey: ["tenantList"],
    queryFn: function () {
      return apis.getTenantList();
    },
    enabled: !!(auth && auth.isAuthed),
    staleTime: 5 * 60 * 1000,
    retry: false,
  });
  var tenants =
    tenantsQuery.data && Array.isArray(tenantsQuery.data.data)
      ? tenantsQuery.data.data
      : [];
  var currentTenantId =
    (tenantCtx && tenantCtx.tenantId) || (auth && auth.currentTenantId) || "";
  var currentTenant =
    tenants.filter(function (t) {
      return String(t.id) === String(currentTenantId);
    })[0] ||
    tenants.filter(function (t) {
      return t.isDefault;
    })[0] ||
    null;
  var tenantLabel = currentTenant
    ? currentTenant.name || "租户 " + currentTenant.id
    : currentTenantId
      ? "租户 #" + currentTenantId
      : "默认租户";

  // 切换租户（/tenant/switch）：写 localStorage.currentTenantId + 刷新所有查询
  var switchTenantMutation = useMutation({
    mutationFn: function (tenantId) {
      return apis.switchTenant(tenantId);
    },
    onSuccess: function (res, tenantId) {
      if (res && res.data && res.data.code === 200) {
        var tid =
          (res.data.data && res.data.data.tenantId) || tenantId;
        if (tenantCtx && tenantCtx.switchTenant) {
          tenantCtx.switchTenant(tid);
        } else if (typeof window !== "undefined") {
          localStorage.setItem("currentTenantId", String(tid));
        }
        queryClient.invalidateQueries();
        var target = tenants.filter(function (t) {
          return String(t.id) === String(tid);
        })[0];
        toast("已切换租户：" + ((target && target.name) || tid), {
          variant: "success",
        });
        setTenantMenuOpen(false);
        if (typeof router.refresh === "function") router.refresh();
      } else {
        toast((res && res.data && res.data.msg) || "切换租户失败", {
          variant: "error",
        });
      }
    },
    onError: function (err) {
      toast((err && err.message) || "切换租户失败", { variant: "error" });
    },
  });

  var logout = function () {
    if (auth && auth.logout) auth.logout();
    clearSsoRedirectGuard();
    toast("已退出登录", { variant: "info" });
    router.push("/sso");
  };

  // 语言切换：写 localStorage.lanCode + Laker setLocale（同源 e2c-cms token/senseId）
  var switchLocale = function (code) {
    if (i18n && i18n.setLocale) i18n.setLocale(code);
    else if (typeof window !== "undefined") localStorage.setItem("lanCode", code);
  };

  var localeLabel = function () {
    if (!i18n || !i18n.locale) return "中文";
    var map = { en_US: "English", zh_CN: "中文", zh_TW: "繁體", ja_JP: "日本語", ko_KR: "한국어" };
    return map[i18n.locale] || i18n.locale;
  };

  return (
    <header className="portal-header">
      {/* 品牌区 */}
      <Link href="/" className="portal-brand">
        <span className="portal-brand-mark">H</span>
        <span className="portal-brand-name">HOTTOL</span>
        <span className="portal-brand-sub">IAM Portal</span>
      </Link>

      {/* 右侧：管理区（超管） + 租户切换 + 语言 + 用户块 */}
      <div className="portal-header-actions">
        {auth && auth.isAuthed && isSuper && (
          <Dropdown isOpen={adminMenuOpen} onOpenChange={setAdminMenuOpen}>
            <Dropdown.Trigger className="portal-header-btn portal-admin-btn" aria-label="管理区" title="管理区">
              <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path d="M8 5.2a2.8 2.8 0 1 0 0 5.6 2.8 2.8 0 0 0 0-5.6Z" stroke="currentColor" strokeWidth="1.4" />
                <path d="M13.2 9.5l1 .6-.9 1.6-1.1-.4a4.7 4.7 0 0 1-1.1 1l.2 1.2-1.9.4-.5-1.1a4.9 4.9 0 0 1-1.4 0l-.5 1.1-1.9-.4.2-1.2a4.7 4.7 0 0 1-1.1-1l-1.1.4-.9-1.6 1-.6a4.8 4.8 0 0 1 0-1.4l-1-.6.9-1.6 1.1.4a4.7 4.7 0 0 1 1.1-1l-.2-1.2 1.9-.4.5 1.1a4.9 4.9 0 0 1 1.4 0l.5-1.1 1.9.4-.2 1.2a4.7 4.7 0 0 1 1.1 1l1.1-.4.9 1.6-1 .6a4.8 4.8 0 0 1 0 1.4Z" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" />
              </svg>
              <span>管理区</span>
            </Dropdown.Trigger>
            <Dropdown.Popover>
              <Dropdown.Menu
                onAction={function (key) {
                  setAdminMenuOpen(false);
                  if (typeof key === "string" && key.indexOf("/") === 0) router.push(key);
                }}
              >
                {ADMIN_NAV_GROUPS.map(function (section, idx) {
                  return (
                    <Fragment key={section.key}>
                      {idx > 0 && <Separator />}
                      <Dropdown.Section>
                        <Header>{section.label}</Header>
                        {section.children.map(function (item) {
                          return (
                            <Dropdown.Item key={item.href} id={item.href} textValue={item.label}>
                              <Label>{item.label}</Label>
                            </Dropdown.Item>
                          );
                        })}
                      </Dropdown.Section>
                    </Fragment>
                  );
                })}
              </Dropdown.Menu>
            </Dropdown.Popover>
          </Dropdown>
        )}

        {auth && auth.isAuthed && tenants.length > 0 && (
          tenants.length > 1 ? (
            <Dropdown isOpen={tenantMenuOpen} onOpenChange={setTenantMenuOpen}>
              <Dropdown.Trigger className="portal-tenant-trigger" aria-label="切换租户">
                <span className="portal-tenant-dot" />
                <span className="portal-tenant-name">{tenantLabel}</span>
                <span className="portal-tenant-caret" />
              </Dropdown.Trigger>
              <Dropdown.Popover>
                <Dropdown.Menu
                  onAction={function (key) {
                    var numeric = Number(key);
                    var tid = isNaN(numeric) ? key : numeric;
                    if (String(tid) === String(currentTenantId)) {
                      setTenantMenuOpen(false);
                      return;
                    }
                    switchTenantMutation.mutate(tid);
                  }}
                >
                  {tenants.map(function (t) {
                    var isCurrent = String(t.id) === String(currentTenantId);
                    return (
                      <Dropdown.Item
                        key={String(t.id)}
                        id={String(t.id)}
                        textValue={t.name || "租户 " + t.id}
                      >
                        <Label>
                          {(t.name || "租户 " + t.id) + (isCurrent ? " · 当前" : "")}
                        </Label>
                      </Dropdown.Item>
                    );
                  })}
                </Dropdown.Menu>
              </Dropdown.Popover>
            </Dropdown>
          ) : (
            <span className="portal-tenant-pill" title="当前租户">
              <span className="portal-tenant-dot" />
              <span className="portal-tenant-name">{tenantLabel}</span>
            </span>
          )
        )}

        <Button
          size="sm"
          variant="light"
          className="portal-header-btn"
          onClick={function () {
            // 语言切换入口（Laker i18n：写 lanCode + setLocale）
            var next = i18n && i18n.locale === "zh_CN" ? "en_US" : "zh_CN";
            switchLocale(next);
          }}
        >
          {localeLabel()}
        </Button>

        {auth && auth.isAuthed ? (
          <Dropdown isOpen={userMenuOpen} onOpenChange={setUserMenuOpen}>
            <Dropdown.Trigger className="rounded-full" aria-label="用户菜单">
              <Avatar size="sm">
                <Avatar.Fallback>
                  {auth.claims && auth.claims.User ? String(auth.claims.User).slice(0, 1).toUpperCase() : "U"}
                </Avatar.Fallback>
              </Avatar>
            </Dropdown.Trigger>
            <Dropdown.Popover>
              <Dropdown.Menu
                onAction={function (key) {
                  if (key === "profile") {
                    router.push("/corp/info");
                    setUserMenuOpen(false);
                  } else if (key === "logout") {
                    logout();
                  }
                }}
              >
                <Dropdown.Item id="profile" textValue="个人信息">
                  <Label>个人信息</Label>
                </Dropdown.Item>
                <Dropdown.Item id="logout" textValue="退出登录" variant="danger">
                  <Label>退出登录</Label>
                </Dropdown.Item>
              </Dropdown.Menu>
            </Dropdown.Popover>
          </Dropdown>
        ) : (
          <Link href="/sso" className="portal-header-btn" style={{ display: 'inline-flex', alignItems: 'center' }}>
            登录
          </Link>
        )}
      </div>
    </header>
  );
}
