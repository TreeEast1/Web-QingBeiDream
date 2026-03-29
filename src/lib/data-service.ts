import { Prisma, ReviewStatus, SourceAccessStatus } from "@prisma/client";

import { completenessModules, productSeeds, seedSchools } from "@/lib/seed-data";
import { prisma } from "@/lib/prisma";

export type DashboardData = {
  overview: {
    schoolCount: number;
    completionRate: number;
    pendingReviews: number;
    brokenSources: number;
  };
  schoolRanking: Array<{
    id: string;
    schoolName: string;
    province: string | null;
    completionRate: number;
  }>;
  yearStats: Array<{ year: number; count: number }>;
  moduleGapStats: Array<{ moduleName: string; missingCount: number }>;
  statusStats: Array<{ name: string; value: number }>;
  recentChanges: Array<{
    id: string;
    moduleType: string;
    actionType: string;
    operatorName: string;
    createdAt: Date;
  }>;
  pendingReviewRecords: Array<{
    id: string;
    moduleType: string;
    reviewNote: string | null;
    createdAt: Date;
  }>;
  sourceWarnings: Array<{
    id: string;
    title: string;
    accessStatus: string;
    reliabilityLevel: string;
  }>;
  riskAlerts: Array<{
    schoolName: string;
    moduleName: string;
    missingCount: number;
    missingFields: string[];
  }>;
  usingFallback: boolean;
};

export type SchoolOverview = {
  id: string;
  schoolName: string;
  province: string | null;
  city: string | null;
  level: string | null;
  trainingFeature: string | null;
  completionRate: number;
  completedModules: number;
  totalModules: number;
  tags: string[];
  summary: string;
  updatedAt: Date;
};

export type ProductOverview = {
  id: string;
  productName: string;
  academicYear: string | null;
  positioning: string | null;
  targetAudience: string | null;
  status: string;
  sectionCount: number;
  updatedAt: Date;
};

export type SchoolDetailData = Prisma.SchoolGetPayload<{
  include: {
    majors: true;
    enrollmentPlans: true;
    examArrangements: true;
    examSubjects: true;
    questionRecalls: true;
    scoreLines: true;
    policyChanges: true;
    admissionProcesses: true;
    sourceBindings: {
      include: { source: true };
    };
    completenessRecords: true;
    yearSummaries: true;
    tags: {
      include: { tag: true };
    };
  };
}>;

function isDatabaseConfigured() {
  return Boolean(process.env.DATABASE_URL);
}

async function withFallback<T>(query: () => Promise<T>, fallback: T): Promise<T> {
  if (!isDatabaseConfigured()) {
    return fallback;
  }

  try {
    return await query();
  } catch {
    return fallback;
  }
}

function buildFallbackSchoolOverview(): SchoolOverview[] {
  return seedSchools.map((school, index) => ({
    id: `fallback-school-${index + 1}`,
    schoolName: school.schoolName,
    province: school.province,
    city: school.city,
    level: school.level,
    trainingFeature: school.trainingFeature,
    completionRate: 0.12 + ((index % 6) * 0.08),
    completedModules: 1 + (index % 4),
    totalModules: completenessModules.length,
    tags: index % 5 === 0 ? ["有分数线"] : index % 3 === 0 ? ["有真题"] : [],
    summary: `${school.schoolName} 已预置基础骨架，待补充 2025 年完整档案。`,
    updatedAt: new Date("2026-03-29T09:00:00.000Z"),
  }));
}

