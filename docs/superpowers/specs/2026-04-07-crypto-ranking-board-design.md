# 암호화폐 순위 보드 개선 설계

**날짜:** 2026-04-07  
**범위:** API 연동, UI 개선, 코인 추가

---

## 목표

현재 하드코딩된 목업 데이터를 CoinGecko 실시간 데이터로 교체하고, 터미널/매트릭스 스타일의 UI로 전면 개선한다. 검색 기능을 추가하여 사용성을 높인다.

---

## 결정 사항

| 항목 | 결정 | 이유 |
|------|------|------|
| API | CoinGecko 무료 티어 | API 키 불필요, 필요 데이터 모두 제공 |
| 데이터 패칭 | SWR + 직접 클라이언트 fetch | 단순함, 자동 캐싱/재검증 내장 |
| 표시 코인 수 | 20개 | 성능과 정보량 균형 |
| UI 스타일 | 터미널/매트릭스 | 초록 계열, 모노스페이스, 강렬한 개성 |
| 추가 기능 | 검색/필터 | 코인명·심볼 검색 |

---

## 아키텍처

```
app/page.tsx                  ← 서버 컴포넌트 (변경 없음)
crypto-ranking-board.tsx      ← 클라이언트 컴포넌트 (전면 교체)
  ├─ SWR: CoinGecko API 60초 자동 재요청
  ├─ useState: 검색어 상태
  └─ useMemo: 검색 필터링
```

---

## CoinGecko API

**Endpoint:**
```
GET https://api.coingecko.com/api/v3/coins/markets
  ?vs_currency=usd
  &order=market_cap_desc
  &per_page=20
  &page=1
  &sparkline=false
```

**응답 필드 매핑:**

| CoinGecko 필드 | 내부 필드 | 설명 |
|----------------|-----------|------|
| `market_cap_rank` | `rank` | 순위 |
| `name` | `name` | 코인 이름 |
| `symbol` | `symbol` | 심볼 (대문자 변환) |
| `image` | `logo` | 로고 URL |
| `current_price` | `price` | 현재 가격 (USD) |
| `price_change_percentage_24h` | `change24h` | 24시간 변동률 |
| `market_cap` | `marketCap` | 시가총액 |
| `total_volume` | `volume` | 24시간 거래량 |

**Rate limit:** 무료 플랜 분당 30회. 60초 재요청 간격으로 충분히 안전.

---

## UI 설계

### 색상 시스템

| 역할 | 값 |
|------|-----|
| 배경 | `#030712` |
| 주 색상 (초록) | `#4ade80` |
| 보조 텍스트 | `#166534` |
| 테두리 | `#14532d` |
| 행 배경 | `#052e16` (홀수), `transparent` (짝수) |
| 상승 | `#4ade80` |
| 하락 | `#f87171` |

### 레이아웃

1. **헤더**: `● LIVE` 인디케이터 + 마지막 업데이트 시각 + 수동 새로고침 버튼
2. **검색창**: 터미널 스타일 입력 (`> 검색...` placeholder, 초록 테두리)
3. **테이블**: 순위(01 형식) / 이름+심볼+로고 / 가격 / 24h 변동률(▲▼) / 시가총액 / 거래량

### 타이포그래피

- 전체 `font-mono`
- 순위: `01`, `02` 형식 (zero-padded)
- 변동률: 상승 `▲2.4%`, 하락 `▼1.2%`

---

## 상태 관리

```typescript
// SWR fetcher
const fetcher = (url: string) => fetch(url).then(r => r.json())

// 컴포넌트 내부
const { data, error, isLoading, mutate } = useSWR(COINGECKO_URL, fetcher, {
  refreshInterval: 60000,  // 60초 자동 재요청
})
const [query, setQuery] = useState('')
const filtered = useMemo(() =>
  data?.filter(coin =>
    coin.name.toLowerCase().includes(query.toLowerCase()) ||
    coin.symbol.toLowerCase().includes(query.toLowerCase())
  ), [data, query])
```

---

## 에러 처리

| 상태 | 처리 방법 |
|------|-----------|
| 로딩 중 | 스켈레톤 행 5개 표시 (펄싱 애니메이션) |
| API 실패 (일반) | "데이터를 불러올 수 없습니다" + 재시도 버튼 |
| Rate limit (429) | "잠시 후 다시 시도해주세요" 메시지 |
| 검색 결과 없음 | "검색 결과가 없습니다" 표시 |

---

## 변경 파일 목록

- `crypto-ranking-board.tsx` — 전면 재작성 (클라이언트 컴포넌트화, SWR, 터미널 UI)
- `package.json` / `pnpm-lock.yaml` — `swr` 패키지 추가
- `.gitignore` — `.superpowers/` 추가

**변경 없음:** `app/page.tsx`, `next.config.mjs`, `tailwind.config.ts`
