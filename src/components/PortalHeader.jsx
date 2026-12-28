"use client";

// PortalHeader — Linear 式科技简约风共享 Header 壳（发丝边框/磨砂暗栏）
// 由 (portal)/layout.jsx 渲染；用户块 + 语言切换 + 登出
// 客户端组件（HeroUI Dropdown/Avatar/Menu），避免跨 RSC 边界序列化
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Avatar, Dropdown, Label, Button, toast } from "@heroui/react";
import { useAuth } from "@/lib/auth";
import { clearSsoRedirectGuard } from "@/lib/request";
import { useLakerI18n } from "@/app/providers";

export function PortalHeader() {
  var auth = useAuth();

  var router = useRouter();
  var i18n = useLakerI18n();
  var [userMenuOpen, setUserMenuOpen] = useState(false);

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

      {/* 右侧：语言 + 用户块 */}
      <div className="portal-header-actions">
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
