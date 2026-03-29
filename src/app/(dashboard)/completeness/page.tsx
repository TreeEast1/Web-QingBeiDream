import Link from "next/link";

import { CompletenessForm } from "@/components/forms/completeness-form";
import { PageHeader } from "@/components/shared/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { getCompletenessOverview, getSchoolsOverview } from "@/lib/data-service";
import { formatPercent } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function CompletenessPage() {
  const [rows, schools] = await Promise.all([getCompletenessOverview(), getSchoolsOverview()]);
  const schoolOptions = schools.map((school) => ({ id: school.id, schoolName: school.schoolName }));

  return (
    <div className="space-y-6">
      <PageHeader
        title="完整度检查页"
        description="查看每所学校各模块完成情况、缺失模块数量和待补全清单，并支持导出待调研任务表。"
        action={
          <Button asChild>
            <Link href="/api/export?type=completeness">导出待补全清单 CSV</Link>
          </Button>
        }
      />

      <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <Card>
          <CardContent className="p-5">
            <div className="overflow-hidden rounded-3xl border border-[var(--line)]">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>学校</TableHead>
                    <TableHead>地区</TableHead>
                    <TableHead>完整度</TableHead>
                    <TableHead>缺失模块数</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {rows.map((row) => (
                    <TableRow key={row.id}>
                      <TableCell>{row.schoolName}</TableCell>
                      <TableCell>{row.province}</TableCell>
                      <TableCell>
                        <Badge>{formatPercent(row.completionRate)}</Badge>
                      </TableCell>
                      <TableCell>{row.missingModules}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        <CompletenessForm schools={schoolOptions} />
      </div>
    </div>
  );
}
