"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { ChangeActionType, ReviewStatus } from "@prisma/client";

import { auth } from "@/lib/auth";
import { canEditSchoolRecord, canManageUsers, canReview } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";
import { slugify } from "@/lib/utils";

type ActionResult = {
  success: boolean;
  message: string;
};

const schoolSchema = z.object({
  id: z.string().optional(),
  schoolName: z.string().min(2),
  province: z.string().optional(),
  city: z.string().optional(),
  level: z.string().optional(),
  department: z.string().optional(),
  officialSite: z.string().url().optional().or(z.literal("")),
  strongBaseSite: z.string().url().optional().or(z.literal("")),
  contactPhone: z.string().optional(),
  contactEmail: z.string().email().optional().or(z.literal("")),
  trainingFeature: z.string().optional(),
  note: z.string().optional(),
});

const summarySchema = z.object({
  schoolId: z.string(),
  year: z.coerce.number().int(),
  summary: z.string().min(10),
  changesSummary: z.string().optional(),
  riskSummary: z.string().optional(),
  adviceSummary: z.string().optional(),
});

const majorSchema = z.object({
  id: z.string().optional(),
  schoolId: z.string(),
  year: z.coerce.number().int(),
  majorGroup: z.string().optional(),
  majorName: z.string().min(2),
  subjectRequirement: z.string().optional(),
  trainingFeature: z.string().optional(),
  remarks: z.string().optional(),
  sourceLink: z.string().url().optional().or(z.literal("")),
  workflowStatus: z.string().default("草稿"),
});

const sourceSchema = z.object({
  id: z.string().optional(),
  title: z.string().min(2),
  url: z.string().url(),
  sourceType: z.string().min(1),
  reliabilityLevel: z.string().min(1),
  publisher: z.string().optional(),
  publishDate: z.string().optional(),
  note: z.string().optional(),
  schoolId: z.string().optional(),
  moduleType: z.string().optional(),
  recordId: z.string().optional(),
  year: z.coerce.number().int().optional(),
});

const completenessSchema = z.object({
  schoolId: z.string(),
  moduleName: z.string().min(1),
  year: z.coerce.number().int(),
  isCompleted: z.boolean(),
  missingCount: z.coerce.number().int().nonnegative(),
  missingFields: z.array(z.string()).default([]),
  note: z.string().optional(),
});

const productSectionSchema = z.object({
  productId: z.string(),
  sectionName: z.string().min(1),
  content: z.string().min(3),
  sourceLink: z.string().url().optional().or(z.literal("")),
  note: z.string().optional(),
});

const reviewSchema = z.object({
  moduleType: z.string().min(1),
  recordId: z.string().min(1),
  reviewStatus: z.nativeEnum(ReviewStatus),
  reviewNote: z.string().optional(),
});

const cloneSchema = z.object({
  schoolId: z.string(),
  fromYear: z.coerce.number().int(),
  targetYear: z.coerce.number().int(),
});

async function getActor() {
  const session = await auth();
  if (!session?.user?.id) {
    throw new Error("未登录");
  }

  const actor = await prisma.user.findUnique({
    where: { id: session.user.id },
    include: {
      role: true,
      assignments: true,
    },
  });

  if (!actor) {
    throw new Error("用户不存在");
  }

  return actor;
}

function normalizeOptional(value?: string) {
  return value && value.trim() ? value.trim() : undefined;
}

async function recordChange(params: {
  moduleType: string;
  recordId: string;
  actionType: ChangeActionType;
  beforeData?: unknown;
  afterData?: unknown;
  actorId: string;
  actorName: string;
}) {
  await prisma.changeLog.create({
    data: {
      moduleType: params.moduleType,
      recordId: params.recordId,
      actionType: params.actionType,
      beforeData: params.beforeData as never,
      afterData: params.afterData as never,
      operatorId: params.actorId,
      operatorName: params.actorName,
    },
  });
}

async function assertSchoolPermission(actor: Awaited<ReturnType<typeof getActor>>, schoolId: string) {
  const isAssigned = actor.assignments.some((assignment) => assignment.schoolId === schoolId);
  const allowed = canEditSchoolRecord({
    role: actor.role.key,
    currentUserId: actor.id,
    isAssigned,
  });

  if (!allowed) {
    throw new Error("当前账号无权编辑该学校数据");
  }
}

function stripAuditFields<T extends { id: string; createdAt: Date; updatedAt: Date }>(record: T) {
  const { id, createdAt, updatedAt, ...rest } = record;
  void id;
  void createdAt;
  void updatedAt;
  return rest;
}

