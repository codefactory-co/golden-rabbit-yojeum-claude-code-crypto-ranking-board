import React from "react"
import { render, screen, waitFor, act } from "@testing-library/react"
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

  it("renders all 20 mock coins after loading", async () => {
    render(<CryptoRankingBoard />)
    await waitFor(() => {
      expect(screen.getByText("비트코인")).toBeInTheDocument()
      expect(screen.getByText("이더리움")).toBeInTheDocument()
      expect(screen.getByText("테더")).toBeInTheDocument()
      expect(screen.getByText("바이낸스 코인")).toBeInTheDocument()
      expect(screen.getByText("솔라나")).toBeInTheDocument()
      expect(screen.getByText("리플")).toBeInTheDocument()
      expect(screen.getByText("USD 코인")).toBeInTheDocument()
      expect(screen.getByText("카르다노")).toBeInTheDocument()
      expect(screen.getByText("아발란체")).toBeInTheDocument()
      expect(screen.getByText("도지코인")).toBeInTheDocument()
      expect(screen.getByText("스텔라")).toBeInTheDocument()
    })
  })

  it("renders all coin ticker symbols after loading", async () => {
    render(<CryptoRankingBoard />)
    await waitFor(() => {
      expect(screen.getByText("BTC")).toBeInTheDocument()
      expect(screen.getByText("ETH")).toBeInTheDocument()
      expect(screen.getByText("USDT")).toBeInTheDocument()
      expect(screen.getByText("BNB")).toBeInTheDocument()
      expect(screen.getByText("SOL")).toBeInTheDocument()
      expect(screen.getByText("XRP")).toBeInTheDocument()
      expect(screen.getByText("USDC")).toBeInTheDocument()
      expect(screen.getByText("ADA")).toBeInTheDocument()
      expect(screen.getByText("AVAX")).toBeInTheDocument()
      expect(screen.getByText("DOGE")).toBeInTheDocument()
      expect(screen.getByText("XLM")).toBeInTheDocument()
    })
  })

  it("renders coin rank numbers in zero-padded format after loading", async () => {
    render(<CryptoRankingBoard />)
    await waitFor(() => {
      expect(screen.getByText("01")).toBeInTheDocument()
      expect(screen.getByText("02")).toBeInTheDocument()
      expect(screen.getByText("08")).toBeInTheDocument()
      expect(screen.getByText("20")).toBeInTheDocument()
    })
  })

  it("renders coin logo images with correct alt text after loading", async () => {
    render(<CryptoRankingBoard />)
    await waitFor(() => {
      expect(screen.getByAltText("비트코인")).toBeInTheDocument()
      expect(screen.getByAltText("이더리움")).toBeInTheDocument()
    })
  })

  it("renders positive price change with plus prefix after loading", async () => {
    render(<CryptoRankingBoard />)
    // Bitcoin has change24h: 2.45 (positive)
    await waitFor(() => {
      expect(screen.getByText("+2.45%")).toBeInTheDocument()
    })
  })

  it("renders negative price change without plus prefix after loading", async () => {
    render(<CryptoRankingBoard />)
    // Ethereum has change24h: -1.23 (negative)
    await waitFor(() => {
      expect(screen.getByText("-1.23%")).toBeInTheDocument()
    })
  })

  it("renders the data update notice footer with countdown timer", () => {
    render(<CryptoRankingBoard />)
    expect(
      screen.getByText(/마지막 업데이트:/)
    ).toBeInTheDocument()
    expect(
      screen.getByText(/다음 업데이트:/)
    ).toBeInTheDocument()
  })

  it("formats Bitcoin price correctly as large number with decimals after loading", async () => {
    render(<CryptoRankingBoard />)
    // Bitcoin price: 43250.67 → formatPrice → $43,250.67
    await waitFor(() => {
      expect(screen.getByText("$43,250.67")).toBeInTheDocument()
    })
  })

  it("formats sub-dollar XRP price with 4 decimal places after loading", async () => {
    render(<CryptoRankingBoard />)
    // XRP price: 0.6234 → formatPrice → $0.6234
    await waitFor(() => {
      expect(screen.getByText("$0.6234")).toBeInTheDocument()
    })
  })

  it("formats Bitcoin market cap in billions after loading", async () => {
    render(<CryptoRankingBoard />)
    // Bitcoin marketCap: 847500000000 → formatNumber → $847.50B
    await waitFor(() => {
      expect(screen.getByText("$847.50B")).toBeInTheDocument()
    })
  })

  it("formats Cardano market cap in billions after loading", async () => {
    render(<CryptoRankingBoard />)
    // ADA marketCap: 16200000000 → formatNumber → $16.20B
    await waitFor(() => {
      expect(screen.getByText("$16.20B")).toBeInTheDocument()
    })
  })

  it("renders positive change badge with green styling after loading", async () => {
    const { container } = render(<CryptoRankingBoard />)
    await waitFor(() => {
      const greenBadges = container.querySelectorAll(".text-green-400")
      expect(greenBadges.length).toBeGreaterThan(0)
    })
  })

  it("renders negative change badge with red styling after loading", async () => {
    const { container } = render(<CryptoRankingBoard />)
    await waitFor(() => {
      const redBadges = container.querySelectorAll(".text-red-400")
      expect(redBadges.length).toBeGreaterThan(0)
    })
  })

  it("renders search input for filtering coins", () => {
    render(<CryptoRankingBoard />)
    expect(screen.getByPlaceholderText("코인 이름 또는 심볼 검색...")).toBeInTheDocument()
  })
})

