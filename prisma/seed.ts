import bcrypt from "bcryptjs";
import { PrismaClient, RoleKey, SourceAccessStatus, ChangeActionType, ReviewStatus } from "@prisma/client";

import {
  completenessModules,
  dictionarySeeds,
  productSeeds,
  schoolTagSeeds,
  seedRoles,
  seedSchools,
} from "../src/lib/seed-data";
import { slugify } from "../src/lib/utils";

const prisma = new PrismaClient();

const defaultPassword = "DreamCamp2026!";

async function upsertRoles() {
  for (const role of seedRoles) {
    await prisma.role.upsert({
      where: { key: role.key as RoleKey },
      update: {
        name: role.name,
        description: role.description,
        permissions: role.permissions,
      },
      create: {
        key: role.key as RoleKey,
        name: role.name,
        description: role.description,
        permissions: role.permissions,
      },
    });
  }
}

async function upsertDictionaries() {
  for (const category of dictionarySeeds) {
    const savedCategory = await prisma.dictionaryCategory.upsert({
      where: { key: category.key },
      update: {
        name: category.name,
        description: category.description,
      },
      create: {
        key: category.key,
        name: category.name,
        description: category.description,
      },
    });

    for (const [index, item] of category.items.entries()) {
      await prisma.dictionaryItem.upsert({
        where: {
          categoryId_value: {
            categoryId: savedCategory.id,
            value: item.value,
          },
        },
        update: {
          label: item.label,
          color: item.color,
          sortOrder: index,
        },
        create: {
          categoryId: savedCategory.id,
          label: item.label,
          value: item.value,
          color: item.color,
          sortOrder: index,
        },
      });
    }
  }
}

async function upsertUsers() {
  const passwordHash = await bcrypt.hash(defaultPassword, 10);
  const roles = await prisma.role.findMany();
  const roleMap = Object.fromEntries(roles.map((role) => [role.key, role.id]));

  const users = [
    { name: "系统超级管理员", email: "admin@qingbei.local", roleKey: RoleKey.SUPER_ADMIN },
    { name: "审核管理员", email: "review@qingbei.local", roleKey: RoleKey.REVIEW_ADMIN },
    { name: "华北调研员", email: "editor@qingbei.local", roleKey: RoleKey.RESEARCH_EDITOR },
    { name: "只读查看者", email: "viewer@qingbei.local", roleKey: RoleKey.VIEWER },
  ];

  for (const user of users) {
    await prisma.user.upsert({
      where: { email: user.email },
      update: {
        name: user.name,
        roleId: roleMap[user.roleKey],
        passwordHash,
        isActive: true,
      },
      create: {
        name: user.name,
        email: user.email,
        roleId: roleMap[user.roleKey],
        passwordHash,
        isActive: true,
      },
    });
  }
}

async function upsertTags() {
  for (const tag of schoolTagSeeds) {
    await prisma.schoolTag.upsert({
      where: { slug: slugify(tag) },
      update: {
        name: tag,
        category: "学校专题标签",
      },
      create: {
        name: tag,
        slug: slugify(tag),
        category: "学校专题标签",
        description: "用于专题展示和专题筛选的学校标签。",
      },
    });
  }
}

async function upsertSchools() {
  for (const school of seedSchools) {
    await prisma.school.upsert({
      where: { schoolName: school.schoolName },
      update: {
        city: school.city,
        province: school.province,
        level: school.level,
        department: school.department,
        officialSite: school.officialSite,
        trainingFeature: school.trainingFeature,
        enrollmentStartYear: 2020,
        hasBookSystem: school.hasBookSystem ?? false,
        hasMentorSystem: school.hasMentorSystem ?? false,
        hasBenboLink: school.hasBenboLink ?? false,
      },
      create: {
        schoolName: school.schoolName,
        city: school.city,
        province: school.province,
        level: school.level,
        department: school.department,
        officialSite: school.officialSite,
        strongBaseSite: school.officialSite,
        trainingFeature: school.trainingFeature,
        enrollmentStartYear: 2020,
        hasBookSystem: school.hasBookSystem ?? false,
        hasMentorSystem: school.hasMentorSystem ?? false,
        hasBenboLink: school.hasBenboLink ?? false,
        note: "已预置基础骨架，待调研团队补充细节字段。",
      },
    });
  }
}