export async function getDashboardData(): Promise<DashboardData> {
  const fallbackSchools = buildFallbackSchoolOverview();
  const fallback: DashboardData = {
    overview: {
      schoolCount: fallbackSchools.length,
      completionRate: 0.28,
      pendingReviews: 6,
      brokenSources: 1,
    },
    schoolRanking: fallbackSchools.slice(0, 8).map((school) => ({
      id: school.id,
      schoolName: school.schoolName,
      province: school.province,
      completionRate: school.completionRate,
    })),
    yearStats: [
      { year: 2023, count: 36 },
      { year: 2024, count: 58 },
      { year: 2025, count: 92 },
    ],
    moduleGapStats: completenessModules.map((moduleName, index) => ({
      moduleName,
      missingCount: 39 - Math.min(18, index * 2),
    })),
    statusStats: [
      { name: "官方已确认", value: 24 },
      { name: "官方未明确，依据往年整理", value: 18 },
      { name: "非官方经验信息，仅供参考", value: 8 },
      { name: "暂未检索到可靠来源", value: 15 },
    ],
    recentChanges: [
      {
        id: "fallback-log-1",
        moduleType: "majors",
        actionType: "CREATE",
        operatorName: "华北调研员",
        createdAt: new Date("2026-03-29T14:10:00.000Z"),
      },
      {
        id: "fallback-log-2",
        moduleType: "sources",
        actionType: "UPDATE",
        operatorName: "审核管理员",
        createdAt: new Date("2026-03-29T12:00:00.000Z"),
      },
    ],
    pendingReviewRecords: [
      {
        id: "fallback-review-1",
        moduleType: "majors",
        reviewNote: "待补充来源校验",
        createdAt: new Date("2026-03-29T08:30:00.000Z"),
      },
      {
        id: "fallback-review-2",
        moduleType: "score_lines",
        reviewNote: "待确认分数线口径",
        createdAt: new Date("2026-03-28T15:40:00.000Z"),
      },
    ],
    sourceWarnings: [
      {
        id: "fallback-source-1",
        title: "失效来源演示样例",
        accessStatus: "BROKEN",
        reliabilityLevel: "低",
      },
    ],
    riskAlerts: [
      {
        schoolName: "北京大学",
        moduleName: "分数线",
        missingCount: 3,
        missingFields: ["来源链接", "备注说明", "省份维度"],
      },
      {
        schoolName: "浙江大学",
        moduleName: "政策变化",
        missingCount: 2,
        missingFields: ["变更前规则", "影响分析"],
      },
    ],
    usingFallback: true,
  };

  return withFallback(async () => {
    const schools = await prisma.school.findMany({
      include: {
        completenessRecords: {
          where: { year: 2025 },
        },
      },
    });

    const ranking = schools.map((school) => {
      const total = school.completenessRecords.length || completenessModules.length;
      const completed = school.completenessRecords.filter((item) => item.isCompleted).length;

      return {
        id: school.id,
        schoolName: school.schoolName,
        province: school.province,
        completionRate: total === 0 ? 0 : completed / total,
      };
    });

    const completenessRecords = await prisma.schoolCompleteness.groupBy({
      by: ["moduleName"],
      _count: { _all: true },
      where: {
        year: 2025,
        isCompleted: false,
      },
    });

    const [pendingReviewRecords, recentChanges, sourceWarnings, yearlyMajorCounts] = await Promise.all([
      prisma.reviewRecord.findMany({
        where: { reviewStatus: ReviewStatus.PENDING },
        orderBy: { createdAt: "desc" },
        take: 8,
      }),
      prisma.changeLog.findMany({
        orderBy: { createdAt: "desc" },
        take: 8,
      }),
      prisma.source.findMany({
        where: {
          OR: [
            { accessStatus: SourceAccessStatus.BROKEN },
            { reliabilityLevel: "低" },
          ],
        },
        take: 8,
        orderBy: { createdAt: "desc" },
      }),
      prisma.major.groupBy({
        by: ["year"],
        _count: { _all: true },
        orderBy: { year: "asc" },
      }),
    ]);

    const [planStatuses, scoreStatuses] = await Promise.all([
      prisma.enrollmentPlan.findMany({ select: { dataStatus: true } }),
      prisma.scoreLine.findMany({ select: { dataStatus: true } }),
    ]);

    const statusMap = new Map<string, number>();
    for (const group of [...planStatuses, ...scoreStatuses]) {
      const key = group.dataStatus ?? "未标记";
      statusMap.set(key, (statusMap.get(key) ?? 0) + 1);
    }

    const missingRecords = await prisma.schoolCompleteness.findMany({
      where: { year: 2025, isCompleted: false },
      include: { school: true },
      orderBy: [{ missingCount: "desc" }, { updatedAt: "desc" }],
      take: 8,
    });

    const totalCompleted = ranking.reduce((sum, item) => sum + item.completionRate, 0);

    return {
      overview: {
        schoolCount: schools.length,
        completionRate: schools.length === 0 ? 0 : totalCompleted / schools.length,
        pendingReviews: pendingReviewRecords.length,
        brokenSources: sourceWarnings.filter((item) => item.accessStatus === "BROKEN").length,
      },
      schoolRanking: ranking.sort((a, b) => b.completionRate - a.completionRate).slice(0, 8),
      yearStats: yearlyMajorCounts.map((item) => ({ year: item.year, count: item._count._all })),
      moduleGapStats: completenessRecords.map((item) => ({
        moduleName: item.moduleName,
        missingCount: item._count._all,
      })),
      statusStats: Array.from(statusMap.entries()).map(([name, value]) => ({ name, value })),
      recentChanges: recentChanges.map((item) => ({
        id: item.id,
        moduleType: item.moduleType,
        actionType: item.actionType,
        operatorName: item.operatorName,
        createdAt: item.createdAt,
      })),
      pendingReviewRecords: pendingReviewRecords.map((item) => ({
        id: item.id,
        moduleType: item.moduleType,
        reviewNote: item.reviewNote,
        createdAt: item.createdAt,
      })),
      sourceWarnings: sourceWarnings.map((item) => ({
        id: item.id,
        title: item.title,
        accessStatus: item.accessStatus,
        reliabilityLevel: item.reliabilityLevel,
      })),
      riskAlerts: missingRecords.map((item) => ({
        schoolName: item.school.schoolName,
        moduleName: item.moduleName,
        missingCount: item.missingCount,
        missingFields: item.missingFields,
      })),
      usingFallback: false,
    };
  }, fallback);
}

