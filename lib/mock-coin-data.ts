export interface CoinData {
  rank: number
  name: string
  symbol: string
  price: number
  change24h: number
  marketCap: number
  volume: number
  logo: string
}

export const mockCoinData: CoinData[] = [
  { rank: 1, name: "비트코인", symbol: "BTC", price: 43250.67, change24h: 2.45, marketCap: 847500000000, volume: 28500000000, logo: "/coin/bitcoin.png" },
  { rank: 2, name: "이더리움", symbol: "ETH", price: 2580.34, change24h: -1.23, marketCap: 310200000000, volume: 15200000000, logo: "/coin/ethereum.png" },
  { rank: 3, name: "테더", symbol: "USDT", price: 1.0, change24h: 0.02, marketCap: 95800000000, volume: 42100000000, logo: "/coin/tether.png" },
  { rank: 4, name: "바이낸스 코인", symbol: "BNB", price: 315.78, change24h: 3.67, marketCap: 47300000000, volume: 1800000000, logo: "/coin/bnb.png" },
  { rank: 5, name: "솔라나", symbol: "SOL", price: 98.45, change24h: 5.23, marketCap: 43900000000, volume: 2100000000, logo: "/coin/solana.png" },
  { rank: 6, name: "리플", symbol: "XRP", price: 0.6234, change24h: -2.87, marketCap: 35200000000, volume: 1500000000, logo: "/coin/xrp.png" },
  { rank: 7, name: "USD 코인", symbol: "USDC", price: 1.0, change24h: -0.01, marketCap: 32100000000, volume: 5800000000, logo: "/coin/usdc.webp" },
  { rank: 8, name: "카르다노", symbol: "ADA", price: 0.4567, change24h: 1.89, marketCap: 16200000000, volume: 890000000, logo: "/coin/cardano.png" },
  { rank: 9, name: "아발란체", symbol: "AVAX", price: 36.42, change24h: 4.12, marketCap: 14900000000, volume: 720000000, logo: "/coin/avalanche.png" },
  { rank: 10, name: "도지코인", symbol: "DOGE", price: 0.0821, change24h: -0.95, marketCap: 11700000000, volume: 980000000, logo: "/coin/dogecoin.png" },
  { rank: 11, name: "트론", symbol: "TRX", price: 0.1134, change24h: 1.45, marketCap: 9800000000, volume: 430000000, logo: "/coin/tron.png" },
  { rank: 12, name: "체인링크", symbol: "LINK", price: 14.87, change24h: 6.32, marketCap: 8700000000, volume: 560000000, logo: "/coin/chainlink.png" },
  { rank: 13, name: "폴카닷", symbol: "DOT", price: 7.23, change24h: -1.67, marketCap: 9200000000, volume: 340000000, logo: "/coin/polkadot.png" },
  { rank: 14, name: "폴리곤", symbol: "MATIC", price: 0.8934, change24h: 2.78, marketCap: 8300000000, volume: 510000000, logo: "/coin/polygon.png" },
  { rank: 15, name: "시바이누", symbol: "SHIB", price: 0.00000921, change24h: -3.21, marketCap: 5400000000, volume: 290000000, logo: "/coin/shiba.png" },
  { rank: 16, name: "다이", symbol: "DAI", price: 1.0, change24h: 0.01, marketCap: 5100000000, volume: 210000000, logo: "/coin/dai.png" },
  { rank: 17, name: "라이트코인", symbol: "LTC", price: 73.45, change24h: 1.23, marketCap: 5400000000, volume: 380000000, logo: "/coin/litecoin.png" },
  { rank: 18, name: "유니스왑", symbol: "UNI", price: 6.78, change24h: -2.34, marketCap: 4100000000, volume: 190000000, logo: "/coin/uniswap.png" },
  { rank: 19, name: "코스모스", symbol: "ATOM", price: 9.34, change24h: 3.56, marketCap: 3600000000, volume: 230000000, logo: "/coin/cosmos.png" },
  { rank: 20, name: "스텔라", symbol: "XLM", price: 0.1245, change24h: 0.87, marketCap: 3400000000, volume: 180000000, logo: "/coin/stellar.png" },
]
