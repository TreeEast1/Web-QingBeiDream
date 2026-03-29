import { redirect } from "next/navigation";
import type { ReactNode } from "react";

import { AppHeader } from "@/components/layout/app-header";
import { SidebarNav } from "@/components/layout/sidebar-nav";
import { auth } from "@/lib/auth";
import { getHealthState } from "@/lib/data-service";

export const dynamic = "force-dynamic";

export default async function DashboardLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  const session = await auth();
  if (!session?.user) {
    redirect("/login");
  }

  const health = await getHealthState();

  return (
    <div className="app-grid min-h-screen">
      <div className="mx-auto flex min-h-screen w-full max-w-[1680px]">
        <SidebarNav roleLabel={session.user.roleLabel} />
        <div className="flex min-w-0 flex-1 flex-col px-4 py-4 lg:px-6 lg:py-6">
          <AppHeader
            userName={session.user.name}
            userRole={session.user.roleLabel}
            healthMessage={health.database}
          />
          <main className="flex-1 py-5">{children}</main>
        </div>
      </div>
    </div>
  );
}