async function seedAssignments() {
  const editor = await prisma.user.findUnique({ where: { email: "editor@qingbei.local" } });
  if (!editor) {
    return;
  }

  const assignedNames = ["北京大学", "清华大学", "中国人民大学", "北京航空航天大学", "北京理工大学"];
  const schools = await prisma.school.findMany({
    where: { schoolName: { in: assignedNames } },
  });

  for (const school of schools) {
    await prisma.schoolAssignment.upsert({
      where: {
        schoolId_userId: {
          schoolId: school.id,
          userId: editor.id,
        },
      },
      update: {
        note: "默认分配给演示调研员。",
      },
      create: {
        schoolId: school.id,
        userId: editor.id,
        note: "默认分配给演示调研员。",
      },
    });
  }
}

async function seedCompletenessAndSummaries() {
  const reviewer = await prisma.user.findUnique({ where: { email: "review@qingbei.local" } });
  const schools = await prisma.school.findMany();
  const sampleCompleteMap = new Map<string, string[]>([
    ["北京大学", ["基础信息", "招生专业", "校测安排", "报名与录取流程", "信息来源汇总"]],
    ["清华大学", ["基础信息", "招生专业", "招生计划", "校测安排", "考试科目", "信息来源汇总"]],
    ["复旦大学", ["基础信息", "招生专业", "考试科目", "分数线", "政策变化"]],
    ["浙江大学", ["基础信息", "招生计划", "校测安排", "报考建议与风险提示"]],
  ]);

  for (const school of schools) {
    const completedModules = sampleCompleteMap.get(school.schoolName) ?? [];

    for (const moduleName of completenessModules) {
      const isCompleted = completedModules.includes(moduleName);
      await prisma.schoolCompleteness.upsert({
        where: {
          id: `${school.id}-${moduleName}-2025`,
        },
        update: {},
        create: {
          id: `${school.id}-${moduleName}-2025`,
          schoolId: school.id,
          year: 2025,
          moduleName,
          isCompleted,
          missingCount: isCompleted ? 0 : 3,
          missingFields: isCompleted
            ? []
            : ["来源链接", "备注说明", "年度变化说明"],
          note: isCompleted ? "已建立基础档案。" : "待调研员补齐核心字段与来源。",
          checkedById: reviewer?.id,
          checkedAt: new Date(),
        },
      });
    }

    await prisma.schoolYearSummary.upsert({
      where: {
        schoolId_year: {
          schoolId: school.id,
          year: 2025,
        },
      },
      update: {
        summary: `${school.schoolName} 已建立 2025 年强基计划摘要骨架，待补充招生政策、校测安排与分数线细节。`,
        changesSummary: "本摘要为初始化骨架，后续请结合年度招生简章、报名通知和录取规则继续补全。",
        riskSummary: "当前存在字段缺失，使用前请先核对来源有效性与年份一致性。",
        adviceSummary: "建议优先录入招生专业、校测安排、分数线和政策变化模块。",
      },
      create: {
        schoolId: school.id,
        year: 2025,
        summary: `${school.schoolName} 已建立 2025 年强基计划摘要骨架，待补充招生政策、校测安排与分数线细节。`,
        changesSummary: "本摘要为初始化骨架，后续请结合年度招生简章、报名通知和录取规则继续补全。",
        riskSummary: "当前存在字段缺失，使用前请先核对来源有效性与年份一致性。",
        adviceSummary: "建议优先录入招生专业、校测安排、分数线和政策变化模块。",
      },
    });
  }
}

