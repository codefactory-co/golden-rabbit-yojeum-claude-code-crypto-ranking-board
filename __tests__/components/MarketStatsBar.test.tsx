import React from "react"
import { render, screen } from "@testing-library/react"
import MarketStatsBar from "@/components/MarketStatsBar"
import { CoinData } from "@/lib/mock-coin-data"

const mockTwoCoins: CoinData[] = [
  {
    rank: 1,
    name: "비트코인",
    symbol: "BTC",
    price: 43250.67,
    change24h: 2.45,
    marketCap: 1_000_000_000,
    volume: 200_000_000,
    logo: "https://example.com/btc.png",
  },
  {
    rank: 2,
    name: "이더리움",
    symbol: "ETH",
    price: 2250.00,
    change24h: -1.23,
    marketCap: 1_000_000_000,
    volume: 300_000_000,
    logo: "https://example.com/eth.png",
  },
]

describe("MarketStatsBar", () => {
  it("renders the total market cap label", () => {
    render(<MarketStatsBar coinList={mockTwoCoins} />)
    expect(screen.getByText(/총 시가총액:/)).toBeInTheDocument()
  })

  it("renders the BTC dominance label", () => {
    render(<MarketStatsBar coinList={mockTwoCoins} />)
    expect(screen.getByText(/BTC 도미넌스:/)).toBeInTheDocument()
  })

  it("renders the 24h volume label", () => {
    render(<MarketStatsBar coinList={mockTwoCoins} />)
    expect(screen.getByText(/24h 거래량:/)).toBeInTheDocument()
  })

  it("shows correct total market cap formatted value", () => {
    render(<MarketStatsBar coinList={mockTwoCoins} />)
    // totalMarketCap = 1_000_000_000 + 1_000_000_000 = 2_000_000_000 → $2.00B
    expect(screen.getByText("$2.00B")).toBeInTheDocument()
  })

  it("shows correct BTC dominance percent when BTC is 50% of total market cap", () => {
    render(<MarketStatsBar coinList={mockTwoCoins} />)
    // BTC marketCap = 1B, total = 2B → 50.0%
    expect(screen.getByText("50.0%")).toBeInTheDocument()
  })

  it("shows correct total 24h volume formatted value", () => {
    render(<MarketStatsBar coinList={mockTwoCoins} />)
    // totalVolume24h = 200_000_000 + 300_000_000 = 500_000_000 → $500.00M
    expect(screen.getByText("$500.00M")).toBeInTheDocument()
  })

  it("handles empty coinList gracefully showing zero values", () => {
    render(<MarketStatsBar coinList={[]} />)
    // totalMarketCap = 0, totalVolume24h = 0 → $0.00 each, dominance = 0.0%
    const zeroValues = screen.getAllByText("$0.00")
    expect(zeroValues.length).toBe(2)
    expect(screen.getByText("0.0%")).toBeInTheDocument()
  })
})
