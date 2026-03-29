import { LockKeyhole, ShieldEllipsis, Sparkles } from "lucide-react";

import { LoginForm } from "@/components/forms/login-form";

export default function LoginPage() {
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden px-6 py-10">
      <div className="absolute inset-0 bg-[linear-gradient(135deg,#5b2b73_0%,#3a1d55_55%,#251637_100%)]" />
      <div className="absolute -left-20 top-14 h-72 w-72 rounded-full bg-[#cda85c]/20 blur-3xl" />
      <div className="absolute bottom-0 right-0 h-80 w-80 rounded-full bg-white/6 blur-3xl" />

      <div className="relative grid w-full max-w-6xl gap-8 lg:grid-cols-[1.1fr_0.9fr]">
        <section className="flex flex-col justify-between rounded-[36px] border border-white/10 bg-white/5 p-8 text-white shadow-2xl shadow-black/25 backdrop-blur">
          <div className="space-y-6">
            <span className="inline-flex items-center rounded-full bg-white/10 px-3 py-1 text-xs tracking-[0.24em] text-white/70">
              逐梦清北 · DreamCamp
            </span>
            <div className="space-y-4">
              <h1 className="max-w-xl font-serif text-4xl font-semibold leading-tight lg:text-5xl">
                强基计划信息维护平台
              </h1>
              <p className="max-w-2xl text-sm leading-7 text-white/78">
                面向内部调研团队的中文数据中台。支持录入、编辑、审核、搜索、统计、导出、修改追踪与来源管理，围绕 39 所强基高校和课程产品资料库持续扩展。
              </p>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {[
              {
                icon: ShieldEllipsis,
                title: "权限分层",
                description: "超级管理员、审核管理员、调研录入员、只读查看者。",
              },
              {
                icon: LockKeyhole,
                title: "全站登录保护",
                description: "所有业务页面必须认证后访问，适配团队协作使用。",
              },
              {
                icon: Sparkles,
                title: "知识库中台",
                description: "学校档案、来源管理、完整度检查与产品资料统一维护。",
              },
            ].map((item) => (
              <div key={item.title} className="rounded-3xl border border-white/10 bg-white/8 p-4">
                <item.icon className="h-5 w-5 text-[#e2c17d]" />
                <h2 className="mt-4 text-base font-semibold">{item.title}</h2>
                <p className="mt-2 text-sm leading-6 text-white/72">{item.description}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-[36px] bg-white p-6 shadow-[0_30px_120px_-35px_rgba(15,8,31,0.65)] lg:p-8">
          <LoginForm />
        </section>
      </div>
    </main>
  );
}