export async function getSchoolsOverview(filters?: {
  keyword?: string;
  province?: string;
  tag?: string;
}) {
  const fallback = buildFallbackSchoolOverview();

  return withFallback(async () => {
    const schools = await prisma.school.findMany({
      where: {
        schoolName: filters?.keyword
          ? {
              contains: filters.keyword,
            }
          : undefined,
        province: filters?.province || undefined,
        tags: filters?.tag
          ? {
              some: {
                tag: {
                  name: filters.tag,
                },
              },
            }
          : undefined,
      },
      include: {
        completenessRecords: {
          where: { year: 2025 },
        },
        tags: {
          include: { tag: true },
        },
        yearSummaries: {
          where: { year: 2025 },
          take: 1,
        },
      },
      orderBy: [{ province: "asc" }, { schoolName: "asc" }],
    });

    return schools.map((school) => {
      const total = school.completenessRecords.length || completenessModules.length;
      const completed = school.completenessRecords.filter((item) => item.isCompleted).length;

      return {
        id: school.id,
        schoolName: school.schoolName,
        province: school.province,
        city: school.city,
        level: school.level,
        trainingFeature: school.trainingFeature,
        completionRate: total === 0 ? 0 : completed / total,
        completedModules: completed,
        totalModules: total,
        tags: school.tags.map((item) => item.tag.name),
        summary: school.yearSummaries[0]?.summary ?? "暂无年度摘要",
        updatedAt: school.updatedAt,
      };
    });
  }, fallback);
}

