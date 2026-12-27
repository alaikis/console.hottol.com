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

export function PortalHeader() {
  var auth = useAuth();
  var toast = useToast();
  var router = useRouter();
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
            // 语言切换入口（Task 2.8 Laker i18n 落地时接 setLocale）
          }}
          style={{ color: "var(--text-secondary, #a3a3a3)" }}
        >
          中文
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
