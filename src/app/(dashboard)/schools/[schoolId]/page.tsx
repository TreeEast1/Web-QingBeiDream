import { notFound } from "next/navigation";
import type { ReactNode } from "react";

import { PageHeader } from "@/components/shared/page-header";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { getSchoolDetail } from "@/lib/data-service";
import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

type SchoolDetailPageProps = {
  params: Promise<{ schoolId: string }>;
};

function tableOrEmpty<T>(items: T[], render: (items: T[]) => ReactNode) {
  if (items.length === 0) {
    return <p className="text-sm leading-7 text-[var(--muted)]">当前模块暂无数据，可前往数据录入中心补充。</p>;
  }

  return render(items);
}

export default async function SchoolDetailPage({ params }: SchoolDetailPageProps) {
  const { schoolId } = await params;
  const school = await getSchoolDetail(schoolId);

  if (!school) {
    notFound();
  }

  const tagNames = Array.isArray((school as { tags?: unknown[] }).tags)
    ? ((school as { tags?: Array<string | { tag?: { name?: string } }> }).tags ?? [])
        .map((item) => (typeof item === "string" ? item : item.tag?.name ?? ""))
        .filter(Boolean)
    : [];

  const relatedRecordIds = [
    school.id,
    ...(school.majors?.map((item: { id: string }) => item.id) ?? []),
    ...(school.enrollmentPlans?.map((item: { id: string }) => item.id) ?? []),
    ...(school.examArrangements?.map((item: { id: string }) => item.id) ?? []),
    ...(school.examSubjects?.map((item: { id: string }) => item.id) ?? []),
    ...(school.scoreLines?.map((item: { id: string }) => item.id) ?? []),
    ...(school.policyChanges?.map((item: { id: string }) => item.id) ?? []),
    ...(school.admissionProcesses?.map((item: { id: string }) => item.id) ?? []),
  ];

  let changeLogs: Array<{
    id: string;
    moduleType: string;
    actionType: string;
    operatorName: string;
    createdAt: Date;
  }> = [];

  if (process.env.DATABASE_URL) {
    try {
      changeLogs = await prisma.changeLog.findMany({
        where: {
          recordId: {
            in: relatedRecordIds,
          },
        },
        orderBy: { createdAt: "desc" },
        take: 20,
      });
    } catch {
      changeLogs = [];
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={school.schoolName}
        description={school.trainingFeature ?? "当前学校尚未补充培养特色说明。"}
        badge={tagNames[0] ?? "学校档案"}
      />

      <div className="flex flex-wrap gap-2">
        {(tagNames.length === 0 ? ["待打标签"] : tagNames).map((tag) => (
          <Badge key={tag}>{tag}</Badge>
        ))}
      </div>

      <Tabs defaultValue="basic">
        <TabsList>
          <TabsTrigger value="basic">基础信息</TabsTrigger>
          <TabsTrigger value="majors">招生专业</TabsTrigger>
          <TabsTrigger value="plans">招生计划</TabsTrigger>
          <TabsTrigger value="arrangements">校测安排</TabsTrigger>
          <TabsTrigger value="subjects">考试科目</TabsTrigger>
          <TabsTrigger value="recalls">真题回忆</TabsTrigger>
          <TabsTrigger value="scores">分数线</TabsTrigger>
          <TabsTrigger value="policy">政策变化</TabsTrigger>
          <TabsTrigger value="admission">报名与录取流程</TabsTrigger>
          <TabsTrigger value="sources">信息来源</TabsTrigger>
          <TabsTrigger value="completeness">完整度检查</TabsTrigger>
          <TabsTrigger value="summary">建议与风险</TabsTrigger>
          <TabsTrigger value="history">修改历史</TabsTrigger>
          <TabsTrigger value="attachments">补充资料</TabsTrigger>
        </TabsList>

        <TabsContent value="basic">
          <Card>
            <CardContent className="grid gap-4 p-5 md:grid-cols-2 xl:grid-cols-3">
              {[
                ["学校名称", school.schoolName],
                ["地区", `${school.province ?? "未填"} · ${school.city ?? "未填"}`],
                ["层次", school.level ?? "未填"],
                ["主管部门", school.department ?? "未填"],
                ["官网", school.officialSite ?? "未填"],
                ["强基专题", school.strongBaseSite ?? "未填"],
                ["联系电话", school.contactPhone ?? "未填"],
                ["联系邮箱", school.contactEmail ?? "未填"],
                ["招生起始年份", String(school.enrollmentStartYear ?? "未填")],
              ].map(([label, value]) => (
                <div key={label} className="rounded-2xl bg-[var(--soft)] px-4 py-3">
                  <p className="text-sm text-[var(--muted)]">{label}</p>
                  <p className="mt-2 break-all text-sm font-medium leading-7 text-[var(--ink)]">{value}</p>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="majors">
          <Card>
            <CardContent className="p-5">
              {tableOrEmpty(school.majors ?? [], (items) => (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>年份</TableHead>
                      <TableHead>专业组</TableHead>
                      <TableHead>专业名称</TableHead>
                      <TableHead>选科要求</TableHead>
                      <TableHead>状态</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {items.map((item: { id: string; year: number; majorGroup?: string | null; majorName: string; subjectRequirement?: string | null; workflowStatus: string }) => (
                      <TableRow key={item.id}>
                        <TableCell>{item.year}</TableCell>
                        <TableCell>{item.majorGroup ?? "未填"}</TableCell>
                        <TableCell>{item.majorName}</TableCell>
                        <TableCell>{item.subjectRequirement ?? "未填"}</TableCell>
                        <TableCell><Badge tone={item.workflowStatus}>{item.workflowStatus}</Badge></TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="plans">
          <Card>
            <CardContent className="p-5">
              {tableOrEmpty(school.enrollmentPlans ?? [], (items) => (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>年份</TableHead>
                      <TableHead>省份</TableHead>
                      <TableHead>专业名称</TableHead>
                      <TableHead>计划数</TableHead>
                      <TableHead>数据状态</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {items.map((item: { id: string; year: number; province?: string | null; majorName?: string | null; enrollmentCount?: number | null; dataStatus?: string | null }) => (
                      <TableRow key={item.id}>
                        <TableCell>{item.year}</TableCell>
                        <TableCell>{item.province ?? "未填"}</TableCell>
                        <TableCell>{item.majorName ?? "未填"}</TableCell>
                        <TableCell>{item.enrollmentCount ?? "未填"}</TableCell>
                        <TableCell><Badge tone={item.dataStatus ?? undefined}>{item.dataStatus ?? "未标记"}</Badge></TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="arrangements">
          <Card>
            <CardContent className="space-y-4 p-5">
              {tableOrEmpty(school.examArrangements ?? [], (items) => (
                <>
                  {items.map((item: { id: string; year: number; preOrPostScore?: string | null; examMode?: string | null; daysAfterGaokao?: number | null; notes?: string | null }) => (
                    <div key={item.id} className="rounded-3xl bg-[var(--soft)] px-4 py-4">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge>{item.year}</Badge>
                        <Badge>{item.preOrPostScore ?? "未填写出分类型"}</Badge>
                        <Badge>{item.examMode ?? "未填写考核形式"}</Badge>
                      </div>
                      <p className="mt-3 text-sm leading-7 text-[var(--muted)]">
                        高考后 {item.daysAfterGaokao ?? "未填"} 天安排校测。{item.notes ?? "待补充具体日期和确认节点。"}
                      </p>
                    </div>
                  ))}
                </>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="subjects">
          <Card>
            <CardContent className="p-5">
              {tableOrEmpty(school.examSubjects ?? [], (items) => (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>年份</TableHead>
                      <TableHead>阶段</TableHead>
                      <TableHead>科目</TableHead>
                      <TableHead>题型</TableHead>
                      <TableHead>难度</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {items.map((item: { id: string; year: number; examStage?: string | null; subject: string; questionTypes?: string | null; difficultyLevel?: string | null }) => (
                      <TableRow key={item.id}>
                        <TableCell>{item.year}</TableCell>
                        <TableCell>{item.examStage ?? "未填"}</TableCell>
                        <TableCell>{item.subject}</TableCell>
                        <TableCell>{item.questionTypes ?? "未填"}</TableCell>
                        <TableCell>{item.difficultyLevel ?? "未填"}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="recalls">
          <Card>
            <CardContent className="space-y-4 p-5">
              {tableOrEmpty(school.questionRecalls ?? [], (items) => (
                <>
                  {items.map((item: { id: string; subject: string; recalledQuestion: string; credibilityNote?: string | null }) => (
                    <div key={item.id} className="rounded-3xl border border-[var(--line)] bg-white px-4 py-4">
                      <p className="font-medium text-[var(--ink)]">{item.subject}</p>
                      <p className="mt-2 text-sm leading-7 text-[var(--muted)]">{item.recalledQuestion}</p>
                      <p className="mt-3 text-xs text-[var(--muted)]">可信度备注：{item.credibilityNote ?? "待补充交叉验证说明。"}</p>
                    </div>
                  ))}
                </>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="scores">
          <Card>
            <CardContent className="p-5">
              {tableOrEmpty(school.scoreLines ?? [], (items) => (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>年份</TableHead>
                      <TableHead>省份</TableHead>
                      <TableHead>类型</TableHead>
                      <TableHead>分数</TableHead>
                      <TableHead>状态</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {items.map((item: { id: string; year: number; province?: string | null; lineType: string; score?: { toString(): string } | null; dataStatus?: string | null }) => (
                      <TableRow key={item.id}>
                        <TableCell>{item.year}</TableCell>
                        <TableCell>{item.province ?? "未填"}</TableCell>
                        <TableCell>{item.lineType}</TableCell>
                        <TableCell>{item.score?.toString() ?? "未填"}</TableCell>
                        <TableCell><Badge tone={item.dataStatus ?? undefined}>{item.dataStatus ?? "未标记"}</Badge></TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="policy">
          <Card>
            <CardContent className="space-y-4 p-5">
              {tableOrEmpty(school.policyChanges ?? [], (items) => (
                <>
                  {items.map((item: { id: string; year: number; changedItem: string; oldRule?: string | null; newRule?: string | null; impactAnalysis?: string | null }) => (
                    <div key={item.id} className="rounded-3xl bg-[var(--soft)] px-4 py-4">
                      <p className="font-medium text-[var(--ink)]">{item.year} · {item.changedItem}</p>
                      <p className="mt-2 text-sm text-[var(--muted)]">旧规则：{item.oldRule ?? "未填"}</p>
                      <p className="mt-2 text-sm text-[var(--muted)]">新规则：{item.newRule ?? "未填"}</p>
                      <p className="mt-2 text-sm text-[var(--muted)]">影响分析：{item.impactAnalysis ?? "未填"}</p>
                    </div>
                  ))}
                </>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="admission">
          <Card>
            <CardContent className="space-y-4 p-5">
              {tableOrEmpty(school.admissionProcesses ?? [], (items) => (
                <>
                  {items.map((item: { id: string; year: number; registrationPlatform?: string | null; entryRule?: string | null; admissionFormula?: string | null; gaokaoWeight?: string | null; examWeight?: string | null }) => (
                    <div key={item.id} className="rounded-3xl bg-[var(--soft)] px-4 py-4">
                      <p className="font-medium text-[var(--ink)]">{item.year} 年报名与录取流程</p>
                      <p className="mt-2 text-sm text-[var(--muted)]">报名平台：{item.registrationPlatform ?? "未填"}</p>
                      <p className="mt-2 text-sm text-[var(--muted)]">入围规则：{item.entryRule ?? "未填"}</p>
                      <p className="mt-2 text-sm text-[var(--muted)]">录取公式：{item.admissionFormula ?? "未填"}</p>
                      <p className="mt-2 text-sm text-[var(--muted)]">高考权重 / 校测权重：{item.gaokaoWeight ?? "未填"} / {item.examWeight ?? "未填"}</p>
                    </div>
                  ))}
                </>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="sources">
          <Card>
            <CardContent className="space-y-4 p-5">
              {tableOrEmpty(school.sourceBindings ?? [], (items) => (
                <>
                  {items.map((item: { id: string; moduleType: string; note?: string | null; source?: { title?: string | null; url?: string | null; reliabilityLevel?: string | null; accessStatus?: string | null } }) => (
                    <div key={item.id} className="rounded-3xl bg-[var(--soft)] px-4 py-4">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge>{item.moduleType}</Badge>
                        <Badge tone={item.source?.reliabilityLevel ?? undefined}>{item.source?.reliabilityLevel ?? "未评级"}</Badge>
                        <Badge tone={item.source?.accessStatus ?? undefined}>{item.source?.accessStatus ?? "UNKNOWN"}</Badge>
                      </div>
                      <a className="mt-3 block font-medium text-[var(--brand)]" href={item.source?.url ?? "#"} target="_blank" rel="noreferrer">
                        {item.source?.title ?? "未命名来源"}
                      </a>
                      <p className="mt-2 text-sm text-[var(--muted)]">{item.note ?? "暂无来源备注。"}</p>
                    </div>
                  ))}
                </>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="completeness">
          <Card>
            <CardContent className="p-5">
              {tableOrEmpty(school.completenessRecords ?? [], (items) => (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>模块</TableHead>
                      <TableHead>是否完成</TableHead>
                      <TableHead>缺失字段数</TableHead>
                      <TableHead>缺失字段</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {items.map((item: { id: string; moduleName: string; isCompleted: boolean; missingCount: number; missingFields: string[] }) => (
                      <TableRow key={item.id}>
                        <TableCell>{item.moduleName}</TableCell>
                        <TableCell><Badge tone={item.isCompleted ? "官方已确认" : "暂未检索到可靠来源"}>{item.isCompleted ? "已完成" : "未完成"}</Badge></TableCell>
                        <TableCell>{item.missingCount}</TableCell>
                        <TableCell>{item.missingFields.join("、") || "无"}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="summary">
          <Card>
            <CardHeader>
              <CardTitle>报考建议与风险提示</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {(school.yearSummaries ?? []).length === 0 ? (
                <p className="text-sm leading-7 text-[var(--muted)]">当前没有年度摘要，请先在录入中心补充。</p>
              ) : (
                school.yearSummaries.map((item: { id: string; year: number; summary: string; changesSummary?: string | null; riskSummary?: string | null; adviceSummary?: string | null }) => (
                  <div key={item.id} className="rounded-3xl bg-[var(--soft)] px-4 py-4">
                    <Badge>{item.year}</Badge>
                    <p className="mt-3 text-sm leading-7 text-[var(--muted)]">{item.summary}</p>
                    <p className="mt-2 text-sm leading-7 text-[var(--muted)]">变化摘要：{item.changesSummary ?? "待补充"}</p>
                    <p className="mt-2 text-sm leading-7 text-[var(--muted)]">风险提示：{item.riskSummary ?? "待补充"}</p>
                    <p className="mt-2 text-sm leading-7 text-[var(--muted)]">报考建议：{item.adviceSummary ?? "待补充"}</p>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="history">
          <Card>
            <CardContent className="p-5">
              {tableOrEmpty(changeLogs, (items) => (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>模块</TableHead>
                      <TableHead>动作</TableHead>
                      <TableHead>操作者</TableHead>
                      <TableHead>时间</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {items.map((item) => (
                      <TableRow key={item.id}>
                        <TableCell>{item.moduleType}</TableCell>
                        <TableCell><Badge>{item.actionType}</Badge></TableCell>
                        <TableCell>{item.operatorName}</TableCell>
                        <TableCell>{formatDate(item.createdAt)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="attachments">
          <Card>
            <CardContent className="p-5">
              <p className="text-sm leading-7 text-[var(--muted)]">
                当前版本已为附件 / 补充资料模块预留位置。后续可接入对象存储、图片上传、PDF 归档和版本化附件管理。
              </p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
