<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->


---

# AGENTS.md

> 本文件是写给 AI 编码助手的项目规则。任何一次代码生成、修改、重构，都必须先读本文件。
> 与 PRD.md 冲突时，以 PRD.md 为准；本文件负责把 PRD 翻译成代码约束。

## 1. 项目是什么

电院 MEM 同学录：一个多届共用的校友档案与联系申请系统。核心不是展示，是"可检索 + 可申请联系"。

覆盖范围是**全院 MEM 所有年级**，所以任何涉及"届"的实现都必须按多届设计，不允许出现硬编码某个班级或某一届的逻辑。

## 2. 技术栈（不要替换）

- Next.js（App Router）+ TypeScript（strict 模式）
- Tailwind CSS + shadcn/ui
- Supabase：Postgres + Auth + Storage
- 部署 Vercel
- 不引入新的 UI 库、状态管理库、ORM。需要新增依赖必须先说明理由并获确认。

## 3. 目录约定

```
app/                路由与页面
  (public)/         未登录可见（仅首页、登录、注册）
  (member)/         登录后可见（列表、详情、我的）
  admin/            管理端
components/ui/      shadcn 组件，不要手改
components/         业务组件
lib/supabase/       客户端与服务端 client
lib/queries/        所有数据读取，禁止在组件里直接写 SQL/RPC 调用
lib/types/          由 schema 生成的类型，不要手写覆盖
supabase/migrations/ 数据库迁移，只能新增，不能改历史文件
```

## 4. 数据模型铁律

**成员必须归属于一个届（cohort），班级是可选字段。** 任何时候都不允许写"如果没有班级就取某个默认班级"的逻辑。

核心表：`schools`、`programs`、`cohorts`、`classes`、`members`、`member_contacts`、`contact_requests`、`consents`、`invite_codes`。

- **不要修改现有表结构**。需要加字段，写新的 migration 文件，并在提交说明里讲清楚为什么。
- **不要删除任何列**，即使看起来没用。数据一旦删了无法恢复。
- 敏感信息（微信、手机、邮箱）只存在于 `member_contacts` 表，**绝对不允许**把它们加到 `members` 表或任何视图里。

## 5. 权限铁律（最高优先级）

1. **所有可见性判断在数据库层完成**（RLS + SECURITY DEFINER 函数）。前端只能拿到后端返回的数据，不许拿到全量再用条件渲染遮住。
2. **禁止**在 component、API route、server action 里写 `if (user.role === 'admin')` 来决定返回哪些字段。字段取舍必须发生在数据库函数里。
3. 新增任何返回成员数据的接口，必须回答一个问题：**未登录用户调用它，返回里有没有手机号、微信、邮箱、深度档案？** 答案必须是"没有"。
4. 联系方式只能通过 `get_contact(target_id)` 这个函数获取，该函数会检查是否存在已批准的 `contact_request`。不允许绕过它。
5. 授权记录写入 `consents` 表，任何一次"同意"都要留痕（政策版本 + 时间 + 范围）。

## 6. 隐私与合规

- 认领制：`members.status = 'unclaimed'` 的记录只允许展示 姓名 + 届别，其他字段一律 null。这是硬性要求，不是 UI 层隐藏。
- 任何页面都必须存在"下架我的档案"入口，点击后 `status` 立即变为 `hidden`，且列表页立刻不可见。
- 不允许实现"批量导出所有联系方式"的功能，即使管理员也不给。管理端只能导出公开字段。
- 日志里不允许出现手机号、微信、邮箱的明文。

## 7. 编码约定

- 所有数据库访问走 `lib/queries/`，函数命名 `getMembers`、`getMemberById`、`requestContact`。
- 类型从 Supabase schema 生成，不要手写 `any`。确实需要临时跳过类型检查时，加注释说明原因。
- 任何列表页必须有空状态、加载态、错误态。
- 图片上传后压缩至 300KB 以内再传给 Storage，不要存原图。
- 中文界面，文案简洁，不用营销腔。

## 8. 交付纪律

- **一次只做一个功能**。改完立刻在浏览器里点一遍，确认能跑，再进入下一个。
- 每个功能完成后，输出一份验收清单：我应该看到什么、点哪里、预期结果是什么。
- 每完成一个可运行的功能就 commit 一次，commit message 说清楚做了什么。
- 不允许提交跑不起来的代码。半成品用 feature flag 或注释掉，不要留在主干。

## 9. 禁止事项

- 不许改 `supabase/migrations/` 下已有的文件
- 不许在客户端暴露 `SUPABASE_SERVICE_ROLE_KEY`
- 不许把 `.env` 提交到仓库
- 不许为了实现某个 UI 效果而在前端拼接完整数据
- 不许自作主张新增第三方服务（短信、地图、统计、AI 接口）

## 10. 常用命令

```bash
npm run dev          # 本地开发
npm run build        # 构建检查，提交前必须跑通
npx supabase db push # 推送 migration
npx supabase gen types typescript --local > lib/types/db.ts
```

## 11. 遇到不确定时

停下来问，不要猜。尤其是涉及表结构变更、权限策略、数据处理逻辑这三类，猜错的成本远高于问一句。
