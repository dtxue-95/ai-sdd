# 数据统计卡片技术方案

## 1. 技术决策

- 使用 Vite + React + TypeScript 搭建最小可运行项目。
- 使用 Tailwind CSS 完成样式，通过父级 `dark` 类支持暗色主题。
- 使用 Vitest + React Testing Library 做组件测试。
- 组件放在 `src/components/StatsCard.tsx`，测试文件同目录。

## 2. 文件结构

```text
sdd-codex-demo/
├── AGENTS.md
├── docs/
│   ├── constitution.md
│   ├── spec.md
│   ├── plan.md
│   └── tasks.md
├── package.json
├── vite.config.ts
├── tsconfig.json
├── tailwind.config.js
├── postcss.config.js
└── src/
    ├── main.tsx
    ├── App.tsx
    ├── index.css
    └── components/
        ├── StatsCard.tsx
        └── StatsCard.test.tsx
```

## 3. 组件实现要点

- `value` 使用 `Intl.NumberFormat` 格式化。
- 趋势箭头使用内联 SVG 或文本符号，并设置 `aria-hidden`。
- 卡片容器统一 `rounded-xl border bg-white p-5 shadow-sm transition-shadow hover:shadow-md dark:bg-slate-900 dark:text-slate-100`。
- 宽度 `w-full max-w-[320px]`。
- `loading` 使用 `animate-pulse` 骨架块。

## 4. 测试要点

- AC1 渲染字段。
- AC2 趋势样式与箭头。
- AC3 加载态与 `aria-busy`。
- AC4 点击回调。
- AC5 暗色类名。

## 5. 风险

- Tailwind 暗色模式需要正确配置 `darkMode: 'class'`。
- 测试环境需要 jsdom 和 jest-dom matchers。
- 若点击目标覆盖整个卡片，需确保按钮嵌套语义正确。

## 6. 验证命令

```bash
npm install
npm test -- --run
npm run typecheck
npm run build
```