async function seedTagsForSampleSchools() {
  const relations = [
    { schoolName: "北京大学", tags: ["出分后校测", "仅面试", "难度最高", "有分数线"] },
    { schoolName: "清华大学", tags: ["出分后校测", "仅面试", "难度最高", "有分数线"] },
    { schoolName: "复旦大学", tags: ["复交南模式", "笔试+面试", "加权入围", "有真题"] },
    { schoolName: "上海交通大学", tags: ["复交南模式", "笔试+面试", "加权入围", "有分数线"] },
    { schoolName: "北京航空航天大学", tags: ["出分前校测", "笔试+面试", "有真题"] },
    { schoolName: "浙江大学", tags: ["笔试+面试", "适合短训", "有分数线"] },
  ];

  for (const relation of relations) {
    const school = await prisma.school.findUnique({ where: { schoolName: relation.schoolName } });
    if (!school) {
      continue;
    }

    for (const tagName of relation.tags) {
      const tag = await prisma.schoolTag.findUnique({ where: { slug: slugify(tagName) } });
      if (!tag) {
        continue;
      }

      await prisma.schoolTagRelation.upsert({
        where: {
          schoolId_tagId: {
            schoolId: school.id,
            tagId: tag.id,
          },
        },
        update: {
          note: "初始化示例标签，实际归类请结合当年简章进一步核验。",
        },
        create: {
          schoolId: school.id,
          tagId: tag.id,
          note: "初始化示例标签，实际归类请结合当年简章进一步核验。",
        },
      });
    }
  }
}

