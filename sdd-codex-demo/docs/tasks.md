# 数据统计卡片任务拆解

## T1：项目初始化

- [ ] 使用 Vite React TypeScript 模板初始化项目。
- [ ] 配置 Tailwind CSS，`darkMode: 'class'`。
- [ ] 配置 Vitest、Testing Library、jsdom、jest-dom。
- [ ] 定义 `typecheck`、`test`、`build` 脚本。

验收：`npm test` 能运行一个空测试；`npm run typecheck` 通过。

## T2：实现 StatsCard 组件

- [ ] 定义 `StatsCardProps` 和默认导出组件。
- [ ] 实现数值格式化、趋势箭头、loading 骨架屏、暗色主题、点击交互。
- [ ] 添加 JSDoc。

验收：满足 `docs/spec.md` AC1-AC5。

## T3：编写组件测试

- [ ] 覆盖渲染、趋势、loading、点击、暗色主题五个场景。

验收：`npm test -- --run` 全部通过。

## T4：接入演示页面

- [ ] 在 `App.tsx` 中展示一个 `StatsCard` 示例，包含 loading 切换或静态展示。

验收：`npm run dev` 可预览组件，`npm run build` 通过。

## T5：全量验证

- [ ] 运行 `npm test -- --run`、`npm run typecheck`、`npm run build`。
- [ ] 修复所有失败，并将结果写入 `docs/review.md`。

验收：三条命令全部成功。
