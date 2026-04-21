# 암호화폐 랭킹 보드 개선 계획

## 현재 상태 (Current State)

- `crypto-ranking-board.tsx`: 8개 하드코딩 목 데이터, gray-xxx 테일윈드 클래스 (터미널 테마 미적용)
- `app/page.tsx`: 루트에서 바로 CryptoRankingBoard 렌더링
- `app/(protected)/dashboard/page.tsx`: 로그인 필요 대시보드
- 인증(NextAuth): 로그인/회원가입 구현됨 (DB 없음)
- `/settings` 링크가 UserMenu에 있지만 페이지 없음

---

## - [x] Phase 1: 목 데이터 확장 & 터미널 테마 통일

### 오버뷰

현재 `crypto-ranking-board.tsx`는 8개의 하드코딩 데이터만 가지고 있고, `gray-900`, `gray-800` 같은 하드코딩 Tailwind 색상 클래스를 사용해 `globals.css`에 정의된 터미널 테마 CSS 변수와 불일치한다. 이번 단계에서는 목 데이터를 20개로 확장하고, 전체 UI를 터미널/매트릭스 미학으로 통일하며, 검색·정렬 기능을 추가해 기능적으로 완성된 랭킹 보드를 만든다.

**관련 파일:**
- `crypto-ranking-board.tsx` — 주 수정 대상
- `app/globals.css` — CSS 변수 정의 확인용
- `app/(protected)/dashboard/page.tsx` — 연동 확인용

### 수정/개선

- [x] `crypto-ranking-board.tsx`의 목 데이터를 8개 → 20개로 확장 (상위 20개 코인: BTC, ETH, USDT, BNB, SOL, XRP, USDC, ADA, AVAX, DOGE, TRX, LINK, DOT, MATIC, SHIB, DAI, LTC, UNI, ATOM, XLM)
- [x] `CoinData` 인터페이스를 `lib/mock-coin-data.ts`로 분리, `"use client"` 지시어 추가
- [x] 하드코딩 색상 클래스 제거 — `bg-gray-950` → `bg-background`, `bg-gray-900` → `bg-card`, `text-gray-400` → `text-muted-foreground`, `border-gray-800` → `border-border` 등
- [x] 순위 표시를 zero-padded 형식으로 변경 (`1` → `01`, `2` → `02`)
- [x] 전체 폰트를 `font-mono`(모노스페이스)로 통일
- [x] 24h 변동에 `TrendingUp`/`TrendingDown` lucide 아이콘 유지하되 터미널 색상 적용 (`text-green-400`, `text-red-400`)
- [x] 검색 기능 추가: 코인 이름/심볼로 필터링하는 `<input>` 컴포넌트를 테이블 위에 배치, `useMemo`로 필터링
- [x] 테이블 컬럼 클릭 정렬 기능 추가 (가격, 24h 변동률, 시가총액, 거래량 — 오름/내림 토글)
- [x] 로딩 상태용 Skeleton UI 추가 (`components/ui/skeleton.tsx` 활용, 데이터 없을 때 표시)
- [x] 하단 푸터 텍스트를 `"데이터는 60초마다 업데이트됩니다 • Powered by CoinGecko"`로 수정 (현재 CoinAPI로 잘못 표기)

### 검증/확인

- [x] 화면에 20개 코인이 모두 표시되는지 확인
- [x] 순위가 `01`~`20` 형식으로 표시되는지 확인
- [x] 검색창에 "bitcoin" 또는 "btc" 입력 시 BTC만 필터링되는지 확인
- [x] 검색창을 비우면 전체 목록이 복원되는지 확인
- [x] 가격 컬럼 헤더 클릭 시 오름차순/내림차순 정렬이 토글되는지 확인
- [x] 전체 UI에서 `gray-xxx` 하드코딩 클래스가 남아 있지 않은지 확인 (`grep "gray-" crypto-ranking-board.tsx`)
- [x] 모바일(< md) 에서 시가총액 컬럼이 숨겨지는지 확인
- [x] `pnpm build` 에러 없이 완료되는지 확인
- [x] `pnpm test` 통과 확인

---

## - [x] Phase 2: 라우팅 구조 & 내비게이션 정비

### 오버뷰

현재 루트 `/`는 인증 여부와 무관하게 바로 `CryptoRankingBoard`를 렌더링한다. 보호된 대시보드(`/dashboard`)와 공개 랜딩 페이지(`/`)를 분리하고, 미구현 상태인 `/settings` 페이지를 추가해 네비게이션이 끊기지 않도록 한다. 목 인증 상태(세션 있음/없음)를 기준으로 리디렉션 로직을 정리한다.

