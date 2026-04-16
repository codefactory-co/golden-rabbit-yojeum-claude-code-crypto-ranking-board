# Crypto Ranking Board 구현 계획

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** CoinGecko API 실시간 데이터 연동, 터미널/매트릭스 스타일 UI, 검색 기능을 갖춘 암호화폐 순위 보드를 구현한다.

**Architecture:** `crypto-ranking-board.tsx`를 클라이언트 컴포넌트로 전면 재작성한다. SWR이 CoinGecko `/coins/markets` 엔드포인트를 60초마다 자동 재요청하고, `useMemo`로 검색 필터링을 처리한다. `app/page.tsx`는 변경하지 않는다.

**Tech Stack:** Next.js 15, React 19, SWR, Tailwind CSS, TypeScript

---

## 파일 변경 목록

| 파일 | 작업 |
|------|------|
| `package.json` | `swr` 의존성 추가 |
| `pnpm-lock.yaml` | 자동 업데이트 |
| `crypto-ranking-board.tsx` | 전면 재작성 |

---

### Task 1: SWR 패키지 설치

**Files:**
- Modify: `package.json`

- [ ] **Step 1: SWR 설치**

```bash
cd D:/AI/golden-rabbit-yojeum-claude-code-crypto-ranking-board
pnpm add swr
```

Expected output: `+ swr x.x.x` (버전 번호 포함)

- [ ] **Step 2: 설치 확인**

```bash
node -e "require('swr'); console.log('swr ok')"
```

Expected: `swr ok`

- [ ] **Step 3: 커밋**

```bash
git add package.json pnpm-lock.yaml
git commit -m "chore: add swr dependency"
```

---

### Task 2: CoinData 타입 및 API 상수 정의

**Files:**
- Modify: `crypto-ranking-board.tsx` (파일 상단부터 교체 시작)

- [ ] **Step 1: 파일 상단을 아래 코드로 교체**

`crypto-ranking-board.tsx`의 전체 내용을 다음으로 교체한다 (이후 태스크에서 컴포넌트 본문을 추가할 것이므로 지금은 타입과 상수만):

