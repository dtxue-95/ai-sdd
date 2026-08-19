# 团队规模化 AI 提效：SDD + Codex 落地指南

## 0. 文档定位

本文回答三个问题：

1. 前端团队能力参差不齐，如何规模化引入 AI 辅助编程而不失控？
2. Spec-Driven Development（SDD）到底怎么做？每个环节应该产出什么？
3. Codex 如何与 SDD 配合，并用一个真实 demo 项目全流程跑通？

核心结论：SDD 的价值不是“多写几份文档”，而是把团队约定转成 AI 可执行、人类可审查的契约。规范先行，AI 施工，机器自检，人工验收。

## 1. 为什么是 SDD

### 1.1 问题

团队直接放开 AI 编程时，通常会遇到：

- 成员提示词水平不一，同一个需求生成出完全不同的实现。
- AI 生成的代码“能跑但不像团队写的”，风格、边界处理、测试覆盖不一致。
- 缺少可追溯的验收依据，Reviewer 只能逐行猜，成本高且不稳定。
- 团队规范散落在口头或聊天记录中，AI 无法稳定读取。

### 1.2 SDD 的定义

SDD（Spec-Driven Development，规范驱动开发）的核心是：

> 先写规范，再让 AI 按图施工。规范是契约，实现是执行，测试是验收，人工是最终把关。

它把“需求”逐步转译成 AI 能稳定消费的中间产物：

```text
团队规则
  -> 功能规范（做什么）
  -> 技术方案（怎么做）
  -> 任务拆解（分几步）
  -> AI 实现 + 自验证
  -> 人工审查 + 规则回流
```

与“把一句话丢给 AI”相比，SDD 多花的是写规范的时间，省掉的是反复返工和不可控代码的修复时间。

### 1.3 SDD 的关键特征

| 特征 | 说明 |
| --- | --- |
| 规范入库 | spec/plan/tasks 进入 Git，变更可追溯、可评审 |
| 验收可测 | 每条需求对应 AC（Acceptance Criteria），可被测试和 Review 验证 |
| 任务可执行 | 大需求拆成 T1、T2...，每个任务有明确 DoD |
| AI 有边界 | `AGENTS.md` 自动加载规则，AI 知道什么能改、什么不能改 |
| 结果可回流 | Review 发现的偏差回写到规则或模板，而不是只修当前代码 |

## 2. SDD 六步闭环详解

### 2.1 第 1 步：团队规则 `constitution.md`

这是团队的“宪法”。内容不是泛泛而谈，而是 AI 必须遵守的硬约束。

建议包含：

- 技术栈基线：语言、框架、样式方案、测试方案。
- 代码红线：禁用 `any`、禁改核心架构文件、必须写 JSDoc 等。
- 测试要求：覆盖正常路径、边界、加载/空/错误、交互。
- 完成标准：测试、类型检查、lint、构建全部通过。
- AI 红线：不提交密钥、不删规范、不伪造测试通过。

本仓库示例：[sdd-codex-demo/docs/constitution.md](sdd-codex-demo/docs/constitution.md)

### 2.2 第 2 步：功能规范 `spec.md`

功能规范回答“做什么”。要写成可验收的契约，而不是流水账。

推荐结构：

1. 背景
2. 用户故事
3. 接口定义（Props、类型、函数签名）
4. 行为约束
5. 样式需求
6. 可访问性
7. 验收标准 AC1、AC2...
8. 非目标

示例（数据统计卡片）：

```ts
export interface StatsCardProps {
  title: string
  value: number
  trend: 'up' | 'down'
  percent: number
  loading?: boolean
  onClick?: () => void
}
```

对应验收标准：

```text
AC1：渲染标题、格式化数值、趋势方向和环比百分比。
AC2：trend="up" 与 trend="down" 分别渲染对应箭头和状态样式。
AC3：loading=true 时渲染骨架屏、aria-busy="true"，点击不触发 onClick。
AC4：点击卡片调用 onClick。
AC5：父容器添加 dark 类后显示暗色主题样式。
AC6：npm test、npm run typecheck、npm run build 全部通过。
```

