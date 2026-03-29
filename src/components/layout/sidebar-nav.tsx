"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpenCheck, ChartColumnBig, ClipboardCheck, DatabaseZap, FileSpreadsheet, FolderKanban, LayoutDashboard, LibraryBig, Link2, ShieldCheck, Users2, Waves } from "lucide-react";

import { navItems } from "@/lib/constants";
import { cn } from "@/lib/utils";

const iconMap = {
  "/dashboard": LayoutDashboard,
  "/schools": LibraryBig,
  "/data-entry": FileSpreadsheet,
  "/maintenance": DatabaseZap,
  "/sources": Link2,
  "/completeness": ClipboardCheck,
  "/categories": ChartColumnBig,
  "/products": FolderKanban,
  "/users": Users2,
  "/roles": ShieldCheck,
  "/history": BookOpenCheck,
};

type SidebarNavProps = {
  roleLabel?: string;
};

export function SidebarNav({ roleLabel }: SidebarNavProps) {
  const pathname = usePathname();

  return (
    <aside className="hidden min-h-screen w-[280px] shrink-0 border-r border-white/10 bg-[linear-gradient(180deg,#56236d_0%,#2b1644_100%)] p-5 text-white xl:block">
      <div className="rounded-[28px] border border-white/10 bg-white/6 p-5 shadow-2xl shadow-black/20">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/10 backdrop-blur">
            <Waves className="h-5 w-5 text-[#e2c17d]" />
          </div>
          <div>
            <p className="text-sm font-medium text-white/75">逐梦清北</p>
            <h2 className="text-lg font-semibold tracking-wide">信息维护平台</h2>
          </div>
        </div>

        <div className="mt-5 rounded-2xl bg-white/8 px-4 py-3">
          <p className="text-xs uppercase tracking-[0.24em] text-white/45">当前身份</p>
          <p className="mt-2 text-sm font-medium text-white">{roleLabel ?? "未登录"}</p>
        </div>

        <nav className="mt-6 space-y-1">
          {navItems.map((item) => {
            const Icon = iconMap[item.href as keyof typeof iconMap] ?? LayoutDashboard;
            const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 rounded-2xl px-4 py-3 text-sm transition",
                  isActive ? "bg-white text-[var(--brand-strong)] shadow-lg" : "text-white/78 hover:bg-white/8 hover:text-white",
                )}
              >
                <Icon className="h-4 w-4" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>
    </aside>
  );
}

