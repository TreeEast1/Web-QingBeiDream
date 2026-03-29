import { Bell, Database, LogOut, Search } from "lucide-react";

import { logoutAction } from "@/actions/auth-actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type AppHeaderProps = {
  userName?: string | null;
  userRole?: string | null;
  healthMessage: string;
};

export function AppHeader({ userName, userRole, healthMessage }: AppHeaderProps) {
  return (
    <header className="space-y-4">
      <div className="rounded-3xl border border-white/50 bg-white/85 p-4 shadow-[0_20px_80px_-45px_rgba(43,22,68,0.35)] backdrop-blur">
        <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
          <div className="flex items-center gap-3 rounded-2xl bg-[var(--soft)] px-3 py-2 text-sm text-[var(--muted)]">
            <Database className="h-4 w-4 text-[var(--brand)]" />
            <span>{healthMessage}</span>
          </div>
          <div className="flex flex-col gap-3 md:flex-row md:items-center">
            <div className="relative min-w-[260px]">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted)]" />
              <Input className="pl-9" placeholder="搜索学校、专业、来源链接" />
            </div>
            <div className="flex items-center gap-3">
              <button className="flex h-10 w-10 items-center justify-center rounded-2xl border border-[var(--line)] bg-white text-[var(--muted)]">
                <Bell className="h-4 w-4" />
              </button>
              <div className="rounded-2xl border border-[var(--line)] bg-white px-4 py-2">
                <p className="text-sm font-medium text-[var(--ink)]">{userName ?? "未登录用户"}</p>
                <p className="text-xs text-[var(--muted)]">{userRole ?? "未分配角色"}</p>
              </div>
              <form action={logoutAction}>
                <Button variant="outline" className="gap-2">
                  <LogOut className="h-4 w-4" />
                  退出登录
                </Button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}

