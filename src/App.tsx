import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  BarChart3,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  FileText,
  Heart,
  Home,
  MessageCircle,
  Pencil,
  Plus,
  RefreshCcw,
  Save,
  Search,
  Sparkles,
  Table2,
  Timer,
  Trash2,
  X,
} from "lucide-react";

type PageKey =
  | "home"
  | "resume"
  | "assessment"
  | "report"
  | "difficulty"
  | "today"
  | "plan"
  | "records"
  | "expression";

type ResumeInputMode = "paste" | "modules" | "skip";
type TaskAnswer = "A" | "B" | "C" | "D" | "E" | "F";
type Acceptance = "accept" | "hard" | "reject";

type UserProfile = {
  status?: string;
  inputMode?: ResumeInputMode;
  name: string;
  school: string;
  major: string;
  graduationDate: string;
  targetCity: string;
  jobIntention: string;
  resumeText: string;
  education: string;
  schoolExperience: string;
  skills: string;
  selfEvaluation: string;
  interviewExperience: string;
  currentConfusion: string;
};

type Direction = {
  name: string;
  why: string;
  keywords: string[];
  resumeFocus: string[];
  tags: string[];
};

type AssessmentResult = {
  taskPreferenceAnswers: TaskAnswer[];
  jobReadinessAnswers: Record<string, Acceptance>;
  difficulties: string[];
  preparationStatus: string[];
  dominantType: string;
  recommendedDirections: Direction[];
  resumeSuggestions: string[];
  todayTask: TodayTask;
  selectedHardStep?: string;
  hardStepAdvice?: string;
};

type JobRecord = {
  id: string;
  company: string;
  position: string;
  platform: string;
  applyDate: string;
  status: string;
  nextStep: string;
  note: string;
};

type DailyPlan = {
  day: number;
  title: string;
  task: string;
  completionCriteria: string;
  encouragement: string;
  completed: boolean;
};

type TodayTask = {
  goal: string;
  steps: string[];
  criteria: string;
  duration: string;
  completed?: boolean;
};

type ExpressionAnswers = {
  workType: string;
  biggestProblem: string;
  noInternshipAnswer: string;
};

const profileInitial: UserProfile = {
  status: "",
  inputMode: "paste",
  name: "",
  school: "",
  major: "",
  graduationDate: "",
  targetCity: "",
  jobIntention: "",
  resumeText: "",
  education: "",
  schoolExperience: "",
  skills: "",
  selfEvaluation: "",
  interviewExperience: "",
  currentConfusion: "",
};

const taskTypes: Record<
  TaskAnswer,
  {
    label: string;
    roles: string[];
    environment: string;
    strength: string;
    risk: string;
    focus: string;
  }
> = {
  A: {
    label: "人际服务型",
    roles: ["客服", "客户成功", "销售助理", "HR 助理", "用户运营助理"],
    environment: "有人带、有明确问题入口、需要适度沟通的岗位",
    strength: "你相对愿意通过沟通确认信息，适合从服务、协作和需求确认开始积累经验。",
    risk: "如果岗位过度依赖强销售或高压陌生开拓，短期内可能会放大焦虑。",
    focus: "先练习稳定表达、记录客户问题和复盘沟通结果。",
  },
  B: {
    label: "资料数据型",
    roles: ["行政助理", "数据文员", "运营助理", "电商运营助理"],
    environment: "规则清楚、信息量较多、需要细心整理的支持型岗位",
    strength: "你适合从资料整理、表格记录和信息归纳开始建立确定感。",
    risk: "如果长期只有重复录入，容易觉得成长感不足，需要同步学习岗位关键词。",
    focus: "把 Excel、资料整理、岗位记录表和信息归纳写进简历。",
  },
  C: {
    label: "流程执行型",
    roles: ["项目助理", "运营助理", "供应链助理", "门店运营助理"],
    environment: "有流程、有清单、有明确交付标准的执行岗位",
    strength: "你适合把复杂事情拆成步骤，按清单推进并跟进结果。",
    risk: "遇到不清楚的任务时，可能会因为怕做错而停住。",
    focus: "练习向上确认任务标准，并记录每次推进的结果。",
  },
  D: {
    label: "内容表达型",
    roles: ["新媒体助理", "内容运营助理", "文案助理"],
    environment: "需要整理信息、做 PPT、写基础文案或内容发布的岗位",
    strength: "你更容易通过文字、结构和表达把事情说清楚。",
    risk: "如果岗位要求马上产出成熟创意，可能会有压力。",
    focus: "把课堂汇报、小组作业、社团推文、PPT 或课程项目整理成作品描述。",
  },
  E: {
    label: "产品规则型",
    roles: ["产品助理", "测试助理", "平台运营", "实施助理"],
    environment: "需要理解规则、系统流程和产品逻辑的岗位",
    strength: "你愿意先学习规则再行动，适合从产品、平台和系统支持类任务开始。",
    risk: "如果一直停留在研究阶段，可能会拖延真正投递。",
    focus: "把你学会工具、理解流程、梳理规则的经历写成具体例子。",
  },
  F: {
    label: "现场运营型",
    roles: ["门店管培", "活动执行", "零售运营", "储备干部"],
    environment: "任务具体、反馈直接、需要现场观察和执行的岗位",
    strength: "你适合从真实场景里学习，边看边做，逐渐建立岗位感觉。",
    risk: "现场岗位节奏可能更碎，需要提前判断排班、培训和发展路径。",
    focus: "优先筛选接受应届生、有带教、职责清楚的门店或活动执行岗位。",
  },
};

const directionPool: Direction[] = [
  {
    name: "运营助理 / 电商运营助理",
    why: "这类岗位适合从资料整理、基础执行、平台操作和简单沟通开始，不要求你一开始就非常确定职业方向。",
    keywords: ["运营助理", "电商运营助理", "用户运营助理", "内容运营助理", "应届生运营", "初级运营"],
    resumeFocus: ["执行力", "资料整理", "学习能力", "基础沟通", "Office", "PPT", "Excel"],
    tags: ["A", "B", "C", "D", "E", "support", "system", "data"],
  },
  {
    name: "行政 / 人事助理",
    why: "如果你需要一个规则更清楚、进入门槛更温和的起点，行政和人事助理能帮助你先建立职场节奏。",
    keywords: ["行政助理", "人事助理", "HR助理", "招聘助理", "文员", "应届生行政"],
    resumeFocus: ["细心", "稳定", "信息整理", "沟通协调", "事务跟进"],
    tags: ["A", "B", "C", "support", "entry", "checked"],
  },
  {
    name: "门店管培 / 储备干部",
    why: "如果你能接受基础岗位和现场工作，可以通过门店或零售场景快速理解业务、客户和执行标准。",
    keywords: ["门店管培生", "储备干部", "零售管培生", "销售管培生", "店铺运营", "应届生管培"],
    resumeFocus: ["服务意识", "现场执行", "学习意愿", "沟通能力", "接受基础岗位"],
    tags: ["A", "F", "customer", "entry", "communication"],
  },
  {
    name: "客服 / 客户成功助理",
    why: "如果你不排斥客户问题，这类岗位能让你从问题记录、服务流程和沟通反馈开始积累经验。",
    keywords: ["客服专员", "客户成功", "售后客服", "在线客服", "客户服务", "应届生客服"],
    resumeFocus: ["耐心", "沟通", "问题记录", "服务意识", "情绪稳定"],
    tags: ["A", "customer", "communication", "support"],
  },
  {
    name: "项目助理 / 运营支持",
    why: "适合把任务拆开推进的人，重点是跟进事项、整理资料、确认进度和配合团队交付。",
    keywords: ["项目助理", "运营支持", "项目执行", "商务助理", "流程助理"],
    resumeFocus: ["任务跟进", "流程意识", "资料整理", "沟通协调"],
    tags: ["B", "C", "support", "process", "data"],
  },
  {
    name: "内容运营 / 新媒体助理",
    why: "如果你更愿意通过文字和内容表达开始，可以先找对经验要求不高的内容助理岗位。",
    keywords: ["内容运营助理", "新媒体助理", "文案助理", "公众号运营", "小红书运营助理"],
    resumeFocus: ["课堂汇报", "PPT", "文案整理", "资料归纳", "内容发布"],
    tags: ["D", "support", "content"],
  },
  {
    name: "产品助理 / 平台运营 / 实施助理",
    why: "如果你愿意学习系统和规则，可以尝试从产品支持、平台运营或实施助理进入业务流程。",
    keywords: ["产品助理", "平台运营", "测试助理", "实施助理", "系统运营助理"],
    resumeFocus: ["学习能力", "规则理解", "系统操作", "流程梳理", "问题记录"],
    tags: ["E", "system", "process", "support"],
  },
];

