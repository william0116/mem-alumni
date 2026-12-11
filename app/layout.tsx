import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import "./globals.css";
import { StoreProvider } from "@/lib/store";
import SiteHeader from "@/components/SiteHeader";

export const metadata: Metadata = {
  title: "交大电院MEM的同学们",
  description: "电院 MEM 校友档案与联系申请 · 内部邀请制",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  themeColor: "#faf8f5",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="zh-CN" className="h-full">
      <body className="flex min-h-full flex-col">
        <StoreProvider>
          <Suspense fallback={<div className="h-14 border-b border-line" />}>
            <SiteHeader />
          </Suspense>
          <main className="flex-1">
            <Suspense fallback={<div className="mx-auto max-w-5xl px-4 py-20" />}>
              {children}
            </Suspense>
          </main>
          <footer className="border-t border-line py-8 text-center text-xs text-ink-3">
            交大电院MEM的同学们 · 内部试用版 v0.1
          </footer>
        </StoreProvider>
      </body>
    </html>
  );
}