```typescript
"use client"

import { useMemo, useState } from "react"
import useSWR from "swr"

// ── 타입 ──────────────────────────────────────────────
interface CoinData {
  rank: number
  name: string
  symbol: string
  price: number
  change24h: number
  marketCap: number
  volume: number
  logo: string
}

// CoinGecko API 응답 형태 (필요한 필드만)
interface CoinGeckoItem {
  market_cap_rank: number
  name: string
  symbol: string
  image: string
  current_price: number
  price_change_percentage_24h: number
  market_cap: number
  total_volume: number
}

// ── 상수 ──────────────────────────────────────────────
const COINGECKO_URL =
  "https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=20&page=1&sparkline=false"

// ── 유틸 ──────────────────────────────────────────────
const fetcher = (url: string) =>
  fetch(url).then((res) => {
    if (res.status === 429) throw new Error("RATE_LIMIT")
    if (!res.ok) throw new Error("FETCH_ERROR")
    return res.json()
  })

function mapCoin(item: CoinGeckoItem): CoinData {
  return {
    rank: item.market_cap_rank,
    name: item.name,
    symbol: item.symbol.toUpperCase(),
    logo: item.image,
    price: item.current_price,
    change24h: item.price_change_percentage_24h ?? 0,
    marketCap: item.market_cap,
    volume: item.total_volume,
  }
}

function formatNumber(num: number): string {
  if (num >= 1e12) return `$${(num / 1e12).toFixed(2)}T`
  if (num >= 1e9) return `$${(num / 1e9).toFixed(2)}B`
  if (num >= 1e6) return `$${(num / 1e6).toFixed(2)}M`
  return `$${num.toFixed(2)}`
}

function formatPrice(price: number): string {
  if (price >= 1)
    return `$${price.toLocaleString(undefined, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`
  return `$${price.toFixed(4)}`
}

function formatRank(n: number): string {
  return String(n).padStart(2, "0")
}

function formatTime(date: Date): string {
  return date.toLocaleTimeString("ko-KR", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  })
}

// ── 컴포넌트 (다음 태스크에서 추가) ───────────────────
export default function Component() {
  return <div style={{ color: "#4ade80" }}>loading...</div>
}
```

- [ ] **Step 2: TypeScript 컴파일 확인**

```bash
cd D:/AI/golden-rabbit-yojeum-claude-code-crypto-ranking-board
npx tsc --noEmit 2>&1
```

Expected: 오류 없음 (빈 출력 또는 경고만)

- [ ] **Step 3: 커밋**

```bash
git add crypto-ranking-board.tsx
git commit -m "feat: add CoinData types, CoinGecko fetcher, and utils"
```

---

### Task 3: 로딩 스켈레톤 및 에러 컴포넌트

**Files:**
- Modify: `crypto-ranking-board.tsx`

- [ ] **Step 1: `formatTime` 함수 아래에 스켈레톤/에러 컴포넌트 추가**

`crypto-ranking-board.tsx`에서 `// ── 컴포넌트 (다음 태스크에서 추가) ───────────────────` 주석 바로 위에 다음을 삽입한다:

```typescript
// ── 서브 컴포넌트 ──────────────────────────────────────
function SkeletonRow({ index }: { index: number }) {
  return (
    <tr className={index % 2 === 0 ? "bg-[#052e16]" : ""}>
      <td className="p-4">
        <div className="h-4 w-6 rounded bg-[#14532d] animate-pulse" />
      </td>
      <td className="p-4">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-[#14532d] animate-pulse" />
          <div className="space-y-1">
            <div className="h-4 w-24 rounded bg-[#14532d] animate-pulse" />
            <div className="h-3 w-12 rounded bg-[#14532d] animate-pulse" />
          </div>
        </div>
      </td>
      <td className="p-4 text-right">
        <div className="h-4 w-20 rounded bg-[#14532d] animate-pulse ml-auto" />
      </td>
      <td className="p-4 text-right">
        <div className="h-4 w-16 rounded bg-[#14532d] animate-pulse ml-auto" />
      </td>
      <td className="p-4 text-right hidden md:table-cell">
        <div className="h-4 w-20 rounded bg-[#14532d] animate-pulse ml-auto" />
      </td>
      <td className="p-4 text-right hidden lg:table-cell">
        <div className="h-4 w-20 rounded bg-[#14532d] animate-pulse ml-auto" />
      </td>
    </tr>
  )
}

function ErrorMessage({
  message,
  onRetry,
}: {
  message: string
  onRetry: () => void
}) {
  return (
    <tr>
      <td colSpan={6} className="p-8 text-center">
        <p className="text-[#f87171] font-mono mb-3">{message}</p>
        <button
          onClick={onRetry}
          className="border border-[#14532d] text-[#4ade80] font-mono text-sm px-4 py-1 hover:bg-[#052e16] transition-colors"
        >
          [ 재시도 ]
        </button>
      </td>
    </tr>
  )
}
```

- [ ] **Step 2: TypeScript 컴파일 확인**

```bash
npx tsc --noEmit 2>&1
```

Expected: 오류 없음

- [ ] **Step 3: 커밋**

```bash
git add crypto-ranking-board.tsx
git commit -m "feat: add SkeletonRow and ErrorMessage sub-components"
```

---

### Task 4: 메인 컴포넌트 — 데이터 레이어

**Files:**
- Modify: `crypto-ranking-board.tsx`

- [ ] **Step 1: `export default function Component()` 부분을 아래로 교체**

```typescript
export default function Component() {
  const { data: raw, error, isLoading, mutate } = useSWR<CoinGeckoItem[]>(
    COINGECKO_URL,
    fetcher,
    { refreshInterval: 60000 }
  )

  const [query, setQuery] = useState("")
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null)

  const coins: CoinData[] = useMemo(() => {
    if (!raw) return []
    const mapped = raw.map(mapCoin)
    setLastUpdated(new Date())
    return mapped
  }, [raw])

  const filtered = useMemo(() => {
    if (!query) return coins
    const q = query.toLowerCase()
    return coins.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.symbol.toLowerCase().includes(q)
    )
  }, [coins, query])

  const errorMessage =
    error?.message === "RATE_LIMIT"
      ? "잠시 후 다시 시도해주세요 (rate limit)"
      : error
      ? "데이터를 불러올 수 없습니다"
      : null

  return (
    <div className="min-h-screen bg-[#030712] text-[#4ade80] p-4 font-mono">
      <div className="max-w-7xl mx-auto">
        <p className="text-[#166534]">데이터 로딩 중... (UI 다음 태스크)</p>
        <pre className="text-xs text-[#4ade80]">
          {JSON.stringify({ isLoading, error: !!error, coins: coins.length, filtered: filtered.length, query }, null, 2)}
        </pre>
      </div>
    </div>
  )
}
```

- [ ] **Step 2: 개발 서버 실행 후 브라우저에서 확인**

```bash
pnpm dev
```

브라우저에서 `http://localhost:3000` 열고 확인:
- JSON 디버그 출력에서 `coins: 20`이 표시되면 API 연동 성공
- `isLoading: true` → `isLoading: false, coins: 20` 순서로 바뀌면 정상

- [ ] **Step 3: 서버 종료 후 커밋**

```bash
git add crypto-ranking-board.tsx
git commit -m "feat: add SWR data fetching with CoinGecko API"
```

---

### Task 5: 메인 컴포넌트 — 터미널 UI 전체 구현

**Files:**
- Modify: `crypto-ranking-board.tsx`

- [ ] **Step 1: `export default function Component()` 전체를 아래로 교체**

```typescript
export default function Component() {
  const { data: raw, error, isLoading, mutate } = useSWR<CoinGeckoItem[]>(
    COINGECKO_URL,
    fetcher,
    { refreshInterval: 60000 }
  )

  const [query, setQuery] = useState("")
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null)

  const coins: CoinData[] = useMemo(() => {
    if (!raw) return []
    setLastUpdated(new Date())
    return raw.map(mapCoin)
  }, [raw])

  const filtered = useMemo(() => {
    if (!query) return coins
    const q = query.toLowerCase()
    return coins.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.symbol.toLowerCase().includes(q)
    )
  }, [coins, query])

  const errorMessage =
    error?.message === "RATE_LIMIT"
      ? "잠시 후 다시 시도해주세요 (rate limit)"
      : error
      ? "데이터를 불러올 수 없습니다"
      : null

  return (
    <div className="min-h-screen bg-[#030712] text-[#4ade80] p-4 font-mono">
      <div className="max-w-7xl mx-auto">

        {/* 헤더 */}
        <div className="flex items-center justify-between mb-4 border-b border-[#14532d] pb-3">
          <div className="flex items-center gap-3">
            <span className="text-[#4ade80] font-bold text-xl tracking-widest">
              CRYPTO RANK
            </span>
            <span className="flex items-center gap-1 text-xs border border-[#14532d] px-2 py-0.5">
              <span className="w-2 h-2 rounded-full bg-[#4ade80] animate-pulse inline-block" />
              LIVE
            </span>
          </div>
          <div className="flex items-center gap-4 text-xs text-[#166534]">
            {lastUpdated && (
              <span>업데이트: {formatTime(lastUpdated)}</span>
            )}
            <button
              onClick={() => mutate()}
              className="border border-[#14532d] text-[#4ade80] px-3 py-1 hover:bg-[#052e16] transition-colors"
            >
              [ 새로고침 ]
            </button>
          </div>
        </div>

        {/* 검색창 */}
        <div className="mb-4 flex items-center border border-[#14532d] bg-[#030712] px-3 py-2 focus-within:border-[#4ade80] transition-colors">
          <span className="text-[#4ade80] mr-2 select-none">&gt;</span>
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="검색..."
            className="flex-1 bg-transparent text-[#4ade80] placeholder-[#166534] outline-none text-sm font-mono"
          />
          {query && (
            <button
              onClick={() => setQuery("")}
              className="text-[#166534] hover:text-[#4ade80] text-xs ml-2"
            >
              [x]
            </button>
          )}
        </div>

        {/* 테이블 */}
        <div className="border border-[#14532d] overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-[#14532d] bg-[#052e16]">
                <th className="text-left p-4 text-[#4ade80] font-medium tracking-widest text-xs uppercase">
                  RANK
                </th>
                <th className="text-left p-4 text-[#4ade80] font-medium tracking-widest text-xs uppercase">
                  NAME
                </th>
                <th className="text-right p-4 text-[#4ade80] font-medium tracking-widest text-xs uppercase">
                  PRICE
                </th>
                <th className="text-right p-4 text-[#4ade80] font-medium tracking-widest text-xs uppercase">
                  24H
                </th>
                <th className="text-right p-4 text-[#4ade80] font-medium tracking-widest text-xs uppercase hidden md:table-cell">
                  MKT CAP
                </th>
                <th className="text-right p-4 text-[#4ade80] font-medium tracking-widest text-xs uppercase hidden lg:table-cell">
                  VOLUME
                </th>
              </tr>
            </thead>
            <tbody>
              {isLoading &&
                Array.from({ length: 5 }).map((_, i) => (
                  <SkeletonRow key={i} index={i} />
                ))}

              {errorMessage && (
                <ErrorMessage
                  message={errorMessage}
                  onRetry={() => mutate()}
                />
              )}

              {!isLoading && !errorMessage && filtered.length === 0 && (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-[#166534]">
                    검색 결과가 없습니다
                  </td>
                </tr>
              )}

              {filtered.map((coin, index) => (
                <tr
                  key={coin.symbol}
                  className={`border-b border-[#14532d]/30 hover:bg-[#052e16]/60 transition-colors ${
                    index % 2 === 0 ? "bg-[#052e16]" : ""
                  }`}
                >
                  <td className="p-4">
                    <span className="text-[#166534] text-sm">
                      {formatRank(coin.rank)}
                    </span>
                  </td>
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <img
                        src={coin.logo}
                        alt={coin.name}
                        className="w-7 h-7 rounded-full"
                      />
                      <div>
                        <div className="font-semibold text-[#dcfce7] text-sm tracking-wide">
                          {coin.symbol}
                        </div>
                        <div className="text-xs text-[#166534]">{coin.name}</div>
                      </div>
                    </div>
                  </td>
                  <td className="p-4 text-right">
                    <span className="text-[#bbf7d0] text-sm">
                      {formatPrice(coin.price)}
                    </span>
                  </td>
                  <td className="p-4 text-right">
                    <span
                      className={`text-sm font-semibold ${
                        coin.change24h >= 0 ? "text-[#4ade80]" : "text-[#f87171]"
                      }`}
                    >
                      {coin.change24h >= 0 ? "▲" : "▼"}
                      {Math.abs(coin.change24h).toFixed(2)}%
                    </span>
                  </td>
                  <td className="p-4 text-right hidden md:table-cell">
                    <span className="text-[#86efac] text-sm">
                      {formatNumber(coin.marketCap)}
                    </span>
                  </td>
                  <td className="p-4 text-right hidden lg:table-cell">
                    <span className="text-[#86efac] text-sm">
                      {formatNumber(coin.volume)}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* 푸터 */}
        <div className="mt-4 text-center text-[#166534] text-xs">
          <p>Powered by CoinGecko • 60초마다 자동 업데이트 • 상위 20개 코인</p>
        </div>
      </div>
    </div>
  )
}
```

- [ ] **Step 2: 개발 서버 실행 후 브라우저에서 전체 확인**

```bash
pnpm dev
```

`http://localhost:3000` 에서 확인할 항목:
1. 터미널 스타일 UI (검정 배경, 초록 텍스트) 표시됨
2. 로딩 중 스켈레톤 5행 표시됨
3. 데이터 로드 후 코인 20개 표시됨
4. 순위가 `01`, `02` 형식으로 표시됨
5. 상승은 `▲x.xx%` 초록, 하락은 `▼x.xx%` 빨강
6. 검색창에 `btc` 입력 시 Bitcoin만 표시됨
7. `[x]` 버튼으로 검색 초기화 작동
8. `[ 새로고침 ]` 버튼 클릭 시 데이터 재요청됨

- [ ] **Step 3: 서버 종료 후 TypeScript 확인**

```bash
npx tsc --noEmit 2>&1
```

Expected: 오류 없음

- [ ] **Step 4: 커밋**

```bash
git add crypto-ranking-board.tsx
git commit -m "feat: implement terminal-style UI with search and live data"
```

---

### Task 6: Next.js 이미지 도메인 설정

**Files:**
- Modify: `next.config.mjs`

CoinGecko 이미지 URL은 `assets.coingecko.com`에서 제공된다. 현재 `unoptimized: true`이므로 `<img>` 태그를 직접 사용하는 경우 추가 설정 불필요. 빌드 오류가 없는지 확인한다.

- [ ] **Step 1: 프로덕션 빌드 실행**

```bash
pnpm build 2>&1
```

Expected: `✓ Compiled successfully` (또는 경고만, 오류 없음)

- [ ] **Step 2: 빌드 성공 시 커밋 (변경 없으면 스킵)**

빌드 오류가 있을 경우에만 `next.config.mjs`를 수정한다. 오류가 없으면 이 태스크는 완료로 표시하고 넘어간다.

---

### Task 7: CLAUDE.md의 jest 설정 수정 메모 추가

**Files:**
- Modify: `CLAUDE.md`

현재 `jest.config.mjs`가 npm에 없는 `@unrs/resolver` 패키지를 참조해 `pnpm test`가 실행되지 않는다. CLAUDE.md에 이 사실을 기록한다.

- [ ] **Step 1: CLAUDE.md의 Testing 섹션 업데이트**

`CLAUDE.md`에서 `### Testing` 섹션을 찾아 다음으로 교체:

```markdown
### Testing

Jest + `@testing-library/react` 설정이 있으나 현재 `jest.config.mjs`가 npm에 존재하지 않는 `@unrs/resolver` 패키지를 참조해 실행 불가. 테스트를 추가하려면 `jest.config.mjs`에서 해당 의존성을 제거하고 `moduleNameMapper`를 직접 작성해야 한다:

\```javascript
// jest.config.mjs 수정 예시
moduleNameMapper: {
  "^@/(.*)$": "<rootDir>/$1"
}
\```

테스트 파일 위치: `**/__tests__/**` 또는 `**/*.{spec,test}.*`
```

- [ ] **Step 2: 커밋**

```bash
git add CLAUDE.md
git commit -m "docs: note broken jest config in CLAUDE.md"
```
