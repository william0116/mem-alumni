import Link from "next/link";
import Avatar from "./Avatar";
import { cohortLabel } from "@/lib/store";
import type { Member } from "@/lib/types";

export function Tag({
  children,
  tone = "default",
}: {
  children: React.ReactNode;
  tone?: "default" | "brand" | "muted";
}) {
  const styles = {
    default: "bg-black/[0.045] text-ink-2",
    brand: "bg-brand-soft text-brand",
    muted: "bg-transparent text-ink-3 border border-line",
  }[tone];
  return (
    <span
      className={`inline-flex items-center rounded px-1.5 py-0.5 text-[11px] leading-4 ${styles}`}
    >
      {children}
    </span>
  );
}

export default function MemberCard({ member }: { member: Member }) {
  if (member.status === "unclaimed") {
    return (
      <div className="flex items-center gap-3 rounded-xl border border-dashed border-line bg-transparent p-4">
        <Avatar name={member.realName} size={44} />
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="truncate text-[15px] text-ink-2">
              {member.realName}
            </span>
            <Tag tone="muted">待认领</Tag>
          </div>
          <p className="mt-0.5 text-xs text-ink-3">
            {cohortLabel(member.cohortId)} · 本人认领后可见
          </p>
        </div>
      </div>
    );
  }

  if (member.status === "hidden") return null;

  return (
    <Link
      href={`/directory/${member.id}`}
      className="group flex flex-col rounded-xl border border-line bg-white p-4 transition-colors hover:border-ink-3/50"
    >
      <div className="flex items-center gap-3">
        <Avatar name={member.realName} src={member.avatarUrl} size={44} />
        <div className="min-w-0 flex-1">
          <div className="flex items-baseline gap-2">
            <span className="truncate text-[15px] font-medium text-ink">
              {member.realName}
            </span>
            <span className="shrink-0 text-xs text-ink-3">
              {cohortLabel(member.cohortId)}
            </span>
          </div>
          <p className="mt-0.5 truncate text-xs text-ink-2">
            {[member.company, member.title].filter(Boolean).join(" · ") ||
              "未填写"}
          </p>
        </div>
      </div>

      <p className="mt-3 line-clamp-2 text-[13px] leading-5 text-ink-2">
        {member.headline || "这位同学还没写介绍"}
      </p>

      {member.offerTags.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1">
          {member.offerTags.slice(0, 3).map((t) => (
            <Tag key={t} tone="brand">
              {t}
            </Tag>
          ))}
        </div>
      )}
    </Link>
  );
}