### 2.3 第 3 步：技术方案 `plan.md`

技术方案回答“怎么做”。它不是长篇论文，而是可执行的决策记录。

建议包含：

- 技术决策：为什么用这个框架、这个库。
- 文件结构：AI 能据此决定在哪里创建文件。
- 实现要点：组件拆分、状态管理、样式方案。
- 测试策略：每个 AC 由哪个测试覆盖。
- 风险与对策。
- 验证命令。

### 2.4 第 4 步：任务拆解 `tasks.md`

任务拆解把方案变成 AI 能逐步执行的清单。

推荐规则：

- 任务足够小，单个任务最好半天到一天内完成。
- 每个任务都有验收条件。
- 任务之间按依赖顺序编号 T1、T2...
- 明确“不改什么”，例如：不得修改 `docs/`。

示例：

```text
T1：项目初始化
  - 初始化 Vite React TS、Tailwind、Vitest
  - 验收：npm test 可运行，typecheck 通过

T2：实现 StatsCard
  - 验收：满足 spec AC1-AC5

T3：编写组件测试
  - 验收：npm test -- --run 全部通过

T4：接入演示页面
  - 验收：npm run build 通过

T5：全量验证并写 review.md
  - 验收：test/typecheck/build/lint 全部成功
```

### 2.5 第 5 步：AI 实现 + 自验证

Codex 在项目根目录读取 `AGENTS.md`，自动加载规则。

实现阶段要强制 AI：

1. 先读 spec 和 tasks。
2. 只做任务范围内的改动。
3. 生成代码后运行 `npm test -- --run`、`npm run typecheck`、`npm run build`。
4. 修复所有失败，不得通过改断言“骗过”测试。

### 2.6 第 6 步：人工审查 `review.md`

人工审查重点不是逐行读 AI 代码，而是：

- 对照 spec 检查 AC 是否全部满足。
- 检查边界条件和异常处理。
- 检查可访问性、性能、安全性。
- 检查是否符合 constitution 红线。
- 把偏差回写到规则或模板。

## 3. Codex 如何承载 SDD

### 3.1 项目内规则自动加载

在项目根目录放 `AGENTS.md`：

```markdown
# SDD Codex Agent Rules

Before making any code change:
1. Read docs/constitution.md.
2. Read docs/spec.md.
3. Read docs/plan.md and docs/tasks.md.

Hard rules:
- Do not modify docs/ unless explicitly asked.
- Use TypeScript strict and React function components.
- Run npm test, typecheck, build, lint; fix failures.
```

这样，团队成员在 TUI 或 `codex exec` 中都会自动受到同一套规范约束。

### 3.2 Codex TUI 常用命令

| 命令 | 作用 | SDD 中的位置 |
| --- | --- | --- |
| `/init` | 扫描项目，生成或更新 `AGENTS.md` | 规则层 |
| `/model` | 根据任务复杂度切换模型 | 任务层 |
| `/plan` | 让 Codex 先输出计划，人类批准后再执行 | 方案/任务层 |
| `/mcp` | 连接 Figma/Pencil 等 MCP 服务 | 需求输入层 |
| `@file` | 引用具体文件，减少上下文噪声 | 执行层 |
| `/skills` | 沉淀团队可复用技能 | 规模化层 |

### 3.3 非交互执行：`codex exec`

CI、批量任务、演示项目更适合 `codex exec`：

```bash
codex exec -C ./sdd-codex-demo \
  --skip-git-repo-check \
  -s danger-full-access \
  --dangerously-bypass-approvals-and-sandbox \
  -o /tmp/result.txt \
  "按 docs/tasks.md 完成 T1-T5，并运行 test/typecheck/build"
```

注意：`danger-full-access` 和 bypass approvals 只适用于可信的自动化环境；团队日常 TUI 中不要关闭人工审批。

## 4. 团队规模化落地四阶段

### 4.1 第一阶段（1 周）：基础设施与规则

