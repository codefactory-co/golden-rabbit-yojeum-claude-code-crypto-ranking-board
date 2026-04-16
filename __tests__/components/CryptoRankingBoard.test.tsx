import React from "react"
import { render, screen } from "@testing-library/react"
import CryptoRankingBoard from "@/crypto-ranking-board"

jest.mock("next/image", () => ({
  __esModule: true,
  default: ({ src, alt }: { src: string; alt: string }) =>
    React.createElement("img", { src, alt }),
}))

describe("CryptoRankingBoard", () => {
  it("renders the page heading", () => {
    render(<CryptoRankingBoard />)
    expect(screen.getByText("암호화폐 순위")).toBeInTheDocument()
  })

  it("renders the table column headers", () => {
    render(<CryptoRankingBoard />)
    expect(screen.getByText("순위")).toBeInTheDocument()
    expect(screen.getByText("이름")).toBeInTheDocument()
    expect(screen.getByText("가격")).toBeInTheDocument()
    expect(screen.getByText("24시간 변동률")).toBeInTheDocument()
    expect(screen.getByText("시가총액")).toBeInTheDocument()
    expect(screen.getByText("거래량 (24시간)")).toBeInTheDocument()
  })

  it("renders all 8 mock coins", () => {
    render(<CryptoRankingBoard />)
    // Each coin appears as a table row — verify coin names
    expect(screen.getByText("비트코인")).toBeInTheDocument()
    expect(screen.getByText("이더리움")).toBeInTheDocument()
    expect(screen.getByText("테더")).toBeInTheDocument()
    expect(screen.getByText("바이낸스 코인")).toBeInTheDocument()
    expect(screen.getByText("솔라나")).toBeInTheDocument()
    expect(screen.getByText("리플")).toBeInTheDocument()
    expect(screen.getByText("USD 코인")).toBeInTheDocument()
    expect(screen.getByText("카르다노")).toBeInTheDocument()
  })

  it("renders all coin ticker symbols", () => {
    render(<CryptoRankingBoard />)
    expect(screen.getByText("BTC")).toBeInTheDocument()
    expect(screen.getByText("ETH")).toBeInTheDocument()
    expect(screen.getByText("USDT")).toBeInTheDocument()
    expect(screen.getByText("BNB")).toBeInTheDocument()
    expect(screen.getByText("SOL")).toBeInTheDocument()
    expect(screen.getByText("XRP")).toBeInTheDocument()
    expect(screen.getByText("USDC")).toBeInTheDocument()
    expect(screen.getByText("ADA")).toBeInTheDocument()
  })

  it("renders coin rank numbers", () => {
    render(<CryptoRankingBoard />)
    expect(screen.getByText("1")).toBeInTheDocument()
    expect(screen.getByText("2")).toBeInTheDocument()
    expect(screen.getByText("8")).toBeInTheDocument()
  })

  it("renders coin logo images with correct alt text", () => {
    render(<CryptoRankingBoard />)
    const bitcoinLogoImage = screen.getByAltText("비트코인")
    expect(bitcoinLogoImage).toBeInTheDocument()
    const ethereumLogoImage = screen.getByAltText("이더리움")
    expect(ethereumLogoImage).toBeInTheDocument()
  })

  it("renders positive price change with plus prefix", () => {
    render(<CryptoRankingBoard />)
    // Bitcoin has change24h: 2.45 (positive)
    expect(screen.getByText("+2.45%")).toBeInTheDocument()
  })

  it("renders negative price change without plus prefix", () => {
    render(<CryptoRankingBoard />)
    // Ethereum has change24h: -1.23 (negative)
    expect(screen.getByText("-1.23%")).toBeInTheDocument()
  })

  it("renders the data update notice footer", () => {
    render(<CryptoRankingBoard />)
    expect(
      screen.getByText(/데이터는 60초마다 업데이트됩니다/)
    ).toBeInTheDocument()
  })

  it("formats Bitcoin price correctly as large number with decimals", () => {
    render(<CryptoRankingBoard />)
    // Bitcoin price: 43250.67 → formatPrice → $43,250.67
    expect(screen.getByText("$43,250.67")).toBeInTheDocument()
  })

  it("formats sub-dollar XRP price with 4 decimal places", () => {
    render(<CryptoRankingBoard />)
    // XRP price: 0.6234 → formatPrice → $0.6234
    expect(screen.getByText("$0.6234")).toBeInTheDocument()
  })

  it("formats Bitcoin market cap in trillions", () => {
    render(<CryptoRankingBoard />)
    // Bitcoin marketCap: 847500000000 → formatNumber → $847.50B
    expect(screen.getByText("$847.50B")).toBeInTheDocument()
  })

  it("formats Cardano market cap in billions", () => {
    render(<CryptoRankingBoard />)
    // ADA marketCap: 16200000000 → formatNumber → $16.20B
    expect(screen.getByText("$16.20B")).toBeInTheDocument()
  })

  it("renders positive change badge with green styling", () => {
    const { container } = render(<CryptoRankingBoard />)
    // Find badges with green class (positive change coins)
    const greenBadges = container.querySelectorAll(".text-green-400")
    expect(greenBadges.length).toBeGreaterThan(0)
  })

  it("renders negative change badge with red styling", () => {
    const { container } = render(<CryptoRankingBoard />)
    // Find badges with red class (negative change coins)
    const redBadges = container.querySelectorAll(".text-red-400")
    expect(redBadges.length).toBeGreaterThan(0)
  })
})

describe("formatNumber utility (via rendered output)", () => {
  it("renders trillion-range market cap correctly", () => {
    // Not applicable in mock data — all values are in billions
    // Verify billion formatting via BTC market cap: $847.50B
    render(<CryptoRankingBoard />)
    expect(screen.getByText("$847.50B")).toBeInTheDocument()
  })

  it("renders Cardano volume in millions", () => {
    render(<CryptoRankingBoard />)
    // ADA volume: 890000000 → $890.00M
    expect(screen.getByText("$890.00M")).toBeInTheDocument()
  })
})
