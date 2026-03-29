export type SeedSchool = {
  schoolName: string;
  province: string;
  city: string;
  level: string;
  department: string;
  officialSite?: string;
  trainingFeature: string;
  hasBookSystem?: boolean;
  hasMentorSystem?: boolean;
  hasBenboLink?: boolean;
};

export const seedRoles = [
  {
    key: "SUPER_ADMIN",
    name: "超级管理员",
    description: "管理用户、权限、字典项、所有数据与审核流。",
    permissions: [
      "users.manage",
      "roles.manage",
      "schools.manage",
      "sources.manage",
      "reviews.manage",
      "logs.view",
      "dictionary.manage",
      "exports.manage",
    ],
  },
  {
    key: "REVIEW_ADMIN",
    name: "审核管理员",
    description: "负责内容审核、状态流转、来源校验与历史追踪。",
    permissions: [
      "schools.read",
      "schools.review",
      "sources.read",
      "sources.manage",
      "reviews.manage",
      "logs.view",
      "exports.manage",
    ],
  },
  {
    key: "RESEARCH_EDITOR",
    name: "调研录入员",
    description: "负责录入、补充、更新自己负责学校的数据并提交审核。",
    permissions: [
      "schools.read",
      "schools.create",
      "schools.edit.assigned",
      "sources.create",
      "sources.read",
      "exports.read",
    ],
  },
  {
    key: "VIEWER",
    name: "只读查看者",
    description: "登录后仅可查看仪表盘、学校详情、专题分类与资料库。",
    permissions: ["schools.read", "sources.read", "products.read", "exports.read"],
  },
] as const;

export const dictionarySeeds = [
  {
    key: "data_status",
    name: "数据状态",
    description: "描述数据来源可靠度和确认状态。",
    items: [
      { label: "官方已确认", value: "官方已确认", color: "emerald" },
      { label: "官方未明确，依据往年整理", value: "官方未明确，依据往年整理", color: "amber" },
      { label: "非官方经验信息，仅供参考", value: "非官方经验信息，仅供参考", color: "violet" },
      { label: "暂未检索到可靠来源", value: "暂未检索到可靠来源", color: "rose" },
    ],
  },
  {
    key: "score_line_type",
    name: "分数线类型",
    description: "用于区分不同口径的分数线。",
    items: [
      { label: "入围线", value: "入围线", color: "indigo" },
      { label: "录取线", value: "录取线", color: "emerald" },
      { label: "综合成绩线", value: "综合成绩线", color: "amber" },
      { label: "破格线", value: "破格线", color: "rose" },
    ],
  },
  {
    key: "source_type",
    name: "来源类型",
    description: "来源网站和材料的类别。",
    items: [
      { label: "官方招生网", value: "官方招生网", color: "emerald" },
      { label: "阳光高考平台", value: "阳光高考平台", color: "blue" },
      { label: "高校本科招生网", value: "高校本科招生网", color: "cyan" },
      { label: "教育部", value: "教育部", color: "indigo" },
      { label: "自主选拔在线", value: "自主选拔在线", color: "amber" },
      { label: "考生回忆", value: "考生回忆", color: "violet" },
      { label: "培训机构整理", value: "培训机构整理", color: "rose" },
      { label: "其他", value: "其他", color: "slate" },
    ],
  },
  {
    key: "reliability_level",
    name: "可靠性等级",
    description: "内部研判来源可信度。",
    items: [
      { label: "高", value: "高", color: "emerald" },
      { label: "中", value: "中", color: "amber" },
      { label: "低", value: "低", color: "rose" },
    ],
  },
  {
    key: "exam_mode",
    name: "考核形式",
    description: "统一考试模式配置。",
    items: [
      { label: "笔试+面试+体测", value: "笔试+面试+体测", color: "indigo" },
      { label: "仅面试+体测", value: "仅面试+体测", color: "amber" },
      { label: "综合能力测试+体测", value: "综合能力测试+体测", color: "violet" },
      { label: "初试+复试+体测", value: "初试+复试+体测", color: "rose" },
    ],
  },
  {
    key: "score_release_type",
    name: "出分类型",
    description: "校测安排发生在高考出分前后。",
    items: [
      { label: "出分前", value: "出分前", color: "amber" },
      { label: "出分后", value: "出分后", color: "cyan" },
    ],
  },
] as const;