export async function saveSchoolProfile(input: z.infer<typeof schoolSchema>): Promise<ActionResult> {
  const actor = await getActor();
  const parsed = schoolSchema.parse(input);

  if (!parsed.id && actor.role.key === "VIEWER") {
    throw new Error("只读角色无法新增学校。");
  }

  if (parsed.id) {
    await assertSchoolPermission(actor, parsed.id);
  }

  const before = parsed.id ? await prisma.school.findUnique({ where: { id: parsed.id } }) : null;
  const record = parsed.id
    ? await prisma.school.update({
        where: { id: parsed.id },
        data: {
          schoolName: parsed.schoolName,
          province: normalizeOptional(parsed.province),
          city: normalizeOptional(parsed.city),
          level: normalizeOptional(parsed.level),
          department: normalizeOptional(parsed.department),
          officialSite: normalizeOptional(parsed.officialSite),
          strongBaseSite: normalizeOptional(parsed.strongBaseSite),
          contactPhone: normalizeOptional(parsed.contactPhone),
          contactEmail: normalizeOptional(parsed.contactEmail),
          trainingFeature: normalizeOptional(parsed.trainingFeature),
          note: normalizeOptional(parsed.note),
          updatedById: actor.id,
        },
      })
    : await prisma.school.create({
        data: {
          schoolName: parsed.schoolName,
          province: normalizeOptional(parsed.province),
          city: normalizeOptional(parsed.city),
          level: normalizeOptional(parsed.level),
          department: normalizeOptional(parsed.department),
          officialSite: normalizeOptional(parsed.officialSite),
          strongBaseSite: normalizeOptional(parsed.strongBaseSite),
          contactPhone: normalizeOptional(parsed.contactPhone),
          contactEmail: normalizeOptional(parsed.contactEmail),
          trainingFeature: normalizeOptional(parsed.trainingFeature),
          note: normalizeOptional(parsed.note),
          createdById: actor.id,
          updatedById: actor.id,
        },
      });

  await recordChange({
    moduleType: "schools",
    recordId: record.id,
    actionType: parsed.id ? ChangeActionType.UPDATE : ChangeActionType.CREATE,
    beforeData: before,
    afterData: record,
    actorId: actor.id,
    actorName: actor.name,
  });

  revalidatePath("/schools");
  revalidatePath("/dashboard");
  revalidatePath(`/schools/${record.id}`);

  return {
    success: true,
    message: parsed.id ? "学校信息已更新。" : "学校骨架已创建。",
  };
}

export async function saveSchoolSummary(input: z.infer<typeof summarySchema>): Promise<ActionResult> {
  const actor = await getActor();
  const parsed = summarySchema.parse(input);
  await assertSchoolPermission(actor, parsed.schoolId);

  const before = await prisma.schoolYearSummary.findUnique({
    where: {
      schoolId_year: {
        schoolId: parsed.schoolId,
        year: parsed.year,
      },
    },
  });

  const record = await prisma.schoolYearSummary.upsert({
    where: {
      schoolId_year: {
        schoolId: parsed.schoolId,
        year: parsed.year,
      },
    },
    update: {
      summary: parsed.summary,
      changesSummary: normalizeOptional(parsed.changesSummary),
      riskSummary: normalizeOptional(parsed.riskSummary),
      adviceSummary: normalizeOptional(parsed.adviceSummary),
      updatedById: actor.id,
    },
    create: {
      schoolId: parsed.schoolId,
      year: parsed.year,
      summary: parsed.summary,
      changesSummary: normalizeOptional(parsed.changesSummary),
      riskSummary: normalizeOptional(parsed.riskSummary),
      adviceSummary: normalizeOptional(parsed.adviceSummary),
      createdById: actor.id,
      updatedById: actor.id,
    },
  });

  await recordChange({
    moduleType: "school_year_summary",
    recordId: record.id,
    actionType: before ? ChangeActionType.UPDATE : ChangeActionType.CREATE,
    beforeData: before,
    afterData: record,
    actorId: actor.id,
    actorName: actor.name,
  });

  revalidatePath("/dashboard");
  revalidatePath(`/schools/${parsed.schoolId}`);

  return { success: true, message: "学校年度摘要已保存。" };
}

