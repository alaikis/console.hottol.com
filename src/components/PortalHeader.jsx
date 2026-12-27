"use client";

// PortalHeader — 共享 Header 壳（线性布局 + 墨黑商务 token）
// 由 (portal)/layout.jsx 渲染；用户块 + 语言切换 + 登出
// 客户端组件（HeroUI Dropdown/Avatar/Menu），避免跨 RSC 边界序列化
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Avatar, Dropdown, Menu, Button, useToast } from "@heroui/react";
import { useAuth } from "@/lib/auth";
import { clearSsoRedirectGuard } from "@/lib/request";
import { useLakerI18n } from "@/app/providers";

export function PortalHeader() {
  var auth = useAuth();
  var toast = useToast();
  var router = useRouter();
  var i18n = useLakerI18n();
  var [userMenuOpen, setUserMenuOpen] = useState(false);

  var logout = function () {
    if (auth && auth.logout) auth.logout();
    clearSsoRedirectGuard();
    toast({
      message: "已退出登录",
      type: "info",
    });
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
    <header
      style={{
        height: "var(--header-height, 56px)",
        background: "var(--header-bg, #1a1a1a)",
        borderBottom: "1px solid var(--border, #2a2a2a)",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "0 20px",
        color: "var(--text-primary, #fafafa)",
        position: "sticky",
        top: 0,
        zIndex: 50,
      }}
    >
      {/* 品牌区 */}
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <Link href="/" style={{ color: "inherit", textDecoration: "none" }}>
          <span style={{ fontSize: 16, fontWeight: 600, letterSpacing: 0.5 }}>
            HOTTOL
          </span>
        </Link>
        <span style={{ color: "var(--text-tertiary, #737373)", fontSize: 13 }}>
          IAM 门户
        </span>
      </div>

      {/* 右侧：语言 + 用户块 */}
      <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
        <Button
          size="sm"
          variant="light"
          onClick={function () {
            // 语言切换入口（Laker i18n：写 lanCode + setLocale）
            var next = i18n && i18n.locale === "zh_CN" ? "en_US" : "zh_CN";
            switchLocale(next);
          }}
          style={{ color: "var(--text-secondary, #a3a3a3)" }}
        >
          {localeLabel()}
        </Button>

        {auth && auth.isAuthed ? (
          <Dropdown
            isOpen={userMenuOpen}
            onOpenChange={setUserMenuOpen}
            trigger={
              <Avatar
                isCircular
                name={auth.claims && auth.claims.User ? auth.claims.User : "U"}
                src={null}
                size="sm"
              />
            }
          >
            <Menu>
              <Menu.Item
                key="profile"
                onClick={function () {
                  router.push("/corp/info");
                  setUserMenuOpen(false);
                }}
              >
                个人信息
              </Menu.Item>
              <Menu.Item
                key="logout"
                className="text-red-600"
                onClick={logout}
              >
                退出登录
              </Menu.Item>
            </Menu>
          </Dropdown>
        ) : (
          <Link
            href="/sso"
            style={{ color: "var(--text-secondary, #a3a3a3)", fontSize: 13 }}
          >
            登录
          </Link>
        )}
      </div>
    </header>
  );
}