export async function getSchoolDetail(schoolId: string): Promise<SchoolDetailData | null> {
  const fallbackSchool = buildFallbackSchoolOverview().find((school) => school.id === schoolId);
  const fallbackDetail = fallbackSchool
    ? {
        ...fallbackSchool,
        schoolName: fallbackSchool.schoolName,
        province: fallbackSchool.province,
        city: fallbackSchool.city,
        level: fallbackSchool.level,
        department: null,
        officialSite: null,
        strongBaseSite: null,
        contactPhone: null,
        contactEmail: null,
        enrollmentStartYear: 2020,
        trainingFeature: fallbackSchool.trainingFeature,
        note: "当前为内置骨架模式。",
        createdById: null,
        updatedById: null,
        createdAt: fallbackSchool.updatedAt,
        updatedAt: fallbackSchool.updatedAt,
        majors: [],
        enrollmentPlans: [],
        examArrangements: [],
        examSubjects: [],
        questionRecalls: [],
        scoreLines: [],
        policyChanges: [],
        admissionProcesses: [],
        sourceBindings: [],
        completenessRecords: [],
        yearSummaries: [],
        tags: [],
      }
    : null;

  return withFallback(async () => {
    return prisma.school.findUnique({
      where: { id: schoolId },
      include: {
        majors: { orderBy: [{ year: "desc" }, { majorName: "asc" }] },
        enrollmentPlans: { orderBy: [{ year: "desc" }, { province: "asc" }] },
        examArrangements: { orderBy: { year: "desc" } },
        examSubjects: { orderBy: [{ year: "desc" }, { subject: "asc" }] },
        questionRecalls: { orderBy: { createdAt: "desc" } },
        scoreLines: { orderBy: [{ year: "desc" }, { province: "asc" }] },
        policyChanges: { orderBy: { year: "desc" } },
        admissionProcesses: { orderBy: { year: "desc" } },
        sourceBindings: {
          include: { source: true },
          orderBy: { createdAt: "desc" },
        },
        completenessRecords: { where: { year: 2025 }, orderBy: { moduleName: "asc" } },
        yearSummaries: { orderBy: { year: "desc" } },
        tags: { include: { tag: true } },
      },
    });
  }, fallbackDetail as unknown as SchoolDetailData);
}

export async function getSourcesOverview() {
  return withFallback(
    async () =>
      prisma.source.findMany({
        include: {
          bindings: {
            include: { school: true },
          },
          createdBy: {
            include: { role: true },
          },
        },
        orderBy: [{ accessStatus: "asc" }, { createdAt: "desc" }],
      }),
    [],
  );
}

export async function getCompletenessOverview() {
  const fallback = buildFallbackSchoolOverview().map((school) => ({
    id: school.id,
    schoolName: school.schoolName,
    province: school.province,
    completionRate: school.completionRate,
    missingModules: school.totalModules - school.completedModules,
  }));

  return withFallback(async () => {
    const schools = await prisma.school.findMany({
      include: {
        completenessRecords: {
          where: { year: 2025 },
        },
      },
    });

    return schools.map((school) => {
      const total = school.completenessRecords.length || completenessModules.length;
      const completed = school.completenessRecords.filter((item) => item.isCompleted).length;
      return {
        id: school.id,
        schoolName: school.schoolName,
        province: school.province,
        completionRate: total === 0 ? 0 : completed / total,
        missingModules: total - completed,
      };
    });
  }, fallback);
}

export async function getMaintenanceRows() {
  const fallback = buildFallbackSchoolOverview().slice(0, 12).map((school, index) => ({
    id: `${school.id}-maintenance`,
    schoolName: school.schoolName,
    moduleType: index % 2 === 0 ? "学校年度摘要" : "招生专业",
    status: index % 3 === 0 ? "待审核" : "草稿",
    updatedAt: school.updatedAt,
    owner: index % 2 === 0 ? "华北调研员" : "审核管理员",
  }));

  return withFallback(async () => {
    const [majors, summaries] = await Promise.all([
      prisma.major.findMany({
        include: { school: true },
        orderBy: { updatedAt: "desc" },
        take: 16,
      }),
      prisma.schoolYearSummary.findMany({
        include: { school: true },
        orderBy: { updatedAt: "desc" },
        take: 16,
      }),
    ]);

    return [
      ...majors.map((item) => ({
        id: item.id,
        schoolName: item.school.schoolName,
        moduleType: "招生专业",
        status: item.workflowStatus,
        updatedAt: item.updatedAt,
        owner: item.createdById ?? "未标记",
      })),
      ...summaries.map((item) => ({
        id: item.id,
        schoolName: item.school.schoolName,
        moduleType: "学校年度摘要",
        status: "已录入",
        updatedAt: item.updatedAt,
        owner: item.createdById ?? "未标记",
      })),
    ].sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime());
  }, fallback);
}

