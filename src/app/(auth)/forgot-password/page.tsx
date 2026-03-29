import Link from "next/link";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function ForgotPasswordPage() {
  return (
    <main className="flex min-h-screen items-center justify-center px-6 py-10">
      <Card className="w-full max-w-xl">
        <CardHeader>
          <CardTitle>忘记密码</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm leading-7 text-[var(--muted)]">
            当前版本已预留密码找回入口，建议后续接入邮箱验证码或后台重置流程。演示阶段请使用 README 中的默认账号登录。
          </p>
          <Button asChild>
            <Link href="/login">返回登录页</Link>
          </Button>
        </CardContent>
      </Card>
    </main>
  );
}