- 为骨干成员安装 Codex CLI、CC Switch，统一模型和 API 管理。
- 编写 `constitution.md`，明确技术栈、代码风格、测试标准和 AI 红线。
- 建好 `AGENTS.md`，让 Codex 自动加载规则。
- 组织 1 小时入门培训，每人完成一个表单组件级别的 SDD 示例。

### 4.2 第二阶段（2-3 周）：试点验证

- 选 1-2 周工作量的 CRUD 类功能。
- 严格走规则 -> spec -> plan -> tasks -> AI 实现 -> 人工审查。
- 记录每环节耗时、一次通过率、规范偏差，回填模板。

### 4.3 第三阶段（1 个月）：全面推广

- 建立公共 `spec-templates/` 和提示词库。
- 规定复杂组件必须先写 spec；AI PR 必须附带测试报告。
- 每周统计 AI 采纳率、审查通过率、规范偏差率。
- 每月分享优秀案例和踩坑经验。

### 4.4 第四阶段（持续）：规模化与自动化

- 将 SDD 流程接入 Jira/GitHub Issues。
- 封装团队 Skills：设计图转 React 组件、API 类型生成等。
- 探索无人值守的夜间重构、测试生成、依赖升级。

## 5. 保证质量与规范一致性的机制

### 5.1 强制代码审查

所有 AI 生成的 PR 至少一名人类 Reviewer。审查清单：

- 规范与实现是否一致。
- 边界条件和异常处理是否完备。
- 性能与安全是否达标。
- 测试是否覆盖关键路径。

### 5.2 AI 自验证

任务要求中强制：

```bash
npm test -- --run
npm run typecheck
npm run build
npm run lint
```

只有全部通过，AI 才能标记完成。

### 5.3 规则版本控制

`constitution.md` 纳入 Git，变更需评审。规则不是聊天记录，而是和代码一起演进的资产。

### 5.4 持续度量

| 指标 | 含义 | 目标示例 |
| --- | --- | --- |
| AI 采纳率 | AI 生成代码行数占比 | 按模块逐步提升 |
| 一次通过率 | AI 首次提交即通过审查的比例 | 试点期 >= 50% |
| 审查通过率 | AI PR 通过 Review 的比例 | 稳定期 >= 80% |
| 规范偏差率 | 不符合 constitution/spec 的变更比例 | 持续下降 |
| 交付周期 | 需求到合入的平均时长 | 对比基线下降 |

## 6. 复杂任务实战：JS 类组件重构为 TS 函数组件

场景：遗留项目中的多个 JS 类组件依赖内部设计系统，需要重构为 TypeScript 函数组件。

### 6.1 初始化与模型

```bash
cd legacy-project
codex
/init
/model gpt-5.5-codex
```

`/init` 让 Codex 识别 React + JS 项目并生成规则；`/model` 根据重构复杂度切换高精度模型。

### 6.2 连接设计稿 MCP

```text
/mcp
```

连接 Pencil 或 Figma MCP，让 Codex 可以读取 Frame URL 和节点信息。

### 6.3 用 `/plan` 生成计划

```text
/plan 将 src/legacy/components 下所有 .js 类组件重构为 TypeScript 函数式组件。
要求：
- 保留 props 和 state 逻辑，转换为 useState/useEffect。
- 生成 .tsx 和 interface Props。
- 样式与设计稿 frame id 保持一致。
- 重构后运行 npm run type-check 和 npm test 并确保通过。
```

Codex 会输出类似：

```text
计划 ID: plan_20260528_002
步骤1: 分析组件列表及依赖关系
步骤2: 为每个组件生成 TypeScript 接口定义
步骤3: 逐个转换组件
步骤4: 对照设计图更新样式
步骤5: 运行类型检查和单元测试
是否执行？[y/n]
```

人类先审查计划，再执行。

### 6.4 用 `@` 精准提问

```text
@src/legacy/components/DataTable.js 这个组件依赖外部 window 对象，重构时如何保持兼容？
```

`@` 减少上下文噪声，让 Codex 聚焦单个文件。

