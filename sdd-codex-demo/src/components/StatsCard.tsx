/**
 * 数据统计卡片组件。
 *
 * 展示指标标题、格式化数值、趋势方向、环比百分比，并支持加载态和点击交互。
 */
export interface StatsCardProps {
  /** 指标标题。 */
  title: string
  /** 指标数值。 */
  value: number
  /** 趋势方向。 */
  trend: 'up' | 'down'
  /** 环比百分比数值，例如 12.5 表示 12.5%。 */
  percent: number
  /** 是否显示加载骨架屏。 */
  loading?: boolean
  /** 点击卡片时执行的回调。 */
  onClick?: () => void
}

const valueFormatter = new Intl.NumberFormat('zh-CN', {
  maximumFractionDigits: 2,
})

const percentFormatter = new Intl.NumberFormat('zh-CN', {
  maximumFractionDigits: 2,
})

const trendStyles = {
  up: {
    label: '上升',
    badge:
      'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300',
  },
  down: {
    label: '下降',
    badge: 'bg-red-50 text-red-700 dark:bg-red-950/50 dark:text-red-300',
  },
} as const

function TrendIcon({ direction }: { direction: 'up' | 'down' }) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-4 w-4"
      aria-hidden="true"
    >
      {direction === 'up' ? (
        <path d="M10 15V5m0 0 4.5 4.5M10 5l-4.5 4.5" />
      ) : (
        <path d="M10 5v10m0 0 4.5-4.5M10 15l-4.5-4.5" />
      )}
    </svg>
  )
}

/** 数据统计卡片组件。 */
export function StatsCard({
  title,
  value,
  trend,
  percent,
  loading = false,
  onClick,
}: StatsCardProps) {
  const trendStyle = trendStyles[trend]
  const formattedValue = valueFormatter.format(value)
  const formattedPercent = percentFormatter.format(percent)
  const baseClassName =
    'w-full max-w-[320px] rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100'

  if (loading) {
    return (
      <div
        role="status"
        aria-busy="true"
        className={`${baseClassName} animate-pulse`}
      >
        <div className="h-3 w-24 rounded bg-slate-200 dark:bg-slate-700" />
        <div className="mt-4 h-7 w-32 rounded bg-slate-200 dark:bg-slate-700" />
        <div className="mt-4 h-4 w-20 rounded bg-slate-200 dark:bg-slate-700" />
      </div>
    )
  }

  const content = (
    <>
      <p className="text-sm text-slate-500 dark:text-slate-400">{title}</p>
      <p className="mt-3 text-3xl font-semibold tracking-normal">{formattedValue}</p>
      <span
        role="img"
        aria-label={`${trendStyle.label} ${formattedPercent}%`}
        className={`mt-4 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-sm font-medium ${trendStyle.badge}`}
      >
        <TrendIcon direction={trend} />
        <span aria-hidden="true">环比 {formattedPercent}%</span>
      </span>
    </>
  )

  if (onClick) {
    return (
      <button
        type="button"
        className={`${baseClassName} cursor-pointer text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 dark:focus-visible:ring-indigo-400`}
        onClick={onClick}
      >
        {content}
      </button>
    )
  }

  return <div className={baseClassName}>{content}</div>
}

export default StatsCard
