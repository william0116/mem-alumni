"use client";

import Link from "next/link";
import { useStore } from "@/lib/store";
import { cohorts } from "@/lib/mock-data";

export default function HomePage() {
  const { members, currentUser, hydrated } = useStore();

  const claimed = members.filter((m) => m.status === "active");
  const unclaimed = members.filter((m) => m.status === "unclaimed");
  const cohortCovered = new Set(claimed.map((m) => m.cohortId)).size;

  return (
    <div className="mx-auto w-full max-w-5xl px-4">
      <section className="border-b border-line py-14 sm:py-20">
        <p className="text-xs tracking-[0.18em] text-ink-3">
          上海交通大学 · 电子信息与电气工程学院 · 工程管理硕士
        </p>
        <h1 className="mt-4 text-[34px] font-medium leading-tight tracking-tight text-ink sm:text-5xl">
          交大电院MEM的同学们
        </h1>
        <p className="mt-5 max-w-xl text-[15px] leading-7 text-ink-2">
          把一届又一届的同学放进同一张网里。你可以在这里找到做供应链的、做芯片的、做园区的、做投资的，也可以让别人找到你。
        </p>
        <p className="mt-2 max-w-xl text-[15px] leading-7 text-ink-2">
          同学录的价值不在于收录了多少人，而在于发生了多少次真正的连接。
        </p>

        <div className="mt-8 flex flex-wrap items-center gap-3">
          <Link
            href="/directory"
            className="rounded-full bg-ink px-5 py-2.5 text-sm text-white transition-opacity hover:opacity-90"
          >
            进入同学录
          </Link>
          {currentUser ? (
            <Link
              href="/me"
              className="rounded-full border border-line bg-white px-5 py-2.5 text-sm text-ink transition-colors hover:border-ink-3/60"
            >
              完善我的档案
            </Link>
          ) : (
            <Link
              href="/login"
              className="rounded-full border border-line bg-white px-5 py-2.5 text-sm text-ink transition-colors hover:border-ink-3/60"
            >
              用邀请码进入
            </Link>
          )}
        </div>
      </section>

      <section className="grid grid-cols-3 divide-x divide-line border-b border-line py-8">
        {[
          { label: "已认领同学", value: hydrated ? claimed.length : "—" },
          {
            label: "覆盖届别",
            value: hydrated ? `${cohortCovered}/${cohorts.length}` : "—",
          },
          { label: "待认领", value: hydrated ? unclaimed.length : "—" },
        ].map((item) => (
          <div key={item.label} className="px-4 first:pl-0 last:pr-0">
            <div className="text-2xl font-medium tabular-nums text-ink">
              {item.value}
            </div>
            <div className="mt-1 text-xs text-ink-3">{item.label}</div>
          </div>
        ))}
      </section>

      <section className="my-10 grid gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-3">
        {[
          {
            title: "只看得到该看的",
            body: "联系方式不默认公开。谁想看你的电话，要先向你申请、由你同意。",
          },
          {
            title: "同届看得更多",
            body: "深度访谈档案仅同届可见，跨届同学看到的是公开名片。",
          },
          {
            title: "随时可以退出",
            body: "任何一条授权都能撤回，下架自己的档案后立刻从列表消失。",
          },
        ].map((item) => (
          <div key={item.title} className="bg-white p-5">
            <h3 className="text-sm font-medium text-ink">{item.title}</h3>
            <p className="mt-2 text-[13px] leading-6 text-ink-2">{item.body}</p>
          </div>
        ))}
      </section>

      <p className="pb-10 text-center text-xs text-ink-3">
        内部邀请制 · 不开放公开注册
      </p>
    </div>
  );
}