### 6.5 验证与迭代

```text
运行 npm run type-check 并修复所有错误
运行 npm test -- --coverage --changedSince=HEAD
```

失败时由 Codex 分析并修复，直到通过。

## 7. 提示词工程与工具组合实战：设计稿到组件

### 7.1 完整提示词模板

```text
你是一位资深前端工程师，遵循团队规则（TypeScript + React 函数组件 + Tailwind CSS + 暗色主题支持）。

任务：根据以下设计稿链接，生成一个“数据统计卡片”组件。
设计稿：https://pencil.com/file/abc123/dashboard-card

功能需求：
- 卡片展示标题、数值、趋势图标（上升/下降）、环比百分比。
- 数值和趋势通过 props 传入（value: number, trend: 'up' | 'down', percent: number）。
- 支持暗色主题：通过 CSS 变量或 dark: 修饰符自动适配。
- 响应式：移动端宽度 100%，PC 端最大宽度 320px。
- 鼠标悬停时有轻微阴影动画。

技术约束：
- 使用 Tailwind CSS，移动优先。
- 组件文件 StatsCard.tsx，包含 TypeScript 接口定义。
- 生成 Jest + React Testing Library 测试，覆盖正常渲染、暗色主题、点击事件。

额外要求：
- 缺少加载态时补充 skeleton loading。
- 输出组件、类型定义、测试文件和 JSDoc 注释。
```

### 7.2 工具组合流程

| 阶段 | 工具 | 动作 |
| --- | --- | --- |
| 快速原型 | Trae AI | 粘贴提示词生成组件和预览 |
| 精细调整 | Codex CLI | `@StatsCard.tsx` 继续调整，测试驱动修复 |
| 设计同步 | MCP | Pencil/Figma 改稿后自动更新类名 |
| 沉淀复用 | Skill | 将流程封装为 `/skills pencil-to-card` |

## 8. 全流程 Demo：真实跑通 SDD + Codex

### 8.1 Demo 范围

- 需求：实现一个支持暗色、响应式、加载态和点击交互的“数据统计卡片”。
- 项目：Vite + React + TypeScript + Tailwind CSS + Vitest。
- 方式：先用 SDD 文档定义规范，再让 Codex CLI 根据 `tasks.md` 施工并自验证。

### 8.2 产物位置

```text
/Users/jiuyu/Documents/文档需求梳理/sdd-codex-demo
```

关键文件：

- [AGENTS.md](sdd-codex-demo/AGENTS.md)
- [constitution.md](sdd-codex-demo/docs/constitution.md)
- [spec.md](sdd-codex-demo/docs/spec.md)
- [plan.md](sdd-codex-demo/docs/plan.md)
- [tasks.md](sdd-codex-demo/docs/tasks.md)
- [review.md](sdd-codex-demo/docs/review.md)
- [StatsCard.tsx](sdd-codex-demo/src/components/StatsCard.tsx)
- [StatsCard.test.tsx](sdd-codex-demo/src/components/StatsCard.test.tsx)
- [App.tsx](sdd-codex-demo/src/App.tsx)

### 8.3 实际执行的 Codex 命令

```bash
codex exec -C /Users/jiuyu/Documents/文档需求梳理/sdd-codex-demo \
  --skip-git-repo-check \
  -s danger-full-access \
  --dangerously-bypass-approvals-and-sandbox \
  -o /tmp/sdd_demo_final.txt \
  "按 docs/tasks.md 完成 T1-T5，初始化 Vite React TS + Tailwind + Vitest，实现 StatsCard，运行测试、typecheck、build 并修复问题。"
```

Codex 本次实际消耗约 87,453 tokens，完成了项目初始化、组件实现、测试编写、演示页接入和全部验证。

### 8.4 真实验证输出

测试：

```text
Test Files  1 passed (1)
Tests       5 passed (5)
```

类型检查：

```text
npm run typecheck
> tsc -b
```

构建：

