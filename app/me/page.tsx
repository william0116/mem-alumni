"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import Avatar from "@/components/Avatar";
import { Tag } from "@/components/MemberCard";
import { useStore, cohortLabel } from "@/lib/store";
import { industries, needVocabulary, offerVocabulary } from "@/lib/mock-data";
import type { Member } from "@/lib/types";

function toggleTag(list: string[], tag: string, max: number) {
  if (list.includes(tag)) return list.filter((t) => t !== tag);
  if (list.length >= max) return list;
  return [...list, tag];
}

export default function MePage() {
  const {
    currentUser,
    hydrated,
    updateProfile,
    hideMyProfile,
    requests,
    members,
    respondRequest,
  } = useStore();

  const [form, setForm] = useState<Member | null>(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (currentUser) setForm({ ...currentUser });
  }, [currentUser]);

  if (!hydrated) {
    return <div className="mx-auto max-w-3xl px-4 py-20" />;
  }

  if (!currentUser || !form) {
    return (
      <div className="mx-auto w-full max-w-sm px-4 py-24 text-center">
        <h1 className="text-xl font-medium text-ink">还没有进入同学录</h1>
        <Link
          href="/login"
          className="mt-6 inline-block rounded-full bg-ink px-5 py-2.5 text-sm text-white"
        >
          用邀请码进入
        </Link>
      </div>
    );
  }

  const incoming = requests.filter((r) => r.targetId === currentUser.id);
  const outgoing = requests.filter((r) => r.requesterId === currentUser.id);

  function save(e: React.FormEvent) {
    e.preventDefault();
    if (!form) return;
    updateProfile(form);
    setSaved(true);
    window.setTimeout(() => setSaved(false), 2000);
  }

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-8">
      <div className="flex items-center gap-3">
        <Avatar name={form.realName} size={52} />
        <div>
          <h1 className="text-xl font-medium tracking-tight text-ink">
            {form.realName}
          </h1>
          <p className="text-xs text-ink-3">
            {cohortLabel(form.cohortId)}
            {form.classId ? ` · ${form.classId}` : ""} ·{" "}
            {form.status === "active" ? "档案已上线" : "档案已下架"}
          </p>
        </div>
      </div>

      {form.status === "hidden" && (
        <div className="mt-4 flex items-center justify-between rounded-xl border border-line bg-white p-4">
          <p className="text-xs text-ink-2">
            你的档案目前是下架状态，其他同学看不到你。
          </p>
          <button
            type="button"
            onClick={() => {
              updateProfile({ status: "active" });
              setForm({ ...form, status: "active" });
            }}
            className="shrink-0 rounded-full border border-line px-3 py-1.5 text-xs text-ink"
          >
            重新上架
          </button>
        </div>
      )}

      <form onSubmit={save} className="mt-6 space-y-5">
        <Field label="一句话介绍" hint="30 字内，会显示在卡片上">
          <input
            value={form.headline}
            maxLength={30}
            onChange={(e) => setForm({ ...form, headline: e.target.value })}
            className="w-full rounded-lg border border-line bg-white px-3.5 py-2.5 text-sm"
          />
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="公司">
            <input
              value={form.company ?? ""}
              onChange={(e) => setForm({ ...form, company: e.target.value })}
              className="w-full rounded-lg border border-line bg-white px-3.5 py-2.5 text-sm"
            />
          </Field>
          <Field label="职位">
            <input
              value={form.title ?? ""}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="w-full rounded-lg border border-line bg-white px-3.5 py-2.5 text-sm"
            />
          </Field>
          <Field label="行业">
            <select
              value={form.industry ?? ""}
              onChange={(e) => setForm({ ...form, industry: e.target.value })}
              className="w-full rounded-lg border border-line bg-white px-3.5 py-2.5 text-sm"
            >
              <option value="">未选择</option>
              {industries.map((i) => (
                <option key={i} value={i}>
                  {i}
                </option>
              ))}
            </select>
          </Field>
          <Field label="城市">
            <input
              value={form.city ?? ""}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
              className="w-full rounded-lg border border-line bg-white px-3.5 py-2.5 text-sm"
            />
          </Field>
        </div>

        <Field label="当前在做的事" hint="80 字内，具体一点更有用">
          <textarea
            value={form.currentFocus ?? ""}
            maxLength={200}
            rows={3}
            onChange={(e) =>
              setForm({ ...form, currentFocus: e.target.value })
            }
            className="w-full resize-none rounded-lg border border-line bg-white px-3.5 py-2.5 text-sm"
          />
        </Field>

        <Field label="我能提供" hint="最多 3 个，别人靠这些找到你">
          <div className="flex flex-wrap gap-1.5">
            {offerVocabulary.map((t) => {
              const on = form.offerTags.includes(t);
              return (
                <button
                  key={t}
                  type="button"
                  onClick={() =>
                    setForm({
                      ...form,
                      offerTags: toggleTag(form.offerTags, t, 3),
                    })
                  }
                  className={`rounded px-2 py-1 text-[11px] transition-colors ${
                    on
                      ? "bg-brand text-white"
                      : "bg-black/[0.045] text-ink-2 hover:bg-black/[0.07]"
                  }`}
                >
                  {t}
                </button>
              );
            })}
          </div>
        </Field>

        <Field label="我需要" hint="最多 3 个，说清楚诉求更容易被对接">
          <div className="flex flex-wrap gap-1.5">
            {needVocabulary.map((t) => {
              const on = form.needTags.includes(t);
              return (
                <button
                  key={t}
                  type="button"
                  onClick={() =>
                    setForm({
                      ...form,
                      needTags: toggleTag(form.needTags, t, 3),
                    })
                  }
                  className={`rounded px-2 py-1 text-[11px] transition-colors ${
                    on
                      ? "bg-ink text-white"
                      : "bg-black/[0.045] text-ink-2 hover:bg-black/[0.07]"
                  }`}
                >
                  {t}
                </button>
              );
            })}
          </div>
        </Field>

        <Field label="深度档案" hint="约访后由编辑整理，仅同届可见，可以自己改">
          <textarea
            value={form.bio ?? ""}
            rows={5}
            onChange={(e) => setForm({ ...form, bio: e.target.value })}
            placeholder="讲讲你怎么走到现在这一步，踩过什么坑。"
            className="w-full resize-none rounded-lg border border-line bg-white px-3.5 py-2.5 text-sm placeholder:text-ink-3/70"
          />
        </Field>

        <fieldset className="rounded-xl border border-line bg-white p-4">
          <legend className="px-1 text-xs text-ink-3">联系方式</legend>
          <p className="mb-3 text-[11px] leading-5 text-ink-3">
            默认不公开。只有对方发起申请、你同意之后，才会看到对应这一项。
          </p>
          <div className="grid gap-3 sm:grid-cols-3">
            <input
              value={form.contact?.wechat ?? ""}
              onChange={(e) =>
                setForm({
                  ...form,
                  contact: { ...form.contact, wechat: e.target.value },
                })
              }
              placeholder="微信"
              className="rounded-lg border border-line px-3 py-2 text-sm"
            />
            <input
              value={form.contact?.phone ?? ""}
              onChange={(e) =>
                setForm({
                  ...form,
                  contact: { ...form.contact, phone: e.target.value },
                })
              }
              placeholder="手机"
              className="rounded-lg border border-line px-3 py-2 text-sm"
            />
            <input
              value={form.contact?.email ?? ""}
              onChange={(e) =>
                setForm({
                  ...form,
                  contact: { ...form.contact, email: e.target.value },
                })
              }
              placeholder="邮箱"
              className="rounded-lg border border-line px-3 py-2 text-sm"
            />
          </div>
        </fieldset>

        <div className="flex items-center gap-3">
          <button
            type="submit"
            className="rounded-full bg-ink px-5 py-2.5 text-sm text-white"
          >
            保存
          </button>
          {saved && <span className="text-xs text-ink-3">已保存</span>}
        </div>
      </form>

      <section className="mt-10">
        <h2 className="text-sm font-medium text-ink">
          收到的联系申请
          {incoming.filter((r) => r.status === "pending").length > 0 && (
            <span className="ml-2 rounded-full bg-brand px-1.5 py-0.5 text-[10px] text-white">
              {incoming.filter((r) => r.status === "pending").length}
            </span>
          )}
        </h2>
        <div className="mt-3 space-y-2">
          {incoming.length === 0 && (
            <p className="text-xs text-ink-3">还没有人申请联系你。</p>
          )}
          {incoming.map((r) => {
            const from = members.find((m) => m.id === r.requesterId);
            return (
              <div
                key={r.id}
                className="rounded-xl border border-line bg-white p-4"
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm text-ink">
                    {from?.realName ?? "未知"}
                    <span className="ml-2 text-xs text-ink-3">
                      {from ? cohortLabel(from.cohortId) : ""}
                    </span>
                  </span>
                  <StatusTag status={r.status} />
                </div>
                {r.message && (
                  <p className="mt-2 text-[13px] leading-6 text-ink-2">
                    {r.message}
                  </p>
                )}
                {r.status === "pending" && (
                  <div className="mt-3 flex gap-2">
                    <button
                      type="button"
                      onClick={() => respondRequest(r.id, true)}
                      className="rounded-full bg-ink px-3 py-1.5 text-xs text-white"
                    >
                      同意
                    </button>
                    <button
                      type="button"
                      onClick={() => respondRequest(r.id, false)}
                      className="rounded-full border border-line px-3 py-1.5 text-xs text-ink-2"
                    >
                      婉拒
                    </button>
                  </div>
                )}
                {r.status === "approved" && (
                  <p className="mt-2 text-[11px] text-ink-3">
                    已同意，对方现在可以看到你填写的联系方式。
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>

      <section className="mt-10">
        <h2 className="text-sm font-medium text-ink">我发出的申请</h2>
        <div className="mt-3 space-y-2">
          {outgoing.length === 0 && (
            <p className="text-xs text-ink-3">
              还没有发出申请。去同学录里找找谁能帮到你。
            </p>
          )}
          {outgoing.map((r) => {
            const to = members.find((m) => m.id === r.targetId);
            return (
              <div
                key={r.id}
                className="flex items-center justify-between rounded-xl border border-line bg-white p-3.5"
              >
                <span className="text-sm text-ink">
                  {to?.realName ?? "未知"}
                  <span className="ml-2 text-xs text-ink-3">
                    {to ? cohortLabel(to.cohortId) : ""}
                  </span>
                </span>
                <StatusTag status={r.status} />
              </div>
            );
          })}
        </div>
      </section>

      <section className="mt-10 rounded-xl border border-line p-4">
        <h2 className="text-sm font-medium text-ink">下架我的档案</h2>
        <p className="mt-1 text-xs leading-6 text-ink-3">
          下架后立即从同学录中消失，已同意的联系授权同时失效。随时可以重新上架，数据不会丢。
        </p>
        <button
          type="button"
          onClick={() => {
            hideMyProfile();
            setForm({ ...form, status: "hidden" });
          }}
          className="mt-3 rounded-full border border-brand px-3 py-1.5 text-xs text-brand"
        >
          立即下架
        </button>
      </section>

      <p className="mt-8 text-center text-[11px] text-ink-3">
        演示版本：数据保存在本机浏览器，换设备或清缓存会重置。
      </p>
    </div>
  );
}

function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <div className="mb-1.5 flex items-baseline justify-between">
        <span className="text-xs text-ink-2">{label}</span>
        {hint && <span className="text-[11px] text-ink-3">{hint}</span>}
      </div>
      {children}
    </div>
  );
}

function StatusTag({ status }: { status: string }) {
  if (status === "pending")
    return <Tag tone="muted">待处理</Tag>;
  if (status === "approved")
    return <Tag tone="brand">已同意</Tag>;
  return <Tag tone="muted">已婉拒</Tag>;
}