const statusButtons = [
  "我不知道自己适合什么",
  "我有简历，但不知道能投什么",
  "我知道要找工作，但不知道怎么开始",
  "我投过一些，但没有结果",
  "我现在很焦虑，不想面对",
];

const taskQuestions = [
  {
    title: "如果开始一份新工作，你更愿意先做哪类任务？",
    options: {
      A: "和别人沟通、确认信息",
      B: "整理资料、录入表格",
      C: "按流程完成固定任务",
      D: "写文字、整理内容",
      E: "了解产品、规则、系统",
      F: "做现场支持、执行安排",
    },
  },
  {
    title: "下面哪种工作你相对不排斥？",
    options: {
      A: "接待客户、回答问题",
      B: "检查数据、整理文件",
      C: "跟进任务进度",
      D: "做简单文案或内容编辑",
      E: "学习一个系统怎么操作",
      F: "到现场处理具体事情",
    },
  },
  {
    title: "如果有人给你一个明确任务，你更愿意做哪种？",
    options: {
      A: "联系几个人确认情况",
      B: "把信息整理成表格",
      C: "按步骤检查是否完成",
      D: "把内容做成 PPT",
      E: "研究规则后告诉别人怎么做",
      F: "去现场看实际情况",
    },
  },
  {
    title: "你觉得哪种任务最容易开始？",
    options: {
      A: "问别人问题，确认需求",
      B: "把零散信息整理清楚",
      C: "按清单一项项完成",
      D: "把内容表达得更清楚",
      E: "先学习规则，再开始做",
      F: "去现场看真实情况",
    },
  },
  {
    title: "如果工作中遇到不懂的事情，你更可能怎么做？",
    options: {
      A: "直接问别人确认",
      B: "查资料并整理记录",
      C: "找流程或模板照着做",
      D: "写下来再慢慢理清",
      E: "研究系统规则",
      F: "先观察别人怎么做",
    },
  },
] as const;

const readinessQuestions = [
  "每天主动和陌生人沟通",
  "工作内容重复，但规则清楚",
  "需要做表格和信息整理",
  "需要面对客户问题",
  "需要完成明确 KPI",
  "需要学习很多新系统",
  "需要经常被别人检查结果",
  "需要从基础岗位做起",
  "需要偶尔加班",
  "需要自己主动推进事情",
];

const difficultyOptions = [
  "我不知道自己适合什么",
  "我觉得自己没有优势",
  "我不知道该搜什么岗位",
  "我不知道简历怎么改",
  "我怕投了也没人要",
  "我怕面试被问住",
  "我不知道怎么和 HR 沟通",
  "我不知道哪些公司靠谱",
  "我怕第一份工作选错",
  "我觉得自己已经晚了",
  "我不想面对找工作这件事",
  "我不知道每天具体做什么",
];

const preparationOptions = [
  "我有一份简历",
  "我知道自己想投什么岗位",
  "我知道 3 个招聘平台",
  "我收藏过岗位",
  "我投递过岗位",
  "我收到过面试",
  "我参加过一面",
  "我参加过二面",
  "我被拒绝过",
  "我知道自己面试哪里不太好",
  "我有投递记录表",
  "我知道下一步该做什么",
];

const hardStepOptions = [
  "我还是不知道自己适不适合",
  "我不知道怎么改简历",
  "我不知道去哪里搜岗位",
  "我不知道怎么判断岗位好不好",
  "我怕投出去没有反馈",
  "我怕面试",
  "我觉得自己没有竞争力",
  "我觉得任务太多，不想开始",
  "我现在只想先做最简单的一步",
];

const hardStepAdvice: Record<string, string> = {
  "我还是不知道自己适不适合":
    "先不用判断适不适合。今天只测试 2 个方向，每个方向收藏 5 个岗位，看你更不排斥哪一类。",
  "我不知道怎么改简历": "今天不要重写整份简历，只改两个地方：求职意向和自我评价。",
  "我不知道去哪里搜岗位": "今天只打开一个平台，搜索一个关键词，例如：应届生 运营助理。",
  "我不知道怎么判断岗位好不好": "先看 3 点：是否接受应届生、岗位要求是否清楚、是否有培训或带教。",
  "我怕投出去没有反馈":
    "没有反馈是求职过程的正常部分，不代表你不行。今天目标不是收到回复，而是完成 5 次投递动作。",
  "我怕面试": "暂时不用系统准备面试。先准备 1 个问题：请你做一下自我介绍。",
  "我觉得自己没有竞争力": "先不要和别人比较。今天只从你的简历和测评结果里提取 3 个可以表达的关键词。",
  "我觉得任务太多，不想开始": "今天不需要投简历。只做一个动作：收藏 5 个岗位。",
  "我现在只想先做最简单的一步": "最简单的一步：打开招聘平台，搜索一个关键词，截图或记录 5 个岗位名称。",
};

const jobStatuses = ["已收藏", "已投递", "已沟通", "等待回复", "面试中", "未通过", "Offer", "暂不合适"];

const navItems: Array<{ key: PageKey; label: string; icon: typeof Home }> = [
  { key: "home", label: "首页", icon: Home },
  { key: "resume", label: "简历", icon: FileText },
  { key: "assessment", label: "测评", icon: ClipboardList },
  { key: "report", label: "报告", icon: BarChart3 },
  { key: "today", label: "今日任务", icon: CheckCircle2 },
  { key: "plan", label: "7天计划", icon: CalendarDays },
  { key: "records", label: "投递记录", icon: Table2 },
  { key: "expression", label: "自我表达", icon: MessageCircle },
];

const defaultPlan: DailyPlan[] = [
  {
    day: 1,
    title: "上传简历 + 完成站内测评",
    task: "补充简历内容，完成 4 个小测评。",
    completionCriteria: "生成求职起点报告。",
    encouragement: "先把情况摊开看清楚，这已经是在开始了。",
    completed: false,
  },
  {
    day: 2,
    title: "选择 2 个岗位方向",
    task: "从报告里挑 2 个不排斥的方向进行岗位浏览。",
    completionCriteria: "每个方向收藏 10 个岗位。",
    encouragement: "先测试方向，不急着定义一生。",
    completed: false,
  },
  {
    day: 3,
    title: "根据岗位要求修改简历",
    task: "对照岗位要求，调整求职意向、自我评价和经历表达。",
    completionCriteria: "生成 2 个简历版本。",
    encouragement: "简历不是一次写完的，是一轮轮变清楚的。",
    completed: false,
  },
  {
    day: 4,
    title: "第一次集中投递",
    task: "选择最匹配的岗位，完成第一轮小批量投递。",
    completionCriteria: "投递 5-10 个岗位。",
    encouragement: "今天的目标是完成动作，不是马上收到好消息。",
    completed: false,
  },
  {
    day: 5,
    title: "记录反馈和卡点",
    task: "整理投递后的反馈、聊天记录和自己最卡住的地方。",
    completionCriteria: "写出最难的 1-2 个问题。",
    encouragement: "卡点不是失败，它是在提醒下一步怎么调。",
    completed: false,
  },
  {
    day: 6,
    title: "调整关键词和简历",
    task: "根据反馈修改搜索关键词、简历标题和经历重点。",
    completionCriteria: "再投递 10 个岗位。",
    encouragement: "第二轮会比第一轮更有方向。",
    completed: false,
  },
  {
    day: 7,
    title: "复盘方向",
    task: "看哪些岗位你更愿意点开，哪些岗位明显不适合。",
    completionCriteria: "保留有效方向，删除不适合方向。",
    encouragement: "你不需要立刻确定完美答案，只要排除一些不适合。",
    completed: false,
  },
];

const expressionInitial: ExpressionAnswers = {
  workType: "",
  biggestProblem: "",
  noInternshipAnswer: "",
};

function useStoredState<T>(key: string, initialValue: T) {
  const [value, setValue] = useState<T>(() => {
    try {
      const saved = window.localStorage.getItem(key);
      return saved ? (JSON.parse(saved) as T) : initialValue;
    } catch {
      return initialValue;
    }
  });

  useEffect(() => {
    window.localStorage.setItem(key, JSON.stringify(value));
  }, [key, value]);

  return [value, setValue] as const;
}

function getDominantType(answers: TaskAnswer[]) {
  const score = answers.reduce<Record<TaskAnswer, number>>(
    (acc, answer) => {
      acc[answer] += 1;
      return acc;
    },
    { A: 0, B: 0, C: 0, D: 0, E: 0, F: 0 },
  );

  const best = (Object.keys(score) as TaskAnswer[]).sort((a, b) => score[b] - score[a])[0];
  return taskTypes[best].label;
}

