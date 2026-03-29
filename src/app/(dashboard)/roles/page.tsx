import { PageHeader } from "@/components/shared/page-header";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getRolesOverview } from "@/lib/data-service";

export const dynamic = "force-dynamic";

export default async function RolesPage() {
  const roles = await getRolesOverview();

  return (
    <div className="space-y-6">
      <PageHeader
        title="角色权限页"
        description="当前实现四类基础角色，并为后续更精细的 RBAC 权限配置预留 JSON 权限集合。"
      />

      <section className="grid gap-4 xl:grid-cols-2">
        {roles.map((role) => (
          <Card key={role.id}>
            <CardHeader>
              <CardTitle>{role.name}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm leading-7 text-[var(--muted)]">{role.description}</p>
              <div className="flex flex-wrap gap-2">
                {(role.permissions as string[]).map((permission) => (
                  <Badge key={permission}>{permission}</Badge>
                ))}
              </div>
              <p className="text-sm text-[var(--muted)]">当前角色人数：{role.users.length}</p>
            </CardContent>
          </Card>
        ))}
      </section>
    </div>
  );
}