async function seedSourcesAndBusinessData() {
  const admin = await prisma.user.findUnique({ where: { email: "admin@qingbei.local" } });
  const reviewer = await prisma.user.findUnique({ where: { email: "review@qingbei.local" } });
  const editor = await prisma.user.findUnique({ where: { email: "editor@qingbei.local" } });

  if (!admin || !reviewer || !editor) {
    return;
  }

  const sampleSources = [
    {
      title: "北京大学 2025 年强基计划招生简章",
      url: "https://www.pku.edu.cn",
      sourceType: "官方招生网",
      reliabilityLevel: "高",
      publisher: "北京大学",
      accessStatus: SourceAccessStatus.ACCESSIBLE,
    },
    {
      title: "清华大学本科招生网",
      url: "https://www.tsinghua.edu.cn",
      sourceType: "高校本科招生网",
      reliabilityLevel: "高",
      publisher: "清华大学",
      accessStatus: SourceAccessStatus.ACCESSIBLE,
    },
    {
      title: "复旦大学招生网",
      url: "https://www.fudan.edu.cn",
      sourceType: "官方招生网",
      reliabilityLevel: "高",
      publisher: "复旦大学",
      accessStatus: SourceAccessStatus.ACCESSIBLE,
    },
    {
      title: "阳光高考强基计划专题",
      url: "https://gaokao.chsi.com.cn",
      sourceType: "阳光高考平台",
      reliabilityLevel: "高",
      publisher: "教育部阳光高考平台",
      accessStatus: SourceAccessStatus.ACCESSIBLE,
    },
    {
      title: "往年考生回忆整理样例",
      url: "https://example.com/question-recall",
      sourceType: "考生回忆",
      reliabilityLevel: "中",
      publisher: "内部整理",
      accessStatus: SourceAccessStatus.UNKNOWN,
    },
    {
      title: "失效来源演示样例",
      url: "https://example.com/broken-link-demo",
      sourceType: "其他",
      reliabilityLevel: "低",
      publisher: "历史记录",
      accessStatus: SourceAccessStatus.BROKEN,
    },
  ];

  for (const source of sampleSources) {
    await prisma.source.upsert({
      where: { url: source.url },
      update: {
        title: source.title,
        sourceType: source.sourceType,
        reliabilityLevel: source.reliabilityLevel,
        publisher: source.publisher,
        accessStatus: source.accessStatus,
        createdById: admin.id,
        publishDate: new Date("2025-04-10"),
      },
      create: {
        title: source.title,
        url: source.url,
        sourceType: source.sourceType,
        reliabilityLevel: source.reliabilityLevel,
        publisher: source.publisher,
        accessStatus: source.accessStatus,
        createdById: admin.id,
        publishDate: new Date("2025-04-10"),
        note: "初始化示例来源，可在来源管理页继续补充和校验。",
      },
    });
  }

  const schoolMap = Object.fromEntries((await prisma.school.findMany()).map((school) => [school.schoolName, school]));
  const sourceMap = Object.fromEntries((await prisma.source.findMany()).map((source) => [source.url, source]));

  const pku = schoolMap["北京大学"];
  const tsinghua = schoolMap["清华大学"];
  const fudan = schoolMap["复旦大学"];
  const zju = schoolMap["浙江大学"];

  if (!pku || !tsinghua || !fudan || !zju) {
    return;
  }

  if ((await prisma.major.count()) === 0) {
    await prisma.major.createMany({
      data: [
        {
          schoolId: pku.id,
          year: 2025,
          majorGroup: "理科基础组",
          majorName: "数学与应用数学",
          subjectRequirement: "首选物理，再选不限",
          isScience: true,
          trainingFeature: "数理核心课程强化，鼓励本科阶段进入科研训练。",
          remarks: "示例数据，可继续细化到专业方向。",
          sourceLink: sourceMap["https://www.pku.edu.cn"]?.url,
          workflowStatus: "已通过",
          createdById: editor.id,
          updatedById: reviewer.id,
        },
        {
          schoolId: pku.id,
          year: 2025,
          majorGroup: "理科基础组",
          majorName: "物理学",
          subjectRequirement: "首选物理，再选化学优先",
          isScience: true,
          trainingFeature: "强化物理竞赛和科研训练衔接。",
          sourceLink: sourceMap["https://www.pku.edu.cn"]?.url,
          workflowStatus: "待审核",
          createdById: editor.id,
        },
        {
          schoolId: tsinghua.id,
          year: 2025,
          majorGroup: "工科拔尖组",
          majorName: "化学",
          subjectRequirement: "首选物理，再选化学",
          isScience: true,
          trainingFeature: "书院培养与导师双轨协同。",
          sourceLink: sourceMap["https://www.tsinghua.edu.cn"]?.url,
          workflowStatus: "已通过",
          createdById: editor.id,
          updatedById: reviewer.id,
        },
        {
          schoolId: fudan.id,
          year: 2025,
          majorGroup: "复交南模式组",
          majorName: "基础医学",
          subjectRequirement: "首选物理，再选化学或生物",
          isScience: true,
          trainingFeature: "医学基础和科研训练并行。",
          sourceLink: sourceMap["https://www.fudan.edu.cn"]?.url,
          workflowStatus: "待审核",
          createdById: editor.id,
        },
      ],
    });
  }

  if ((await prisma.enrollmentPlan.count()) === 0) {
    await prisma.enrollmentPlan.createMany({
      data: [
        {
          schoolId: pku.id,
          year: 2025,
          majorGroup: "理科基础组",
          majorName: "数学与应用数学",
          province: "北京市",
          enrollmentCount: 12,
          notes: "示例计划数，仅作系统演示。",
          sourceLink: sourceMap["https://gaokao.chsi.com.cn"]?.url,
          dataStatus: "官方未明确，依据往年整理",
          workflowStatus: "待审核",
          createdById: editor.id,
        },
        {
          schoolId: tsinghua.id,
          year: 2025,
          majorGroup: "工科拔尖组",
          majorName: "化学",
          province: "北京市",
          enrollmentCount: 10,
          notes: "可继续拆分为分省招生计划。",
          sourceLink: sourceMap["https://www.tsinghua.edu.cn"]?.url,
          dataStatus: "官方已确认",
          workflowStatus: "已通过",
          createdById: editor.id,
          updatedById: reviewer.id,
        },
      ],
    });
  }

  if ((await prisma.examArrangement.count()) === 0) {
    await prisma.examArrangement.createMany({
      data: [
        {
          schoolId: pku.id,
          year: 2025,
          preOrPostScore: "出分后",
          examMode: "仅面试+体测",
          daysAfterGaokao: 18,
          notes: "示例：面试与体测集中安排。",
          sourceLink: sourceMap["https://www.pku.edu.cn"]?.url,
          workflowStatus: "已通过",
          createdById: editor.id,
          updatedById: reviewer.id,
        },
        {
          schoolId: zju.id,
          year: 2025,
          preOrPostScore: "出分前",
          examMode: "笔试+面试+体测",
          daysAfterGaokao: 7,
          notes: "示例：出分前完成初筛与校测。",
          sourceLink: sourceMap["https://gaokao.chsi.com.cn"]?.url,
          workflowStatus: "待审核",
          createdById: editor.id,
        },
      ],
    });
  }

  if ((await prisma.examSubject.count()) === 0) {
    await prisma.examSubject.createMany({
      data: [
        {
          schoolId: pku.id,
          year: 2025,
          majorGroup: "理科基础组",
          examStage: "面试",
          subject: "综合素质",
          contentScope: "基础学科潜质、科研兴趣、表达与逻辑能力。",
          questionTypes: "开放问答、情境追问",
          difficultyLevel: "高",
          sourceType: "考生回忆",
          sourceLink: sourceMap["https://example.com/question-recall"]?.url,
          workflowStatus: "待审核",
          createdById: editor.id,
        },
        {
          schoolId: fudan.id,
          year: 2025,
          majorGroup: "复交南模式组",
          examStage: "笔试",
          subject: "数学",
          contentScope: "函数、数列、解析几何、概率统计。",
          questionTypes: "选择、填空、解答",
          difficultyLevel: "高",
          sourceType: "培训机构整理",
          sourceLink: sourceMap["https://example.com/question-recall"]?.url,
          workflowStatus: "待审核",
          createdById: editor.id,
        },
      ],
    });
  }

  if ((await prisma.questionRecall.count()) === 0) {
    await prisma.questionRecall.createMany({
      data: [
        {
          schoolId: pku.id,
          year: 2025,
          subject: "综合素质",
          questionType: "开放问答",
          recalledQuestion: "请结合一个你主动探索的学术问题，说明你的研究路径与反思。",
          answer: "示例答案：强调研究兴趣、方法论和自我修正。",
          difficulty: "高",
          sourceType: "考生回忆",
          credibilityNote: "多名考生重复提及，建议继续交叉验证。",
          sourceLink: sourceMap["https://example.com/question-recall"]?.url,
          workflowStatus: "待审核",
          createdById: editor.id,
        },
      ],
    });
  }

  if ((await prisma.scoreLine.count()) === 0) {
    await prisma.scoreLine.createMany({
      data: [
        {
          schoolId: pku.id,
          year: 2024,
          province: "北京市",
          majorGroup: "理科基础组",
          lineType: "入围线",
          score: "679",
          scoreDescription: "示例数据，仅作录入界面与统计演示。",
          sourceLink: sourceMap["https://gaokao.chsi.com.cn"]?.url,
          dataStatus: "非官方经验信息，仅供参考",
          workflowStatus: "待审核",
          createdById: editor.id,
        },
        {
          schoolId: fudan.id,
          year: 2024,
          province: "上海市",
          majorGroup: "复交南模式组",
          lineType: "综合成绩线",
          score: "87.5",
          scoreDescription: "综合成绩口径示例。",
          sourceLink: sourceMap["https://www.fudan.edu.cn"]?.url,
          dataStatus: "官方未明确，依据往年整理",
          workflowStatus: "待审核",
          createdById: editor.id,
        },
      ],
    });
  }

  if ((await prisma.policyChange.count()) === 0) {
    await prisma.policyChange.createMany({
      data: [
        {
          schoolId: zju.id,
          year: 2025,
          changedItem: "入围规则",
          oldRule: "以高考成绩排序确定入围名单。",
          newRule: "新增单科成绩参考并优化综合排序。",
          impactAnalysis: "理科拔尖学生优势更明显，需关注单科波动风险。",
          sourceLink: sourceMap["https://gaokao.chsi.com.cn"]?.url,
          workflowStatus: "待审核",
          createdById: editor.id,
        },
      ],
    });
  }

  if ((await prisma.admissionProcess.count()) === 0) {
    await prisma.admissionProcess.createMany({
      data: [
        {
          schoolId: pku.id,
          year: 2025,
          registrationPlatform: "阳光高考强基计划报名系统",
          needPersonalStatement: true,
          needCompetitionAward: false,
          needQualityArchive: true,
          entryRule: "高考成绩入围后参加校测。",
          admissionFormula: "高考成绩 + 校测成绩 + 综合素质评价",
          gaokaoWeight: "85%",
          examWeight: "15%",
          hasSingleSubjectWeight: false,
          peTestRequired: true,
          peTestScoring: "合格性体测",
          sourceLink: sourceMap["https://gaokao.chsi.com.cn"]?.url,
          workflowStatus: "已通过",
          createdById: editor.id,
          updatedById: reviewer.id,
        },
      ],
    });
  }

  const pendingMajor = await prisma.major.findFirst({
    where: { workflowStatus: "待审核" },
    orderBy: { createdAt: "asc" },
  });

  if (pendingMajor) {
    const existingReview = await prisma.reviewRecord.findFirst({
      where: {
        moduleType: "majors",
        recordId: pendingMajor.id,
      },
    });

    if (!existingReview) {
      await prisma.reviewRecord.create({
        data: {
          moduleType: "majors",
          recordId: pendingMajor.id,
          reviewStatus: ReviewStatus.PENDING,
          reviewNote: "待审核管理员补充来源校验。",
          reviewerId: reviewer.id,
        },
      });
    }

      await prisma.changeLog.create({
        data: {
          moduleType: "majors",
          recordId: pendingMajor.id,
          actionType: ChangeActionType.CREATE,
          afterData: {
            majorName: pendingMajor.majorName,
            schoolId: pendingMajor.schoolId,
            year: pendingMajor.year,
          workflowStatus: pendingMajor.workflowStatus,
        },
        operatorId: editor.id,
        operatorName: editor.name,
      },
    });
  }

  const createdSources = await prisma.source.findMany({
    where: { url: { in: Object.keys(sourceMap) } },
  });

  for (const source of createdSources) {
    const school = [pku, tsinghua, fudan, zju].find((item) => item.officialSite === source.url) ?? pku;
    const exists = await prisma.sourceBinding.findFirst({
      where: {
        sourceId: source.id,
        schoolId: school.id,
        moduleType: "schools",
        recordId: school.id,
      },
    });

    if (!exists) {
      await prisma.sourceBinding.create({
        data: {
          sourceId: source.id,
          schoolId: school.id,
          moduleType: "schools",
          recordId: school.id,
          year: 2025,
          note: "初始化绑定，用于来源管理页展示。",
        },
      });
    }
  }
}

