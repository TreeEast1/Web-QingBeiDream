# 逐梦清北｜强基计划信息维护平台

面向内部调研团队的中文数据中台与知识库平台。系统用于维护 39 所强基计划高校的结构化信息，支持登录鉴权、角色权限、学校档案、来源管理、完整度检查、修改记录、专题展示与课程产品资料库。

## 项目简介

本项目不是单纯的展示页，而是一个可用于内部实际维护的后台系统，覆盖以下核心场景：

- 内部调研人员登录后，按学校、年份、模块维护强基计划数据
- 支持来源链接管理、完整度检查、审核流和修改记录追踪
- 支持按学校、年份、模块、标签维度检索与查看
- 支持课程产品资料库扩展，便于后续沉淀寒假营、一对一项目等资料
- 全站中文，桌面端后台优先，适合继续迭代扩展

## 技术栈

- 前端：Next.js 16 App Router、React 19、TypeScript
- UI：Tailwind CSS 4、自建 shadcn 风格组件
- 表单：React Hook Form + Zod
- 表格：TanStack Table
- 图表：Recharts
- 认证：Auth.js / NextAuth Credentials + Prisma Adapter
- 数据库：PostgreSQL
- ORM：Prisma
- 导出：CSV 导出接口

## 已实现模块

- 登录页、忘记密码预留页、全站登录保护
- 角色权限基础结构：超级管理员 / 审核管理员 / 调研录入员 / 只读查看者
- 仪表盘首页
- 学校总览页
- 学校详情页（多 Tab 档案）
- 数据录入中心
- 数据维护页
- 来源管理页
- 完整度检查页
- 分类展示页
- 课程产品资料库
- 用户管理页、角色权限页、修改记录页
- CSV 导出接口

## 数据模型概览

Prisma Schema 已覆盖以下核心实体：

- `schools`
- `majors`
- `enrollment_plans`
- `exam_arrangements`
- `exam_subjects`
- `question_recalls`
- `score_lines`
- `policy_changes`
- `admission_process`
- `sources`
- `school_completeness`
- `school_tags`
- `school_year_summary`
- `change_logs`
- `review_records`
- `products`
- `product_sections`
- `users`
- `roles`
- `dictionary_categories`
- `dictionary_items`

## 默认内置数据

种子脚本默认预置：

- 39 所强基高校基础骨架
- 数据状态、分数线类型、来源类型、可靠性等级、考核形式、出分类型字典
- 学校专题标签骨架
- 2025 年学校年度概览骨架
- 学校完整度检查骨架
- 若干演示来源链接、专业、分数线、政策变化、录取流程记录
- 3 个课程产品骨架

## 默认账号

运行种子脚本后将创建以下账号：

- 超级管理员：`admin@qingbei.local`
- 审核管理员：`review@qingbei.local`
- 调研录入员：`editor@qingbei.local`
- 只读查看者：`viewer@qingbei.local`

默认密码统一为：

```bash
DreamCamp2026!
```

## 环境变量配置

复制环境变量模板：

```bash
cp .env.example .env
```

示例：

```bash
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/qingbei_dream?schema=public"
AUTH_SECRET="replace-with-a-long-random-string"
AUTH_URL="http://localhost:3000"
APP_NAME="逐梦清北｜强基计划信息维护平台"
```

## 安装方式

```bash
npm install
```

## 数据库初始化

1. 准备 PostgreSQL 数据库
2. 配置 `.env` 中的 `DATABASE_URL`
3. 执行 Prisma 生成与迁移
4. 执行种子脚本

```bash
npm run db:generate
npm run db:push
npm run db:seed
```

如果你更希望使用正式迁移文件而不是 `db push`：

```bash
npm run db:deploy
```

## 本地运行

```bash
npm run dev
```

打开 [http://localhost:3000](http://localhost:3000)。

## 导出功能

已预置 CSV 导出接口：

- `/api/export?type=schools`
- `/api/export?type=completeness`
- `/api/export?type=products`

## 部署方式

推荐部署组合：

- 前端：Vercel
- 数据库：Neon / Supabase / Railway PostgreSQL

### Vercel 部署

1. 将代码推送到 GitHub
2. 在 Vercel 导入仓库
3. 配置环境变量：
   - `DATABASE_URL`
   - `AUTH_SECRET`
   - `AUTH_URL`
4. 构建命令保持默认：`npm run build`
5. 部署完成后，执行一次数据库迁移和种子初始化

### Railway / 其他 Node 平台

```bash
npm install
npm run build
npm run start
```

并确保部署环境中已配置 PostgreSQL。

## Git 初始化建议

```bash
git init
git checkout -b main
git add .
git commit -m "feat: initialize qingbei strong base information platform"
```

## 推送到 GitHub

如果远程仓库已经存在：

```bash
git remote add origin https://github.com/TreeEast1/Web-QingBeiDream.git
git push -u origin main
```

## 目录结构

```text
.
├── prisma
│   ├── schema.prisma
│   └── seed.ts
├── src
│   ├── actions
│   ├── app
│   ├── components
│   ├── lib
│   └── types
├── middleware.ts
├── package.json
└── .env.example
```

## 当前实现说明

- UI 风格参考品牌手册封面，采用深紫色主色、金色强调与浅灰白后台底色
- 所有业务页面默认要求登录后访问
- 在未连接数据库时，页面会自动回退到内置骨架数据，方便先看界面结构
- 真正录入、审核、追踪、导出能力仍以 PostgreSQL + Prisma 为主

## 后续扩展建议

- 接入 Excel 批量导入与模板下载
- 完善用户管理、密码重置、邮件通知
- 增加字典配置中心页面
- 增加附件上传、对象存储和文件版本管理
- 增加学校负责人看板、任务清单与待补全工单
- 增加 AI 辅助摘要、来源归因、信息核验和差异比对