**관련 파일:**
- `app/page.tsx` — 랜딩 페이지로 전환
- `app/(protected)/dashboard/page.tsx` — 보호된 대시보드 유지
- `app/layout.tsx` — 헤더 내비게이션 개선
- `components/auth/UserMenu.tsx` — `/settings` 링크 연결
- `middleware.ts` — 리디렉션 로직 확인

### 수정/개선

- [x] `app/page.tsx`를 공개 랜딩 페이지로 변환 — 로그인/회원가입 CTA 버튼, 서비스 소개 문구 포함 (목 데이터 미사용, 정적 콘텐츠)
- [x] 로그인된 사용자가 `/`에 접근 시 자동으로 `/dashboard`로 리디렉션되도록 `app/page.tsx` 또는 `middleware.ts`에 처리 추가
- [x] 비로그인 사용자가 `/dashboard`에 접근 시 `/login`으로 리디렉션 확인 (이미 구현된 `middleware.ts` 동작 검증)
- [x] `app/settings/page.tsx` 생성 — 빈 플레이스홀더 페이지 (터미널 테마 적용, "설정 준비 중" 메시지)
- [x] `app/layout.tsx` 헤더의 "CRYPTO RANKING" 텍스트를 `/dashboard` 링크로 감싸기
- [x] 헤더에 현재 경로 활성 링크 스타일 추가 (터미널 테마 색상)
- [x] 랜딩 페이지에 터미널 테마 적용 (배경 `#030712`, 초록 강조, 모노스페이스)

### 검증/확인

- [x] 비로그인 상태에서 `/` 접근 시 랜딩 페이지가 보이는지 확인
- [x] 로그인 상태에서 `/` 접근 시 `/dashboard`로 리디렉션되는지 확인
- [x] 비로그인 상태에서 `/dashboard` 직접 접근 시 `/login`으로 리디렉션되는지 확인
- [x] UserMenu의 "설정" 클릭 시 404 대신 설정 페이지가 렌더링되는지 확인
- [x] 헤더 "CRYPTO RANKING" 클릭 시 `/dashboard`로 이동하는지 확인
- [x] `pnpm build` 에러 없이 완료되는지 확인
- [x] `pnpm test` 통과 확인

---

## - [ ] Phase 3: 시뮬레이션 실시간 업데이트 & 마켓 통계 바

### 오버뷰

실제 API 연동 없이 `useEffect` + `setInterval`로 60초마다 목 데이터의 가격과 변동률을 소폭 랜덤 변경해 실시간 느낌을 구현한다. 가격 변경 시 녹색/빨간 플래시 애니메이션으로 변화를 시각적으로 표현한다. 상단에 전체 시장 통계 바(총 시가총액, BTC 도미넌스, 24h 거래량)를 목 데이터로 추가한다.

**관련 파일:**
- `crypto-ranking-board.tsx` — 상태 관리 및 업데이트 로직 추가
- `app/globals.css` — 플래시 애니메이션 CSS keyframe 추가
- `components/MarketStatsBar.tsx` — 신규 생성

### 수정/개선

- [ ] `crypto-ranking-board.tsx`에 `useState<CoinData[]>`로 코인 목록 상태 관리로 전환 (현재 const 배열 → state)
- [ ] `useEffect` + `setInterval`(60,000ms)로 가격/변동률 랜덤 변동 함수 구현 — 각 코인 가격에 ±0.5~2% 범위 랜덤 변화 적용
- [ ] 가격 변동 시 해당 셀에 CSS 애니메이션 적용 — 가격 상승 시 녹색, 하락 시 빨간 배경이 0.5초간 플래시되고 사라지는 `@keyframes` 정의
- [ ] 마지막 업데이트 시각 표시 — 하단 푸터에 `"마지막 업데이트: HH:MM:SS"` 형식으로 실시간 갱신
- [ ] 마켓 통계 바 컴포넌트 추가 (`components/MarketStatsBar.tsx`) — 총 시가총액, BTC 도미넌스(%), 24h 총 거래량을 목 데이터로 계산해 테이블 상단에 표시
- [ ] 카운트다운 타이머 추가 — 다음 업데이트까지 남은 초(`60` → `0`)를 헤더 또는 하단에 표시
- [ ] `MarketStatsBar`에 터미널 테마 적용 (파이프 `|` 구분자, 모노스페이스, 초록 강조)

### 검증/확인

