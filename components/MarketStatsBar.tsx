import { CoinData } from "@/lib/mock-coin-data"

function formatLargeNumber(num: number): string {
  if (num >= 1e12) return `$${(num / 1e12).toFixed(2)}T`
  if (num >= 1e9) return `$${(num / 1e9).toFixed(2)}B`
  if (num >= 1e6) return `$${(num / 1e6).toFixed(2)}M`
  return `$${num.toFixed(2)}`
}

interface MarketStatsBarProps {
  coinData: CoinData[]
}

export default function MarketStatsBar({ coinData }: MarketStatsBarProps) {
  const totalMarketCap = coinData.reduce((sum, coin) => sum + coin.marketCap, 0)
  const totalVolume24h = coinData.reduce((sum, coin) => sum + coin.volume, 0)
  const btcCoin = coinData.find((coin) => coin.symbol === "BTC")
  const btcDominance = btcCoin ? (btcCoin.marketCap / totalMarketCap) * 100 : 0

  return (
    <div className="px-4 py-2 border-b border-border bg-card/30 font-mono text-xs text-muted-foreground flex flex-wrap gap-x-4 gap-y-1">
      <span>
        총 시총 <span className="text-green-400">{formatLargeNumber(totalMarketCap)}</span>
      </span>
      <span className="text-border">|</span>
      <span>
        BTC 도미넌스 <span className="text-green-400">{btcDominance.toFixed(1)}%</span>
      </span>
      <span className="text-border">|</span>
      <span>
        24h 거래량 <span className="text-green-400">{formatLargeNumber(totalVolume24h)}</span>
      </span>
    </div>
  )
}
