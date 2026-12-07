# Pally · AI 人事工作台 Demo

一个可以直接点开就会动的 AI 人事工作台前端 demo：AI 对话、AI 同事、待办审批、企业人才库、员工与招聘管理都在同一个工作台里。

- **在线 demo**：https://736028996-prog.github.io/pally-hr/
- **全部为示例数据**，没有后端，刷新即恢复初始状态；不收集任何信息。
- 视觉与信息结构参照了好朋友黄锡源的 [HR 搭档](https://www.huangxiyuan.net/projects/hr-studio) 项目，按他的授权照着改的展示稿；代码、文案与插画都是本项目自己写的，没有复制对方的源码或截图。

## 做什么

| 模块 | 内容 |
| --- | --- |
| 今日总览 | AI 待确认提示、四项指标、组织地图（点工位看档案）、今日事项、人事进度、人事简报 |
| AI 对话 | 绑定了岗位上下文的对话，内置规则引擎做离线秒查（薪资预算对照 / 排期催评 / 人才库翻库） |
| 待办审批 | 日常待办与 AI 建议同屏，可逐条确认，AI 给依据 |
| 人才库 | 银牌、前员工、冷却期、在职活水的分类与检索，点开看人才资产 |
| AI 同事 | 寻访 / 面试 / 初筛 / 核薪 四位搭档，标出触发时机与执行方式 |
| 技能广场 | 招聘、面试、薪酬、组织场景的标准技能卡片 |
| 招聘管理 | 岗位需求、候选人看板（可拖拽换阶段）、面试题库、Offer 与入职 |
| 员工管理 | 组织地图、薪酬台账、目标绩效、新人培训 |

## 本地运行

不需要构建，任何静态服务器都行：

```bash
cd pally-hr
python3 -m http.server 8000
# 打开 http://127.0.0.1:8000
```

也可以直接双击 `index.html`。

## 文件结构

```
index.html    页面外壳
styles.css    设计变量与全部样式（薄荷绿 + 圆角卡片 + 手绘感头像）
data.js       示例数据：员工、部门、岗位、候选人、人才库、待办、题库、课程……
app.js        路由、视图渲染、座位与卡片抽屉、聊天规则引擎、看板拖拽
```

头像不是图片文件，是用 `app.js` 里的 `avatar()` 现场生成的 SVG，所以没有素材依赖，改配色只改 `PAL` 数组。

## 改哪里

- 公司名、日期、负责人：`data.js` 里的 `DB.company`
- 组织地图人数与部门：`DB.departments`、`DB.employees`
- 招聘看板：`DB.stages` 决定列，`DB.candidates[].stage` 决定卡片落在哪列
- 左侧导航：`app.js` 里的 `navGroups()`
- 配色：`styles.css` 顶部 `:root` 变量

## 后台底座

人事业务的后端参考的是开源项目 [Horilla HRMS](https://github.com/horilla-opensource/horilla)（Django，员工、招聘、考勤、薪酬、绩效齐全，自带 REST API）。
本项目对应的 fork：[736028996-prog/horilla-hr](https://github.com/736028996-prog/horilla-hr)。

目前这个 demo 和 Horilla 还没有接线，下一步是把 `data.js` 换成一个 `api.js`，逐模块读 Horilla 的接口：

1. 员工与部门 → Horilla 的 Employee / Department
2. 岗位与候选人 → Recruitment（Job Position / Candidate）
3. 薪酬 → Payroll
4. 绩效 → Performance
5. 待办审批 → Horilla 的审批记录

## 说明

- 界面里出现的公司、人名、薪资、简历都是虚构示例。
- 按钮里的「导出」「新建岗位」「导入 SKILL.md」等是示意，点了只弹提示。
- 没有接入真实 AI 模型，对话回复来自 `app.js` 里 `chatReply()` 的三条规则。
