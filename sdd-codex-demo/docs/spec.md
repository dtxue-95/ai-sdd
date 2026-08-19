# 数据统计卡片（StatsCard）功能规范

## 1. 背景

数据看板需要展示单指标卡片：标题、数值、趋势方向和环比百分比。组件需要支持暗色主题、响应式布局、加载态和点击交互。

## 2. 用户故事

- 作为看板用户，我希望看到核心指标数值和涨跌方向，快速判断业务变化。
- 作为暗色模式用户，我希望卡片自动适配暗色主题。
- 作为移动端用户，我希望卡片占满可用宽度，在桌面端有合理上限。
- 作为开发人员，我希望组件具有稳定的 Props 和测试，便于复用。

## 3. 组件接口

```ts
export interface StatsCardProps {
  title: string;
  value: number;
  trend: 'up' | 'down';
  percent: number;
  loading?: boolean;
  onClick?: () => void;
}
```

行为约束：

- 数值使用 `Intl.NumberFormat('zh-CN', { maximumFractionDigits: 2 })` 格式化。
- 趋势为 `up` 时显示上升箭头和正向颜色；为 `down` 时显示下降箭头和负向颜色。
- `loading` 为 `true` 时渲染骨架屏，设置 `aria-busy="true"`，不触发点击。
- 有 `onClick` 时，组件渲染为语义化按钮；无 `onClick` 时渲染为普通卡片。

## 4. 样式需求

- 移动端宽度 `100%`，桌面端最大宽度 `320px`。
- 支持父级 `.dark` 下的暗色主题样式。
- 鼠标悬停时出现轻微阴影过渡。
- 圆角、间距使用 Tailwind 工具类实现，不引入内联样式。

## 5. 可访问性

- 图标使用 `aria-hidden="true"`，趋势语义通过文本或 `aria-label` 表达。
- 可点击卡片必须有可见的按钮语义和焦点样式。
- 加载态使用 `role="status"` 与 `aria-busy`。

## 6. 验收标准（AC）

- AC1：渲染标题、格式化数值、趋势方向和环比百分比。
- AC2：`trend="up"` 与 `trend="down"` 分别渲染对应箭头和状态样式。
- AC3：`loading=true` 时渲染骨架屏、`aria-busy="true"`，点击不触发 `onClick`。
- AC4：点击卡片调用 `onClick`。
- AC5：父容器添加 `dark` 类后，卡片显示暗色主题样式。
- AC6：`npm test`、`npm run typecheck`、`npm run build` 全部通过。

## 7. 非目标

- 不接入真实后端 API。
- 不做复杂图表或动画框架。
- 不改变现有路由和全局状态方案。
