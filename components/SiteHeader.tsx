"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useStore } from "@/lib/store";

const navItems = [
  { href: "/directory", label: "同学录" },
  { href: "/me", label: "我的" },
  { href: "/admin", label: "管理" },
];

export default function SiteHeader() {
  const pathname = usePathname();
  const { currentUser, logout } = useStore();

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-paper/90 backdrop-blur">
      <div className="mx-auto flex h-14 w-full max-w-5xl items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2">
          <span className="flex h-6 w-6 items-center justify-center rounded bg-brand text-[11px] font-semibold text-white">
            交
          </span>
          <span className="text-[15px] font-medium tracking-tight text-ink">
            交大电院MEM的同学们
          </span>
        </Link>

        <nav className="flex items-center gap-1 text-sm">
          {navItems.map((item) => {
            const active = pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-full px-3 py-1.5 transition-colors ${
                  active
                    ? "bg-brand-soft text-brand"
                    : "text-ink-2 hover:bg-black/[0.04]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
          {currentUser ? (
            <button
              type="button"
              onClick={logout}
              className="ml-1 rounded-full px-3 py-1.5 text-ink-3 hover:bg-black/[0.04]"
            >
              退出
            </button>
          ) : (
            <Link
              href="/login"
              className="ml-1 rounded-full bg-ink px-3 py-1.5 text-white transition-opacity hover:opacity-90"
            >
              进入
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
