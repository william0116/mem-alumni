"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useStore, cohortLabel } from "@/lib/store";

export default function LoginPage() {
  const router = useRouter();
  const { login, currentUser, hydrated, members } = useStore();
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [asId, setAsId] = useState("");

  const candidates = members.filter((m) => m.status === "active");

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (code.trim().length < 4) {
      setError("邀请码不正确，请向本届联络人索取");
      return;
    }
    if (password.length < 4) {
      setError("密码至少 4 位");
      return;
    }
    login(asId || undefined);
    router.push("/directory");
  }

  if (hydrated && currentUser) {
    return (
      <div className="mx-auto w-full max-w-sm px-4 py-20 text-center">
        <p className="text-sm text-ink-2">
          你已经以 <span className="text-ink">{currentUser.realName}</span>{" "}
          的身份登录。
        </p>
        <button
          type="button"
          onClick={() => router.push("/directory")}
          className="mt-6 rounded-full bg-ink px-5 py-2.5 text-sm text-white"
        >
          进入同学录
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-sm px-4 py-16">
      <h1 className="text-2xl font-medium tracking-tight text-ink">
        用邀请码进入
      </h1>
      <p className="mt-2 text-sm leading-6 text-ink-2">
        同学录仅对电院 MEM 的同学开放。邀请码由各届联络人发放，一码对应一届。
      </p>

      <form onSubmit={submit} className="mt-8 space-y-4">
        <div>
          <label
            htmlFor="code"
            className="mb-1.5 block text-xs text-ink-2"
          >
            邀请码
          </label>
          <input
            id="code"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="例如 MEM2025"
            autoComplete="one-time-code"
            className="w-full rounded-lg border border-line bg-white px-3.5 py-2.5 text-[15px] placeholder:text-ink-3/70"
          />
        </div>

        <div>
          <label
            htmlFor="password"
            className="mb-1.5 block text-xs text-ink-2"
          >
            设置密码
          </label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="至少 4 位，请牢记"
            autoComplete="new-password"
            className="w-full rounded-lg border border-line bg-white px-3.5 py-2.5 text-[15px] placeholder:text-ink-3/70"
          />
        </div>

        <div>
          <label htmlFor="as" className="mb-1.5 block text-xs text-ink-2">
            演示身份
          </label>
          <select
            id="as"
            value={asId}
            onChange={(e) => setAsId(e.target.value)}
            className="w-full rounded-lg border border-line bg-white px-3.5 py-2.5 text-[15px]"
          >
            <option value="">何晓军（2025级 · 默认）</option>
            {candidates
              .filter((m) => m.id !== "m-2025-01")
              .map((m) => (
                <option key={m.id} value={m.id}>
                  {m.realName}（{cohortLabel(m.cohortId)}）
                </option>
              ))}
          </select>
          <p className="mt-1.5 text-[11px] leading-5 text-ink-3">
            演示用。换个身份进去，可以验证「申请联系 → 对方同意 → 看到联系方式」的完整流程。
          </p>
        </div>

        {error && <p className="text-xs text-brand">{error}</p>}

        <button
          type="submit"
          className="w-full rounded-lg bg-ink py-2.5 text-sm text-white transition-opacity hover:opacity-90"
        >
          进入
        </button>
      </form>

      <div className="mt-8 rounded-lg border border-line bg-white/60 p-3">
        <p className="text-[11px] leading-5 text-ink-3">
          当前是演示版本，数据存在本机浏览器里，没有真实登录校验。任意 4
          位以上的邀请码和密码都能进入，进去后可以点右上角「退出」换身份。
        </p>
        <button
          type="button"
          onClick={() => {
            login(asId || undefined);
            router.push("/directory");
          }}
          className="mt-2 text-[11px] text-brand underline underline-offset-2"
        >
          直接用演示账号进入
        </button>
      </div>

      <p className="mt-8 text-[11px] leading-5 text-ink-3">
        没有邀请码？联系你所在届的联络人。往届同学如果还没被收录，可以提供姓名和届别，管理员会先建一张待认领卡片。
      </p>
    </div>
  );
}