function getDominantLetter(label: string): TaskAnswer {
  return (Object.keys(taskTypes) as TaskAnswer[]).find((key) => taskTypes[key].label === label) ?? "B";
}

function hasResume(profile: UserProfile) {
  return Boolean(
    profile.resumeText.trim() ||
      profile.name.trim() ||
      profile.school.trim() ||
      profile.major.trim() ||
      profile.education.trim() ||
      profile.schoolExperience.trim() ||
      profile.skills.trim() ||
      profile.selfEvaluation.trim(),
  );
}

function countAnswers(result: AssessmentResult | null, keys: string[], answer: Acceptance) {
  if (!result) return 0;
  return keys.filter((question) => result.jobReadinessAnswers[question] === answer).length;
}

function getRecommendedDirections(
  dominantLetter: TaskAnswer,
  readinessAnswers: Record<string, Acceptance>,
): Direction[] {
  const communicationRejects = [
    "每天主动和陌生人沟通",
    "需要面对客户问题",
    "需要完成明确 KPI",
  ].filter((item) => readinessAnswers[item] === "reject").length;
  const supportAccepts = [
    "工作内容重复，但规则清楚",
    "需要做表格和信息整理",
    "需要从基础岗位做起",
    "需要学习很多新系统",
  ].filter((item) => readinessAnswers[item] === "accept").length;
  const customerAccepts = ["每天主动和陌生人沟通", "需要面对客户问题"].filter(
    (item) => readinessAnswers[item] === "accept",
  ).length;

  const scored = directionPool.map((direction) => {
    let score = direction.tags.includes(dominantLetter) ? 8 : 0;
    if (supportAccepts >= 2 && direction.tags.includes("support")) score += 4;
    if (customerAccepts >= 2 && direction.tags.includes("customer")) score += 5;
    if (communicationRejects >= 2 && (direction.tags.includes("customer") || direction.name.includes("销售"))) {
      score -= 8;
    }
    if (readinessAnswers["需要做表格和信息整理"] === "accept" && direction.tags.includes("data")) score += 3;
    if (readinessAnswers["需要学习很多新系统"] === "accept" && direction.tags.includes("system")) score += 3;
    if (readinessAnswers["需要从基础岗位做起"] === "accept" && direction.tags.includes("entry")) score += 2;
    return { direction, score };
  });

  return scored
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map((item) => item.direction);
}

function buildResumeSuggestions(profile: UserProfile, directions: Direction[]) {
  const suggestions: string[] = [];
  const imported = hasResume(profile);
  const intent = profile.jobIntention.trim();
  const self = profile.selfEvaluation.trim();
  const combined = [
    profile.resumeText,
    profile.education,
    profile.schoolExperience,
    profile.skills,
    profile.selfEvaluation,
    profile.interviewExperience,
  ]
    .join("\n")
    .toLowerCase();

  if (!imported) {
    return [
      "你暂时还没有导入简历。本次建议会先基于测评生成，下一步补充简历后会更准确。",
      "今天可以先不写完整简历，只补 4 个信息：专业、目标城市、技能工具、目前最困惑的问题。",
      "建议先做两个简历方向：一个偏运营助理，一个偏行政/人事助理，后续再根据岗位反馈调整。",
    ];
  }

  if (!intent || ["都可以", "不限", "暂无", "不知道"].some((word) => intent.includes(word))) {
    suggestions.push("求职方向现在可能偏泛。建议先写成 1-2 个明确方向，例如：运营助理 / 行政助理。");
  } else {
    suggestions.push(`你的求职意向已经有一个入口：${intent}。建议投递时保留最匹配的 1 个方向。`);
  }

  if (self.length < 24 || ["认真", "负责", "学习能力强"].filter((word) => self.includes(word)).length >= 2) {
    suggestions.push("自我评价可以更具体一点。少写抽象性格，多写你能做什么、会什么工具、完成过什么任务。");
  } else {
    suggestions.push("自我评价已经有内容基础，可以再加入岗位关键词，让 HR 更快看到匹配点。");
  }

  if (!/(excel|ppt|word|office|数据|表格|运营|沟通|协调|文案|项目|客服|产品|测试)/i.test(combined)) {
    suggestions.push("简历里岗位关键词偏少。可以补充 Office、Excel、PPT、资料整理、沟通协调、任务跟进等词。");
  } else {
    suggestions.push("你已经有一些可迁移关键词，建议把它们放进经历标题或项目描述的开头。");
  }

  if (!/(课程|课堂|小组|毕业设计|项目|汇报|社团|比赛)/.test(combined)) {
    suggestions.push("如果实习不多，可以补充课堂汇报、小组作业、毕业设计、课程项目或社团经历。");
  }

  const names = directions.slice(0, 2).map((item) => item.name.split(" / ")[0]);
  suggestions.push(
    `你的简历可以先不要追求覆盖所有岗位。建议先做两个版本：${names.join("版和")}版，这样每次投递时更容易匹配岗位要求。`,
  );

  return suggestions;
}

function buildTodayTaskFromDirections(directions: Direction[]): TodayTask {
  const primary = directions[0] ?? directionPool[0];
  return {
    goal: `围绕「${primary.name}」找到 5 个你不排斥的岗位`,
    steps: [
      "打开 1 个招聘平台。",
      `搜索关键词：${primary.keywords[0]} 或 应届生 ${primary.keywords[0]}。`,
      "先不用投递，只看岗位职责和任职要求。",
      "收藏 5 个你不排斥的岗位。",
      "记录岗位名称、公司、城市和 2 条重复出现的要求。",
    ],
    criteria: "你记录了 5 个岗位，并圈出 2 个高频要求。",
    duration: "20 分钟",
    completed: false,
  };
}

function buildTodayTaskFromHardStep(hardStep: string, directions: Direction[]): TodayTask {
  const primary = directions[0] ?? directionPool[0];
  const keyword = primary.keywords[0] ?? "运营助理";
  const twoDirections = directions.slice(0, 2).map((item) => item.name.split(" / ")[0]);

  const taskMap: Record<string, TodayTask> = {
    "我还是不知道自己适不适合": {
      goal: "测试 2 个岗位方向，不急着做结论",
      steps: [
        `搜索方向一：${twoDirections[0] ?? "运营助理"}。`,
        `搜索方向二：${twoDirections[1] ?? "行政助理"}。`,
        "每个方向只收藏 5 个岗位。",
        "给每个岗位标记：想看 / 一般 / 不想看。",
        "看哪个方向的「想看」更多。",
      ],
      criteria: "你完成了 2 个方向各 5 个岗位的收藏和标记。",
      duration: "25 分钟",
    },
    "我不知道怎么改简历": {
      goal: "只修改简历里的两个位置",
      steps: [
        "打开现有简历。",
        `把求职意向改成：${primary.name}。`,
        `从这些词里挑 3 个写进自我评价：${primary.resumeFocus.slice(0, 5).join("、")}。`,
        "暂时不改其他部分。",
      ],
      criteria: "求职意向和自我评价已经更新。",
      duration: "15 分钟",
    },
    "我不知道去哪里搜岗位": {
      goal: "只打开一个平台，搜索一个关键词",
      steps: [
        "打开你最熟悉的 1 个招聘平台。",
        `搜索：应届生 ${keyword}。`,
        "不要切换平台，不要同时搜很多词。",
        "保存 5 个看起来职责清楚的岗位。",
      ],
      criteria: "你保存了 5 个岗位名称。",
      duration: "15 分钟",
    },
    "我不知道怎么判断岗位好不好": {
      goal: "用 3 条标准筛掉不清楚的岗位",
      steps: [
        `搜索关键词：应届生 ${keyword}。`,
        "只看是否接受应届生。",
        "只看岗位要求是否写得清楚。",
        "只看是否提到培训、带教或明确流程。",
        "留下符合 2 条以上的岗位。",
      ],
      criteria: "你筛出了 3 个相对清楚的岗位。",
      duration: "20 分钟",
    },
    "我怕投出去没有反馈": {
      goal: "完成 5 次投递动作",
      steps: [
        "选择已经收藏的岗位。",
        "检查求职意向是否和岗位方向一致。",
        "投递 5 个岗位。",
        "把公司、岗位、平台和状态记到投递记录里。",
      ],
      criteria: "你完成了 5 次投递并记录下来。",
      duration: "30 分钟",
    },
    "我怕面试": {
      goal: "准备 1 个自我介绍问题",
      steps: [
        "写下你想找的岗位方向。",
        "写下 2 个学校经历或课程项目。",
        "用 60 秒说一遍：我是谁、想找什么、我能先做好什么。",
        "把版本写到自我表达练习里。",
      ],
      criteria: "你完成了一版 60 秒自我介绍素材。",
      duration: "20 分钟",
    },
    "我觉得自己没有竞争力": {
      goal: "提取 3 个可以表达的关键词",
      steps: [
        "打开简历或回想学校经历。",
        `从岗位方向「${primary.name}」里选 3 个关键词。`,
        "给每个关键词配一个小例子。",
        "把这 3 个关键词写进简历草稿。",
      ],
      criteria: "你写出了 3 个关键词和对应例子。",
      duration: "20 分钟",
    },
    "我觉得任务太多，不想开始": {
      goal: "收藏 5 个你不排斥的岗位",
      steps: [
        "打开一个招聘平台。",
        `搜索关键词：应届生 ${keyword}。`,
        "不用投递，只看岗位。",
        "收藏 5 个你不排斥的岗位。",
        "记录岗位名称、公司、城市和要求。",
      ],
      criteria: "你记录了 5 个岗位。",
      duration: "20 分钟",
    },
    "我现在只想先做最简单的一步": {
      goal: "记录 5 个岗位名称",
      steps: [
        "打开一个招聘平台。",
        `搜索一个关键词：${keyword}。`,
        "只看搜索结果第一页。",
        "截图或记录 5 个岗位名称。",
      ],
      criteria: "你有 5 个岗位名称记录。",
      duration: "10 分钟",
    },
  };

  return { ...(taskMap[hardStep] ?? buildTodayTaskFromDirections(directions)), completed: false };
}

