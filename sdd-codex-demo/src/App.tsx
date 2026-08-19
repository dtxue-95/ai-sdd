import { useState } from 'react'
import { StatsCard } from './components/StatsCard'

/** 数据看板演示页面。 */
function App() {
  const [isDark, setIsDark] = useState(true)
  const [isLoading, setIsLoading] = useState(false)
  const [clickCount, setClickCount] = useState(0)

  return (
    <main className="min-h-screen bg-slate-100 text-slate-900">
      <div
        className={`${
          isDark ? 'dark' : ''
        } min-h-screen bg-slate-100 text-slate-900 dark:bg-slate-950 dark:text-slate-100`}
      >
        <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6">
          <header className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <h1 className="text-2xl font-semibold">数据看板</h1>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium shadow-sm transition hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 dark:border-slate-700 dark:bg-slate-900 dark:hover:bg-slate-800"
                onClick={() => setIsLoading((value) => !value)}
              >
                {isLoading ? '停止加载' : '模拟加载'}
              </button>
              <button
                type="button"
                className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium shadow-sm transition hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 dark:border-slate-700 dark:bg-slate-900 dark:hover:bg-slate-800"
                onClick={() => setIsDark((value) => !value)}
              >
                {isDark ? '切换浅色' : '切换暗色'}
              </button>
            </div>
          </header>

          <section className="w-full max-w-[320px]">
            <StatsCard
              title="本月销售额"
              value={1289043.56}
              trend="up"
              percent={12.5}
              loading={isLoading}
              onClick={() => setClickCount((value) => value + 1)}
            />
            <p className="mt-4 text-sm text-slate-500 dark:text-slate-400" aria-live="polite">
              已点击 {clickCount} 次
            </p>
          </section>
        </div>
      </div>
    </main>
  )
}

export default App
