import { PageHeader } from "@/components/shared/page-header";
import { CloneYearForm } from "@/components/forms/clone-year-form";
import { CompletenessForm } from "@/components/forms/completeness-form";
import { MajorForm } from "@/components/forms/major-form";
import { SchoolProfileForm } from "@/components/forms/school-profile-form";
import { SchoolSummaryForm } from "@/components/forms/school-summary-form";
import { SourceForm } from "@/components/forms/source-form";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { getSchoolsOverview } from "@/lib/data-service";

export const dynamic = "force-dynamic";

export default async function DataEntryPage() {
  const schools = await getSchoolsOverview();
  const schoolOptions = schools.map((school) => ({ id: school.id, schoolName: school.schoolName }));

  return (
    <div className="space-y-6">
      <PageHeader
        title="数据录入中心"
        description="分模块录入学校基础信息、年度摘要、招生专业、来源链接和完整度记录，并支持复制上一年数据快速搭建新年度档案。"
      />

      <Tabs defaultValue="school">
        <TabsList>
          <TabsTrigger value="school">学校骨架</TabsTrigger>
          <TabsTrigger value="summary">年度概览</TabsTrigger>
          <TabsTrigger value="major">招生专业</TabsTrigger>
          <TabsTrigger value="source">来源链接</TabsTrigger>
          <TabsTrigger value="completeness">完整度检查</TabsTrigger>
          <TabsTrigger value="clone">复制年度数据</TabsTrigger>
        </TabsList>
        <TabsContent value="school">
          <SchoolProfileForm />
        </TabsContent>
        <TabsContent value="summary">
          <SchoolSummaryForm schools={schoolOptions} />
        </TabsContent>
        <TabsContent value="major">
          <MajorForm schools={schoolOptions} />
        </TabsContent>
        <TabsContent value="source">
          <SourceForm schools={schoolOptions} />
        </TabsContent>
        <TabsContent value="completeness">
          <CompletenessForm schools={schoolOptions} />
        </TabsContent>
        <TabsContent value="clone">
          <CloneYearForm schools={schoolOptions} />
        </TabsContent>
      </Tabs>
    </div>
  );
}

