# KNomad Homepage — Design Spec
**Date:** 2026-04-16  
**Version:** v1.0  
**Status:** Approved  
**Scope:** Homepage MVP (`D:/AI/knomad`)

---

## Context

KNomad는 디지털 노마드를 위한 한국 도시 평가 플랫폼 MVP다. 현재 한국 내 노마드 관련 정보가 블로그·커뮤니티에 산재해 있어, 도시별 인터넷 속도·생활비·카페 환경·교통·안전 지표를 한 곳에서 비교할 수 있는 서비스가 없다. 이 스펙은 홈페이지 단일 화면(MVP)의 UI 구현을 정의한다. 기능 연동(API, 로그인, 커뮤니티)은 Out of Scope이며 정적 데이터와 localStorage 기반으로만 구현한다.

---

## 기술 스택

| 항목 | 결정 |
|---|---|
| 프레임워크 | Next.js 15 (App Router) |
| 스타일링 | Tailwind CSS v4 |
| 컴포넌트 라이브러리 | shadcn/ui (Radix 기반) |
| 언어 | TypeScript |
| 패키지 매니저 | pnpm |
| 프로젝트 경로 | `D:/AI/knomad` |

---

## 컴포넌트 아키텍처 (Approach A — URL 파라미터 기반)

Server Component를 우선시하고, 인터랙션이 필요한 최소 단위만 Client Component로 분리한다. 필터·정렬 상태는 URL 쿼리스트링으로 관리해 SEO와 링크 공유(PRD F-04)를 동시에 충족한다.

```
app/
├── layout.tsx                  # SC — 루트 레이아웃, 폰트 설정
├── page.tsx                    # SC — searchParams 읽어 필터링된 도시 목록 전달
└── globals.css                 # CSS 변수 + KNomad 디자인 토큰

components/
├── header/
│   ├── header.tsx              # SC — 레이아웃 쉘
│   └── header-search.tsx       # CC — 검색 input, router.push()
├── hero-section.tsx            # SC — ASCII 박스, 통계 배지
├── filter-bar/
│   ├── filter-bar.tsx          # SC — 레이아웃 쉘
│   └── filter-controls.tsx     # CC — 탭 클릭/정렬 변경 → router.push()
├── city-grid/
│   ├── city-grid.tsx           # SC — 그리드 컨테이너, 카드 목록 렌더
│   ├── city-card.tsx           # CC — 찜하기/별점/체크인 (localStorage)
│   └── empty-state.tsx         # SC — 검색·필터 결과 없을 때
├── city-modal/
│   ├── city-modal.tsx          # CC — Dialog 래퍼, 탭 상태
│   ├── modal-overview-tab.tsx  # SC — 장단점, 통계
│   ├── modal-metrics-tab.tsx   # SC — ASCII 터미널 지표
│   └── modal-review-tab.tsx    # CC — 별점 폼, 후기 목록
└── footer.tsx                  # SC

lib/
└── city-data.ts                # 정적 도시 데이터 (10개 도시), CityData 타입 정의
```

**Server / Client 경계 원칙:**
- 필터·검색 상태 → URL (`?region=제주도&sort=score`) → `page.tsx`가 `searchParams`로 수신
- localStorage 접근 (찜하기·별점·체크인) → Card-level CC
- 모달 open/close, 탭 전환 → CC (`city-modal.tsx`)
- 나머지 모든 렌더링 → SC

---

## 디자인 시스템

### 색상 토큰 (`tailwind.config.ts`)

```ts
knomad: {
  primary:    '#EF4444',   // Red  — CTA, 선택 필터, 강조
  secondary:  '#F97316',   // Orange — 그라데이션 보조, 생활비 숫자
  accent:     '#EAB308',   // Yellow — 그라데이션 끝, 별점
  dark:       '#0F172A',   // Slate-900 — ASCII 메트릭 배경
  scoreGood:  '#22C55E',   // Green — 80점 이상
  scoreMid:   '#EAB308',   // Yellow — 65–79점
  scoreBad:   '#EF4444',   // Red — 64점 이하
}
```

### 타이포그래피

| 용도 | 폰트 |
|---|---|
| UI 텍스트 | `Arial, 'Pretendard Variable', sans-serif` |
| ASCII 메트릭, 터미널 영역 | `'Courier New', monospace` |

### 기타

- `border-radius`: 카드 `12px`, 모달 `20px`
- 배경색: `#060f1e` (전체 페이지), `#0f172a` (카드/모달 바디), `#0F172A` (터미널 섹션)
- Sticky 헤더 `z-index: 40`, Sticky 필터바 `z-index: 30`

---

## 섹션별 스펙

### 1. 헤더 (`header.tsx` + `header-search.tsx`)

- 로고: `[K]` 박스 (Red→Orange 그라데이션) + "KNomad" 텍스트
- 검색창: `header-search.tsx` (CC) — 입력 시 `router.push(?q=...)`
- 배지: 찜한 도시 수(❤️), 체크인 수(📍) — localStorage에서 읽어 CC로 렌더
- `position: sticky; top: 0; z-index: 40; backdrop-filter: blur(10px)`

### 2. 히어로 섹션 (`hero-section.tsx`)