export async function saveMajor(input: z.infer<typeof majorSchema>): Promise<ActionResult> {
  const actor = await getActor();
  const parsed = majorSchema.parse(input);
  await assertSchoolPermission(actor, parsed.schoolId);

  const before = parsed.id ? await prisma.major.findUnique({ where: { id: parsed.id } }) : null;
  const record = parsed.id
    ? await prisma.major.update({
        where: { id: parsed.id },
        data: {
          year: parsed.year,
          majorGroup: normalizeOptional(parsed.majorGroup),
          majorName: parsed.majorName,
          subjectRequirement: normalizeOptional(parsed.subjectRequirement),
          trainingFeature: normalizeOptional(parsed.trainingFeature),
          remarks: normalizeOptional(parsed.remarks),
          sourceLink: normalizeOptional(parsed.sourceLink),
          workflowStatus: parsed.workflowStatus,
          updatedById: actor.id,
        },
      })
    : await prisma.major.create({
        data: {
          schoolId: parsed.schoolId,
          year: parsed.year,
          majorGroup: normalizeOptional(parsed.majorGroup),
          majorName: parsed.majorName,
          subjectRequirement: normalizeOptional(parsed.subjectRequirement),
          trainingFeature: normalizeOptional(parsed.trainingFeature),
          remarks: normalizeOptional(parsed.remarks),
          sourceLink: normalizeOptional(parsed.sourceLink),
          workflowStatus: parsed.workflowStatus,
          createdById: actor.id,
          updatedById: actor.id,
        },
      });

  await recordChange({
    moduleType: "majors",
    recordId: record.id,
    actionType: parsed.id ? ChangeActionType.UPDATE : ChangeActionType.CREATE,
    beforeData: before,
    afterData: record,
    actorId: actor.id,
    actorName: actor.name,
  });

  revalidatePath("/data-entry");
  revalidatePath("/maintenance");
  revalidatePath(`/schools/${parsed.schoolId}`);

  return {
    success: true,
    message: parsed.id ? "招生专业已更新。" : "招生专业已新增。",
  };
}

export async function saveSource(input: z.infer<typeof sourceSchema>): Promise<ActionResult> {
  const actor = await getActor();
  const parsed = sourceSchema.parse(input);

  if (actor.role.key === "VIEWER") {
    throw new Error("只读角色无法维护来源。");
  }

  const before = parsed.id ? await prisma.source.findUnique({ where: { id: parsed.id } }) : null;
  const source = parsed.id
    ? await prisma.source.update({
        where: { id: parsed.id },
        data: {
          title: parsed.title,
          url: parsed.url,
          sourceType: parsed.sourceType,
          reliabilityLevel: parsed.reliabilityLevel,
          publisher: normalizeOptional(parsed.publisher),
          publishDate: parsed.publishDate ? new Date(parsed.publishDate) : undefined,
          note: normalizeOptional(parsed.note),
        },
      })
    : await prisma.source.create({
        data: {
          title: parsed.title,
          url: parsed.url,
          sourceType: parsed.sourceType,
          reliabilityLevel: parsed.reliabilityLevel,
          publisher: normalizeOptional(parsed.publisher),
          publishDate: parsed.publishDate ? new Date(parsed.publishDate) : undefined,
          note: normalizeOptional(parsed.note),
          createdById: actor.id,
        },
      });

  if (parsed.schoolId) {
    await assertSchoolPermission(actor, parsed.schoolId);
    const existingBinding = await prisma.sourceBinding.findFirst({
      where: {
        sourceId: source.id,
        schoolId: parsed.schoolId,
        moduleType: parsed.moduleType ?? "schools",
        recordId: parsed.recordId ?? parsed.schoolId,
      },
    });

    if (!existingBinding) {
      await prisma.sourceBinding.create({
        data: {
          sourceId: source.id,
          schoolId: parsed.schoolId,
          moduleType: parsed.moduleType ?? "schools",
          recordId: parsed.recordId ?? parsed.schoolId,
          year: parsed.year,
          note: "通过录入中心创建的来源绑定。",
        },
      });
    }
  }

  await recordChange({
    moduleType: "sources",
    recordId: source.id,
    actionType: parsed.id ? ChangeActionType.UPDATE : ChangeActionType.CREATE,
    beforeData: before,
    afterData: source,
    actorId: actor.id,
    actorName: actor.name,
  });

  revalidatePath("/sources");
  if (parsed.schoolId) {
    revalidatePath(`/schools/${parsed.schoolId}`);
  }

  return {
    success: true,
    message: parsed.id ? "来源链接已更新。" : "来源链接已新增。",
  };
}

