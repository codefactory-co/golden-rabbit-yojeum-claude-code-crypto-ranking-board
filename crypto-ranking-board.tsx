"use client"

import React, { useState, useMemo, useEffect } from "react"
import { TrendingUp, TrendingDown } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import { mockCoinData } from "@/lib/mock-coin-data"
import { CoinData } from "@/lib/mock-coin-data"
import { formatNumber, formatPrice } from "@/lib/format-utils"
import MarketStatsBar from "@/components/MarketStatsBar"

type SortField = "price" | "change24h" | "marketCap" | "volume"
type SortDirection = "asc" | "desc"
type FlashDirection = "up" | "down" | null

function SortIndicator({ field, sortField, sortDirection }: { field: SortField; sortField: SortField | null; sortDirection: SortDirection }) {
  if (sortField !== field) return <span className="text-muted-foreground/40 ml-1">⇅</span>
  return <span className="text-green-400 ml-1">{sortDirection === "asc" ? "▲" : "▼"}</span>
}

function SkeletonRows() {
  return (
    <>
      {Array.from({ length: 10 }).map((_, skeletonIndex) => (
        <tr key={skeletonIndex} className="border-b border-border/50">
          <td className="p-4"><Skeleton className="h-4 w-8" /></td>
          <td className="p-4">
            <div className="flex items-center gap-3">
              <Skeleton className="h-8 w-8 rounded-full" />
              <div className="space-y-1">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-3 w-10" />
              </div>
            </div>
          </td>
          <td className="p-4 text-right"><Skeleton className="h-4 w-20 ml-auto" /></td>
          <td className="p-4 text-right"><Skeleton className="h-4 w-16 ml-auto" /></td>
          <td className="p-4 text-right hidden md:table-cell"><Skeleton className="h-4 w-20 ml-auto" /></td>
          <td className="p-4 text-right hidden lg:table-cell"><Skeleton className="h-4 w-20 ml-auto" /></td>
        </tr>
      ))}
    </>
  )
}

