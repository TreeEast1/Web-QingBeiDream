"use client";

import { useActionState } from "react";
import Link from "next/link";

import { authenticate } from "@/actions/auth-actions";
import { Button } from "@/components/ui/button";
import { CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const initialState = {
  success: false,
  message: "",
};

export function LoginForm() {
  const [state, formAction, pending] = useActionState(authenticate, initialState);

  return (
    <div className="space-y-6">
      <CardHeader className="border-none px-0 pt-0">
        <CardTitle className="text-2xl">登录系统</CardTitle>
        <CardDescription className="leading-7">
          默认演示账号已在 README 中说明。首次启动后运行数据库迁移和种子脚本即可直接登录。
        </CardDescription>
      </CardHeader>

      <form action={formAction} className="space-y-5">
        <div className="space-y-2">
          <Label htmlFor="email">邮箱</Label>
          <Input id="email" name="email" type="email" placeholder="admin@qingbei.local" required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="password">密码</Label>
          <Input id="password" name="password" type="password" placeholder="请输入密码" required />
        </div>

        <div className="rounded-2xl bg-[var(--soft)] px-4 py-3 text-sm leading-7 text-[var(--muted)]">
          推荐先用 `admin@qingbei.local` / `DreamCamp2026!` 登录，检查字典、学校骨架和课程产品骨架是否已完成初始化。
        </div>

        {state.message ? (
          <div className={`rounded-2xl px-4 py-3 text-sm ${state.success ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700"}`}>
            {state.message}
          </div>
        ) : null}

        <Button className="w-full" size="lg" disabled={pending}>
          {pending ? "登录中..." : "进入平台"}
        </Button>
      </form>

      <div className="flex items-center justify-between text-sm text-[var(--muted)]">
        <span>默认支持桌面端后台维护场景</span>
        <Link className="font-medium text-[var(--brand)]" href="/forgot-password">
          忘记密码
        </Link>
      </div>
    </div>
  );
}
