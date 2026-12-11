"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import MemberCard from "@/components/MemberCard";
import { useStore, cohortLabel } from "@/lib/store";
import { cohorts, industries, offerVocabulary } from "@/lib/mock-data";

export default function DirectoryPage() {
  const { members, currentUser, hydrated } = useStore();
  const [q, setQ] = useState("");
  const [cohort, setCohort] = useState("all");
  const [industry, setIndustry] = useState("all");
  const [tag, setTag] = useState<string | null>(null);

  const list = useMemo(() => {
    const kw = q.trim().toLowerCase();
    return members
      .filter((m) => m.status !== "hidden")
      .filter((m) => (cohort === "all" ? true : m.cohortId === cohort))
      .filter((m) => (industry === "all" ? true : m.industry === industry))
      .filter((m) => (tag ? m.offerTags.includes(tag) : true))
      .filter((m) => {
        if (!kw) return true;
        if (m.status === "unclaimed") return m.realName.toLowerCase().includes(kw);
        return [m.realName, m.company, m.title, m.headline, m.currentFocus]
          .filter(Boolean)
          .join(" ")
          .toLowerCase()
          .includes(kw);
      })
      .sort((a, b) => {
        if (a.status === "unclaimed" && b.status !== "unclaimed") return 1;
        if (b.status === "unclaimed" && a.status !== "unclaimed") return -1;
        return a.realName.localeCompare(b.realName, "zh");
      });
  }, [members, q, cohort, industry, tag]);

  if (hydrated && !currentUser) {
    return (
      <div className="mx-auto w-full max-w-sm px-4 py-24 text-center">
        <h1 className="text-xl font-medium text-ink">同学录仅对成员开放</h1>
        <p className="mt-3 text-sm leading-6 text-ink-2">
          为保证每位同学的信息安全，浏览名单需要先通过邀请码进入。
        </p>
        <Link
          href="/login"
          className="mt-6 inline-block rounded-full bg-ink px-5 py-2.5 text-sm text-white"
        >
          用邀请码进入
        </Link>
      </div>
    );
  }

  const activeCount = list.filter((m) => m.status === "active").length;

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-8">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h1 className="text-xl font-medium tracking-tight text-ink">同学录</h1>
        <p className="text-xs text-ink-3">
          共 {activeCount} 位同学
          {list.length - activeCount > 0 &&
            ` · ${list.length - activeCount} 位待认领`}
        </p>
      </div>

      <div className="mt-5">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="搜姓名、公司、行业，或「供应链」这样的关键词"
          className="w-full rounded-lg border border-line bg-white px-3.5 py-2.5 text-sm placeholder:text-ink-3/70"
        />
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <div className="flex flex-wrap gap-1">
          <button
            type="button"
            onClick={() => setCohort("all")}
            className={`rounded-full px-2.5 py-1 text-xs transition-colors ${
              cohort === "all"
                ? "bg-ink text-white"
                : "border border-line bg-white text-ink-2"
            }`}
          >
            全部届别
          </button>
          {cohorts.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setCohort(c.id)}
              className={`rounded-full px-2.5 py-1 text-xs transition-colors ${
                cohort === c.id
                  ? "bg-ink text-white"
                  : "border border-line bg-white text-ink-2"
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>

        <select
          value={industry}
          onChange={(e) => setIndustry(e.target.value)}
          className="rounded-full border border-line bg-white px-2.5 py-1 text-xs text-ink-2"
        >
          <option value="all">全部行业</option>
          {industries.map((i) => (
            <option key={i} value={i}>
              {i}
            </option>
          ))}
        </select>
      </div>

      <div className="mt-2 flex gap-1.5 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {offerVocabulary.slice(0, 12).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTag(tag === t ? null : t)}
            className={`shrink-0 rounded px-2 py-1 text-[11px] transition-colors ${
              tag === t
                ? "bg-brand text-white"
                : "bg-black/[0.045] text-ink-2 hover:bg-black/[0.07]"
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {list.length === 0 ? (
        <div className="mt-16 text-center">
          <p className="text-sm text-ink-2">没有找到符合条件的人</p>
          <button
            type="button"
            onClick={() => {
              setQ("");
              setCohort("all");
              setIndustry("all");
              setTag(null);
            }}
            className="mt-3 text-xs text-brand underline underline-offset-2"
          >
            清空筛选
          </button>
        </div>
      ) : (
        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((m) => (
            <MemberCard key={m.id} member={m} />
          ))}
        </div>
      )}

      {cohort !== "all" && (
        <p className="mt-8 text-center text-xs text-ink-3">
          {cohortLabel(cohort)} · 你现在看到的是公开名片，深度档案需同届可见
        </p>
      )}
    </div>
  );
}