- 배경: `radial-gradient` Red 빛 번짐 + 어두운 배경
- ASCII 테두리 박스: `border: 1px solid #EF4444`, 상단 레이블 `K-NOMAD CITY RANKING v1.0`
- 헤드카피: `🇰🇷 한국 최고의 노마드 도시는?` — `bg-clip-text` 그라데이션 (Red→Orange→Yellow)
- 서브카피: `디지털 노마드가 직접 평가하는 한국 도시 랭킹` (13px)
- 통계 배지 3개: 등록 도시 수 / 총 평가 수 / 이번달 방문자

### 3. 필터바 (`filter-controls.tsx`)

- 지역 탭: 전체 / 수도권 / 경상도 / 전라도 / 강원도 / 제주도
  - 선택된 탭: `bg-knomad-primary text-white`
  - 미선택: `bg-slate-800 text-slate-400 border-slate-700`
- 정렬 드롭다운 (shadcn `Select`): 노마드점수 / 생활비 낮은순 / 인터넷 빠른순 / 찜한순
- `position: sticky; top: 57px; z-index: 30`

### 4. 도시 카드 (`city-card.tsx`)

카드는 3개 영역으로 구성:

**① 컬러 배너 (도시별 개성 있는 그라데이션)**
- 순위 배지 `#01`, `#02` ... (Courier New, 좌상단)
- 찜하기 버튼 🤍/❤️ (우상단, CC)
- 도시 이모지 + 도시명 + 지역명
- 노마드 점수 (점수별 색상: 80+ 초록 / 65–79 노란 / ~64 빨간)
- 체크인 인원 배지

**② ASCII 터미널 메트릭 영역 (`bg-[#0F172A]`, Courier New)**
```
▸ METRICS.LOG
📶 INTERNET  ████████████████░░░░  200 Mbps
☕ CAFE____  ████████████████████  98/100
🚌 TRANSIT_  ███████████████████░  95/100
🛡 SAFETY__  ██████████████████░░  90/100

₩ 180만 / 월  (중앙 강조, Orange)
```
블록바: `filled = Math.round(score / 5)` 칸, 나머지는 빈 칸 (총 20칸)

**③ 액션 푸터**
- 태그 칩 최대 3개 (도시 특성)
- 별점 ⭐ 위젯 (CC, 클릭 시 localStorage 저장)
- 카드 전체 클릭 → 모달 오픈

### 5. 도시 상세 모달 (`city-modal.tsx`)

shadcn `Dialog` 사용, `border-radius: 20px`, `backdrop-blur`

**헤더 배너**: 도시별 그라데이션, 이모지 + 도시명 + 점수 대형 표시  
**액션 행**: 찜하기 버튼 + 체크인 버튼(Red CTA) + 별점  
**탭 3개**:
- `개요`: 도시 한줄 설명 + 장단점 2컬럼 + 통계 3개 (생활비·코워킹·카페 수)
- `상세 지표`: ASCII 터미널 블록 (`$ ./city_metrics --city=<도시명>`), 6개 지표
- `후기 (N)`: 별점 폼 + textarea + 등록 버튼 + 후기 목록 / Empty State

### 6. Empty State (`empty-state.tsx`)

검색·필터 결과가 없을 때 카드 그리드 대신 표시:
```
🔍
검색 결과가 없습니다
"XXX"에 해당하는 도시를 찾을 수 없습니다
```

### 7. 푸터 (`footer.tsx`)

```
KNomad · 디지털 노마드를 위한 한국 도시 평가 플랫폼
$ v1.0.0 · 2026
```

---

## 정적 데이터 (`lib/city-data.ts`)

```ts
interface CityData {
  id: string
  rank: number
  name: string
  region: '수도권' | '경상도' | '전라도' | '강원도' | '제주도'
  emoji: string
  bannerGradient: string          // Tailwind gradient class
  nomadScore: number
  monthlyCostKrw: number          // 만원 단위
  internetMbps: number
  cafeScore: number               // 0–100
  transitScore: number            // 0–100
  safetyScore: number             // 0–100
  foreignScore: number            // 0–100
  costScore: number               // 0–100 (낮을수록 저렴)
  coworkingCount: number
  cafeCount: string               // "320+" 형태
  checkInCount: number
  tags: string[]                  // 최대 3개
  pros: string[]
  cons: string[]
  description: string
}
```

10개 도시 데이터는 PRD 섹션 9 기준으로 하드코딩.

---

## 반응형 브레이크포인트

| 화면 | 카드 그리드 | 비고 |
|---|---|---|
| 모바일 `< 768px` | 1열 | |
| 태블릿 `768px – 1279px` | 2열 | |
| 데스크탑 `≥ 1280px` | 3열 | |

---

## shadcn 컴포넌트 목록

```bash
pnpm dlx shadcn@latest add dialog select badge tabs
```

---

## Out of Scope (이번 구현에서 제외)

- 실제 API 연동 (CoinGecko 아님, 정적 데이터만)
- 로그인 / 회원가입
- 커뮤니티 기능
- 실제 localStorage 동작 구현 (UI 쉘만, 실제 저장 로직 제외)
- 애니메이션 / 트랜지션 세부 조정

---

## 검증 방법

1. `pnpm dev` 실행 후 `http://localhost:3000` 접속
2. 헤더 sticky 확인 (스크롤 시 고정)
3. 필터 탭 클릭 → URL 쿼리스트링 변경 확인
4. 도시 카드 3열/2열/1열 반응형 확인 (DevTools 브레이크포인트)
5. 카드 클릭 → 모달 오픈, 탭 전환 확인
6. 검색창에 없는 도시명 입력 → Empty State 표시 확인
7. `pnpm build` 타입 오류 없이 통과 확인
