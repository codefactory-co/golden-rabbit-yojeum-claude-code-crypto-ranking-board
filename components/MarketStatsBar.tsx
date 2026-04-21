import React from "react"
import { CoinData } from "@/lib/mock-coin-data"
import { formatNumber } from "@/lib/format-utils"

interface MarketStatsBarProps {
  coinList: CoinData[]
}

function MarketStatsBar({ coinList }: MarketStatsBarProps) {
  const totalMarketCap = coinList.reduce((accumulator, coin) => accumulator + coin.marketCap, 0)

  const bitcoinCoin = coinList.find((coin) => coin.symbol === "BTC")
  const bitcoinMarketCap = bitcoinCoin?.marketCap ?? 0
  const bitcoinDominancePercent = totalMarketCap > 0 ? (bitcoinMarketCap / totalMarketCap) * 100 : 0

  const totalVolume24h = coinList.reduce((accumulator, coin) => accumulator + coin.volume, 0)

  return (
    <div className="font-mono text-sm px-4 py-2 border-b border-border bg-card/30 flex flex-wrap gap-x-4 gap-y-1 items-center">
      <span className="text-muted-foreground">
        총 시가총액:{" "}
        <span className="text-green-400">{formatNumber(totalMarketCap)}</span>
      </span>
      <span className="text-muted-foreground/50">|</span>
      <span className="text-muted-foreground">
        BTC 도미넌스:{" "}
        <span className="text-green-400">{bitcoinDominancePercent.toFixed(1)}%</span>
      </span>
      <span className="text-muted-foreground/50">|</span>
      <span className="text-muted-foreground">
        24h 거래량:{" "}
        <span className="text-green-400">{formatNumber(totalVolume24h)}</span>
      </span>
    </div>
  )
}

export default React.memo(MarketStatsBar)