export async function getProductsOverview(): Promise<ProductOverview[]> {
  const fallback: ProductOverview[] = productSeeds.map((product, index) => ({
    id: `fallback-product-${index + 1}`,
    productName: product.productName,
    academicYear: product.academicYear,
    positioning: product.positioning,
    targetAudience: product.targetAudience,
    status: "草稿",
    sectionCount: product.sections.length,
    updatedAt: new Date("2026-03-29T09:00:00.000Z"),
  }));

  return withFallback(async () => {
    const products = await prisma.product.findMany({
      include: {
        sections: true,
      },
      orderBy: { updatedAt: "desc" },
    });

    return products.map((product) => ({
      id: product.id,
      productName: product.productName,
      academicYear: product.academicYear,
      positioning: product.positioning,
      targetAudience: product.targetAudience,
      status: product.status,
      sectionCount: product.sections.length,
      updatedAt: product.updatedAt,
    }));
  }, fallback);
}

export async function getProductDetail(productId: string) {
  return withFallback(
    async () =>
      prisma.product.findUnique({
        where: { id: productId },
        include: {
          sections: {
            orderBy: { sortOrder: "asc" },
          },
        },
      }),
    null,
  );
}

export async function getUsersOverview() {
  return withFallback(
    async () =>
      prisma.user.findMany({
        include: {
          role: true,
          assignments: {
            include: { school: true },
          },
        },
        orderBy: { createdAt: "asc" },
      }),
    [],
  );
}

export async function getRolesOverview() {
  return withFallback(
    async () =>
      prisma.role.findMany({
        include: { users: true },
        orderBy: { createdAt: "asc" },
      }),
    [],
  );
}

export async function getHistoryOverview() {
  return withFallback(
    async () =>
      prisma.changeLog.findMany({
        orderBy: { createdAt: "desc" },
        take: 50,
      }),
    [],
  );
}

export async function getCategoryData() {
  const fallbackSchools = buildFallbackSchoolOverview();

  return withFallback(async () => {
    const schools = await prisma.school.findMany({
      include: {
        tags: {
          include: { tag: true },
        },
      },
    });

    const byProvince = schools.reduce<Record<string, string[]>>((acc, school) => {
      const key = school.province ?? "未归类";
      acc[key] ??= [];
      acc[key].push(school.schoolName);
      return acc;
    }, {});

    const byTag = schools.reduce<Record<string, string[]>>((acc, school) => {
      for (const relation of school.tags) {
        const key = relation.tag.name;
        acc[key] ??= [];
        acc[key].push(school.schoolName);
      }
      return acc;
    }, {});

    return { byProvince, byTag, usingFallback: false };
  }, {
    byProvince: fallbackSchools.reduce<Record<string, string[]>>((acc, school) => {
      const key = school.province ?? "未归类";
      acc[key] ??= [];
      acc[key].push(school.schoolName);
      return acc;
    }, {}),
    byTag: fallbackSchools.reduce<Record<string, string[]>>((acc, school) => {
      for (const tag of school.tags) {
        acc[tag] ??= [];
        acc[tag].push(school.schoolName);
      }
      return acc;
    }, {}),
    usingFallback: true,
  });
}

export async function getHealthState() {
  if (!isDatabaseConfigured()) {
    return {
      database: "未配置 DATABASE_URL，当前使用内置骨架数据展示界面。",
      usingFallback: true,
    };
  }

  try {
    await prisma.$queryRaw(Prisma.sql`SELECT 1`);
    return {
      database: "数据库连接正常。",
      usingFallback: false,
    };
  } catch {
    return {
      database: "数据库暂不可用，页面会回退到内置骨架数据。",
      usingFallback: true,
    };
  }
}
