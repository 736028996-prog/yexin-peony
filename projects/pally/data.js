/* Pally · 示例数据（全部为虚构，仅供 demo 展示） */
window.DB = {
  company: { name: '云朵科技', tag: '示例工作区', owner: '沈禾', role: '人力资源负责人', date: '2026年11月24日 星期二' },

  stats: [
    { key: 'todo', label: '待我审批', value: 7, unit: '项', hint: 'AI 同事已备好方案与依据', icon: 'check' },
    { key: 'talent', label: '企业人才资产', value: 83, unit: '人', hint: '银牌储备 3 位 · 4 位可激活', icon: 'spark' },
    { key: 'gap', label: '招聘缺口', value: 6, unit: '人', hint: '5 个岗位待补齐 · 2 场今日面试', icon: 'briefcase' },
    { key: 'staff', label: '在册员工', value: 65, unit: '人', hint: '6 个部门 · 8 人试用 · 13 笔待核薪', icon: 'users' }
  ],

  departments: [
    { name: '产品设计部', need: 1, seats: 10 },
    { name: '技术研发部', need: 2, seats: 24 },
    { name: '品牌市场部', need: 1, seats: 8 },
    { name: '客户成功部', need: 1, seats: 15 },
    { name: '运营支持部', need: 1, seats: 9 },
    { name: '人力行政部', need: 0, seats: 5 }
  ],

  employees: [
    { id: 'e1', name: '顾思远', dept: '产品设计部', title: '资深产品设计师', status: '在职', since: '2023-04-10', tenure: '3 年 7 个月', salary: 26000, due: '22,000–32,000', goal: 78, training: 2, look: 1, duty: '负责核心产品的交互与界面设计，组织用户访谈与可用性测试。', bio: '前云图科技设计负责人，主导过 3 个千万级 DAU 产品的体验改版。', award: '2025 年度最佳协作奖' },
    { id: 'e2', name: '吴晴', dept: '产品设计部', title: '产品设计师', status: '在职', since: '2024-08-01', tenure: '2 年 3 个月', salary: 19000, due: '16,000–22,000', goal: 64, training: 1, look: 2, duty: '负责增长线产品的界面设计与设计系统维护。', bio: '工业设计出身，擅长把复杂流程画成一眼能懂的图。', award: '设计系统共建者' },
    { id: 'e3', name: '俞安', dept: '产品设计部', title: '交互设计师', status: '试用期', since: '2026-09-15', tenure: '2 个月', salary: 15000, due: '13,000–18,000', goal: 42, training: 4, look: 3, duty: '负责 B 端后台的交互稿与走查。', bio: '校招入职，作品集里有一套完整的排班系统重设计。', award: '' },
    { id: 'e4', name: '白棠', dept: '产品设计部', title: '视觉设计师', status: '在职', since: '2022-11-07', tenure: '4 年', salary: 21000, due: '18,000–26,000', goal: 86, training: 0, look: 0, duty: '负责品牌视觉与营销素材的把关。', bio: '插画师出身，站内所有可爱小人都是她画的。', award: '2024 年度设计之星' },
    { id: 'e5', name: '温乔', dept: '产品设计部', title: '设计实习生', status: '试用期', since: '2026-10-20', tenure: '1 个月', salary: 6000, due: '5,000–8,000', goal: 30, training: 5, look: 2, duty: '协助整理素材库与设计走查记录。', bio: '视觉传达专业在读，负责素材库的日常维护。', award: '' },
    { id: 'e6', name: '许庭', dept: '产品设计部', title: '产品经理', status: '在职', since: '2023-06-19', tenure: '3 年 5 个月', salary: 24000, due: '20,000–30,000', goal: 71, training: 1, look: 1, duty: '负责排期与需求把关，写清楚每件事为什么做。', bio: '从客服转岗产品，最擅长听一线的抱怨。', award: '季度最佳需求' },

    { id: 'e7', name: '程川', dept: '技术研发部', title: '前端负责人', status: '在职', since: '2022-03-14', tenure: '4 年 8 个月', salary: 32000, due: '28,000–40,000', goal: 88, training: 0, look: 0, duty: '负责前端架构与工程效率，带 6 人小组。', bio: '写过两套开源组件库，代码评审以严格出名。', award: '技术委员会成员' },
    { id: 'e8', name: '宋扬', dept: '技术研发部', title: '后端工程师', status: '在职', since: '2024-02-26', tenure: '2 年 9 个月', salary: 27000, due: '24,000–34,000', goal: 66, training: 1, look: 1, duty: '负责业务中台与数据同步任务。', bio: '负责过日均 2 亿次请求的网关重构。', award: '' },
    { id: 'e9', name: '孟辰', dept: '技术研发部', title: '算法工程师', status: '在职', since: '2025-05-12', tenure: '1 年 6 个月', salary: 34000, due: '30,000–42,000', goal: 74, training: 2, look: 1, duty: '负责简历解析与岗位匹配模型。', bio: '论文被引用 200 余次，现在专心把模型调稳。', award: '专利 1 项' },
    { id: 'e10', name: '陶一凡', dept: '技术研发部', title: '测试工程师', status: '试用期', since: '2026-09-01', tenure: '3 个月', salary: 18000, due: '15,000–22,000', goal: 51, training: 3, look: 3, duty: '负责回归测试与线上问题复现。', bio: '以前做客服质检，现在把较真用在测试上。', award: '' },
    { id: 'e11', name: '陆闻', dept: '技术研发部', title: '数据分析师', status: '在职', since: '2023-09-04', tenure: '3 年 2 个月', salary: 25000, due: '21,000–30,000', goal: 80, training: 1, look: 2, duty: '负责招聘漏斗与人事看板的口径。', bio: '坚持每个指标都要能追到一行明细。', award: '' },
    { id: 'e12', name: '郑言', dept: '技术研发部', title: '运维工程师', status: '休假中', since: '2021-07-01', tenure: '5 年 4 个月', salary: 23000, due: '20,000–28,000', goal: 60, training: 0, look: 2, duty: '负责基础环境与发布流水线。', bio: '站内发布全自动化的主要推动者。', award: '五年员工' },

    { id: 'e13', name: '陆杉', dept: '品牌市场部', title: '品牌负责人', status: '在职', since: '2022-05-09', tenure: '4 年 6 个月', salary: 30000, due: '26,000–36,000', goal: 82, training: 1, look: 0, duty: '负责品牌策略与对外传播节奏。', bio: '做过一轮完整的品牌重塑，从 logo 到话术。', award: '品牌重塑主导者' },
    { id: 'e14', name: '苏婉', dept: '品牌市场部', title: '内容策划', status: '在职', since: '2024-11-18', tenure: '2 年', salary: 20000, due: '17,000–24,000', goal: 69, training: 2, look: 1, duty: '负责公众号与短视频脚本。', bio: '一个月能稳定产出 12 条可投放内容。', award: '' },
    { id: 'e15', name: '赵原', dept: '品牌市场部', title: '渠道运营', status: '在职', since: '2023-12-01', tenure: '2 年 11 个月', salary: 22000, due: '18,000–26,000', goal: 58, training: 3, look: 2, duty: '负责渠道投放与效果复盘。', bio: '把投放 ROI 从 1.4 拉到 2.3。', award: '' },
    { id: 'e16', name: '何语', dept: '品牌市场部', title: '视觉设计', status: '试用期', since: '2026-08-25', tenure: '4 个月', salary: 16000, due: '14,000–20,000', goal: 44, training: 3, look: 3, duty: '负责投放素材与活动页面。', bio: '产出快，正在熟悉品牌规范。', award: '' },
    { id: 'e17', name: '舒桐', dept: '品牌市场部', title: '市场助理', status: '在职', since: '2025-03-03', tenure: '1 年 8 个月', salary: 12000, due: '10,000–15,000', goal: 62, training: 1, look: 1, duty: '负责活动执行与物料对接。', bio: '最擅长把一堆零碎的事排成一张表。', award: '' },

    { id: 'e18', name: '陈潇', dept: '客户成功部', title: '客户成功负责人', status: '在职', since: '2022-01-10', tenure: '4 年 10 个月', salary: 29000, due: '25,000–35,000', goal: 84, training: 0, look: 0, duty: '负责大客户续约与团队管理。', bio: '在位期间年度续约率保持在 92% 以上。', award: '' },
    { id: 'e19', name: '夏宁', dept: '客户成功部', title: '客户成功经理', status: '在职', since: '2024-06-17', tenure: '2 年 5 个月', salary: 21000, due: '18,000–26,000', goal: 73, training: 2, look: 1, duty: '负责华南区客户落地与培训。', bio: '客户满意度回访常年第一。', award: '' },
    { id: 'e20', name: '周帆', dept: '客户成功部', title: '实施顾问', status: '在职', since: '2023-10-09', tenure: '3 年 1 个月', salary: 19000, due: '16,000–23,000', goal: 65, training: 3, look: 2, duty: '负责上线实施与数据迁移。', bio: '接手的项目极少延期。', award: '' },
    { id: 'e21', name: '潘青', dept: '客户成功部', title: '客服主管', status: '试用期', since: '2026-09-08', tenure: '2 个月', salary: 15000, due: '13,000–19,000', goal: 47, training: 4, look: 3, duty: '负责工单质量与服务流程。', bio: '带过 20 人客服团队，擅长做话术库。', award: '' },
    { id: 'e22', name: '李如风', dept: '客户成功部', title: '客服专员', status: '在职', since: '2025-02-14', tenure: '1 年 9 个月', salary: 11000, due: '9,000–14,000', goal: 59, training: 2, look: 1, duty: '负责一线工单与客户答疑。', bio: '首响平均 3 分钟。', award: '' },

    { id: 'e23', name: '梁澄', dept: '运营支持部', title: '运营负责人', status: '在职', since: '2021-11-22', tenure: '5 年', salary: 28000, due: '24,000–34,000', goal: 79, training: 1, look: 0, duty: '负责运营策略与跨部门协同。', bio: '把月度经营会开成了固定节奏。', award: '五年员工' },
    { id: 'e24', name: '叶澜', dept: '运营支持部', title: '活动运营', status: '在职', since: '2024-04-08', tenure: '2 年 7 个月', salary: 17000, due: '14,000–21,000', goal: 68, training: 2, look: 2, duty: '负责线上活动与用户召回。', bio: '一次召回活动拉回 3000 名沉睡用户。', award: '' },
    { id: 'e25', name: '黎朗泽', dept: '运营支持部', title: '内容运营', status: '在职', since: '2023-07-31', tenure: '3 年 4 个月', salary: 16000, due: '13,000–20,000', goal: 61, training: 1, look: 1, duty: '负责知识库与帮助中心内容。', bio: '把 400 篇帮助文档重写了一遍。', award: '' },
    { id: 'e26', name: '姜然', dept: '运营支持部', title: '项目助理', status: '试用期', since: '2026-10-12', tenure: '1 个月', salary: 10000, due: '8,000–13,000', goal: 33, training: 5, look: 3, duty: '协助排期与会议纪要。', bio: '刚毕业，正在熟悉项目流程。', award: '' },
    { id: 'e27', name: '唐澄', dept: '运营支持部', title: '数据运营', status: '在职', since: '2025-01-06', tenure: '1 年 10 个月', salary: 15000, due: '12,000–18,000', goal: 57, training: 2, look: 2, duty: '负责日常数据巡检与异常提醒。', bio: '发现过一次口径错误，避免了误判。', award: '' },

    { id: 'e28', name: '林遥', dept: '人力行政部', title: 'hrbp', status: '在职', since: '2022-09-05', tenure: '4 年 2 个月', salary: 24000, due: '20,000–28,000', goal: 76, training: 2, look: 0, duty: '负责业务线的组织与人才盘点。', bio: '和每个业务负责人每月固定聊一次。', award: '' },
    { id: 'e29', name: '方舟', dept: '人力行政部', title: '招聘专员', status: '在职', since: '2024-03-11', tenure: '2 年 8 个月', salary: 15000, due: '12,000–19,000', goal: 70, training: 1, look: 1, duty: '负责岗位发布与初面安排。', bio: '平均 9 天关掉一个岗位。', award: '' },
    { id: 'e30', name: '韩可', dept: '人力行政部', title: '行政专员', status: '试用期', since: '2026-09-22', tenure: '2 个月', salary: 9000, due: '8,000–12,000', goal: 40, training: 3, look: 3, duty: '负责办公与团建事务。', bio: '到岗两周就把领用流程跑顺了。', award: '' }
  ],

  coworkers: [
    { id: 'c1', name: '寻访搭档', desc: '新岗位匹配人才库', trigger: '发布新岗位时 · 每日 09:00 定时扫描', how: '扫描库内银牌与过往人选，生成推荐名单待你确认', prefs: 1, pending: 3, runs: 0, look: 1 },
    { id: 'c2', name: '面试搭档', desc: '自动排期与超时催评', trigger: '进入面试阶段 · 面后满 24h 未填反馈', how: '避开日程冲突生成排期建议，超时自动生成催评待办', prefs: 1, pending: 2, runs: 0, look: 2 },
    { id: 'c3', name: '初筛搭档', desc: '简历核对要求与薪资预算', trigger: '导入简历或新增候选人时自动运行', how: '提取技能证据并对比岗位预算（仅作标记，不自动淘汰）', prefs: 1, pending: 0, runs: 12, look: 3 },
    { id: 'c4', name: '核薪搭档', desc: '月度薪资草稿与异动复核', trigger: '每月核薪期 · 新增调薪或培训逾期时', how: '只读扫描未确认薪资草稿、调薪申请与逾期事项并提醒复核', prefs: 1, pending: 2, runs: 4, look: 4 }
  ],

  skills: [
    { id: 's1', name: '根据简历和岗位准备追问', scene: '面试', desc: '把已记录的经历和待确认的问题分开，点位可回溯到来源档案。', used: 26 },
    { id: 's2', name: '预算与期望薪资核对', scene: '薪酬', desc: '逐人比对期望薪资与岗位预算，标出需要再确认的候选人。', used: 18 },
    { id: 's3', name: '面试反馈催办', scene: '面试', desc: '找出超时未填反馈的面试官，生成一条可批量发送的催办。', used: 12 },
    { id: 's4', name: '开新岗前的翻库推荐', scene: '招聘', desc: '按岗位要求匹配库内人选，给出可激活名单与理由。', used: 9 },
    { id: 's5', name: '月度异动巡检', scene: '薪酬', desc: '列出入职、调薪、请假造成的台账异动，逐条给出核对结论。', used: 7 },
    { id: 's6', name: '试用期跟进提醒', scene: '组织', desc: '按入职日推算转正节点，提前一周生成面谈待办。', used: 5 }
  ],

  todos: [
    { id: 't1', group: '排期', title: '确认「资深产品设计师」二面时间', who: '唐晓晓 · 面试官 程川', ai: '避开 11/25 10:00 的评审会，建议改到 15:00', level: '待确认' },
    { id: 't2', group: '排期', title: '确认「前端工程师」一面时间', who: '许安然 · 面试官 宋扬', ai: '候选人只有周四下午有空，已按其时间起草', level: '待确认' },
    { id: 't3', group: '催评', title: '催促 2 位面试官填写反馈', who: '陶一凡 · 沈逸', ai: '面后已超 26 小时，草稿已备好可直接发送', level: '待确认' },
    { id: 't4', group: '翻库', title: '为新岗位激活 2 位银牌候选人', who: '陈予安 · 周明远', ai: '技能命中 5/6，冷却期已过，可发一条问候', level: '待确认' },
    { id: 't5', group: '核薪', title: '核对 3 笔薪资草稿异动', who: '顾思远 · 俞安 · 潘青', ai: '入职与调薪各 1 笔，另有 1 笔请假扣减待确认', level: '待确认' },
    { id: 't6', group: '翻库', title: '跟进未登记期望薪资的 2 位候选人', who: '沈逸 · 江沐', ai: '谈薪前需要补登记，否则无法核对预算', level: '待确认' },
    { id: 't7', group: '培训', title: '提醒 5 位新人完成入职必修课', who: '温乔等 5 人', ai: '其中 2 人已逾期 3 天，建议直接安排一次集中学习', level: '待确认' }
  ],

  doneTodos: [
    { title: '确认「客户成功经理」三面排期', who: '夏宁 · 11/22 14:00', result: '已确认' },
    { title: '发送 3 条面试反馈催办', who: '技术研发部', result: '已发送' },
    { title: '批准顾思远年假 2 天', who: '11/28 – 11/29', result: '已批准' }
  ],

  jobs: [
    { id: 'j1', name: '资深产品设计师', dept: '产品设计部', status: '招聘中', salary: '22,000–32,000 元/月', headcount: '1 人 · 空缺 1 人', owner: '林遥', due: '2026-12-02', exp: '3–5 年', edu: '本科及以上', city: '杭州 · 滨江区', hours: '周一至周五 09:30–18:30，午休 1 小时',
      duties: ['负责核心产品的交互与界面设计，组织用户访谈和可用性测试。', '与产品、研发团队一起制定设计规范，跟进上线后的体验改进。'],
      reqs: ['能独立推进企业产品从调研到上线，并提供一段完整的作品案例。', '熟悉原型设计和可用性测试，能把用户反馈转化为可验证的改进方案。'],
      perks: '13 薪，年度绩效奖金；设计学习预算、年度体检、带薪年假' },
    { id: 'j2', name: '前端工程师', dept: '技术研发部', status: '招聘中', salary: '20,000–30,000 元/月', headcount: '2 人 · 空缺 2 人', owner: '方舟', due: '2026-12-10', exp: '2–4 年', edu: '本科及以上', city: '杭州 · 滨江区', hours: '周一至周五 09:30–18:30，午休 1 小时',
      duties: ['负责工作台前端的组件开发与性能优化。', '参与设计系统落地，保证多端体验一致。'],
      reqs: ['熟悉 TypeScript 与主流框架，有组件库维护经验。', '对可访问性与交互动效有实际落地经验。'],
      perks: '13 薪，技术分享津贴，弹性上下班' },
    { id: 'j3', name: '客户成功经理', dept: '客户成功部', status: '面试中', salary: '16,000–24,000 元/月', headcount: '1 人 · 空缺 1 人', owner: '陈潇', due: '2026-12-08', exp: '2–3 年', edu: '大专及以上', city: '杭州 · 滨江区', hours: '周一至周五 09:30–18:30，午休 1 小时',
      duties: ['负责区域客户的上线落地与日常跟进。', '沉淀客户培训材料，提升续约与转介绍。'],
      reqs: ['有 B 端客户成功或实施经验。', '表达清楚，能把客户问题翻译成需求。'],
      perks: '续约奖金，差旅补贴' },
    { id: 'j4', name: '内容策划', dept: '品牌市场部', status: '待启动', salary: '15,000–22,000 元/月', headcount: '1 人 · 空缺 1 人', owner: '陆杉', due: '2026-12-20', exp: '1–3 年', edu: '本科及以上', city: '杭州 · 滨江区', hours: '周一至周五 09:30–18:30，午休 1 小时',
      duties: ['负责公众号与短视频的内容策划与脚本。', '配合活动节奏产出可投放素材。'],
      reqs: ['有稳定的内容产出记录。', '能独立完成从选题到发布的全流程。'],
      perks: '内容激励，年度体检' },
    { id: 'j5', name: '测试工程师', dept: '技术研发部', status: '招聘中', salary: '15,000–22,000 元/月', headcount: '1 人 · 空缺 1 人', owner: '方舟', due: '2026-12-15', exp: '1–3 年', edu: '大专及以上', city: '杭州 · 滨江区', hours: '周一至周五 09:30–18:30，午休 1 小时',
      duties: ['负责回归测试与线上问题复现。', '维护自动化用例，缩短发布前的验证时间。'],
      reqs: ['有接口测试与自动化用例编写经验。', '沟通细致，能写清楚一个问题的复现路径。'],
      perks: '13 薪，弹性上下班' }
  ],

  candidates: [
    { id: 'k1', name: '唐晓晓', job: '资深产品设计师', stage: '面试', step: '二面', exp: '24,000–28,000 元/月', src: '内推', note: '作品集完整，做过同类型工作台；待确认离职时间。', feedback: '一面 82 分 · 逻辑清楚，追问设计决策时答得稳。' },
    { id: 'k2', name: '沈逸', job: '资深产品设计师', stage: '面试', step: '一面', exp: '未登记', src: 'BOSS 直聘', note: '来自竞品团队，界面能力强；期望薪资还没谈。', feedback: '' },
    { id: 'k3', name: '江沐', job: '资深产品设计师', stage: '面试', step: '待谈薪', exp: '未登记', src: '拉勾', note: '设计系统经验扎实，二面通过。', feedback: '二面 85 分 · 适合负责规范落地。' },
    { id: 'k4', name: '许安然', job: '前端工程师', stage: '面试', step: '一面', exp: '22,000–26,000 元/月', src: '官网投递', note: '组件库维护经验 3 年，只有周四下午有空。', feedback: '' },
    { id: 'k5', name: '李星野', job: '前端工程师', stage: '面试', step: '一面', exp: '22,000–25,000 元/月', src: '内推', note: '偏工程效率方向，做过构建提速。', feedback: '' },
    { id: 'k6', name: '夏宁', job: '客户成功经理', stage: 'Offer', step: '待发 Offer', exp: '18,000–22,000 元/月', src: '猎头', note: '谈薪已对齐，报到时间待定。', feedback: '三面 88 分 · 客户沟通案例讲得很实。' },
    { id: 'k7', name: '周帆', job: '客户成功经理', stage: '初筛', step: '待初筛', exp: '未登记', src: '官网投递', note: '实施背景，简历里项目描述清晰。', feedback: '' },
    { id: 'k8', name: '罗文', job: '客户成功经理', stage: 'Offer', step: '入职交接', exp: '17,000–20,000 元/月', src: '内推', note: '已接受 Offer，12/1 报到，交接清单已发。', feedback: '全部通过。' },
    { id: 'k9', name: '温知夏', job: '内容策划', stage: 'Offer', step: '已发 Offer', exp: '16,000–19,000 元/月', src: '公众号留言', note: '内容产出稳定，等待答复。', feedback: '二面 80 分 · 选题感觉好。' },
    { id: 'k10', name: '许嘉铭', job: '内容策划', stage: '初筛', step: '待初筛', exp: '15,000–18,000 元/月', src: '拉勾', note: '品牌传播方向，作品集偏活动。', feedback: '' },
    { id: 'k11', name: '陶一凡', job: '测试工程师', stage: '面试', step: '一面', exp: '17,000–20,000 元/月', src: '官网投递', note: '接口测试熟练，反馈还没填。', feedback: '' },
    { id: 'k12', name: '林知意', job: '测试工程师', stage: '初筛', step: '待初筛', exp: '16,000–19,000 元/月', src: '内推', note: '自动化用例写得细。', feedback: '' }
  ],

  stages: ['初筛', '面试', 'Offer', '入职'],

  talents: [
    { id: 'p1', name: '陈予安', tag: '银牌', title: '高级前端工程师', from: '星云互娱', city: '杭州', exp: '24,000–27,000', skills: ['JavaScript', '组件开发', '性能优化'], cool: false },
    { id: 'p2', name: '周明远', tag: '银牌', title: '资深体验设计师', from: '领羊数科', city: '杭州', exp: '27,000–31,000', skills: ['设计系统', '交互设计', '用户研究'], cool: false },
    { id: 'p3', name: '林致远', tag: '前员工', title: '前客户成功主管', from: '回流候选', city: '杭州', exp: '19,000–22,000', skills: ['客户培训', '续约管理', '产品实施'], cool: false },
    { id: 'p4', name: '苏晓晴', tag: '银牌', title: '数据运营专家', from: '极光零售', city: '杭州', exp: '15,000–18,000', skills: ['SQL', '指标体系', '经营分析'], cool: false },
    { id: 'p5', name: '许嘉铭', tag: '冷却期', title: '品牌策划', from: '轻舟传媒', city: '杭州', exp: '15,000–18,000', skills: ['品牌传播', '内容策划'], cool: true },
    { id: 'p6', name: '江知微', tag: '银牌', title: '前端技术专家', from: '智汇云', city: '杭州', exp: '28,000–34,000', skills: ['JavaScript', '组件开发', '性能优化'], cool: false },
    { id: 'p7', name: '唐晓晓', tag: '跟进中', title: '资深产品设计师', from: '在流程中', city: '杭州', exp: '24,000–28,000', skills: ['用户研究', '交互设计'], cool: false },
    { id: 'p8', name: '李星野', tag: '一面', title: '前端工程师', from: '在流程中', city: '杭州', exp: '22,000–25,000', skills: ['JavaScript', '组件开发', '设计系统'], cool: false },
    { id: 'p9', name: '沈逸', tag: '一面', title: '资深产品设计师', from: '在流程中', city: '杭州', exp: '未登记', skills: ['交互设计', '设计系统'], cool: false },
    { id: 'p10', name: '温知夏', tag: '已发 Offer', title: '品牌策划', from: '在流程中', city: '杭州', exp: '未登记', skills: ['经营分析', '品牌传播', '渠道复盘'], cool: false },
    { id: 'p11', name: '罗文', tag: '待入职', title: '客户成功经理', from: '在流程中', city: '杭州', exp: '未登记', skills: ['客户培训'], cool: false },
    { id: 'p12', name: '钟予', tag: '跟进中', title: '数据运营', from: '在流程中', city: '杭州', exp: '未登记', skills: ['BOSS 直聘'], cool: false },
    { id: 'p13', name: '许安然', tag: '一面', title: '前端工程师', from: '在流程中', city: '杭州', exp: '未登记', skills: ['JavaScript', '性能优化'], cool: false },
    { id: 'p14', name: '卢初', tag: '跟进中', title: '品牌策划', from: '在流程中', city: '杭州', exp: '未登记', skills: ['客户培训', '产品实施', '品牌传播'], cool: false },
    { id: 'p15', name: '向宁', tag: '二面', title: '前端工程师', from: '在流程中', city: '杭州', exp: '24,000 · 13 薪', skills: ['JavaScript', '交互设计'], cool: false },
    { id: 'p16', name: '林知意', tag: '待谈薪', title: '数据运营', from: '在流程中', city: '杭州', exp: '16,000–18,000', skills: ['渠道复盘'], cool: false },
    { id: 'p17', name: '周棋', tag: '待发 Offer', title: '客户成功经理', from: '在流程中', city: '杭州', exp: '未登记', skills: ['客户培训', '续约管理'], cool: false },
    { id: 'p18', name: '江沐', tag: 'Pass', title: '资深产品设计师', from: '在流程中', city: '杭州', exp: '未登记', skills: ['用户研究', '交互设计'], cool: false }
  ],

  questions: [
    { id: 'q1', dim: '用户研究', q: '讲一次你把用户反馈变成了产品改动，怎么验证改对了？', focus: '看是否会先定义问题，再看数据或实验。', probe: '如果数据没有明显变化，你会怎么判断？', anchor: '5 分：说清假设、指标与对照。3 分：只讲改了什么。' },
    { id: 'q2', dim: '设计决策', q: '有人不同意你的方案时，你怎样推进？', focus: '看沟通方式，是讨论还是硬推。', probe: '举一个最后你被说服的例子。', anchor: '5 分：能区分目标分歧和方案分歧。' },
    { id: 'q3', dim: '工程协作', q: '你怎样和研发一起落地设计系统？', focus: '看是否有规范、组件与走查机制。', probe: '规范被绕过时你怎么处理？', anchor: '5 分：有可执行的约束和代办机制。' },
    { id: 'q4', dim: '业务理解', q: '这个岗位你对标的业务目标是什么？', focus: '看是否把设计连到业务指标。', probe: '你会先看哪三个数？', anchor: '5 分：能说出具体指标和负责范围。' },
    { id: 'q5', dim: '抗压与节奏', q: '同时三条线在推，你怎么排？', focus: '看是否有明确的取舍依据。', probe: '讲一次你主动砍掉需求的经历。', anchor: '5 分：有优先级规则，不是靠加班。' }
  ],

  courses: [
    { id: 'co1', name: '入职必修：公司与业务全景', who: 8, due: '2026-11-26', status: '进行中', progress: 62 },
    { id: 'co2', name: '信息安全与数据合规', who: 8, due: '2026-11-20', status: '已逾期', progress: 40 },
    { id: 'co3', name: '设计系统入门', who: 3, due: '2026-12-05', status: '进行中', progress: 25 },
    { id: 'co4', name: '客户沟通工作法', who: 4, due: '2026-12-12', status: '未开始', progress: 0 }
  ],

  salaryRows: [
    { name: '顾思远', base: 26000, bonus: 2000, deduct: 0, note: '调薪 +2,000（11 月生效）', flag: '异动' },
    { name: '俞安', base: 15000, bonus: 0, deduct: 0, note: '新入职按天折算', flag: '异动' },
    { name: '潘青', base: 15000, bonus: 500, deduct: 0, note: '试用期 90%', flag: '确认' },
    { name: '白棠', base: 21000, bonus: 1500, deduct: 0, note: '无变动', flag: '确认' },
    { name: '程川', base: 32000, bonus: 3000, deduct: 0, note: '无变动', flag: '确认' },
    { name: '郑言', base: 23000, bonus: 0, deduct: 1200, note: '年假 2 天已用完，按事假扣减', flag: '异动' }
  ],

  goals: [
    { name: '顾思远', period: '2026 Q4', goal: '完成工作台改版并跑通可用性测试', progress: 78, note: '测试已完成 2 轮' },
    { name: '程川', period: '2026 Q4', goal: '发布前构建时间降到 6 分钟内', progress: 88, note: '当前 7 分 10 秒' },
    { name: '陈潇', period: '2026 Q4', goal: '年度续约率保持 90% 以上', progress: 84, note: '当前 92%' },
    { name: '赵原', period: '2026 Q4', goal: '渠道 ROI 提升到 2.5', progress: 58, note: '当前 2.3，需要再压一次成本' },
    { name: '姜然', period: '试用期 1 个月', goal: '独立完成一次排期与纪要', progress: 33, note: '仍在带教阶段' }
  ],

  notices: [
    '品牌策划有 2 位跟进中的候选人尚未登记期望薪资。',
    '信息安全必修课有 2 人逾期 3 天，建议安排集中学习。',
    '11 月核薪有 3 笔异动待确认。'
  ]
};