- [ ] 페이지 로드 후 60초 대기 시 가격 데이터가 변경되는지 확인 (또는 인터벌을 5초로 줄여 테스트 후 원복)
- [ ] 가격 상승 시 해당 셀이 녹색으로, 하락 시 빨간색으로 잠깐 플래시되는지 확인
- [ ] 마지막 업데이트 시각이 갱신될 때마다 변경되는지 확인
- [ ] 카운트다운이 60→0으로 감소 후 리셋되는지 확인
- [ ] 마켓 통계 바가 테이블 상단에 올바르게 렌더링되는지 확인
- [ ] 컴포넌트 언마운트 시 `setInterval` 클리어업이 되는지 확인 (메모리 누수 방지)
- [ ] `pnpm build` 에러 없이 완료되는지 확인
- [ ] `pnpm test` 통과 확인

---

## - [ ] Phase 4: 사용자 기능 — 관심 목록 & 코인 상세

### 오버뷰

DB 없이 `localStorage`를 활용한 관심 목록(Watchlist) 기능과 코인 클릭 시 상세 정보를 보여주는 사이드 패널(Sheet)을 추가한다. USD/KRW 통화 전환 기능도 구현해 목 환율(1 USD = 1,350 KRW)로 가격을 변환 표시한다.

**관련 파일:**
- `crypto-ranking-board.tsx` — 관심 목록 상태, 통화 토글, 행 클릭 핸들러
- `hooks/useWatchlist.ts` — 신규 생성
- `components/ui/sheet.tsx` — 코인 상세 패널 활용
- `components/ui/switch.tsx` — 통화 토글 스위치

### 수정/개선

- [ ] `localStorage` 기반 관심 목록 훅 `hooks/useWatchlist.ts` 작성 — 코인 심볼 배열 저장/불러오기, 추가/제거 함수 export
- [ ] 테이블 각 행에 별 아이콘(`☆`/`★`) 버튼 추가 — 클릭 시 관심 목록 토글, 저장된 코인은 `★`로 표시
- [ ] 헤더 영역에 "전체 / 관심 목록" 탭 또는 토글 버튼 추가 — 관심 목록 탭 선택 시 저장된 코인만 필터링 표시
- [ ] 코인 행 클릭 시 `Sheet` 컴포넌트로 우측에서 슬라이드인 되는 상세 패널 구현 — 코인 로고, 이름, 심볼, 현재가, 24h 변동, 시가총액, 거래량 표시
- [ ] 상세 패널에 목 7일 가격 차트 추가 (`components/ui/chart.tsx` Recharts 활용, 랜덤 목 데이터 7개 포인트)
- [ ] USD/KRW 통화 토글 스위치 추가 (헤더 또는 테이블 상단) — `Switch` 컴포넌트 사용, 목 환율 1 USD = 1,350 KRW 적용
- [ ] 통화 토글에 따라 `formatPrice`, `formatNumber` 함수가 KRW 형식(`₩`)으로 전환되도록 수정
- [ ] 관심 목록이 페이지 새로고침 후에도 유지되는지 `localStorage` persist 확인

### 검증/확인

- [ ] 별 아이콘 클릭 시 `★`로 변경되고 localStorage에 저장되는지 확인 (`localStorage.getItem('watchlist')`)
- [ ] 페이지 새로고침 후 관심 목록이 유지되는지 확인
- [ ] "관심 목록" 탭 클릭 시 저장된 코인만 표시되는지 확인
- [ ] 관심 목록이 비어있을 때 적절한 빈 상태 메시지가 표시되는지 확인
- [ ] 코인 행 클릭 시 상세 Sheet가 오른쪽에서 슬라이드인되는지 확인
- [ ] Sheet 내 7일 차트가 렌더링되는지 확인
- [ ] USD → KRW 토글 시 모든 가격이 `₩` 형식으로 변환되는지 확인
- [ ] KRW → USD 토글 복원 시 원래 `$` 형식으로 돌아오는지 확인
- [ ] `pnpm build` 에러 없이 완료되는지 확인
- [ ] `pnpm test` 통과 확인

---

## 진행 순서 요약

- [x] Phase 1 완료: 목 데이터 확장 & 터미널 테마 통일
- [x] Phase 2 완료: 라우팅 구조 & 내비게이션 정비
- [ ] Phase 3 완료: 시뮬레이션 실시간 업데이트 & 마켓 통계 바
- [ ] Phase 4 완료: 사용자 기능 — 관심 목록 & 코인 상세

> 모든 Phase에서 DB 사용 없이 목 데이터 / localStorage만 활용