export default function CryptoRankingBoard() {
  const [isLoading, setIsLoading] = useState(true)
  const [coinList, setCoinList] = useState<CoinData[]>(mockCoinData)
  const [searchQuery, setSearchQuery] = useState("")
  const [sortField, setSortField] = useState<SortField | null>(null)
  const [sortDirection, setSortDirection] = useState<SortDirection>("desc")
  const [lastUpdatedAt, setLastUpdatedAt] = useState<Date>(new Date())
  const [renderTick, setRenderTick] = useState<number>(0)
  const [flashDirectionMap, setFlashDirectionMap] = useState<Map<string, FlashDirection>>(new Map())

  useEffect(() => {
    const loadingTimer = setTimeout(() => setIsLoading(false), 400)
    return () => clearTimeout(loadingTimer)
  }, [])

  useEffect(() => {
    let flashClearTimeoutId: ReturnType<typeof setTimeout> | null = null

    const priceUpdateInterval = setInterval(() => {
      setCoinList((previousCoinList) => {
        const nextFlashDirectionMap = new Map<string, FlashDirection>()

        const updatedCoinList = previousCoinList.map((coin) => {
          const priceChangePercent = (Math.random() * 1.5 + 0.5) / 100
          const priceChangeDirection = Math.random() < 0.5 ? 1 : -1
          const updatedPrice = coin.price * (1 + priceChangeDirection * priceChangePercent)

          const change24hDelta = (Math.random() * 0.4 + 0.1) * (Math.random() < 0.5 ? 1 : -1)
          const updatedChange24h = Math.max(-50, Math.min(50, coin.change24h + change24hDelta))

          const flashDirection: FlashDirection = priceChangeDirection > 0 ? "up" : "down"
          nextFlashDirectionMap.set(coin.symbol, flashDirection)

          return {
            ...coin,
            price: updatedPrice,
            change24h: updatedChange24h,
          }
        })

        setFlashDirectionMap(nextFlashDirectionMap)
        return updatedCoinList
      })

      setLastUpdatedAt(new Date())

      flashClearTimeoutId = setTimeout(() => {
        setFlashDirectionMap(new Map())
      }, 600)
    }, 60000)

    const countdownTickInterval = setInterval(() => {
      setRenderTick((previousTick) => previousTick + 1)
    }, 1000)

    return () => {
      clearInterval(priceUpdateInterval)
      clearInterval(countdownTickInterval)
      if (flashClearTimeoutId !== null) {
        clearTimeout(flashClearTimeoutId)
      }
    }
  }, [])

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection((previousDirection) => (previousDirection === "asc" ? "desc" : "asc"))
    } else {
      setSortField(field)
      setSortDirection("desc")
    }
  }

  const filteredCoins = useMemo(() => {
    if (!searchQuery.trim()) return coinList
    const lowerQuery = searchQuery.toLowerCase()
    return coinList.filter(
      (coin) =>
        coin.name.toLowerCase().includes(lowerQuery) ||
        coin.symbol.toLowerCase().includes(lowerQuery)
    )
  }, [searchQuery, coinList])

  const displayedCoins = useMemo(() => {
    if (!sortField) return filteredCoins
    return [...filteredCoins].sort((coinA, coinB) => {
      const multiplier = sortDirection === "asc" ? 1 : -1
      return (coinA[sortField] - coinB[sortField]) * multiplier
    })
  }, [filteredCoins, sortField, sortDirection])

  const countdownSeconds = Math.max(0, 60 - Math.floor((Date.now() - lastUpdatedAt.getTime()) / 1000))

  // renderTick is consumed here to ensure the component re-renders each second so countdownSeconds updates
  void renderTick

  const formattedLastUpdatedTime = lastUpdatedAt.toLocaleTimeString("ko-KR", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  })

  return (
    <div className="min-h-screen bg-background text-foreground p-4 font-mono">
      <div className="max-w-7xl mx-auto">
        <Card className="bg-card border-border">
          <CardHeader className="border-b border-border">
            <CardTitle className="text-2xl font-bold text-foreground flex items-center gap-2">
              <div className="w-8 h-8 bg-gradient-to-r from-orange-500 to-yellow-500 rounded-full flex items-center justify-center">
                <span className="text-sm font-bold text-black">₿</span>
              </div>
              암호화폐 순위
            </CardTitle>
          </CardHeader>
          <MarketStatsBar coinList={coinList} />
          <div className="px-4 py-3 border-b border-border">
            <Input
              type="text"
              placeholder="코인 이름 또는 심볼 검색..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="max-w-sm font-mono"
            />
          </div>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border bg-card/50">
                    <th className="text-left p-4 text-muted-foreground font-medium">순위</th>
                    <th className="text-left p-4 text-muted-foreground font-medium">이름</th>
                    <th
                      className="text-right p-4 text-muted-foreground font-medium cursor-pointer select-none hover:text-foreground"
                      onClick={() => handleSort("price")}
                    >
                      가격<SortIndicator field="price" sortField={sortField} sortDirection={sortDirection} />
                    </th>
                    <th
                      className="text-right p-4 text-muted-foreground font-medium cursor-pointer select-none hover:text-foreground"
                      onClick={() => handleSort("change24h")}
                    >
                      24시간 변동률<SortIndicator field="change24h" sortField={sortField} sortDirection={sortDirection} />
                    </th>
                    <th
                      className="text-right p-4 text-muted-foreground font-medium cursor-pointer select-none hover:text-foreground hidden md:table-cell"
                      onClick={() => handleSort("marketCap")}
                    >
                      시가총액<SortIndicator field="marketCap" sortField={sortField} sortDirection={sortDirection} />
                    </th>
                    <th
                      className="text-right p-4 text-muted-foreground font-medium cursor-pointer select-none hover:text-foreground hidden lg:table-cell"
                      onClick={() => handleSort("volume")}
                    >
                      거래량 (24시간)<SortIndicator field="volume" sortField={sortField} sortDirection={sortDirection} />
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {isLoading ? (
                    <SkeletonRows />
                  ) : (
                    displayedCoins.map((coin, index) => {
                      const coinFlashDirection = flashDirectionMap.get(coin.symbol)
                      const priceFlashClass =
                        coinFlashDirection === "up"
                          ? "price-flash-up"
                          : coinFlashDirection === "down"
                            ? "price-flash-down"
                            : ""

                      return (
                        <tr
                          key={coin.symbol}
                          className={`border-b border-border/50 hover:bg-muted/30 transition-colors ${
                            index % 2 === 0 ? "bg-card/20" : "bg-card/40"
                          }`}
                        >
                          <td className="p-4">
                            <span className="text-foreground font-medium">
                              {String(coin.rank).padStart(2, "0")}
                            </span>
                          </td>
                          <td className="p-4">
                            <div className="flex items-center gap-3">
                              <img src={coin.logo || "/placeholder.svg"} alt={coin.name} className="w-8 h-8 rounded-full" />
                              <div>
                                <div className="font-semibold text-foreground">{coin.name}</div>
                                <div className="text-sm text-muted-foreground">{coin.symbol}</div>
                              </div>
                            </div>
                          </td>
                          <td className={`p-4 text-right ${priceFlashClass}`}>
                            <span className="font-semibold text-foreground">{formatPrice(coin.price)}</span>
                          </td>
                          <td className="p-4 text-right">
                            <Badge
                              variant="secondary"
                              className={`${
                                coin.change24h >= 0
                                  ? "bg-green-950/40 text-green-400 border-green-900"
                                  : "bg-red-950/40 text-red-400 border-red-900"
                              } flex items-center gap-1 justify-end`}
                            >
                              {coin.change24h >= 0 ? (
                                <TrendingUp className="w-3 h-3" />
                              ) : (
                                <TrendingDown className="w-3 h-3" />
                              )}
                              {coin.change24h >= 0 ? "+" : ""}
                              {coin.change24h.toFixed(2)}%
                            </Badge>
                          </td>
                          <td className="p-4 text-right hidden md:table-cell">
                            <span className="text-foreground">{formatNumber(coin.marketCap)}</span>
                          </td>
                          <td className="p-4 text-right hidden lg:table-cell">
                            <span className="text-foreground">{formatNumber(coin.volume)}</span>
                          </td>
                        </tr>
                      )
                    })
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        <div className="mt-6 text-center text-muted-foreground text-sm">
          <p>마지막 업데이트: {formattedLastUpdatedTime} | 다음 업데이트: {countdownSeconds}초 후</p>
        </div>
      </div>
    </div>
  )
}
