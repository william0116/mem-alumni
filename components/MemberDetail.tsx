"use client";

import Link from "next/link";
import { useState } from "react";
import Avatar from "@/components/Avatar";
import { Tag } from "@/components/MemberCard";
import { useStore, cohortLabel } from "@/lib/store";

export default function MemberDetail({ memberId }: { memberId: string }) {
  const {
    members,
    currentUser,
    hydrated,
    requests,
    bioVisible,
    contactOf,
    sendRequest,
  } = useStore();

  const member = members.find((m) => m.id === memberId);
  const [showForm, setShowForm] = useState(false);
  const [message, setMessage] = useState("");

  if (!hydrated) {
    return <div className="mx-auto max-w-3xl px-4 py-20" />;
  }

  if (!currentUser) {
    return (
      <div className="mx-auto w-full max-w-sm px-4 py-24 text-center">
        <h1 className="text-xl font-medium text-ink">需要先进入同学录</h1>
        <Link
          href="/login"
          className="mt-6 inline-block rounded-full bg-ink px-5 py-2.5 text-sm text-white"
        >
          用邀请码进入
        </Link>
      </div>
    );
  }

  if (!member || member.status === "hidden") {
    return (
      <div className="mx-auto w-full max-w-3xl px-4 py-24 text-center">
        <p className="text-sm text-ink-2">这位同学的档案不存在，或已下架。</p>
        <Link href="/directory" className="mt-4 inline-block text-xs text-brand">
          返回同学录
        </Link>
      </div>
    );
  }

  if (member.status === "unclaimed") {
    return (
      <div className="mx-auto w-full max-w-3xl px-4 py-24 text-center">
        <Avatar name={member.realName} size={64} />
        <h1 className="mt-4 text-xl font-medium text-ink">{member.realName}</h1>
        <p className="mt-2 text-sm text-ink-2">
          {cohortLabel(member.cohortId)} · 档案待本人认领
        </p>
        <p className="mx-auto mt-6 max-w-sm text-xs leading-6 text-ink-3">
          这张卡片是根据往届名单建立的，只保留了姓名和届别。在本人认领并授权之前，不会展示任何其他信息。
        </p>
        <Link
          href="/directory"
          className="mt-6 inline-block text-xs text-brand underline underline-offset-2"
        >
          返回同学录
        </Link>
      </div>
    );
  }

  const isSelf = member.id === currentUser.id;
  const canSeeBio = bioVisible(member);
  const contact = contactOf(member.id);
  const myRequest = requests.find(
    (r) => r.requesterId === currentUser.id && r.targetId === member.id,
  );

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-8">
      <Link href="/directory" className="text-xs text-ink-3 hover:text-ink-2">
        ← 同学录
      </Link>

      <section className="mt-5 flex items-start gap-4">
        <Avatar name={member.realName} src={member.avatarUrl} size={64} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <h1 className="text-2xl font-medium tracking-tight text-ink">
              {member.realName}
            </h1>
            <span className="text-xs text-ink-3">
              {cohortLabel(member.cohortId)}
              {member.classId ? ` · ${member.classId}` : ""}
            </span>
            {isSelf && <Tag tone="brand">这是你</Tag>}
          </div>
          <p className="mt-1 text-sm text-ink-2">
            {[member.company, member.title].filter(Boolean).join(" · ")}
            {member.city ? ` · ${member.city}` : ""}
          </p>
        </div>
      </section>

      {member.headline && (
        <p className="mt-5 border-l-2 border-brand pl-3 text-[15px] leading-7 text-ink">
          {member.headline}
        </p>
      )}

      {member.currentFocus && (
        <section className="mt-6 rounded-xl border border-line bg-white p-4">
          <h2 className="text-xs text-ink-3">在做的事</h2>
          <p className="mt-2 text-[14px] leading-7 text-ink-2">
            {member.currentFocus}
          </p>
        </section>
      )}

      <section className="mt-3 grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl border border-line bg-white p-4">
          <h2 className="text-xs text-ink-3">我能提供</h2>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {member.offerTags.length ? (
              member.offerTags.map((t) => (
                <Tag key={t} tone="brand">
                  {t}
                </Tag>
              ))
            ) : (
              <span className="text-xs text-ink-3">未填写</span>
            )}
          </div>
        </div>
        <div className="rounded-xl border border-line bg-white p-4">
          <h2 className="text-xs text-ink-3">我需要</h2>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {member.needTags.length ? (
              member.needTags.map((t) => <Tag key={t}>{t}</Tag>)
            ) : (
              <span className="text-xs text-ink-3">未填写</span>
            )}
          </div>
        </div>
      </section>

      <section className="mt-3">
        {canSeeBio && member.bio ? (
          <div className="rounded-xl border border-line bg-white p-4">
            <h2 className="text-xs text-ink-3">深度档案 · 仅同届可见</h2>
            <p className="mt-2 text-[14px] leading-7 text-ink-2">{member.bio}</p>
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-line p-4">
            <h2 className="text-xs text-ink-3">深度档案</h2>
            <p className="mt-2 text-xs leading-6 text-ink-3">
              {member.bio
                ? "这位同学有深度访谈档案，仅同届可见。你是跨届查看，所以这里不展示。"
                : "这位同学还没有深度档案。"}
            </p>
          </div>
        )}
      </section>

      <section className="mt-3 rounded-xl border border-line bg-white p-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xs text-ink-3">联系方式</h2>
          <span className="text-[11px] text-ink-3">需双方同意后可见</span>
        </div>

        {isSelf && (
          <p className="mt-3 text-xs text-ink-3">
            这是你自己的档案，可在「我的」里编辑。
          </p>
        )}

        {!isSelf && contact && (
          <dl className="mt-3 grid gap-2 text-sm">
            {contact.wechat && (
              <div className="flex justify-between">
                <dt className="text-ink-3">微信</dt>
                <dd className="text-ink">{contact.wechat}</dd>
              </div>
            )}
            {contact.phone && (
              <div className="flex justify-between">
                <dt className="text-ink-3">手机</dt>
                <dd className="text-ink">{contact.phone}</dd>
              </div>
            )}
            {contact.email && (
              <div className="flex justify-between">
                <dt className="text-ink-3">邮箱</dt>
                <dd className="text-ink">{contact.email}</dd>
              </div>
            )}
          </dl>
        )}

        {!isSelf && !contact && myRequest?.status === "pending" && (
          <p className="mt-3 rounded-lg bg-black/[0.03] px-3 py-2 text-xs text-ink-2">
            申请已发出，等待对方同意。
          </p>
        )}

        {!isSelf && !contact && myRequest?.status === "rejected" && (
          <p className="mt-3 text-xs text-ink-3">
            对方暂时没有同意这次联系申请。可以过段时间换个说明再试。
          </p>
        )}

        {!isSelf && !contact && !myRequest && !showForm && (
          <div className="mt-3">
            <p className="text-xs leading-6 text-ink-3">
              对方看不到这段说明以外的内容。请写清楚你是谁、为什么想认识他。
            </p>
            <button
              type="button"
              onClick={() => setShowForm(true)}
              className="mt-3 rounded-full bg-ink px-4 py-2 text-xs text-white"
            >
              申请联系
            </button>
          </div>
        )}

        {!isSelf && !contact && showForm && (
          <div className="mt-3">
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={3}
              maxLength={300}
              placeholder="例如：我是 25 级的何晓军，在园区做招商，想请教一下你们产线导入的经验。"
              className="w-full resize-none rounded-lg border border-line bg-white px-3 py-2 text-sm placeholder:text-ink-3/70"
            />
            <div className="mt-2 flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  sendRequest(member.id, message);
                  setShowForm(false);
                }}
                className="rounded-full bg-ink px-4 py-2 text-xs text-white"
              >
                发送申请
              </button>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="text-xs text-ink-3"
              >
                取消
              </button>
              <span className="ml-auto text-[11px] text-ink-3">
                {message.length}/300
              </span>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
