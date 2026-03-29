export const appName = "逐梦清北｜强基计划信息维护平台";

export const navItems = [
  { href: "/dashboard", label: "仪表盘", match: "/dashboard" },
  { href: "/schools", label: "学校总览", match: "/schools" },
  { href: "/data-entry", label: "数据录入中心", match: "/data-entry" },
  { href: "/maintenance", label: "数据维护", match: "/maintenance" },
  { href: "/sources", label: "来源管理", match: "/sources" },
  { href: "/completeness", label: "完整度检查", match: "/completeness" },
  { href: "/categories", label: "专题展示", match: "/categories" },
  { href: "/products", label: "课程产品资料库", match: "/products" },
  { href: "/users", label: "用户管理", match: "/users" },
  { href: "/roles", label: "角色权限", match: "/roles" },
  { href: "/history", label: "修改记录", match: "/history" },
] as const;

export const roleLabels = {
  SUPER_ADMIN: "超级管理员",
  REVIEW_ADMIN: "审核管理员",
  RESEARCH_EDITOR: "调研录入员",
  VIEWER: "只读查看者",
} as const;

export const statusClassMap: Record<string, string> = {
  "草稿": "bg-slate-100 text-slate-700",
  "待审核": "bg-amber-100 text-amber-700",
  "已通过": "bg-emerald-100 text-emerald-700",
  "已退回": "bg-rose-100 text-rose-700",
  "官方已确认": "bg-emerald-100 text-emerald-700",
  "官方未明确，依据往年整理": "bg-amber-100 text-amber-700",
  "非官方经验信息，仅供参考": "bg-violet-100 text-violet-700",
  "暂未检索到可靠来源": "bg-rose-100 text-rose-700",
  "高": "bg-emerald-100 text-emerald-700",
  "中": "bg-amber-100 text-amber-700",
  "低": "bg-rose-100 text-rose-700",
  "ACCESSIBLE": "bg-emerald-100 text-emerald-700",
  "BROKEN": "bg-rose-100 text-rose-700",
  "UNKNOWN": "bg-slate-100 text-slate-700",
  "RESTRICTED": "bg-violet-100 text-violet-700",
  "APPROVED": "bg-emerald-100 text-emerald-700",
  "PENDING": "bg-amber-100 text-amber-700",
  "RETURNED": "bg-rose-100 text-rose-700",
};