```text
vite v8.2.1 building client environment for production...
✓ 17 modules transformed.
dist/index.html                   0.47 kB │ gzip:  0.33 kB
dist/assets/index-DNTL0yBm.css    9.07 kB │ gzip:  2.70 kB
dist/assets/index-J7GskD0Z.js   194.14 kB │ gzip: 61.29 kB
✓ built in 283ms
```

lint：

```text
npm run lint
> oxlint
```

### 8.5 AC 验收结果

| 验收标准 | 结果 |
| --- | --- |
| AC1 渲染标题、数值、趋势、百分比 | 通过 |
| AC2 up/down 箭头和状态样式 | 通过 |
| AC3 加载态与不可点击 | 通过 |
| AC4 点击回调 | 通过 |
| AC5 暗色主题 | 通过 |
| AC6 test/typecheck/build | 通过 |

### 8.6 Demo 说明了什么

- 规范不是摆设：Codex 自动读取 `AGENTS.md` 和 docs，没有改动 `docs/`。
- 任务拆解有效：T1-T5 被真实执行，而不是一次“猜需求”。
- 自验证有效：AI 主动运行 test/typecheck/build/lint，且人工复核全部通过。
- 模板可复用：把 `docs/` 复制到新项目，改 spec 和 tasks 即可开始新任务。

## 9. 可直接复制的模板

### 9.1 `AGENTS.md`

```markdown
# SDD Codex Agent Rules
1. Read docs/constitution.md, docs/spec.md, docs/plan.md, docs/tasks.md.
2. Do not modify docs/ unless explicitly asked.
3. Use TypeScript strict and React function components.
4. Run npm test, typecheck, build, lint and fix failures.
```

### 9.2 `constitution.md` 最小模板

```markdown
# 团队规则
- 技术栈：TypeScript + React 函数组件 + Tailwind CSS + Vitest。
- 禁止 any、enum；公共导出必须有 JSDoc。
- 新代码必须覆盖正常路径、边界、加载/空/错误、交互。
- 完成标准：test、typecheck、build、lint 全部通过。
- AI 红线：不提交密钥、不删规范、不伪造测试通过。
```

### 9.3 `spec.md` 最小模板

```markdown
# 功能规范
## 用户故事
## 接口定义
## 行为约束
## 样式需求
## 可访问性
## 验收标准
AC1:
AC2:
## 非目标
```

### 9.4 `tasks.md` 最小模板

```markdown
# 任务拆解
## T1：初始化
## T2：实现
## T3：测试
## T4：验证
```

### 9.5 `review.md` 最小模板

```markdown
# 审查报告
## 结论
## 验证结果
## 验收标准映射
## 阻塞问题
## 建议
```

## 10. 风险与 FAQ

### Q1：AI 写的测试可能只是“为了通过而通过”怎么办？

Review 对照 spec AC，不只检查测试是否绿色。对高风险逻辑，要求补边界用例并人工抽查。

### Q2：写规范会不会太慢？

前几个项目慢，后面靠模板会很快。规范投入产出比最高的是复杂组件、跨模块改动和涉及状态流转的需求。

### Q3：成员能力不齐，模板能拉平差距吗？

能。模板把“会写提示词”变成“会填表格”，把个人能力沉淀为团队资产。

### Q4：AI 改坏规范文件怎么办？

在 `AGENTS.md` 明确禁止修改 `docs/`，并将 docs 纳入 Git Review。

### Q5：什么时候不该用 AI 全自动？

涉及敏感数据、核心架构、故障恢复、法律合规等高影响场景，AI 只做草稿，人类必须深入审查并保留完整决策记录。

## 11. 结论

团队规模化 AI 提效的关键不是“用哪个模型”，而是“如何让 AI 在约束下工作”。SDD 提供约束，Codex 提供执行，测试和 Review 提供验收，规则回流让团队持续变强。

落地顺序建议：

1. 本周：写 constitution，装好 Codex，跑通一个表单级 SDD 示例。
2. 本月：选一个 CRUD 试点，沉淀模板和指标。
3. 下季度：全面推广，接入 Jira/GitHub，封装团队 Skills。
