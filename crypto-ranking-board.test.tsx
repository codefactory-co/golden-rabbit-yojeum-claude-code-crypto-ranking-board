import { render, screen } from '@testing-library/react'
import Component, { formatNumber, formatPrice } from './crypto-ranking-board'

describe('formatNumber', () => {
  it('formats trillions with a T suffix', () => {
    expect(formatNumber(1.5e12)).toBe('$1.50T')
  })

  it('formats billions with a B suffix', () => {
    expect(formatNumber(847500000000)).toBe('$847.50B')
  })

  it('formats millions with an M suffix', () => {
    expect(formatNumber(890000000)).toBe('$890.00M')
  })

  it('formats thousands with a K suffix', () => {
    expect(formatNumber(2500)).toBe('$2.50K')
  })

  it('formats sub-thousand numbers with two decimals', () => {
    expect(formatNumber(42)).toBe('$42.00')
  })
})

describe('formatPrice', () => {
  it('formats prices >= 1 with locale grouping and 2 decimals', () => {
    expect(formatPrice(43250.67)).toBe('$43,250.67')
  })

  it('formats prices exactly at 1 using the >= 1 branch', () => {
    expect(formatPrice(1)).toBe('$1.00')
  })

  it('formats prices below 1 with 4 decimals', () => {
    expect(formatPrice(0.6234)).toBe('$0.6234')
  })
})

describe('Component (crypto ranking board)', () => {
  it('renders the page title', () => {
    render(<Component />)
    expect(screen.getByText('암호화폐 순위')).toBeInTheDocument()
  })

  it('renders a row for every mock coin', () => {
    render(<Component />)
    expect(screen.getByText('비트코인')).toBeInTheDocument()
    expect(screen.getByText('이더리움')).toBeInTheDocument()
    expect(screen.getByText('테더')).toBeInTheDocument()
    expect(screen.getByText('바이낸스 코인')).toBeInTheDocument()
    expect(screen.getByText('솔라나')).toBeInTheDocument()
    expect(screen.getByText('리플')).toBeInTheDocument()
    expect(screen.getByText('USD 코인')).toBeInTheDocument()
    expect(screen.getByText('카르다노')).toBeInTheDocument()

    const rows = screen.getAllByRole('row')
    // 1 header row + 8 data rows
    expect(rows).toHaveLength(9)
  })

  it('shows a plus-prefixed positive change with an up arrow styling', () => {
    render(<Component />)
    // Bitcoin: +2.45%
    expect(screen.getByText('+2.45%')).toBeInTheDocument()
  })

  it('shows a negative change without a plus sign', () => {
    render(<Component />)
    // Ethereum: -1.23%
    expect(screen.getByText('-1.23%')).toBeInTheDocument()
  })

  it('formats the market cap and volume columns using formatNumber', () => {
    render(<Component />)
    // Bitcoin market cap: 847500000000 -> $847.50B
    expect(screen.getByText('$847.50B')).toBeInTheDocument()
    // Cardano volume: 890000000 -> $890.00M
    expect(screen.getByText('$890.00M')).toBeInTheDocument()
  })

  it('formats sub-1-dollar prices with 4 decimal places', () => {
    render(<Component />)
    // XRP price: 0.6234
    expect(screen.getByText('$0.6234')).toBeInTheDocument()
  })

  it('renders a profile navigation link pointing to /profile', () => {
    render(<Component />)
    const profileLink = screen.getByRole('link', { name: /프로필/i })
    expect(profileLink).toBeInTheDocument()
    expect(profileLink).toHaveAttribute('href', '/profile')
  })

  it('shows the "프로필" label alongside the user icon in the profile link', () => {
    render(<Component />)
    const profileLink = screen.getByRole('link', { name: /프로필/i })
    expect(profileLink.querySelector('svg')).toBeInTheDocument()
    expect(screen.getByText('프로필')).toBeInTheDocument()
  })
})
