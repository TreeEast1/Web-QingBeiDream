import { PageHeader } from "@/components/shared/page-header";
import { ReviewStatusForm } from "@/components/forms/review-status-form";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { getMaintenanceRows } from "@/lib/data-service";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function MaintenancePage() {
  const rows = await getMaintenanceRows();

  return (
    <div className="space-y-6">
      <PageHeader
        title="数据维护页"
        description="面向批量维护场景，集中查看近期修改项、状态流转、快速审核与二次校验入口。"
      />

      <Card>
        <CardContent className="p-5">
          <div className="mb-4 flex flex-wrap gap-2">
            {["批量导出", "批量筛选", "批量状态修改", "批量审核"].map((item) => (
              <Badge key={item}>{item}</Badge>
            ))}
          </div>
          <div className="overflow-hidden rounded-3xl border border-[var(--line)]">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>学校</TableHead>
                  <TableHead>模块</TableHead>
                  <TableHead>状态</TableHead>
                  <TableHead>更新时间</TableHead>
                  <TableHead>负责人</TableHead>
                  <TableHead>审核</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((row) => (
                  <TableRow key={row.id}>
                    <TableCell>{row.schoolName}</TableCell>
                    <TableCell>{row.moduleType}</TableCell>
                    <TableCell>
                      <Badge tone={row.status}>{row.status}</Badge>
                    </TableCell>
                    <TableCell>{formatDate(row.updatedAt)}</TableCell>
                    <TableCell>{row.owner}</TableCell>
                    <TableCell>
                      <ReviewStatusForm
                        moduleType={row.moduleType === "招生专业" ? "majors" : "school_year_summary"}
                        recordId={row.id}
                      />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