export const schoolTagSeeds = [
  "出分前校测",
  "出分后校测",
  "仅面试",
  "笔试+面试",
  "复交南模式",
  "适合短训",
  "难度最高",
  "有真题",
  "有分数线",
  "加权入围",
  "小破格",
  "金牌破格",
] as const;

export const completenessModules = [
  "基础信息",
  "招生专业",
  "招生计划",
  "校测安排",
  "考试科目",
  "真题回忆",
  "分数线",
  "政策变化",
  "报名与录取流程",
  "信息来源汇总",
  "报考建议与风险提示",
  "附件/补充资料",
] as const;

export const seedSchools: SeedSchool[] = [
  { schoolName: "北京大学", province: "北京市", city: "北京", level: "985 / 双一流", department: "教育部", officialSite: "https://www.pku.edu.cn", trainingFeature: "基础学科研究型培养，注重通识与科研贯通。", hasBookSystem: true, hasMentorSystem: true, hasBenboLink: true },
  { schoolName: "清华大学", province: "北京市", city: "北京", level: "985 / 双一流", department: "教育部", officialSite: "https://www.tsinghua.edu.cn", trainingFeature: "学科交叉和拔尖人才培养强，强调书院与科研平台联动。", hasBookSystem: true, hasMentorSystem: true, hasBenboLink: true },
  { schoolName: "中国人民大学", province: "北京市", city: "北京", level: "985 / 双一流", department: "教育部", officialSite: "https://www.ruc.edu.cn", trainingFeature: "基础文理兼具，社科优势明显。 ", hasMentorSystem: true },
  { schoolName: "北京航空航天大学", province: "北京市", city: "北京", level: "985 / 双一流", department: "工业和信息化部", officialSite: "https://www.buaa.edu.cn", trainingFeature: "理工基础扎实，工程导向鲜明。" },
  { schoolName: "北京理工大学", province: "北京市", city: "北京", level: "985 / 双一流", department: "工业和信息化部", officialSite: "https://www.bit.edu.cn", trainingFeature: "理工科强，强调国防与工程创新。" },
  { schoolName: "中国农业大学", province: "北京市", city: "北京", level: "985 / 双一流", department: "教育部", officialSite: "https://www.cau.edu.cn", trainingFeature: "生物、农学与基础理科融合培养。", hasMentorSystem: true },
  { schoolName: "北京师范大学", province: "北京市", city: "北京", level: "985 / 双一流", department: "教育部", officialSite: "https://www.bnu.edu.cn", trainingFeature: "数学、物理、化学等基础学科培养体系成熟。 " },
  { schoolName: "中央民族大学", province: "北京市", city: "北京", level: "985 / 双一流", department: "国家民委", officialSite: "https://www.muc.edu.cn", trainingFeature: "民族学科特色鲜明，基础学科布局持续完善。" },
  { schoolName: "南开大学", province: "天津市", city: "天津", level: "985 / 双一流", department: "教育部", officialSite: "https://www.nankai.edu.cn", trainingFeature: "理科基础强，数理化与经管并重。" },
  { schoolName: "天津大学", province: "天津市", city: "天津", level: "985 / 双一流", department: "教育部", officialSite: "https://www.tju.edu.cn", trainingFeature: "工科底色明显，基础学科培养与工程实践结合。" },
  { schoolName: "大连理工大学", province: "辽宁省", city: "大连", level: "985 / 双一流", department: "教育部", officialSite: "https://www.dlut.edu.cn", trainingFeature: "理工并举，注重数理基础与工程转化。" },
  { schoolName: "东北大学", province: "辽宁省", city: "沈阳", level: "985 / 双一流", department: "教育部", officialSite: "https://www.neu.edu.cn", trainingFeature: "2022 年起纳入强基计划，适合作为新增样本重点维护。 " },
  { schoolName: "吉林大学", province: "吉林省", city: "长春", level: "985 / 双一流", department: "教育部", officialSite: "https://www.jlu.edu.cn", trainingFeature: "学科门类广，适合沉淀多省份分数线和专业组数据。" },
  { schoolName: "哈尔滨工业大学", province: "黑龙江省", city: "哈尔滨", level: "985 / 双一流", department: "工业和信息化部", officialSite: "https://www.hit.edu.cn", trainingFeature: "理工科强，重视拔尖创新与工程科研协同。" },
  { schoolName: "复旦大学", province: "上海市", city: "上海", level: "985 / 双一流", department: "教育部", officialSite: "https://www.fudan.edu.cn", trainingFeature: "文理医综合强，校测规则和综合评价信息密度高。" },
  { schoolName: "同济大学", province: "上海市", city: "上海", level: "985 / 双一流", department: "教育部", officialSite: "https://www.tongji.edu.cn", trainingFeature: "理工基础与人才培养方案稳健，适合做年度对比。" },
  { schoolName: "上海交通大学", province: "上海市", city: "上海", level: "985 / 双一流", department: "教育部", officialSite: "https://www.sjtu.edu.cn", trainingFeature: "理工医综合强，书院体系和导师资源突出。", hasBookSystem: true, hasMentorSystem: true },
  { schoolName: "华东师范大学", province: "上海市", city: "上海", level: "985 / 双一流", department: "教育部", officialSite: "https://www.ecnu.edu.cn", trainingFeature: "基础理科和师范特色并行，适合做政策变化跟踪。" },
  { schoolName: "南京大学", province: "江苏省", city: "南京", level: "985 / 双一流", department: "教育部", officialSite: "https://www.nju.edu.cn", trainingFeature: "基础学科实力强，适合作为高难度样本重点维护。" },
  { schoolName: "东南大学", province: "江苏省", city: "南京", level: "985 / 双一流", department: "教育部", officialSite: "https://www.seu.edu.cn", trainingFeature: "工科传统深厚，强基信息结构化程度高。" },
  { schoolName: "浙江大学", province: "浙江省", city: "杭州", level: "985 / 双一流", department: "教育部", officialSite: "https://www.zju.edu.cn", trainingFeature: "综合性强，适合建设多模块联动档案。" },
  { schoolName: "中国科学技术大学", province: "安徽省", city: "合肥", level: "985 / 双一流", department: "中国科学院", officialSite: "https://www.ustc.edu.cn", trainingFeature: "拔尖人才培养体系成熟，信息密度高。", hasMentorSystem: true },
  { schoolName: "厦门大学", province: "福建省", city: "厦门", level: "985 / 双一流", department: "教育部", officialSite: "https://www.xmu.edu.cn", trainingFeature: "文理兼备，适合整理南方区域学校专题。" },
  { schoolName: "山东大学", province: "山东省", city: "济南", level: "985 / 双一流", department: "教育部", officialSite: "https://www.sdu.edu.cn", trainingFeature: "省份投放广，适合分省分数线维护。" },
  { schoolName: "中国海洋大学", province: "山东省", city: "青岛", level: "985 / 双一流", department: "教育部", officialSite: "https://www.ouc.edu.cn", trainingFeature: "专业方向特色鲜明，适合做校测与专业组联动。" },
  { schoolName: "武汉大学", province: "湖北省", city: "武汉", level: "985 / 双一流", department: "教育部", officialSite: "https://www.whu.edu.cn", trainingFeature: "综合性强，政策变化和年度摘要价值高。" },
  { schoolName: "华中科技大学", province: "湖北省", city: "武汉", level: "985 / 双一流", department: "教育部", officialSite: "https://www.hust.edu.cn", trainingFeature: "理工医综合强，适合作为理工高热学校样本。" },
  { schoolName: "湖南大学", province: "湖南省", city: "长沙", level: "985 / 双一流", department: "教育部", officialSite: "https://www.hnu.edu.cn", trainingFeature: "2022 年起纳入强基计划，便于展示新增高校维护流程。" },
  { schoolName: "中南大学", province: "湖南省", city: "长沙", level: "985 / 双一流", department: "教育部", officialSite: "https://www.csu.edu.cn", trainingFeature: "综合理工强，适合作为多模块完整档案示例。" },
  { schoolName: "国防科技大学", province: "湖南省", city: "长沙", level: "985 / 双一流", department: "中央军委", officialSite: "https://www.nudt.edu.cn", trainingFeature: "特殊办学背景，适合展示政策备注与来源管理。" },
  { schoolName: "中山大学", province: "广东省", city: "广州", level: "985 / 双一流", department: "教育部", officialSite: "https://www.sysu.edu.cn", trainingFeature: "综合性强，适合作为华南区域专题样本。" },
  { schoolName: "华南理工大学", province: "广东省", city: "广州", level: "985 / 双一流", department: "教育部", officialSite: "https://www.scut.edu.cn", trainingFeature: "理工特色鲜明，适合做年度考试科目总览。" },
  { schoolName: "四川大学", province: "四川省", city: "成都", level: "985 / 双一流", department: "教育部", officialSite: "https://www.scu.edu.cn", trainingFeature: "综合性强，招生模块较多。" },
  { schoolName: "重庆大学", province: "重庆市", city: "重庆", level: "985 / 双一流", department: "教育部", officialSite: "https://www.cqu.edu.cn", trainingFeature: "区域代表性强，适合作为专题分类页面示例。" },
  { schoolName: "电子科技大学", province: "四川省", city: "成都", level: "985 / 双一流", department: "教育部", officialSite: "https://www.uestc.edu.cn", trainingFeature: "理工科集中，适合展示理工方向专业组整理。" },
  { schoolName: "西安交通大学", province: "陕西省", city: "西安", level: "985 / 双一流", department: "教育部", officialSite: "https://www.xjtu.edu.cn", trainingFeature: "数理基础强，适合做高风险字段提醒样本。" },
  { schoolName: "西北工业大学", province: "陕西省", city: "西安", level: "985 / 双一流", department: "工业和信息化部", officialSite: "https://www.nwpu.edu.cn", trainingFeature: "工科特色显著，适合作为考试科目和校测流程案例。" },
  { schoolName: "兰州大学", province: "甘肃省", city: "兰州", level: "985 / 双一流", department: "教育部", officialSite: "https://www.lzu.edu.cn", trainingFeature: "区域样本代表性高，适合作为西北区域汇总案例。" },
  { schoolName: "西北农林科技大学", province: "陕西省", city: "咸阳", level: "985 / 双一流", department: "教育部", officialSite: "https://www.nwafu.edu.cn", trainingFeature: "2022 年起纳入强基计划，适合作为新增学校骨架。" },
];

