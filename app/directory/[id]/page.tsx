import MemberDetail from "@/components/MemberDetail";
import { seedMembers } from "@/lib/mock-data";

// 静态导出时预生成所有成员页面；接入 Supabase 后可去掉这两个导出。
export function generateStaticParams() {
  return seedMembers.map((m) => ({ id: m.id }));
}

export const dynamicParams = false;

export default async function MemberPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <MemberDetail memberId={id} />;
}
