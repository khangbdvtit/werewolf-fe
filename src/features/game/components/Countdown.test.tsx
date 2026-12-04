import { act, render, screen } from '@testing-library/react'
import { Countdown } from './Countdown'

describe('Countdown', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it('counts down in m:ss and stops at zero', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-12-04T00:00:00Z'))
    render(<Countdown endsAt="2026-12-04T00:01:05Z" />)
    expect(screen.getByLabelText('Còn 65 giây')).toHaveTextContent('1:05')
    act(() => {
      vi.advanceTimersByTime(66_000)
    })
    expect(screen.getByLabelText('Còn 0 giây')).toHaveTextContent('0:00')
  })
})
