# 智能学习错题 Agent — 前端分工与启动计划

## 项目背景

面向中学生的智能学习伴侣。围绕"上传作业 → 自动批改 → 错题归档 → 薄弱点定位 → 分层练习 → 多周期复盘 → 长效追踪"构建一站式错题管理与智能复习系统。

- **前端技术栈**：Vue3 + Element Plus + Vite + Pinia + Vue Router + ECharts + TypeScript
- **架构模式**：前后端分离，前端独立项目，通过 HTTP API 与后端通信
- **团队配置**：6 人（前端 2 人 + 后端 + Agent/Prompt + 测试等）

---

## 一、模块全景图

| 模块 | 对应场景 | 核心页面 |
|---|---|---|
| 上传批改 | 场景1 | 作业上传页、批改结果页、错题归档确认页 |
| 错题本 | 场景1产出 | 错题列表（筛选/搜索）、错题详情、知识点标注 |
| 薄弱巩固 | 场景2 | 知识漏洞看板、分层出题页、即时答题+批改 |
| 复盘报告 | 场景3 | 多周期报告页（日/周/单元/月考/学期）、图表可视化、PDF 导出 |
| 阶段考核 | 场景4 | 组卷页、限时答题页、成绩+掌握度判定页 |
| 知识图谱 | 场景5 | 个人知识图谱（节点图）、滚动复习提醒 |
| 通用 | — | 登录注册、首页仪表盘、个人中心、布局框架 |

---

## 二、两人分工（按垂直业务线拆分）

### A 同学 — 错题核心流（输入 → 归档 → 追踪）

| 页面 | 说明 |
|---|---|
| 首页仪表盘 | 概览卡片：错题数、掌握度、复习提醒、正确率趋势 |
| 作业上传页 | 图片/PDF 拖拽上传、预览、提交批改 |
| 批改结果页 | 题目识别结果、对错标注、知识点绑定展示、一键归档 |
| 错题本列表 | 按学科/日期/知识点/难度筛选、搜索、分页 |
| 错题详情 | 原题+作答+正确答案+知识点+解析 |
| 知识图谱页 | D3/ECharts 绘知识点节点图，颜色区分掌握程度 |
| 滚动复习页 | 7/14/30天重测提醒列表、重测入口 |

### B 同学 — 练习复盘流（练习 → 复盘 → 考核）

| 页面 | 说明 |
|---|---|
| 登录/注册 | 账号密码 + 验证码 |
| 布局框架 | 侧边导航 + 顶栏 + 内容区（Layout 壳） |
| 薄弱知识点看板 | 雷达图/柱状图展示薄弱点、难度层级选择 |
| 分层出题+答题页 | 四种难度选择、智能出题展示、作答交互、即时批改 |
| 复盘报告页 | 日/周/单元/月考/学期切换、图表面板、错题排行、正确率曲线 |
| 阶段考核-组卷 | 专项/单元/期中期末/高考 组卷配置、生成试卷 |
| 阶段考核-答题 | 限时倒计时、答题卡、提交判分、掌握度结果页 |
| 个人中心 | 基本信息、学科管理、密码修改 |

### 分工理由

- A 负责"输入→归档→长期追踪"闭环，页面间数据依赖强（上传→错题本→图谱），一人持有减少沟通成本
- B 负责"练习→复盘→考核"闭环，图表和交互复杂（ECharts、倒计时、组卷），集中精力攻克
- 工作量相当，A 偏数据展示与状态管理，B 偏交互与可视化

---

## 三、目录结构

```
src/
├── api/              # 按模块拆：auth.ts, upload.ts, errorBook.ts, practice.ts, report.ts, exam.ts
├── assets/
├── components/       # 公共组件
│   ├── common/       # 通用：FileUpload, KnowledgeTag, DifficultyBadge, Countdown
│   └── charts/       # 图表：RadarChart, LineChart, BarChart, KnowledgeGraph
├── composables/      # 复用逻辑 hooks
├── layouts/          # 布局（B 负责）
├── router/
├── stores/           # Pinia stores：user, errorBook, practice, report
├── types/            # TS 类型定义（两人共用）
├── utils/            # 工具函数
├── views/            # 页面
│   ├── dashboard/    # (A)
│   ├── upload/       # (A)
│   ├── error-book/   # (A)
│   ├── knowledge-graph/  # (A)
│   ├── practice/     # (B)
│   ├── report/       # (B)
│   ├── exam/         # (B)
│   └── auth/         # (B)
└── mock/             # 前期 Mock 数据（后端未就绪时使用）
```

---

## 四、接口规范（找后端对齐，第一天必须做）

```
POST   /api/upload/homework        # 上传作业（multipart）
GET    /api/grading/result/{id}    # 获取批改结果
POST   /api/error-book/archive     # 错题归档
GET    /api/error-book/list        # 错题列表
GET    /api/error-book/{id}        # 错题详情
GET    /api/knowledge/weak-points  # 薄弱知识点
POST   /api/practice/generate      # 生成练习题
POST   /api/practice/grade         # 批改练习
GET    /api/report/summary         # 复盘报告数据
POST   /api/exam/generate          # 组卷
POST   /api/exam/submit            # 提交考核
GET    /api/knowledge/graph        # 知识图谱数据
```

---

## 五、启动步骤（按顺序执行）

### 第 1 步：项目脚手架搭建（一起做，半天）

```bash
npm create vite@latest mistake-student-web -- --template vue-ts
cd mistake-student-web
npm install vue-router@4 pinia axios element-plus
npm install echarts @vueuse/core dayjs
npm install -D eslint prettier @types/node
```

### 第 2 步：约定目录结构和路由骨架（一起定）

### 第 3 步：确定接口规范（找后端对齐，必须今天做）

至少先把场景 1~2 的核心接口定义出来（路径 + 请求/响应 JSON 结构）

### 第 4 步：并行开工第一个页面（Day 1 下午开始）

- A 同学 → 作业上传页 + 路由 + API 封装 → 错题本列表
- B 同学 → 登录注册页 + Layout 布局框架 → 薄弱点看板

### 第 5 步：Mock 策略

后端大概率比前端慢。用 `vite-plugin-mock` 或在 `api/` 层加 mock 开关，本地 JSON 模拟返回数据。**不要等后端**。

---

## 六、提效建议

1. **Element Plus 直接用，不过度封装** — `el-upload`、`el-table`、`el-descriptions`、`el-tag`、`el-progress`、`el-timeline` 覆盖 80% UI 需求
2. **ECharts 图表做成可复用组件** — 雷达图、柱状图、折线图各封装一个，props 传入数据，两人共用
3. **先把每个页面骨架跑通**（路由能跳转、mock 数据能来），再打磨细节和动画
4. **先不做移动端响应式**，优先保证桌面端完整可用
5. **TypeScript 类型和 API 接口定义写在 `src/types/`**，两人共用同一份，避免联调扯皮

---

## 七、首日 Checklist

- [ ] 脚手架搭好、依赖装好
- [ ] 目录结构和路由骨架定下来
- [ ] 找后端要接口文档（至少场景 1 的核心 API）
- [ ] A 开始写作业上传页，B 开始写登录注册 + Layout
- [ ] Git 仓库建好，两人分分支开发（`feat/upload-errorbook` 和 `feat/auth-layout-practice`）
