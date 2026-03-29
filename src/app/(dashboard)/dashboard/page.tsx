import { Clock3, Link2Off, ShieldAlert } from "lucide-react";

import { CompletionRankingChart } from "@/components/dashboard/completion-ranking-chart";
import { StatusPieChart } from "@/components/dashboard/status-pie-chart";
import { YearTrendChart } from "@/components/dashboard/year-trend-chart";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { getDashboardData } from "@/lib/data-service";
import { formatDate, formatPercent } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const data = await getDashboardData();

  return (
    <div className="space-y-6">
      <PageHeader
        title="仪表盘首页"
        description="总览 39 校档案维护进度、待审核条目、风险缺口和来源异常情况，帮助团队快速锁定当天的录入与核验重点。"
        badge={data.usingFallback ? "骨架模式" : "实时数据"}
      />

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="39 校整体完成度"
          value={formatPercent(data.overview.completionRate)}
          hint="按 2025 年完整度检查记录计算"
          progress={data.overview.completionRate * 100}
        />
        <StatCard
          label="学校总量"
          value={`${data.overview.schoolCount} 所`}
          hint="内置 39 校骨架，支持后续继续扩展模块"
        />
        <StatCard
          label="待审核条目"
          value={`${data.overview.pendingReviews} 条`}
          hint="优先处理待审核专业、分数线和来源链接"
        />
        <StatCard
          label="失效来源提醒"
          value={`${data.overview.brokenSources} 条`}
          hint="建议及时替换失效链接，避免引用断链"
        />
      </section>

      <section className="grid gap-4 xl:grid-cols-[1.2fr_1fr_1fr]">
        <Card>
          <CardHeader>
            <CardTitle>按学校完成度排行</CardTitle>
            <CardDescription>用于识别已接近完档的学校，以及落后样本。</CardDescription>
          </CardHeader>
          <CardContent>
            <CompletionRankingChart data={data.schoolRanking} />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>按年份数据量统计</CardTitle>
            <CardDescription>以招生专业等结构化记录为基础生成年度趋势。</CardDescription>
          </CardHeader>
          <CardContent>
            <YearTrendChart data={data.yearStats} />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>按数据状态统计</CardTitle>
            <CardDescription>展示官方确认、经验整理和待核验比例。</CardDescription>
          </CardHeader>
          <CardContent>
            <StatusPieChart data={data.statusStats} />
          </CardContent>
        </Card>
      </section>

      <section className="grid gap-4 xl:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>最近更新记录</CardTitle>
            <CardDescription>追踪近期新增、更新、审核和批量操作。</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {data.recentChanges.map((item) => (
              <div key={item.id} className="flex items-start justify-between rounded-2xl bg-[var(--soft)] px-4 py-3">
                <div>
                  <p className="font-medium text-[var(--ink)]">{item.moduleType}</p>
                  <p className="text-sm text-[var(--muted)]">{item.operatorName} · {item.actionType}</p>
                </div>
                <span className="text-sm text-[var(--muted)]">{formatDate(item.createdAt)}</span>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>待审核条目</CardTitle>
            <CardDescription>建议审核管理员优先清理积压，缩短录入闭环时间。</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {data.pendingReviewRecords.map((item) => (
              <div key={item.id} className="flex items-start justify-between rounded-2xl bg-[var(--soft)] px-4 py-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <Clock3 className="h-4 w-4 text-[var(--brand)]" />
                    <span className="font-medium text-[var(--ink)]">{item.moduleType}</span>
                  </div>
                  <p className="text-sm text-[var(--muted)]">{item.reviewNote ?? "待处理审核备注"}</p>
                </div>
                <Badge tone="PENDING">待审核</Badge>
              </div>
            ))}
          </CardContent>
        </Card>
      </section>

      <section className="grid gap-4 xl:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>模块缺失情况统计</CardTitle>
            <CardDescription>完整度检查页会进一步提供待补全清单导出。</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {data.moduleGapStats.slice(0, 8).map((item) => (
              <div key={item.moduleName} className="flex items-center justify-between rounded-2xl bg-[var(--soft)] px-4 py-3">
                <span className="text-sm font-medium text-[var(--ink)]">{item.moduleName}</span>
                <Badge>{item.missingCount} 所缺失</Badge>
              </div>
            ))}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>高风险缺失字段提醒</CardTitle>
            <CardDescription>优先关注分数线、政策变化、来源链接等高风险模块。</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {data.riskAlerts.map((item) => (
              <div key={`${item.schoolName}-${item.moduleName}`} className="rounded-2xl bg-rose-50 px-4 py-3">
                <div className="flex items-center gap-2">
                  <ShieldAlert className="h-4 w-4 text-rose-600" />
                  <p className="font-medium text-rose-700">{item.schoolName} · {item.moduleName}</p>
                </div>
                <p className="mt-2 text-sm text-rose-700/85">
                  缺失 {item.missingCount} 项字段：{item.missingFields.join("、")}
                </p>
              </div>
            ))}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>来源链接异常提醒</CardTitle>
            <CardDescription>来源页可查看绑定模块、可靠性和异常状态。</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {data.sourceWarnings.map((item) => (
              <div key={item.id} className="rounded-2xl bg-amber-50 px-4 py-3">
                <div className="flex items-center gap-2">
                  <Link2Off className="h-4 w-4 text-amber-700" />
                  <p className="font-medium text-amber-800">{item.title}</p>
                </div>
                <p className="mt-2 text-sm text-amber-800/80">
                  状态：{item.accessStatus} · 可靠性：{item.reliabilityLevel}
                </p>
              </div>
            ))}
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