export async function saveCompletenessRecord(input: z.infer<typeof completenessSchema>): Promise<ActionResult> {
  const actor = await getActor();
  const parsed = completenessSchema.parse(input);
  await assertSchoolPermission(actor, parsed.schoolId);

  const existing = await prisma.schoolCompleteness.findFirst({
    where: {
      schoolId: parsed.schoolId,
      moduleName: parsed.moduleName,
      year: parsed.year,
    },
  });

  const record = existing
    ? await prisma.schoolCompleteness.update({
        where: { id: existing.id },
        data: {
          isCompleted: parsed.isCompleted,
          missingCount: parsed.missingCount,
          missingFields: parsed.missingFields,
          note: normalizeOptional(parsed.note),
          checkedById: actor.id,
          checkedAt: new Date(),
        },
      })
    : await prisma.schoolCompleteness.create({
        data: {
          schoolId: parsed.schoolId,
          year: parsed.year,
          moduleName: parsed.moduleName,
          isCompleted: parsed.isCompleted,
          missingCount: parsed.missingCount,
          missingFields: parsed.missingFields,
          note: normalizeOptional(parsed.note),
          checkedById: actor.id,
          checkedAt: new Date(),
        },
      });

  await recordChange({
    moduleType: "school_completeness",
    recordId: record.id,
    actionType: existing ? ChangeActionType.UPDATE : ChangeActionType.CREATE,
    beforeData: existing,
    afterData: record,
    actorId: actor.id,
    actorName: actor.name,
  });

  revalidatePath("/completeness");
  revalidatePath("/dashboard");
  revalidatePath(`/schools/${parsed.schoolId}`);

  return { success: true, message: "完整度记录已保存。" };
}

export async function saveProductSection(input: z.infer<typeof productSectionSchema>): Promise<ActionResult> {
  const actor = await getActor();
  if (!canManageUsers(actor.role.key)) {
    throw new Error("当前角色无权维护产品资料。");
  }

  const parsed = productSectionSchema.parse(input);
  const sectionKey = slugify(parsed.sectionName);

  const existing = await prisma.productSection.findUnique({
    where: {
      productId_sectionKey: {
        productId: parsed.productId,
        sectionKey,
      },
    },
  });

  const record = existing
    ? await prisma.productSection.update({
        where: { id: existing.id },
        data: {
          sectionName: parsed.sectionName,
          content: parsed.content,
          sourceLink: normalizeOptional(parsed.sourceLink),
          note: normalizeOptional(parsed.note),
        },
      })
    : await prisma.productSection.create({
        data: {
          productId: parsed.productId,
          sectionKey,
          sectionName: parsed.sectionName,
          content: parsed.content,
          sourceLink: normalizeOptional(parsed.sourceLink),
          note: normalizeOptional(parsed.note),
        },
      });

  await recordChange({
    moduleType: "product_sections",
    recordId: record.id,
    actionType: existing ? ChangeActionType.UPDATE : ChangeActionType.CREATE,
    beforeData: existing,
    afterData: record,
    actorId: actor.id,
    actorName: actor.name,
  });

  revalidatePath("/products");
  revalidatePath(`/products/${parsed.productId}`);

  return { success: true, message: "产品模块内容已保存。" };
}

export async function updateReviewStatus(input: z.infer<typeof reviewSchema>): Promise<ActionResult> {
  const actor = await getActor();
  if (!canReview(actor.role.key)) {
    throw new Error("当前角色无权审核。");
  }

  const parsed = reviewSchema.parse(input);
  const existing = await prisma.reviewRecord.findFirst({
    where: {
      moduleType: parsed.moduleType,
      recordId: parsed.recordId,
    },
  });

  const record = existing
    ? await prisma.reviewRecord.update({
        where: { id: existing.id },
        data: {
          reviewStatus: parsed.reviewStatus,
          reviewNote: normalizeOptional(parsed.reviewNote),
          reviewerId: actor.id,
          reviewedAt: new Date(),
        },
      })
    : await prisma.reviewRecord.create({
        data: {
          moduleType: parsed.moduleType,
          recordId: parsed.recordId,
          reviewStatus: parsed.reviewStatus,
          reviewNote: normalizeOptional(parsed.reviewNote),
          reviewerId: actor.id,
          reviewedAt: new Date(),
        },
      });

  await recordChange({
    moduleType: "review_records",
    recordId: record.id,
    actionType: ChangeActionType.REVIEW,
    beforeData: existing,
    afterData: record,
    actorId: actor.id,
    actorName: actor.name,
  });

  revalidatePath("/maintenance");
  revalidatePath("/history");
  revalidatePath("/dashboard");

  return { success: true, message: "审核状态已更新。" };
}

