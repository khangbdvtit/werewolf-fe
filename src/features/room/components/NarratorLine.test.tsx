import { act, fireEvent, render, screen } from '@testing-library/react'
import { NarratorLine } from './NarratorLine'

const msg = (id: string, text: string) => ({ id, text, key: 'K', params: {} })

function mockReducedMotion(reduce: boolean) {
  vi.stubGlobal('matchMedia', (q: string) => ({ matches: reduce && q.includes('reduce') }))
}

describe('NarratorLine', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    mockReducedMotion(false)
  })
  afterEach(() => {
    vi.useRealTimers()
  })

  it('types the line, announces it in full, and finishes on tap', () => {
    const { container } = render(<NarratorLine messages={[msg('1', 'Trời tối.')]} />)
    expect(screen.getByText('Trời tối.', { selector: '[aria-live]' })).toBeInTheDocument()
    for (let i = 0; i < 3; i++)
      act(() => {
        vi.advanceTimersByTime(28)
      })
    expect(container).toHaveTextContent('Trờ▌')

    fireEvent.click(screen.getByText(/Trờ/, { selector: 'p[aria-hidden]' }))
    expect(container.querySelector('p[aria-hidden]:last-of-type')).toHaveTextContent(/^Trời tối\.$/)
  })

  it('shows the previous line in full as soon as a new one arrives', () => {
    const { rerender } = render(<NarratorLine messages={[msg('1', 'Câu một dài.')]} />)
    rerender(<NarratorLine messages={[msg('1', 'Câu một dài.'), msg('2', 'Câu hai.')]} />)
    expect(screen.getByText('Câu một dài.', { selector: 'p[aria-hidden]' })).toBeInTheDocument()
    expect(screen.getByText('Câu hai.', { selector: '[aria-live]' })).toBeInTheDocument()
  })

  it('shows the whole line at once with reduced motion', () => {
    mockReducedMotion(true)
    render(<NarratorLine messages={[msg('1', 'Trời sáng.')]} />)
    expect(screen.getByText('Trời sáng.', { selector: 'p[aria-hidden]' })).toBeInTheDocument()
  })
})
