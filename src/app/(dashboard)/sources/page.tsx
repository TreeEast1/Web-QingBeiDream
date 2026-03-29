import { Link2, ShieldCheck, ShieldX } from "lucide-react";

import { PageHeader } from "@/components/shared/page-header";
import { SourceForm } from "@/components/forms/source-form";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { getSchoolsOverview, getSourcesOverview } from "@/lib/data-service";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function SourcesPage() {
  const [sources, schools] = await Promise.all([getSourcesOverview(), getSchoolsOverview()]);
  const schoolOptions = schools.map((school) => ({ id: school.id, schoolName: school.schoolName }));
  const accessibleCount = sources.filter((item) => item.accessStatus === "ACCESSIBLE").length;
  const brokenCount = sources.filter((item) => item.accessStatus === "BROKEN").length;

  return (
    <div className="space-y-6">
      <PageHeader
        title="来源管理页"
        description="统一维护来源链接、来源类型、可靠性等级、可访问状态以及与学校 / 模块的绑定关系。"
      />

      <section className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardContent className="flex items-center gap-3 p-5">
            <Link2 className="h-5 w-5 text-[var(--brand)]" />
            <div>
              <p className="text-sm text-[var(--muted)]">来源总数</p>
              <p className="text-2xl font-semibold text-[var(--ink)]">{sources.length}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-3 p-5">
            <ShieldCheck className="h-5 w-5 text-emerald-600" />
            <div>
              <p className="text-sm text-[var(--muted)]">可访问来源</p>
              <p className="text-2xl font-semibold text-[var(--ink)]">{accessibleCount}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-3 p-5">
            <ShieldX className="h-5 w-5 text-rose-600" />
            <div>
              <p className="text-sm text-[var(--muted)]">异常来源</p>
              <p className="text-2xl font-semibold text-[var(--ink)]">{brokenCount}</p>
            </div>
          </CardContent>
        </Card>
      </section>

      <div className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
        <Card>
          <CardHeader>
            <CardTitle>来源链接列表</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-hidden rounded-3xl border border-[var(--line)]">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>标题</TableHead>
                    <TableHead>类型</TableHead>
                    <TableHead>可靠性</TableHead>
                    <TableHead>状态</TableHead>
                    <TableHead>绑定学校</TableHead>
                    <TableHead>更新时间</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {sources.map((source) => (
                    <TableRow key={source.id}>
                      <TableCell className="max-w-[240px]">
                        <a className="font-medium text-[var(--brand)]" href={source.url} target="_blank" rel="noreferrer">
                          {source.title}
                        </a>
                      </TableCell>
                      <TableCell>{source.sourceType}</TableCell>
                      <TableCell>
                        <Badge tone={source.reliabilityLevel}>{source.reliabilityLevel}</Badge>
                      </TableCell>
                      <TableCell>
                        <Badge tone={source.accessStatus}>{source.accessStatus}</Badge>
                      </TableCell>
                      <TableCell>
                        {source.bindings.slice(0, 2).map((binding) => binding.school?.schoolName).filter(Boolean).join("、") || "未绑定"}
                      </TableCell>
                      <TableCell>{formatDate(source.updatedAt)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        <SourceForm schools={schoolOptions} />
      </div>
    </div>
  );
}