export async function cloneSchoolYear(input: z.infer<typeof cloneSchema>): Promise<ActionResult> {
  const actor = await getActor();
  const parsed = cloneSchema.parse(input);
  await assertSchoolPermission(actor, parsed.schoolId);

  if (parsed.fromYear === parsed.targetYear) {
    return { success: false, message: "复制来源年份和目标年份不能相同。" };
  }

  const existingTarget = await prisma.major.count({
    where: {
      schoolId: parsed.schoolId,
      year: parsed.targetYear,
    },
  });

  if (existingTarget > 0) {
    return { success: false, message: "目标年份已存在招生专业数据，请先检查避免重复导入。" };
  }

  const [majors, plans, arrangements, subjects, scores, policies, summary] = await Promise.all([
    prisma.major.findMany({ where: { schoolId: parsed.schoolId, year: parsed.fromYear } }),
    prisma.enrollmentPlan.findMany({ where: { schoolId: parsed.schoolId, year: parsed.fromYear } }),
    prisma.examArrangement.findMany({ where: { schoolId: parsed.schoolId, year: parsed.fromYear } }),
    prisma.examSubject.findMany({ where: { schoolId: parsed.schoolId, year: parsed.fromYear } }),
    prisma.scoreLine.findMany({ where: { schoolId: parsed.schoolId, year: parsed.fromYear } }),
    prisma.policyChange.findMany({ where: { schoolId: parsed.schoolId, year: parsed.fromYear } }),
    prisma.schoolYearSummary.findUnique({
      where: {
        schoolId_year: {
          schoolId: parsed.schoolId,
          year: parsed.fromYear,
        },
      },
    }),
  ]);

  if (majors.length > 0) {
    await prisma.major.createMany({
      data: majors.map((record) => ({
        ...stripAuditFields(record),
        year: parsed.targetYear,
        createdById: actor.id,
        updatedById: actor.id,
      })),
    });
  }

  if (plans.length > 0) {
    await prisma.enrollmentPlan.createMany({
      data: plans.map((record) => ({
        ...stripAuditFields(record),
        year: parsed.targetYear,
        createdById: actor.id,
        updatedById: actor.id,
      })),
    });
  }

  if (arrangements.length > 0) {
    await prisma.examArrangement.createMany({
      data: arrangements.map((record) => ({
        ...stripAuditFields(record),
        year: parsed.targetYear,
        createdById: actor.id,
        updatedById: actor.id,
      })),
    });
  }

  if (subjects.length > 0) {
    await prisma.examSubject.createMany({
      data: subjects.map((record) => ({
        ...stripAuditFields(record),
        year: parsed.targetYear,
        createdById: actor.id,
        updatedById: actor.id,
      })),
    });
  }

  if (scores.length > 0) {
    await prisma.scoreLine.createMany({
      data: scores.map((record) => ({
        ...stripAuditFields(record),
        year: parsed.targetYear,
        createdById: actor.id,
        updatedById: actor.id,
      })),
    });
  }

  if (policies.length > 0) {
    await prisma.policyChange.createMany({
      data: policies.map((record) => ({
        ...stripAuditFields(record),
        year: parsed.targetYear,
        createdById: actor.id,
        updatedById: actor.id,
      })),
    });
  }

  if (summary) {
    await prisma.schoolYearSummary.upsert({
      where: {
        schoolId_year: {
          schoolId: parsed.schoolId,
          year: parsed.targetYear,
        },
      },
      update: {
        summary: summary.summary,
        changesSummary: summary.changesSummary,
        riskSummary: summary.riskSummary,
        adviceSummary: summary.adviceSummary,
        updatedById: actor.id,
      },
      create: {
        schoolId: parsed.schoolId,
        year: parsed.targetYear,
        summary: summary.summary,
        changesSummary: summary.changesSummary,
        riskSummary: summary.riskSummary,
        adviceSummary: summary.adviceSummary,
        createdById: actor.id,
        updatedById: actor.id,
      },
    });
  }

  await recordChange({
    moduleType: "school_year_clone",
    recordId: parsed.schoolId,
    actionType: ChangeActionType.BULK_UPDATE,
    beforeData: { fromYear: parsed.fromYear },
    afterData: { targetYear: parsed.targetYear },
    actorId: actor.id,
    actorName: actor.name,
  });

  revalidatePath("/data-entry");
  revalidatePath("/maintenance");
  revalidatePath(`/schools/${parsed.schoolId}`);

  return { success: true, message: `已复制 ${parsed.fromYear} 年数据到 ${parsed.targetYear} 年。` };
}
