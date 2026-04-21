# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Cryptocurrency ranking dashboard built with Next.js 15.2.4 and React 19. Displays real-time top-20 cryptocurrency data (price, market cap, volume, 24h change) with a terminal/matrix aesthetic using CoinGecko API.

## Development Commands

```bash
pnpm install       # Install dependencies
pnpm dev           # Start development server
pnpm build         # Production build
pnpm lint          # Run ESLint

# Testing (Jest + Testing Library)
pnpm test                          # Run all tests
pnpm test -- --testPathPattern=foo # Run tests matching pattern
pnpm test -- --coverage            # Run with coverage report
```

## Architecture

### Data Flow
- `crypto-ranking-board.tsx` is a Client Component (`"use client"`) that fetches live data via SWR from the CoinGecko `/coins/markets` endpoint every 60 seconds
- `app/page.tsx` is a thin Server Component wrapper — no logic lives there
- Search filtering is in-memory via `useMemo` on the SWR response

### Key Files
- `crypto-ranking-board.tsx` — all display logic, data fetching, search state, and UI
- `app/globals.css` — CSS variables for the theme (HSL-based design tokens)
- `tailwind.config.ts` — extends Tailwind with theme tokens (`background`, `foreground`, `card`, etc.) mapped to CSS variables; `darkMode: ["class"]`
- `components/ui/` — shadcn/ui components (Radix primitives + Tailwind). Add new ones via `pnpm dlx shadcn@latest add <component>`

### CoinGecko API
Endpoint used:
```
GET https://api.coingecko.com/api/v3/coins/markets
  ?vs_currency=usd&order=market_cap_desc&per_page=20&page=1&sparkline=false
```
No API key required for the free tier (30 req/min). SWR refresh interval is 60s.

### CoinData Interface
```typescript
interface CoinData {
  rank: number       // market_cap_rank
  name: string
  symbol: string
  price: number      // current_price
  change24h: number  // price_change_percentage_24h
  marketCap: number
  volume: number     // total_volume
  logo: string       // image URL from CoinGecko
}
```

### UI Style
Terminal/matrix aesthetic: near-black background (`#030712`), green primary (`#4ade80`), monospace font throughout, zero-padded ranks (`01`, `02`), `▲`/`▼` for price changes.

### Testing
Jest with `jest-environment-jsdom` and `@testing-library/react`. Config in `jest.config.mjs` — uses `@unrs/resolver` to map TypeScript path aliases (`@/`). Test files match `**/__tests__/**` or `**/*.{spec,test}.*`.

## Coding Conventions

- **Variable naming**: Always use descriptive camelCase names for variables, parameters, and constants. Avoid abbreviations, single-letter names, or generic names like `data`, `temp`, `x`, `val`.
  - Good: `filteredCoins`, `priceChangePercent`, `marketCapRank`
  - Bad: `filtered`, `pct`, `rank`, `data`
  - Note: Types and classes follow TypeScript convention (PascalCase)

## Build Notes

ESLint and TypeScript errors are suppressed during builds (`ignoreDuringBuilds: true`, `ignoreBuildErrors: true` in `next.config.mjs`). Next.js image optimization is disabled (`unoptimized: true`).
