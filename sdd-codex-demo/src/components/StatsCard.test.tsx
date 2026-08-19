import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { StatsCard } from './StatsCard'

describe('StatsCard', () => {
  it('渲染标题、格式化数值、趋势方向和环比百分比', () => {
    render(
      <StatsCard title="本月收入" value={12345.678} trend="up" percent={12.5} />,
    )

    expect(screen.getByText('本月收入')).toBeInTheDocument()
    expect(screen.getByText('12,345.68')).toBeInTheDocument()
    expect(screen.getByRole('img', { name: '上升 12.5%' })).toBeInTheDocument()
    expect(screen.getByText('环比 12.5%')).toBeInTheDocument()
  })

  it('分别渲染上升和下降趋势的箭头与状态样式', () => {
    const { rerender } = render(
      <StatsCard title="指标" value={1} trend="up" percent={2} />,
    )

    const upBadge = screen.getByRole('img', { name: '上升 2%' })
    expect(upBadge).toHaveClass('text-emerald-700')
    expect(upBadge.querySelector('svg')).toHaveAttribute('aria-hidden', 'true')

    rerender(<StatsCard title="指标" value={1} trend="down" percent={2} />)

    const downBadge = screen.getByRole('img', { name: '下降 2%' })
    expect(downBadge).toHaveClass('text-red-700')
    expect(downBadge.querySelector('svg')).toHaveAttribute('aria-hidden', 'true')
  })

  it('加载时渲染骨架屏且不触发点击', () => {
    const onClick = vi.fn()

    render(
      <StatsCard
        title="本月收入"
        value={100}
        trend="up"
        percent={5}
        loading
        onClick={onClick}
      />,
    )

    const status = screen.getByRole('status')
    expect(status).toHaveAttribute('aria-busy', 'true')
    expect(status).toHaveClass('animate-pulse')
    expect(screen.queryByRole('button')).not.toBeInTheDocument()

    fireEvent.click(status)
    expect(onClick).not.toHaveBeenCalled()
  })

  it('点击卡片时调用 onClick', () => {
    const onClick = vi.fn()

    render(
      <StatsCard
        title="本月收入"
        value={100}
        trend="up"
        percent={5}
        onClick={onClick}
      />,
    )

    fireEvent.click(screen.getByRole('button'))
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('父级 dark 类下渲染暗色主题样式', () => {
    render(
      <div className="dark">
        <StatsCard title="本月收入" value={100} trend="down" percent={5} />
      </div>,
    )

    expect(screen.getByText('本月收入').closest('div')).toHaveClass(
      'dark:bg-slate-900',
    )
  })
})