function buildAssessment(profile: UserProfile, partial: Pick<AssessmentResult, "taskPreferenceAnswers" | "jobReadinessAnswers" | "difficulties" | "preparationStatus">) {
  const dominantType = getDominantType(partial.taskPreferenceAnswers);
  const dominantLetter = getDominantLetter(dominantType);
  const recommendedDirections = getRecommendedDirections(dominantLetter, partial.jobReadinessAnswers);
  const resumeSuggestions = buildResumeSuggestions(profile, recommendedDirections);
  const todayTask = buildTodayTaskFromDirections(recommendedDirections);

  return {
    ...partial,
    dominantType,
    recommendedDirections,
    resumeSuggestions,
    todayTask,
  };
}

function readinessLabel(answer?: Acceptance) {
  if (answer === "accept") return "能接受";
  if (answer === "hard") return "有点难";
  if (answer === "reject") return "不能接受";
  return "未选择";
}

function today() {
  return new Date().toISOString().slice(0, 10);
}

function App() {
  const [page, setPage] = useStoredState<PageKey>("jsc:page", "home");
  const [profile, setProfile] = useStoredState<UserProfile>("jsc:profile", profileInitial);
  const [assessment, setAssessment] = useStoredState<AssessmentResult | null>("jsc:assessment", null);
  const [records, setRecords] = useStoredState<JobRecord[]>("jsc:records", []);
  const [plan, setPlan] = useStoredState<DailyPlan[]>("jsc:plan", defaultPlan);
  const [expression, setExpression] = useStoredState<ExpressionAnswers>("jsc:expression", expressionInitial);

  const importedResume = hasResume(profile);

  function navigate(next: PageKey) {
    setPage(next);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function clearAllData() {
    const ok = window.confirm("确定清空所有本地数据吗？简历、测评、任务和投递记录都会被清除。");
    if (!ok) return;
    window.localStorage.removeItem("jsc:page");
    window.localStorage.removeItem("jsc:profile");
    window.localStorage.removeItem("jsc:assessment");
    window.localStorage.removeItem("jsc:records");
    window.localStorage.removeItem("jsc:plan");
    window.localStorage.removeItem("jsc:expression");
    setPage("home");
    setProfile(profileInitial);
    setAssessment(null);
    setRecords([]);
    setPlan(defaultPlan);
    setExpression(expressionInitial);
  }

  function restartAssessment() {
    setAssessment(null);
    navigate("assessment");
  }

  const currentIndex = navItems.findIndex((item) => item.key === page);

  return (
    <div className="min-h-screen pb-28 text-slate-800 md:pb-8">
      <header className="sticky top-0 z-20 border-b border-white/70 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
          <button className="flex items-center gap-3 text-left" onClick={() => navigate("home")}>
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-700 text-white">
              <Heart size={20} />
            </span>
            <span>
              <span className="block text-sm font-bold text-slate-900">求职启动教练</span>
              <span className="block text-xs text-slate-500">Job Start Coach</span>
            </span>
          </button>
          <div className="hidden items-center gap-2 md:flex">
            {navItems.map((item) => (
              <NavButton key={item.key} item={item} active={page === item.key} onClick={() => navigate(item.key)} />
            ))}
          </div>
          <div className="flex items-center gap-2">
            <button className="coach-button-soft hidden sm:inline-flex" onClick={restartAssessment}>
              <RefreshCcw size={16} />
              重新测评
            </button>
            <button className="coach-button-soft px-3" onClick={clearAllData} aria-label="清空数据">
              <Trash2 size={16} />
              <span className="hidden sm:inline">清空数据</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto grid max-w-6xl gap-5 px-4 py-5 md:grid-cols-[230px_minmax(0,1fr)] md:py-8">
        <aside className="coach-card hidden h-fit p-3 md:block">
          <div className="mb-3 px-2 text-xs font-semibold text-slate-500">当前进度</div>
          <div className="space-y-1">
            {navItems.map((item, index) => (
              <button
                key={item.key}
                onClick={() => navigate(item.key)}
                className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm transition ${
                  page === item.key
                    ? "bg-emerald-700 text-white shadow-sm"
                    : index <= currentIndex
                      ? "text-slate-700 hover:bg-emerald-50"
                      : "text-slate-500 hover:bg-slate-50"
                }`}
              >
                <item.icon size={17} />
                {item.label}
              </button>
            ))}
          </div>
          <div className="mt-4 rounded-lg bg-emerald-50 p-3 text-xs leading-5 text-emerald-950">
            数据只保存在你的浏览器 localStorage 里，刷新页面不会丢失。
          </div>
        </aside>

        <section className="min-w-0">
          {page === "home" && <HomePage profile={profile} setProfile={setProfile} navigate={navigate} />}
          {page === "resume" && <ResumePage profile={profile} setProfile={setProfile} navigate={navigate} />}
          {page === "assessment" && (
            <AssessmentPage profile={profile} setAssessment={setAssessment} navigate={navigate} existing={assessment} />
          )}
          {page === "report" && (
            <ReportPage
              profile={profile}
              assessment={assessment}
              importedResume={importedResume}
              navigate={navigate}
              restartAssessment={restartAssessment}
            />
          )}
          {page === "difficulty" && (
            <DifficultyPage assessment={assessment} setAssessment={setAssessment} navigate={navigate} />
          )}
          {page === "today" && (
            <TodayTaskPage assessment={assessment} setAssessment={setAssessment} navigate={navigate} />
          )}
          {page === "plan" && <PlanPage plan={plan} setPlan={setPlan} navigate={navigate} />}
          {page === "records" && <RecordsPage records={records} setRecords={setRecords} />}
          {page === "expression" && (
            <ExpressionPage expression={expression} setExpression={setExpression} profile={profile} assessment={assessment} />
          )}
        </section>
      </main>

      <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white/95 px-2 py-2 backdrop-blur md:hidden">
        <div className="grid grid-cols-4 gap-1">
          {navItems.map((item) => (
            <button
              key={item.key}
              onClick={() => navigate(item.key)}
              className={`flex flex-col items-center justify-center gap-1 rounded-lg px-1 py-2 text-[11px] ${
                page === item.key ? "bg-emerald-700 text-white" : "text-slate-500"
              }`}
            >
              <item.icon size={16} />
              <span className="leading-none">{item.label.replace("7天计划", "计划").replace("投递记录", "记录")}</span>
            </button>
          ))}
        </div>
      </nav>
    </div>
  );
}

function NavButton({
  item,
  active,
  onClick,
}: {
  item: { key: PageKey; label: string; icon: typeof Home };
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-semibold transition ${
        active ? "bg-emerald-700 text-white" : "text-slate-600 hover:bg-emerald-50"
      }`}
    >
      <item.icon size={15} />
      {item.label}
    </button>
  );
}

function PageShell({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-5">
      <div className="coach-card overflow-hidden">
        <div className="border-b border-slate-100 bg-white/70 px-5 py-5 sm:px-6">
          {eyebrow && <div className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-emerald-700">{eyebrow}</div>}
          <h1 className="max-w-3xl text-2xl font-bold leading-tight text-slate-950 sm:text-3xl">{title}</h1>
          {description && <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-600 sm:text-base">{description}</p>}
        </div>
        <div className="px-5 py-5 sm:px-6">{children}</div>
      </div>
    </div>
  );
}

function HomePage({
  profile,
  setProfile,
  navigate,
}: {
  profile: UserProfile;
  setProfile: (profile: UserProfile) => void;
  navigate: (page: PageKey) => void;
}) {
  return (
    <PageShell
      eyebrow="先不用完美，先开始"
      title="你不需要马上找到完美工作，先完成今天的第一步。"
      description="这个工具会通过简历、测评和每日任务，帮你找到可以先尝试的岗位方向。"
    >
      <div className="grid gap-3 sm:grid-cols-2">
        {statusButtons.map((status) => (
          <button
            key={status}
            className={`group flex items-center justify-between rounded-lg border p-4 text-left transition hover:-translate-y-0.5 hover:border-emerald-200 hover:bg-emerald-50 ${
              profile.status === status ? "border-emerald-300 bg-emerald-50" : "border-slate-200 bg-white"
            }`}
            onClick={() => {
              setProfile({ ...profile, status });
              navigate("resume");
            }}
          >
            <span className="pr-3 text-sm font-semibold leading-6 text-slate-800">{status}</span>
            <ArrowRight className="shrink-0 text-emerald-700 transition group-hover:translate-x-0.5" size={18} />
          </button>
        ))}
      </div>

      <div className="mt-5 rounded-lg border border-rose-100 bg-rose-50/80 p-4 text-sm leading-6 text-rose-950">
        如果你现在很焦虑，可以先随便选一个最接近的状态。这里没有正确答案，只是帮你把下一步变小一点。
      </div>
    </PageShell>
  );
}

function ResumePage({
  profile,
  setProfile,
  navigate,
}: {
  profile: UserProfile;
  setProfile: (profile: UserProfile) => void;
  navigate: (page: PageKey) => void;
}) {
  const moduleFields: Array<{ key: keyof UserProfile; label: string; type?: "textarea" }> = [
    { key: "name", label: "姓名" },
    { key: "school", label: "学校" },
    { key: "major", label: "专业" },
    { key: "graduationDate", label: "毕业时间" },
    { key: "targetCity", label: "目标城市" },
    { key: "jobIntention", label: "求职意向" },
    { key: "education", label: "教育背景", type: "textarea" },
    { key: "schoolExperience", label: "校内经历", type: "textarea" },
    { key: "skills", label: "技能工具", type: "textarea" },
    { key: "selfEvaluation", label: "自我评价", type: "textarea" },
    { key: "interviewExperience", label: "面试经历或投递经历", type: "textarea" },
    { key: "currentConfusion", label: "目前最困惑的问题", type: "textarea" },
  ];

  return (
    <PageShell eyebrow="导入我的简历" title="先看看你现在已经有什么">
      <div className="grid gap-3 sm:grid-cols-3">
        {[
          ["paste", "粘贴简历文字", "适合已经有完整简历的人"],
          ["modules", "按模块填写", "适合想慢慢整理的人"],
          ["skip", "暂时跳过", "先做测评也可以"],
        ].map(([mode, label, note]) => (
          <button
            key={mode}
            className={`rounded-lg border p-4 text-left transition hover:-translate-y-0.5 ${
              profile.inputMode === mode ? "border-emerald-300 bg-emerald-50" : "border-slate-200 bg-white"
            }`}
            onClick={() => setProfile({ ...profile, inputMode: mode as ResumeInputMode })}
          >
            <span className="block text-sm font-bold text-slate-900">{label}</span>
            <span className="mt-1 block text-xs leading-5 text-slate-500">{note}</span>
          </button>
        ))}
      </div>

      {profile.inputMode === "paste" && (
        <div className="mt-5 space-y-2">
          <label className="coach-label" htmlFor="resumeText">
            简历原文
          </label>
          <textarea
            id="resumeText"
            className="coach-input min-h-56"
            value={profile.resumeText}
            onChange={(event) => setProfile({ ...profile, resumeText: event.target.value })}
            placeholder="把你的简历文字粘贴到这里。格式不完美也没关系，先保留下来。"
          />
        </div>
      )}

      {profile.inputMode === "modules" && (
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          {moduleFields.map((field) => (
            <div key={field.key} className={field.type === "textarea" ? "sm:col-span-2" : ""}>
              <label className="coach-label" htmlFor={field.key}>
                {field.label}
              </label>
              {field.type === "textarea" ? (
                <textarea
                  id={field.key}
                  className="coach-input mt-2 min-h-24"
                  value={String(profile[field.key] ?? "")}
                  onChange={(event) => setProfile({ ...profile, [field.key]: event.target.value })}
                  placeholder={`填写${field.label}`}
                />
              ) : (
                <input
                  id={field.key}
                  className="coach-input mt-2"
                  value={String(profile[field.key] ?? "")}
                  onChange={(event) => setProfile({ ...profile, [field.key]: event.target.value })}
                  placeholder={`填写${field.label}`}
                />
              )}
            </div>
          ))}
        </div>
      )}

      {profile.inputMode === "skip" && (
        <div className="mt-5 rounded-lg border border-sky-100 bg-sky-50 p-4 text-sm leading-6 text-sky-950">
          可以先跳过。报告会主要基于测评结果生成，后面你再回来补简历，也会自动保存。
        </div>
      )}

      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <button className="coach-button-primary" onClick={() => navigate("assessment")}>
          下一步：开始测评
          <ArrowRight size={17} />
        </button>
        <button className="coach-button-secondary" onClick={() => navigate("home")}>
          回到首页
        </button>
      </div>
    </PageShell>
  );
}

function AssessmentPage({
  profile,
  setAssessment,
  navigate,
  existing,
}: {
  profile: UserProfile;
  setAssessment: (result: AssessmentResult | null) => void;
  navigate: (page: PageKey) => void;
  existing: AssessmentResult | null;
}) {
  const [taskAnswers, setTaskAnswers] = useState<TaskAnswer[]>(existing?.taskPreferenceAnswers ?? []);
  const [readinessAnswers, setReadinessAnswers] = useState<Record<string, Acceptance>>(existing?.jobReadinessAnswers ?? {});
  const [difficulties, setDifficulties] = useState<string[]>(existing?.difficulties ?? []);
  const [preparationStatus, setPreparationStatus] = useState<string[]>(existing?.preparationStatus ?? []);
  const [warning, setWarning] = useState("");

  function toggleDifficulty(option: string) {
    if (difficulties.includes(option)) {
      setDifficulties(difficulties.filter((item) => item !== option));
      return;
    }
    if (difficulties.length >= 3) {
      setWarning("最多选择 3 个卡点，先抓住最影响你的几个就好。");
      return;
    }
    setWarning("");
    setDifficulties([...difficulties, option]);
  }

  function togglePreparation(option: string) {
    setPreparationStatus((current) =>
      current.includes(option) ? current.filter((item) => item !== option) : [...current, option],
    );
  }

  function submitAssessment() {
    if (taskAnswers.length < taskQuestions.length) {
      setWarning("测评 1 还有题目没有选择。凭第一感觉选就可以。");
      return;
    }
    if (readinessQuestions.some((question) => !readinessAnswers[question])) {
      setWarning("测评 2 还有题目没有选择。可以选择「有点难」，不需要强迫自己。");
      return;
    }
    if (difficulties.length === 0) {
      setWarning("测评 3 至少选择 1 个现在最卡住的地方。");
      return;
    }
    const result = buildAssessment(profile, {
      taskPreferenceAnswers: taskAnswers,
      jobReadinessAnswers: readinessAnswers,
      difficulties,
      preparationStatus,
    });
    setAssessment(result);
    navigate("report");
  }

  return (
    <PageShell
      eyebrow="站内测评｜5 分钟了解自己"
      title="这个测评不是为了给你贴标签"
      description="它只是帮你找到现在可以先尝试的工作方向。你不需要想得很完美，凭第一感觉选择就可以。"
    >
      <div className="space-y-6">
        <AssessmentSection title="测评 1：我更愿意处理什么类型的任务？" note="每题单选">
          <div className="space-y-5">
            {taskQuestions.map((question, index) => (
              <div key={question.title} className="rounded-lg border border-slate-200 bg-white p-4">
                <div className="text-sm font-bold text-slate-900">
                  问题 {index + 1}：{question.title}
                </div>
                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  {(Object.keys(question.options) as TaskAnswer[]).map((letter) => (
                    <ChoiceButton
                      key={letter}
                      selected={taskAnswers[index] === letter}
                      onClick={() => {
                        const next = [...taskAnswers];
                        next[index] = letter;
                        setTaskAnswers(next);
                      }}
                    >
                      <span className="font-bold">{letter}.</span> {question.options[letter]}
                    </ChoiceButton>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </AssessmentSection>

        <AssessmentSection title="测评 2：我现在更适合哪种起步岗位？" note="每题选择一个接受度">
          <div className="space-y-3">
            {readinessQuestions.map((question, index) => (
              <div key={question} className="rounded-lg border border-slate-200 bg-white p-4">
                <div className="mb-3 text-sm font-bold text-slate-900">
                  {index + 1}. {question}
                </div>
                <div className="grid gap-2 sm:grid-cols-3">
                  {[
                    ["accept", "能接受"],
                    ["hard", "有点难"],
                    ["reject", "不能接受"],
                  ].map(([value, label]) => (
                    <ChoiceButton
                      key={value}
                      selected={readinessAnswers[question] === value}
                      onClick={() => setReadinessAnswers({ ...readinessAnswers, [question]: value as Acceptance })}
                    >
                      {label}
                    </ChoiceButton>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </AssessmentSection>

        <AssessmentSection title="测评 3：我现在卡在哪里？" note="多选，最多选 3 个">
          <div className="grid gap-2 sm:grid-cols-2">
            {difficultyOptions.map((option) => (
              <ChoiceButton key={option} selected={difficulties.includes(option)} onClick={() => toggleDifficulty(option)}>
                {option}
              </ChoiceButton>
            ))}
          </div>
        </AssessmentSection>

        <AssessmentSection title="测评 4：我的求职准备度" note="多选">
          <div className="grid gap-2 sm:grid-cols-2">
            {preparationOptions.map((option) => (
              <ChoiceButton key={option} selected={preparationStatus.includes(option)} onClick={() => togglePreparation(option)}>
                {option}
              </ChoiceButton>
            ))}
          </div>
        </AssessmentSection>

        {warning && <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">{warning}</div>}

        <div className="flex flex-col gap-3 sm:flex-row">
          <button className="coach-button-primary" onClick={submitAssessment}>
            提交测评并生成报告
            <Sparkles size={17} />
          </button>
          <button
            className="coach-button-soft"
            onClick={() => {
              setTaskAnswers([]);
              setReadinessAnswers({});
              setDifficulties([]);
              setPreparationStatus([]);
              setWarning("");
              setAssessment(null);
            }}
          >
            <RefreshCcw size={16} />
            重新选择
          </button>
        </div>
      </div>
    </PageShell>
  );
}

function AssessmentSection({
  title,
  note,
  children,
}: {
  title: string;
  note: string;
  children: React.ReactNode;
}) {
  return (
    <section>
      <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
        <h2 className="text-lg font-bold text-slate-950">{title}</h2>
        <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">{note}</span>
      </div>
      {children}
    </section>
  );
}

function ChoiceButton({
  selected,
  onClick,
  children,
}: {
  selected: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      className={`rounded-lg border px-3 py-2.5 text-left text-sm leading-6 transition hover:-translate-y-0.5 ${
        selected ? "border-emerald-300 bg-emerald-50 text-emerald-950" : "border-slate-200 bg-white text-slate-700"
      }`}
      onClick={onClick}
    >
      {children}
    </button>
  );
}

function ReportPage({
  profile,
  assessment,
  importedResume,
  navigate,
  restartAssessment,
}: {
  profile: UserProfile;
  assessment: AssessmentResult | null;
  importedResume: boolean;
  navigate: (page: PageKey) => void;
  restartAssessment: () => void;
}) {
  if (!assessment) {
    return (
      <EmptyState
        title="还没有生成报告"
        description="先完成站内测评，系统会根据你的选择生成求职起点报告。"
        actionLabel="去做测评"
        onAction={() => navigate("assessment")}
      />
    );
  }

  const dominantLetter = getDominantLetter(assessment.dominantType);
  const typeInfo = taskTypes[dominantLetter];
  const supportAccepts = countAnswers(
    assessment,
    ["工作内容重复，但规则清楚", "需要做表格和信息整理", "需要从基础岗位做起", "需要学习很多新系统"],
    "accept",
  );
  const salesRisk = countAnswers(assessment, ["每天主动和陌生人沟通", "需要面对客户问题", "需要完成明确 KPI"], "reject");
  const readiness = assessment.preparationStatus;

  const statusText = importedResume
    ? readiness.includes("我参加过一面") || readiness.includes("我参加过二面") || profile.interviewExperience
      ? "你不是完全没有开始。你已经有简历，也有一些面试经验。你现在最需要的不是从 0 学面试，而是明确：你适合先投什么方向、你的简历应该突出什么、下一轮投递要怎么调整。"
      : "你已经有了一些可整理的材料。现在先不用逼自己做完所有准备，更重要的是把简历、岗位方向和今天的行动连接起来。"
    : "你暂时还没有导入简历，所以本次结果主要基于测评。建议下一步补充简历内容，这样可以得到更准确的建议。";

  return (
    <PageShell eyebrow="我的求职起点报告" title="我的求职起点报告">
      <div className="space-y-5">
        <ReportBlock title="当前状态判断">
          <p className="text-sm leading-7 text-slate-700">{statusText}</p>
          {salesRisk >= 2 && (
            <p className="mt-3 rounded-lg bg-rose-50 p-3 text-sm leading-6 text-rose-950">
              你目前对强沟通、客户问题或 KPI 压力有明显保留，短期内可以不优先投强销售、强客户开拓类岗位。
            </p>
          )}
          {supportAccepts >= 2 && (
            <p className="mt-3 rounded-lg bg-emerald-50 p-3 text-sm leading-6 text-emerald-950">
              你对规则清楚、表格整理、基础岗位或学习系统的接受度较高，可以优先看支持型、执行型、助理型岗位。
            </p>
          )}
        </ReportBlock>

        <ReportBlock title="我的工作倾向">
          <div className="grid gap-3 sm:grid-cols-2">
            <InfoCard label="主要任务倾向" value={assessment.dominantType} />
            <InfoCard label="适合的工作环境" value={typeInfo.environment} />
            <InfoCard label="当前优势" value={typeInfo.strength} />
            <InfoCard label="当前风险" value={typeInfo.risk} />
            <InfoCard label="当前重点" value={typeInfo.focus} wide />
          </div>
        </ReportBlock>

        <ReportBlock title="建议先尝试的 3 个岗位方向">
          <div className="grid gap-3 lg:grid-cols-3">
            {assessment.recommendedDirections.map((direction) => (
              <div key={direction.name} className="rounded-lg border border-slate-200 bg-white p-4">
                <h3 className="text-base font-bold text-slate-950">{direction.name}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-600">{direction.why}</p>
                <div className="mt-3">
                  <div className="text-xs font-bold text-slate-500">搜索关键词</div>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {direction.keywords.slice(0, 5).map((keyword) => (
                      <span key={keyword} className="rounded-lg bg-sky-50 px-2.5 py-1 text-xs font-semibold text-sky-900">
                        {keyword}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="mt-3">
                  <div className="text-xs font-bold text-slate-500">简历可以突出</div>
                  <p className="mt-1 text-sm leading-6 text-slate-700">{direction.resumeFocus.join("、")}</p>
                </div>
              </div>
            ))}
          </div>
        </ReportBlock>

        <ReportBlock title="简历优化建议">
          <ul className="space-y-2">
            {assessment.resumeSuggestions.map((suggestion) => (
              <li key={suggestion} className="flex gap-2 rounded-lg bg-slate-50 p-3 text-sm leading-6 text-slate-700">
                <CheckCircle2 className="mt-0.5 shrink-0 text-emerald-700" size={16} />
                <span>{suggestion}</span>
              </li>
            ))}
          </ul>
        </ReportBlock>

        <ReportBlock title="下一步行动">
          <TodayTaskPreview task={assessment.todayTask} />
        </ReportBlock>

        <div className="flex flex-col gap-3 sm:flex-row">
          <button className="coach-button-primary" onClick={() => navigate("difficulty")}>
            继续：说说最难的一步
            <ArrowRight size={17} />
          </button>
          <button className="coach-button-secondary" onClick={restartAssessment}>
            <RefreshCcw size={16} />
            重新测评
          </button>
        </div>
      </div>
    </PageShell>
  );
}

function ReportBlock({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-lg border border-slate-200 bg-white/90 p-4">
      <h2 className="mb-3 text-lg font-bold text-slate-950">{title}</h2>
      {children}
    </section>
  );
}

function InfoCard({ label, value, wide }: { label: string; value: string; wide?: boolean }) {
  return (
    <div className={`rounded-lg border border-slate-200 bg-slate-50 p-4 ${wide ? "sm:col-span-2" : ""}`}>
      <div className="text-xs font-bold text-slate-500">{label}</div>
      <div className="mt-2 text-sm leading-6 text-slate-800">{value}</div>
    </div>
  );
}

function TodayTaskPreview({ task }: { task: TodayTask }) {
  return (
    <div className="rounded-lg border border-emerald-100 bg-emerald-50 p-4">
      <div className="flex items-center gap-2 text-sm font-bold text-emerald-950">
        <Search size={16} />
        今日任务：{task.goal}
      </div>
      <ol className="mt-3 space-y-2 text-sm leading-6 text-emerald-950">
        {task.steps.map((step, index) => (
          <li key={step}>
            {index + 1}. {step}
          </li>
        ))}
      </ol>
      <div className="mt-3 flex flex-wrap gap-2">
        <span className="rounded-lg bg-white px-2.5 py-1 text-xs font-semibold text-emerald-900">完成标准：{task.criteria}</span>
        <span className="rounded-lg bg-white px-2.5 py-1 text-xs font-semibold text-emerald-900">预计用时：{task.duration}</span>
      </div>
    </div>
  );
}

function DifficultyPage({
  assessment,
  setAssessment,
  navigate,
}: {
  assessment: AssessmentResult | null;
  setAssessment: (result: AssessmentResult | null) => void;
  navigate: (page: PageKey) => void;
}) {
  const [selected, setSelected] = useState(assessment?.selectedHardStep ?? "");

  if (!assessment) {
    return (
      <EmptyState
        title="还没有报告可以继续"
        description="先完成测评和报告，再选择你觉得最难的一步。"
        actionLabel="去做测评"
        onAction={() => navigate("assessment")}
      />
    );
  }

  const currentAssessment = assessment;

  function saveHardStep(option: string) {
    const nextTask = buildTodayTaskFromHardStep(option, currentAssessment.recommendedDirections);
    setSelected(option);
    setAssessment({
      ...currentAssessment,
      selectedHardStep: option,
      hardStepAdvice: hardStepAdvice[option],
      todayTask: nextTask,
    });
  }

  return (
    <PageShell eyebrow="把难度降下来" title="这些建议里，你觉得最难的是哪一步？">
      <div className="grid gap-2 sm:grid-cols-2">
        {hardStepOptions.map((option) => (
          <ChoiceButton key={option} selected={selected === option} onClick={() => saveHardStep(option)}>
            {option}
          </ChoiceButton>
        ))}
      </div>

      {selected && (
        <div className="mt-5 rounded-lg border border-emerald-100 bg-emerald-50 p-4">
          <div className="flex items-center gap-2 text-sm font-bold text-emerald-950">
            <Sparkles size={16} />
            降低难度建议
          </div>
          <p className="mt-2 text-sm leading-7 text-emerald-950">{hardStepAdvice[selected]}</p>
        </div>
      )}

      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <button className="coach-button-primary" disabled={!selected} onClick={() => navigate("today")}>
          生成今日任务
          <ArrowRight size={17} />
        </button>
        <button className="coach-button-secondary" onClick={() => navigate("report")}>
          回到报告
        </button>
      </div>
    </PageShell>
  );
}

function TodayTaskPage({
  assessment,
  setAssessment,
  navigate,
}: {
  assessment: AssessmentResult | null;
  setAssessment: (result: AssessmentResult | null) => void;
  navigate: (page: PageKey) => void;
}) {
  if (!assessment) {
    return (
      <EmptyState
        title="还没有今日任务"
        description="完成测评后，系统会根据你的卡点生成今天可以执行的小任务。"
        actionLabel="去做测评"
        onAction={() => navigate("assessment")}
      />
    );
  }

  const currentAssessment = assessment;
  const task = currentAssessment.todayTask;

  function markDone() {
    setAssessment({ ...currentAssessment, todayTask: { ...task, completed: true } });
  }

  return (
    <PageShell eyebrow="今日任务" title="今天只做这一件小事">
      <div className="rounded-lg border border-emerald-100 bg-white p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="text-xs font-bold uppercase tracking-[0.16em] text-emerald-700">今日目标</div>
            <h2 className="mt-2 text-xl font-bold text-slate-950">{task.goal}</h2>
          </div>
          <span
            className={`inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-bold ${
              task.completed ? "bg-emerald-100 text-emerald-900" : "bg-amber-100 text-amber-900"
            }`}
          >
            <CheckCircle2 size={15} />
            {task.completed ? "已完成" : "待完成"}
          </span>
        </div>

        <div className="mt-5 grid gap-4 lg:grid-cols-[1.4fr_0.8fr]">
          <div className="rounded-lg bg-slate-50 p-4">
            <div className="mb-3 text-sm font-bold text-slate-900">具体步骤</div>
            <ol className="space-y-2 text-sm leading-6 text-slate-700">
              {task.steps.map((step, index) => (
                <li key={step}>
                  {index + 1}. {step}
                </li>
              ))}
            </ol>
          </div>
          <div className="space-y-3">
            <div className="rounded-lg bg-sky-50 p-4">
              <div className="text-sm font-bold text-sky-950">完成标准</div>
              <p className="mt-2 text-sm leading-6 text-sky-900">{task.criteria}</p>
            </div>
            <div className="rounded-lg bg-rose-50 p-4">
              <div className="flex items-center gap-2 text-sm font-bold text-rose-950">
                <Timer size={16} />
                预计用时
              </div>
              <p className="mt-2 text-sm leading-6 text-rose-900">{task.duration}</p>
            </div>
          </div>
        </div>

        <div className="mt-5 flex flex-col gap-3 sm:flex-row">
          <button className="coach-button-primary" onClick={markDone} disabled={task.completed}>
            <CheckCircle2 size={17} />
            {task.completed ? "已经完成" : "我完成了今天的任务"}
          </button>
          <button className="coach-button-secondary" onClick={() => navigate("plan")}>
            查看 7 天计划
            <ArrowRight size={17} />
          </button>
        </div>
      </div>
    </PageShell>
  );
}

function PlanPage({
  plan,
  setPlan,
  navigate,
}: {
  plan: DailyPlan[];
  setPlan: (plan: DailyPlan[]) => void;
  navigate: (page: PageKey) => void;
}) {
  function toggleDay(day: number) {
    setPlan(plan.map((item) => (item.day === day ? { ...item, completed: !item.completed } : item)));
  }

  return (
    <PageShell
      eyebrow="7 天求职启动计划"
      title="把求职拆成 7 个温和步骤"
      description="每天只需要完成一个明确动作。你可以按自己的节奏勾选，不需要一次做完。"
    >
      <div className="space-y-3">
        {plan.map((item) => (
          <div key={item.day} className="rounded-lg border border-slate-200 bg-white p-4">
            <div className="flex items-start gap-3">
              <button
                className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border ${
                  item.completed ? "border-emerald-700 bg-emerald-700 text-white" : "border-slate-200 bg-white text-slate-400"
                }`}
                onClick={() => toggleDay(item.day)}
                aria-label={`切换 Day ${item.day} 完成状态`}
              >
                <CheckCircle2 size={18} />
              </button>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-lg bg-slate-100 px-2 py-1 text-xs font-bold text-slate-600">Day {item.day}</span>
                  <h2 className="text-base font-bold text-slate-950">{item.title}</h2>
                </div>
                <p className="mt-2 text-sm leading-6 text-slate-700">{item.task}</p>
                <p className="mt-2 text-sm leading-6 text-slate-600">完成标准：{item.completionCriteria}</p>
                <p className="mt-2 rounded-lg bg-emerald-50 px-3 py-2 text-sm leading-6 text-emerald-950">{item.encouragement}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
      <div className="mt-5 flex flex-col gap-3 sm:flex-row">
        <button className="coach-button-primary" onClick={() => navigate("records")}>
          去记录投递
          <ArrowRight size={17} />
        </button>
        <button className="coach-button-secondary" onClick={() => setPlan(defaultPlan)}>
          <RefreshCcw size={16} />
          重置 7 天计划
        </button>
      </div>
    </PageShell>
  );
}

function RecordsPage({
  records,
  setRecords,
}: {
  records: JobRecord[];
  setRecords: (records: JobRecord[]) => void;
}) {
  const blankRecord: JobRecord = {
    id: "",
    company: "",
    position: "",
    platform: "",
    applyDate: today(),
    status: "已收藏",
    nextStep: "",
    note: "",
  };
  const [draft, setDraft] = useState<JobRecord>(blankRecord);
  const [editingId, setEditingId] = useState("");

  function saveRecord() {
    if (!draft.company.trim() && !draft.position.trim()) return;
    if (editingId) {
      setRecords(records.map((item) => (item.id === editingId ? { ...draft, id: editingId } : item)));
      setEditingId("");
    } else {
      setRecords([{ ...draft, id: crypto.randomUUID() }, ...records]);
    }
    setDraft(blankRecord);
  }

  function editRecord(record: JobRecord) {
    setEditingId(record.id);
    setDraft(record);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function deleteRecord(id: string) {
    setRecords(records.filter((item) => item.id !== id));
    if (editingId === id) {
      setEditingId("");
      setDraft(blankRecord);
    }
  }

  return (
    <PageShell
      eyebrow="投递记录"
      title="把投递动作留下痕迹"
      description="先不用做复杂表格。只要能看见自己投了什么、下一步是什么，就已经很有帮助。"
    >
      <div className="rounded-lg border border-slate-200 bg-white p-4">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Field label="公司">
            <input className="coach-input" value={draft.company} onChange={(event) => setDraft({ ...draft, company: event.target.value })} />
          </Field>
          <Field label="岗位">
            <input className="coach-input" value={draft.position} onChange={(event) => setDraft({ ...draft, position: event.target.value })} />
          </Field>
          <Field label="平台">
            <input className="coach-input" value={draft.platform} onChange={(event) => setDraft({ ...draft, platform: event.target.value })} />
          </Field>
          <Field label="投递日期">
            <input
              type="date"
              className="coach-input"
              value={draft.applyDate}
              onChange={(event) => setDraft({ ...draft, applyDate: event.target.value })}
            />
          </Field>
          <Field label="状态">
            <select className="coach-input" value={draft.status} onChange={(event) => setDraft({ ...draft, status: event.target.value })}>
              {jobStatuses.map((status) => (
                <option key={status}>{status}</option>
              ))}
            </select>
          </Field>
          <Field label="下一步">
            <input className="coach-input" value={draft.nextStep} onChange={(event) => setDraft({ ...draft, nextStep: event.target.value })} />
          </Field>
          <Field label="备注">
            <input className="coach-input" value={draft.note} onChange={(event) => setDraft({ ...draft, note: event.target.value })} />
          </Field>
          <div className="flex items-end gap-2">
            <button className="coach-button-primary w-full" onClick={saveRecord}>
              {editingId ? <Save size={16} /> : <Plus size={16} />}
              {editingId ? "保存修改" : "新增记录"}
            </button>
            {editingId && (
              <button
                className="coach-button-soft px-3"
                onClick={() => {
                  setEditingId("");
                  setDraft(blankRecord);
                }}
                aria-label="取消编辑"
              >
                <X size={16} />
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="mt-5 space-y-3">
        {records.length === 0 ? (
          <div className="rounded-lg border border-dashed border-slate-300 bg-white/70 p-8 text-center text-sm leading-6 text-slate-500">
            还没有投递记录。可以先从收藏 5 个岗位开始。
          </div>
        ) : (
          records.map((record) => (
            <div key={record.id} className="rounded-lg border border-slate-200 bg-white p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="text-base font-bold text-slate-950">
                    {record.company || "未填写公司"}｜{record.position || "未填写岗位"}
                  </h2>
                  <div className="mt-2 flex flex-wrap gap-2 text-xs font-semibold">
                    <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-slate-600">{record.platform || "未填写平台"}</span>
                    <span className="rounded-lg bg-sky-50 px-2.5 py-1 text-sky-900">{record.applyDate}</span>
                    <span className="rounded-lg bg-emerald-50 px-2.5 py-1 text-emerald-900">{record.status}</span>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button className="coach-button-soft px-3" onClick={() => editRecord(record)} aria-label="编辑记录">
                    <Pencil size={16} />
                  </button>
                  <button className="coach-button-soft px-3" onClick={() => deleteRecord(record.id)} aria-label="删除记录">
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
              {(record.nextStep || record.note) && (
                <div className="mt-3 grid gap-2 text-sm leading-6 text-slate-600 sm:grid-cols-2">
                  {record.nextStep && <p>下一步：{record.nextStep}</p>}
                  {record.note && <p>备注：{record.note}</p>}
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </PageShell>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="coach-label mb-2 block">{label}</span>
      {children}
    </label>
  );
}

function ExpressionPage({
  expression,
  setExpression,
  profile,
  assessment,
}: {
  expression: ExpressionAnswers;
  setExpression: (value: ExpressionAnswers) => void;
  profile: UserProfile;
  assessment: AssessmentResult | null;
}) {
  const direction = (assessment?.recommendedDirections[0]?.name ?? profile.jobIntention) || "运营助理 / 行政助理";
  const dominant = assessment?.dominantType ?? "资料数据型";
  const focus = assessment?.recommendedDirections[0]?.resumeFocus.slice(0, 3).join("、") ?? "资料整理、学习能力、沟通协作";

  const optimized = useMemo(() => {
    const workType =
      expression.workType.trim() ||
      `我现在想先尝试 ${direction} 相关岗位，希望从基础执行、资料整理和团队协作开始积累经验。`;
    const biggestProblem =
      expression.biggestProblem.trim() ||
      "我目前最大的问题是方向还不够清楚，所以我正在通过岗位搜索和测评结果，把适合先尝试的方向缩小到 1-2 个。";
    const noInternship =
      expression.noInternshipAnswer.trim() ||
      "我确实正式实习经验不多，所以我现在不会把自己包装成很成熟的候选人。但我愿意从基础工作开始，先把流程、工具和岗位要求学清楚。我之前在学校里有过课堂汇报、资料整理和小组协作的经历，虽然不算正式工作经验，但也让我有基本的执行和沟通基础。如果有机会进入这个岗位，我会先把基础任务做好，再逐步提升。";

    return {
      workType: `我现在主要想找 ${direction} 这类起步岗位。根据我目前的经历和测评结果，我更适合从${focus}这些任务开始，而不是一上来就承担很强的不确定性。`,
      biggestProblem: `我现在最大的卡点是：${biggestProblem}。所以我会先用一周时间测试岗位方向、修改简历版本，并记录投递反馈，让下一步更具体。`,
      noInternship,
      summary: `可以补一句：我的测评倾向是「${dominant}」，所以我会优先选择职责清楚、能从基础任务开始的岗位。`,
    };
  }, [direction, dominant, expression, focus]);

  return (
    <PageShell
      eyebrow="轻量自我表达练习"
      title="先准备 3 个常见表达"
      description="这里不做沉重的面试训练，只把你最可能被问到的内容先说顺一点。"
    >
      <div className="space-y-5">
        <ExpressionQuestion
          label="1. 你现在想找什么类型的工作？"
          value={expression.workType}
          onChange={(value) => setExpression({ ...expression, workType: value })}
          optimized={optimized.workType}
        />
        <ExpressionQuestion
          label="2. 你觉得自己目前最大的问题是什么？"
          value={expression.biggestProblem}
          onChange={(value) => setExpression({ ...expression, biggestProblem: value })}
          optimized={optimized.biggestProblem}
        />
        <ExpressionQuestion
          label="3. 如果 HR 问「你没有实习经验，为什么能胜任」，你会怎么说？"
          value={expression.noInternshipAnswer}
          onChange={(value) => setExpression({ ...expression, noInternshipAnswer: value })}
          optimized={optimized.noInternship}
          extra={optimized.summary}
        />
      </div>
    </PageShell>
  );
}

function ExpressionQuestion({
  label,
  value,
  onChange,
  optimized,
  extra,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  optimized: string;
  extra?: string;
}) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-4">
      <label className="coach-label" htmlFor={label}>
        {label}
      </label>
      <textarea
        id={label}
        className="coach-input mt-2 min-h-28"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="先按自己的话写，不需要完美。"
      />
      <div className="mt-3 rounded-lg bg-emerald-50 p-4">
        <div className="mb-2 flex items-center gap-2 text-sm font-bold text-emerald-950">
          <Sparkles size={16} />
          优化版本
        </div>
        <p className="text-sm leading-7 text-emerald-950">{optimized}</p>
        {extra && <p className="mt-2 text-sm leading-7 text-emerald-900">{extra}</p>}
      </div>
    </div>
  );
}

function EmptyState({
  title,
  description,
  actionLabel,
  onAction,
}: {
  title: string;
  description: string;
  actionLabel: string;
  onAction: () => void;
}) {
  return (
    <div className="coach-card p-8 text-center">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
        <Sparkles size={22} />
      </div>
      <h1 className="mt-4 text-xl font-bold text-slate-950">{title}</h1>
      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-600">{description}</p>
      <button className="coach-button-primary mt-5" onClick={onAction}>
        {actionLabel}
        <ArrowRight size={17} />
      </button>
    </div>
  );
}

export default App;