describe("MarketStatsBar integration in CryptoRankingBoard", () => {
  it("renders the MarketStatsBar total market cap label", async () => {
    render(<CryptoRankingBoard />)
    expect(screen.getByText(/총 시가총액:/)).toBeInTheDocument()
  })
})

describe("Countdown timer behavior", () => {
  beforeEach(() => {
    jest.useFakeTimers()
  })

  afterEach(() => {
    jest.useRealTimers()
  })

  it("countdown decrements after 1 second elapses", async () => {
    render(<CryptoRankingBoard />)

    const initialFooter = screen.getByText(/다음 업데이트:/)
    const initialCountdownText = initialFooter.textContent ?? ""

    await act(async () => {
      jest.advanceTimersByTime(1000)
    })

    const updatedFooter = screen.getByText(/다음 업데이트:/)
    const updatedCountdownText = updatedFooter.textContent ?? ""

    // After 1 second, the countdown should have decremented (different text)
    expect(updatedCountdownText).not.toBe(initialCountdownText)
  })

  it("coin prices change after 60 seconds elapse", async () => {
    render(<CryptoRankingBoard />)

    // Wait for the loading skeleton to disappear so we can read initial prices
    await act(async () => {
      jest.advanceTimersByTime(400)
    })

    const bitcoinPriceBefore = screen.getByText("$43,250.67").textContent

    await act(async () => {
      jest.advanceTimersByTime(60000)
    })

    // After 60 seconds the price update interval fires and randomises prices.
    // Bitcoin's price will no longer be the exact initial value.
    const bitcoinPriceElementAfter = screen.queryByText("$43,250.67")
    expect(bitcoinPriceElementAfter).toBeNull()
    expect(bitcoinPriceBefore).toBe("$43,250.67")
  })
})

describe("formatNumber utility (via rendered output)", () => {
  it("renders billion-range market cap correctly after loading", async () => {
    render(<CryptoRankingBoard />)
    // BTC marketCap: 847500000000 → $847.50B
    await waitFor(() => {
      expect(screen.getByText("$847.50B")).toBeInTheDocument()
    })
  })

  it("renders Cardano volume in millions after loading", async () => {
    render(<CryptoRankingBoard />)
    // ADA volume: 890000000 → $890.00M
    await waitFor(() => {
      expect(screen.getByText("$890.00M")).toBeInTheDocument()
    })
  })
})