async function seedProducts() {
  for (const productSeed of productSeeds) {
    const product = await prisma.product.upsert({
      where: {
        productName_academicYear: {
          productName: productSeed.productName,
          academicYear: productSeed.academicYear,
        },
      },
      update: {
        positioning: productSeed.positioning,
        targetAudience: productSeed.targetAudience,
        pricingNotes: productSeed.pricingNotes,
        status: "草稿",
        note: "初始化骨架，待补充课程详情、收费方案与案例。",
      },
      create: {
        productName: productSeed.productName,
        academicYear: productSeed.academicYear,
        positioning: productSeed.positioning,
        targetAudience: productSeed.targetAudience,
        pricingNotes: productSeed.pricingNotes,
        status: "草稿",
        note: "初始化骨架，待补充课程详情、收费方案与案例。",
      },
    });

    for (const [index, sectionName] of productSeed.sections.entries()) {
      await prisma.productSection.upsert({
        where: {
          productId_sectionKey: {
            productId: product.id,
            sectionKey: slugify(sectionName),
          },
        },
        update: {
          sectionName,
          content: `## ${sectionName}\n\n待补充 ${productSeed.productName} 的「${sectionName}」内容。`,
          sortOrder: index,
        },
        create: {
          productId: product.id,
          sectionKey: slugify(sectionName),
          sectionName,
          content: `## ${sectionName}\n\n待补充 ${productSeed.productName} 的「${sectionName}」内容。`,
          sortOrder: index,
        },
      });
    }
  }
}

async function main() {
  await upsertRoles();
  await upsertDictionaries();
  await upsertUsers();
  await upsertTags();
  await upsertSchools();
  await seedAssignments();
  await seedCompletenessAndSummaries();
  await seedTagsForSampleSchools();
  await seedSourcesAndBusinessData();
  await seedProducts();
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
