import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { PageHeader } from "@/components/shared/page-header";
import { SchoolsTable } from "@/components/tables/schools-table";
import { getSchoolsOverview } from "@/lib/data-service";
import { formatPercent } from "@/lib/utils";

export const dynamic = "force-dynamic";

type SchoolsPageProps = {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
};

export default async function SchoolsPage({ searchParams }: SchoolsPageProps) {
  const params = (await searchParams) ?? {};
  const keyword = typeof params.keyword === "string" ? params.keyword : "";
  const province = typeof params.province === "string" ? params.province : "";
  const tag = typeof params.tag === "string" ? params.tag : "";
  const view = typeof params.view === "string" ? params.view : "table";

  const schools = await getSchoolsOverview({
    keyword: keyword || undefined,
    province: province || undefined,
    tag: tag || undefined,
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="学校总览页"
        description="支持 39 校卡片 / 表格切换，按地区、标签、校测形态和关键词快速查看学校档案入口。"
        action={
          <Button asChild>
            <Link href="/api/export?type=schools">导出学校总表 CSV</Link>
          </Button>
        }
      />

      <Card>
        <CardContent className="p-5">
          <form className="grid gap-3 md:grid-cols-5">
            <Input name="keyword" placeholder="搜索学校名" defaultValue={keyword} />
            <Select name="province" defaultValue={province}>
              <option value="">全部地区</option>
              {["北京市", "上海市", "江苏省", "湖南省", "广东省", "四川省", "陕西省"].map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </Select>
            <Select name="tag" defaultValue={tag}>
              <option value="">全部标签</option>
              {["出分前校测", "出分后校测", "仅面试", "笔试+面试", "复交南模式", "有真题", "有分数线"].map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </Select>
            <Select name="view" defaultValue={view}>
              <option value="table">表格视图</option>
              <option value="card">卡片视图</option>
            </Select>
            <Button type="submit" className="w-full">
              应用筛选
            </Button>
          </form>
        </CardContent>
      </Card>

      {view === "card" ? (
        <section className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
          {schools.map((school) => (
            <Link key={school.id} href={`/schools/${school.id}`}>
              <Card className="h-full transition hover:-translate-y-0.5 hover:shadow-[0_24px_90px_-42px_rgba(43,22,68,0.5)]">
                <CardContent className="space-y-4 p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h2 className="text-xl font-semibold text-[var(--ink)]">{school.schoolName}</h2>
                      <p className="mt-1 text-sm text-[var(--muted)]">
                        {school.province} · {school.city}
                      </p>
                    </div>
                    <Badge>{formatPercent(school.completionRate)}</Badge>
                  </div>
                  <p className="text-sm leading-7 text-[var(--muted)]">{school.summary}</p>
                  <div className="flex flex-wrap gap-2">
                    {school.tags.length === 0 ? <Badge>待打标签</Badge> : school.tags.map((item) => <Badge key={item}>{item}</Badge>)}
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </section>
      ) : (
        <SchoolsTable data={schools} />
      )}
    </div>
  );
}