export const productSeeds = [
  {
    productName: "清北寒假营·强基班",
    academicYear: "2026 寒假",
    positioning: "面向强基计划核心学生的寒假集训项目。",
    targetAudience: "高一至高三、目标强基计划与名校拔尖培养路径学生。",
    pricingNotes: "预留双方案收费字段，支持后续细化。",
    sections: [
      "项目定位",
      "宣发展示图占位",
      "课程体系",
      "日程安排",
      "收费方案A",
      "收费方案B",
      "适用对象",
      "费用构成",
      "教学与学术支持",
      "餐饮安排",
      "住宿标准",
      "管理规范",
      "特别说明",
    ],
  },
  {
    productName: "清北寒假营·提分班",
    academicYear: "2026 寒假",
    positioning: "面向阶段提分和名校冲刺的寒假短训项目。",
    targetAudience: "希望提升文化课成绩并同步了解强基路径的学生。",
    pricingNotes: "支持班型差异化收费。",
    sections: [
      "项目定位",
      "宣发展示图占位",
      "课程体系",
      "日程安排",
      "收费方案A",
      "收费方案B",
      "适用对象",
      "费用构成",
      "教学与学术支持",
      "餐饮安排",
      "住宿标准",
      "管理规范",
      "特别说明",
    ],
  },
  {
    productName: "逐梦清北·一对一课程项目",
    academicYear: "2026 全年",
    positioning: "面向长期规划、学科提升与升学策略协同的一对一定制课程。",
    targetAudience: "需要定制化学业提升与升学规划方案的学生与家庭。",
    pricingNotes: "支持课时包和全年规划方案。",
    sections: [
      "项目定位",
      "团队背景",
      "项目服务范围",
      "授课形态",
      "覆盖范围",
      "课程规划",
      "阶段目标",
      "关键交付",
      "计费标准",
      "50课时方案",
      "年度规划方案",
      "费用包含",
      "课程模块设计",
      "数学模块",
      "物理模块",
      "化学模块",
      "语文模块",
      "历史模块",
      "政治哲学模块",
      "综合素质与专项模块",
      "师资力量",
      "案例模块",
    ],
  },
] as const;

export const dashboardNotices = [
  "所有模块均支持审核状态、来源关联、修改记录与导出。",
  "学校详情支持按基础信息、专业、计划、校测、真题、分数线、政策与流程分 Tab 查看。",
  "系统默认预置 39 所高校骨架与 3 个课程产品骨架，便于二次扩展。",
] as const;

