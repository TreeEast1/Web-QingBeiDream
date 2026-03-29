import { PageHeader } from "@/components/shared/page-header";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { getUsersOverview } from "@/lib/data-service";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function UsersPage() {
  const users = await getUsersOverview();

  return (
    <div className="space-y-6">
      <PageHeader
        title="用户管理页"
        description="查看当前登录账号、角色归属、是否启用以及分配到的学校数量，为后续更完整的用户管理流程预留扩展位。"
      />

      <Card>
        <CardContent className="p-5">
          <div className="overflow-hidden rounded-3xl border border-[var(--line)]">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>姓名</TableHead>
                  <TableHead>邮箱</TableHead>
                  <TableHead>角色</TableHead>
                  <TableHead>状态</TableHead>
                  <TableHead>负责学校数</TableHead>
                  <TableHead>创建时间</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {users.map((user) => (
                  <TableRow key={user.id}>
                    <TableCell>{user.name}</TableCell>
                    <TableCell>{user.email}</TableCell>
                    <TableCell>
                      <Badge>{user.role.name}</Badge>
                    </TableCell>
                    <TableCell>
                      <Badge tone={user.isActive ? "官方已确认" : "暂未检索到可靠来源"}>
                        {user.isActive ? "启用" : "停用"}
                      </Badge>
                    </TableCell>
                    <TableCell>{user.assignments.length}</TableCell>
                    <TableCell>{formatDate(user.createdAt)}</TableCell>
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

