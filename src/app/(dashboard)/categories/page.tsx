import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getCategoryData } from "@/lib/data-service";

export const dynamic = "force-dynamic";

export default async function CategoriesPage() {
  const data = await getCategoryData();

  return (
    <div className="space-y-6">
      <PageHeader
        title="分类展示页"
        description="将已维护学校资料按出分前 / 出分后、仅面试 / 笔试+面试、地区分布等专题方式重组，方便内部查看与专题汇总。"
        badge={data.usingFallback ? "骨架模式" : "实时分组"}
      />

      <section className="grid gap-4 xl:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>按地区分布</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {Object.entries(data.byProvince).map(([province, schools]) => (
              <div key={province} className="rounded-2xl bg-[var(--soft)] px-4 py-3">
                <p className="font-medium text-[var(--ink)]">{province}</p>
                <p className="mt-2 text-sm leading-7 text-[var(--muted)]">{schools.join("、")}</p>
              </div>
            ))}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>按专题标签分组</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {Object.entries(data.byTag).length === 0 ? (
              <p className="text-sm leading-7 text-[var(--muted)]">当前还没有学校专题标签，请先到学校详情或字典中心继续维护。</p>
            ) : (
              Object.entries(data.byTag).map(([tag, schools]) => (
                <div key={tag} className="rounded-2xl bg-[var(--soft)] px-4 py-3">
                  <p className="font-medium text-[var(--ink)]">{tag}</p>
                  <p className="mt-2 text-sm leading-7 text-[var(--muted)]">{schools.join("、")}</p>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </section>
    </div>
  );
}

