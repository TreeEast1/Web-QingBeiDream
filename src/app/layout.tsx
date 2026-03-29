import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Toaster } from "sonner";

import { appName } from "@/lib/constants";
import "./globals.css";

export const metadata: Metadata = {
  title: appName,
  description: "逐梦清北强基计划调研团队使用的数据维护中台与知识库平台。",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html lang="zh-CN" className="h-full">
      <body className="min-h-full bg-[var(--background)] font-sans text-[var(--foreground)] antialiased">
        {children}
        <Toaster richColors position="top-right" />
      </body>
    </html>
  );
}
