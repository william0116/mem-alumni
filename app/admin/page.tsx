"use client";

import Link from "next/link";
import { useState } from "react";
import { useStore, cohortLabel } from "@/lib/store";
import { cohorts } from "@/lib/mock-data";

export default function AdminPage() {
  const { members, requests, currentUser, hydrated, resetDemo } = useStore();
  const [tip, setTip] = useState("");

  if (hydrated && !currentUser) {
    return (
      <div className="mx-auto w-full max-w-sm px-4 py-24 text-center">
        <h1 className="text-xl font-medium text-ink">管理端需要登录</h1>
        <Link
          href="/login"
          className="mt-6 inline-block rounded-full bg-ink px-5 py-2.5 text-sm text-white"
        >
          用邀请码进入
        </Link>
      </div>
    );
  }

  const active = members.filter((m) => m.status === "active");
  const unclaimed = members.filter((m) => m.status === "unclaimed");
  const hidden = members.filter((m) => m.status === "hidden");
  const pending = requests.filter((r) => r.status === "pending");

  function exportCsv() {
    const header = [
      "姓名",
      "届别",
      "班级",
      "公司",
      "职位",
      "行业",
      "城市",
      "一句话介绍",
      "我能提供",
      "我需要",
    ];
    const rows = active.map((m) => [
      m.realName,
      cohortLabel(m.cohortId),
      m.classId ?? "",
      m.company ?? "",
      m.title ?? "",
      m.industry ?? "",
      m.city ?? "",
      m.headline ?? "",
      m.offerTags.join("/"),
      m.needTags.join("/"),
    ]);
    const csv =
      "\ufeff" +
      [header, ...rows]
        .map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(","))
        .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `同学录-公开字段-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function copyProfileLink(id: string) {
    const link = `${window.location.origin}/directory/${id}`;
    try {
      await navigator.clipboard.writeText(link);
      setTip("档案链接已复制");
    } catch {
      setTip(link);
    }
    window.setTimeout(() => setTip(""), 2500);
  }

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-8">
      <h1 className="text-xl font-medium tracking-tight text-ink">管理端</h1>
      <p className="mt-1 text-xs text-ink-3">
        演示版本没有真实权限校验，正式版由数据库行级权限控制。
      </p>

      <section className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: "已上线", value: active.length },
          { label: "待认领", value: unclaimed.length },
          { label: "已下架", value: hidden.length },
          { label: "待处理申请", value: pending.length },
        ].map((s) => (
          <div key={s.label} className="rounded-xl border border-line bg-white p-4">
            <div className="text-2xl font-medium tabular-nums text-ink">
              {hydrated ? s.value : "—"}
            </div>
            <div className="mt-1 text-xs text-ink-3">{s.label}</div>
          </div>
        ))}
      </section>

      <section className="mt-8">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-medium text-ink">各届认领情况</h2>
        </div>
        <div className="mt-3 space-y-2">
          {cohorts.map((c) => {
            const all = members.filter((m) => m.cohortId === c.id);
            const done = all.filter((m) => m.status === "active").length;
            const pct = all.length ? Math.round((done / all.length) * 100) : 0;
            return (
              <div
                key={c.id}
                className="flex items-center gap-3 rounded-xl border border-line bg-white px-4 py-3"
              >
                <span className="w-16 shrink-0 text-xs text-ink-2">
                  {c.label}
                </span>
                <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-black/[0.06]">
                  <div
                    className="h-full rounded-full bg-brand"
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <span className="w-20 shrink-0 text-right text-[11px] tabular-nums text-ink-3">
                  {done}/{all.length}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      <section className="mt-8">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-medium text-ink">
            待认领（{unclaimed.length}）
          </h2>
          <span className="text-[11px] text-ink-3">
            只含姓名和届别，认领后才补全
          </span>
        </div>
        <div className="mt-3 overflow-hidden rounded-xl border border-line bg-white">
          {unclaimed.length === 0 && (
            <p className="p-4 text-xs text-ink-3">没有待认领的记录。</p>
          )}
          {unclaimed.map((m) => (
            <div
              key={m.id}
              className="flex items-center justify-between border-b border-line px-4 py-3 last:border-0"
            >
              <span className="text-sm text-ink">
                {m.realName}
                <span className="ml-2 text-xs text-ink-3">
                  {cohortLabel(m.cohortId)}
                  {m.classId ? ` · ${m.classId}` : ""}
                </span>
              </span>
              <button
                type="button"
                onClick={() => copyProfileLink(m.id)}
                className="rounded-full border border-line px-3 py-1 text-[11px] text-ink-2"
              >
                复制档案链接
              </button>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-8">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-medium text-ink">数据导出</h2>
          <button
            type="button"
            onClick={exportCsv}
            className="rounded-full bg-ink px-3 py-1.5 text-[11px] text-white"
          >
            导出公开字段 CSV
          </button>
        </div>
        <p className="mt-2 text-[11px] leading-5 text-ink-3">
          导出内容不含任何联系方式。这是硬规则：即使是管理员，也不提供批量导出手机号的入口。
        </p>
      </section>

      <section className="mt-8 rounded-xl border border-line p-4">
        <h2 className="text-sm font-medium text-ink">演示数据</h2>
        <p className="mt-1 text-xs leading-6 text-ink-3">
          当前所有数据存在浏览器本地，可以随时重置回初始状态。
        </p>
        <button
          type="button"
          onClick={resetDemo}
          className="mt-3 rounded-full border border-line px-3 py-1.5 text-[11px] text-ink-2"
        >
          重置为初始数据
        </button>
        {tip && <span className="ml-3 text-[11px] text-brand">{tip}</span>}
      </section>
    </div>
  );
}
