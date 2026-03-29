import { PageHeader } from "@/components/shared/page-header";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { getHistoryOverview } from "@/lib/data-service";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function HistoryPage() {
  const logs = await getHistoryOverview();

  return (
    <div className="space-y-6">
      <PageHeader
        title="修改记录 / 版本记录"
        description="记录模块类型、操作类型、操作者和时间，便于追踪谁在何时改动了哪条信息。"
      />

      <Card>
        <CardContent className="p-5">
          <div className="overflow-hidden rounded-3xl border border-[var(--line)]">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>模块</TableHead>
                  <TableHead>记录 ID</TableHead>
                  <TableHead>动作</TableHead>
                  <TableHead>操作者</TableHead>
                  <TableHead>时间</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {logs.map((log) => (
                  <TableRow key={log.id}>
                    <TableCell>{log.moduleType}</TableCell>
                    <TableCell className="max-w-[200px] truncate">{log.recordId}</TableCell>
                    <TableCell>
                      <Badge>{log.actionType}</Badge>
                    </TableCell>
                    <TableCell>{log.operatorName}</TableCell>
                    <TableCell>{formatDate(log.createdAt)}</TableCell>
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
