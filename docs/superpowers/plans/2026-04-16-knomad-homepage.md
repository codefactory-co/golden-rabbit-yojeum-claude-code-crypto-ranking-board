# KNomad Homepage Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use `superpowers:subagent-driven-development` (recommended) or `superpowers:executing-plans` to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the KNomad homepage MVP — a static UI for a Korean city ranking dashboard for digital nomads, using Next.js 15 App Router with Server Components prioritized.

**Architecture:** New project at `D:/AI/knomad`. Filter/sort state managed via URL `searchParams` (Server Component reads them). Interactive elements (search input, filter tabs, wishlist toggle, modal, rating) are scoped Client Components. No API calls, no localStorage persistence — static hardcoded data only.

**Tech Stack:** Next.js 15, TypeScript, Tailwind CSS, shadcn/ui (Dialog, Select, Badge, Tabs), pnpm

**Spec:** `docs/superpowers/specs/2026-04-16-knomad-homepage-design.md`

---

## File Map

```
D:/AI/knomad/
├── app/
│   ├── layout.tsx                          # SC — root layout, metadata
│   ├── page.tsx                            # SC — reads searchParams, filters cities, composes page
│   └── globals.css                         # CSS variables + KNomad design tokens
├── lib/
│   ├── city-data.ts                        # CityData type, CITIES array, filterAndSortCities()
│   └── utils/
│       └── score-utils.ts                  # getScoreColorClass(), getScoreBarColor(), generateProgressBar()
├── components/
│   ├── footer.tsx                          # SC
│   ├── hero-section.tsx                    # SC
│   ├── city-card.tsx                       # CC — wishlist toggle, star rating, modal trigger
│   ├── header/
│   │   ├── header.tsx                      # SC — shell with sticky positioning
│   │   └── header-search.tsx               # CC — search input, router.push()
│   ├── filter-bar/
│   │   ├── filter-bar.tsx                  # SC — sticky shell
│   │   └── filter-controls.tsx             # CC — region tabs, sort select, router.push()
│   ├── city-grid/
│   │   ├── city-grid.tsx                   # SC — maps cities → CityCard, shows EmptyState
│   │   └── empty-state.tsx                 # SC
│   └── city-modal/
│       ├── city-modal.tsx                  # CC — Dialog wrapper, tab state
│       ├── modal-overview-tab.tsx          # pure component (no hooks)
│       ├── modal-metrics-tab.tsx           # pure component (no hooks)
│       └── modal-review-tab.tsx            # CC — star hover state, textarea
└── tailwind.config.ts
```

---

## Task 1: Project scaffolding

**Files:**
- Create: `D:/AI/knomad/` (entire project via create-next-app)

- [ ] **Step 1: Scaffold the project**

```bash
cd D:/AI
pnpm create next-app@latest knomad --typescript --tailwind --eslint --app --src-dir=false --import-alias "@/*" --no-turbopack
```

When prompted for defaults, accept all. Expected: `D:/AI/knomad/` created with `app/`, `public/`, `package.json`.

- [ ] **Step 2: Start dev server and verify**

```bash
cd D:/AI/knomad
pnpm dev
```

Open `http://localhost:3000` — should show the default Next.js welcome page. Stop the server (`Ctrl+C`).

- [ ] **Step 3: Add `.superpowers/` to `.gitignore`**

Open `.gitignore` and add at the bottom:
```
.superpowers/
```

- [ ] **Step 4: Commit**

```bash
git add -A
git commit -m "chore: initial Next.js 15 scaffold"
```

---

## Task 2: Design system configuration

**Files:**
- Modify: `tailwind.config.ts`
- Modify: `app/globals.css`

- [ ] **Step 1: Replace `tailwind.config.ts`**

```ts
import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        knomad: {
          primary:   "#EF4444",
          secondary: "#F97316",
          accent:    "#EAB308",
          dark:      "#0F172A",
          scoreGood: "#22C55E",
          scoreMid:  "#EAB308",
          scoreBad:  "#EF4444",
        },
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        card: { DEFAULT: "hsl(var(--card))", foreground: "hsl(var(--card-foreground))" },
        popover: { DEFAULT: "hsl(var(--popover))", foreground: "hsl(var(--popover-foreground))" },
        primary: { DEFAULT: "hsl(var(--primary))", foreground: "hsl(var(--primary-foreground))" },
        secondary: { DEFAULT: "hsl(var(--secondary))", foreground: "hsl(var(--secondary-foreground))" },
        muted: { DEFAULT: "hsl(var(--muted))", foreground: "hsl(var(--muted-foreground))" },
        accent: { DEFAULT: "hsl(var(--accent))", foreground: "hsl(var(--accent-foreground))" },
        destructive: { DEFAULT: "hsl(var(--destructive))", foreground: "hsl(var(--destructive-foreground))" },
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
    },
  },
  plugins: [],
};

export default config;
```

- [ ] **Step 2: Replace `app/globals.css`**

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  :root {
    --background: 222 47% 5%;
    --foreground: 210 40% 90%;
    --card: 222 47% 9%;
    --card-foreground: 210 40% 90%;
    --popover: 222 47% 9%;
    --popover-foreground: 210 40% 90%;
    --primary: 0 84% 60%;
    --primary-foreground: 0 0% 100%;
    --secondary: 215 28% 17%;
    --secondary-foreground: 210 40% 90%;
    --muted: 215 28% 17%;
    --muted-foreground: 215 16% 47%;
    --accent: 215 28% 17%;
    --accent-foreground: 210 40% 90%;
    --destructive: 0 84% 60%;
    --destructive-foreground: 0 0% 100%;
    --border: 215 28% 17%;
    --input: 215 28% 17%;
    --ring: 0 84% 60%;
    --radius: 0.75rem;
  }
}

@layer base {
  * {
    @apply border-border;
  }
  body {
    @apply bg-[#060f1e] text-foreground;
    font-family: Arial, sans-serif;
  }
}
```

- [ ] **Step 3: Commit**

```bash
git add tailwind.config.ts app/globals.css
git commit -m "feat: add KNomad design system tokens"
```

---

## Task 3: shadcn/ui setup

**Files:**
- Create: `components/ui/` (auto-generated)
- Create: `components.json`
- Create: `lib/utils.ts` (auto-generated)

- [ ] **Step 1: Initialize shadcn**

```bash
pnpm dlx shadcn@latest init -d
```

Accept all defaults (Default style, Slate base color, CSS variables: yes).

- [ ] **Step 2: Add required components**

```bash
pnpm dlx shadcn@latest add dialog
```

- [ ] **Step 3: Commit**

```bash
git add -A
git commit -m "feat: add shadcn/ui with Dialog component"
```

---

## Task 4: Static data layer

**Files:**
- Create: `lib/city-data.ts`
- Create: `lib/utils/score-utils.ts`

- [ ] **Step 1: Create `lib/city-data.ts`**

```ts
export interface CityData {
  id: string
  rank: number
  name: string
  region: '수도권' | '경상도' | '전라도' | '강원도' | '제주도'
  emoji: string
  bannerGradient: string
  nomadScore: number
  monthlyCostKrw: number
  internetMbps: number
  cafeScore: number
  transitScore: number
  safetyScore: number
  foreignScore: number
  costScore: number
  coworkingCount: number
  cafeCount: string
  checkInCount: number
  tags: string[]
  pros: string[]
  cons: string[]
  description: string
}

export type SortKey = 'nomadScore' | 'monthlyCostKrw' | 'internetMbps'

export const CITIES: CityData[] = [
  {
    id: 'seoul',
    rank: 1,
    name: '서울',
    region: '수도권',
    emoji: '🏙️',
    bannerGradient: 'linear-gradient(135deg, #EF4444, #F97316, #EAB308)',
    nomadScore: 92,
    monthlyCostKrw: 180,
    internetMbps: 200,
    cafeScore: 98,
    transitScore: 95,
    safetyScore: 90,
    foreignScore: 80,
    costScore: 25,
    coworkingCount: 45,
    cafeCount: '320+',
    checkInCount: 124,
    tags: ['대도시', 'IT허브', '야경'],
    pros: ['초고속 인터넷 (200Mbps)', '24시간 카페 320개+', '코워킹스페이스 45곳+', '우수한 대중교통'],
    cons: ['높은 월 생활비', '혼잡한 출퇴근 교통', '영어 소통 제한'],
    description: '대한민국의 수도이자 최대 도시. 초고속 인터넷과 24시간 운영 카페, 45개 이상의 코워킹스페이스를 갖춘 디지털 노마드 최적의 환경.',
  },
  {
    id: 'busan',
    rank: 2,
    name: '부산',
    region: '경상도',
    emoji: '🌊',
    bannerGradient: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
    nomadScore: 83,
    monthlyCostKrw: 130,
    internetMbps: 150,
    cafeScore: 82,
    transitScore: 80,
    safetyScore: 85,
    foreignScore: 65,
    costScore: 60,
    coworkingCount: 18,
    cafeCount: '180+',
    checkInCount: 67,
    tags: ['바다', '해운대', '활기찬'],
    pros: ['합리적인 생활비', '아름다운 해변', '풍부한 먹거리'],
    cons: ['서울보다 적은 코워킹', '여름 고온다습', '영어 환경 제한'],
    description: '한국 제2의 도시. 바다와 도시의 조화, 합리적인 생활비로 서울의 대안으로 주목받는 노마드 도시.',
  },
  {
    id: 'jeju',
    rank: 3,
    name: '제주',
    region: '제주도',
    emoji: '🌺',
    bannerGradient: 'linear-gradient(135deg, #0ea5e9, #6366f1)',
    nomadScore: 78,
    monthlyCostKrw: 150,
    internetMbps: 80,
    cafeScore: 75,
    transitScore: 60,
    safetyScore: 95,
    foreignScore: 70,
    costScore: 50,
    coworkingCount: 8,
    cafeCount: '90+',
    checkInCount: 47,
    tags: ['한달살기', '자연', '힐링'],
    pros: ['뛰어난 자연 환경', '높은 안전성', '한달살기 문화'],
    cons: ['낮은 인터넷 속도', '대중교통 불편', '적은 코워킹스페이스'],
    description: '자연과 힐링의 섬. 한달살기 문화가 발달해 있으며 디지털 노마드 커뮤니티가 빠르게 성장 중.',
  },
  {
    id: 'incheon',
    rank: 4,
    name: '인천',
    region: '수도권',
    emoji: '✈️',
    bannerGradient: 'linear-gradient(135deg, #14b8a6, #0ea5e9)',
    nomadScore: 76,
    monthlyCostKrw: 140,
    internetMbps: 160,
    cafeScore: 72,
    transitScore: 78,
    safetyScore: 82,
    foreignScore: 75,
    costScore: 55,
    coworkingCount: 15,
    cafeCount: '150+',
    checkInCount: 31,
    tags: ['공항', '국제도시', '수도권'],
    pros: ['국제공항 접근성', '빠른 인터넷', '서울 근접'],
    cons: ['서울 대비 인프라 부족', '관광지 외 콘텐츠 미흡'],
    description: '국제공항을 품은 도시. 해외 이동이 잦은 노마드에게 최적의 거점.',
  },
  {
    id: 'suwon',
    rank: 5,
    name: '수원',
    region: '수도권',
    emoji: '🏰',
    bannerGradient: 'linear-gradient(135deg, #a855f7, #ec4899)',
    nomadScore: 75,
    monthlyCostKrw: 130,
    internetMbps: 150,
    cafeScore: 70,
    transitScore: 75,
    safetyScore: 83,
    foreignScore: 60,
    costScore: 60,
    coworkingCount: 12,
    cafeCount: '120+',
    checkInCount: 22,
    tags: ['IT허브', '역사', '수도권'],
    pros: ['삼성전자 인근 IT 생태계', '합리적 생활비', '서울 접근성'],
    cons: ['영어 환경 제한적', '노마드 커뮤니티 미비'],
    description: '삼성전자 본사를 중심으로 한 IT 클러스터. 기술직 노마드에게 좋은 네트워킹 환경.',
  },
  {
    id: 'daegu',
    rank: 6,
    name: '대구',
    region: '경상도',
    emoji: '🏙️',
    bannerGradient: 'linear-gradient(135deg, #f97316, #ef4444)',
    nomadScore: 72,
    monthlyCostKrw: 100,
    internetMbps: 130,
    cafeScore: 68,
    transitScore: 72,
    safetyScore: 80,
    foreignScore: 50,
    costScore: 75,
    coworkingCount: 10,
    cafeCount: '100+',
    checkInCount: 18,
    tags: ['저렴한', '내륙', '조용함'],
    pros: ['낮은 생활비', '교통 허브', '조용한 환경'],
    cons: ['폭염 여름', '영어 환경 부족', '노마드 커뮤니티 작음'],
    description: '한국 대표 내륙 도시. 가성비 좋은 생활 환경과 편리한 교통 접근성.',
  },
  {
    id: 'jeonju',
    rank: 7,
    name: '전주',
    region: '전라도',
    emoji: '🏯',
    bannerGradient: 'linear-gradient(135deg, #22c55e, #14b8a6)',
    nomadScore: 70,
    monthlyCostKrw: 85,
    internetMbps: 100,
    cafeScore: 72,
    transitScore: 60,
    safetyScore: 88,
    foreignScore: 45,
    costScore: 85,
    coworkingCount: 4,
    cafeCount: '80+',
    checkInCount: 14,
    tags: ['가성비', '한옥마을', '문화'],
    pros: ['매우 낮은 생활비', '풍부한 먹거리', '독특한 문화'],
    cons: ['적은 코워킹스페이스', '대중교통 불편', '외국인 환경 제한'],
    description: '한국 전통문화의 도시. 낮은 생활비와 독특한 카페 문화로 장기체류 노마드에게 인기.',
  },
  {
    id: 'gangneung',
    rank: 8,
    name: '강릉',
    region: '강원도',
    emoji: '🌊',
    bannerGradient: 'linear-gradient(135deg, #06b6d4, #3b82f6)',
    nomadScore: 71,
    monthlyCostKrw: 95,
    internetMbps: 90,
    cafeScore: 78,
    transitScore: 55,
    safetyScore: 90,
    foreignScore: 55,
    costScore: 80,
    coworkingCount: 3,
    cafeCount: '70+',
    checkInCount: 25,
    tags: ['바다', '카페거리', '서핑'],
    pros: ['아름다운 바다', '유명한 카페 거리', '청정 환경'],
    cons: ['적은 코워킹', '대중교통 불편', '계절적 편차 큼'],
    description: '동해 바다와 커피 명소로 유명한 도시. 서퍼와 감성 노마드들이 즐겨 찾는 곳.',
  },
  {
    id: 'gwangju',
    rank: 9,
    name: '광주',
    region: '전라도',
    emoji: '🎨',
    bannerGradient: 'linear-gradient(135deg, #ec4899, #a855f7)',
    nomadScore: 68,
    monthlyCostKrw: 90,
    internetMbps: 110,
    cafeScore: 65,
    transitScore: 68,
    safetyScore: 82,
    foreignScore: 48,
    costScore: 80,
    coworkingCount: 5,
    cafeCount: '85+',
    checkInCount: 11,
    tags: ['예술', '저렴한', '문화'],
    pros: ['저렴한 생활비', '문화·예술 도시', '괜찮은 인터넷'],
    cons: ['코워킹스페이스 부족', '노마드 커뮤니티 작음'],
    description: '예술과 민주화 운동의 도시. 창의적인 분위기와 낮은 생활비로 크리에이터 노마드에게 매력적.',
  },
  {
    id: 'sokcho',
    rank: 10,
    name: '속초',
    region: '강원도',
    emoji: '🏔️',
    bannerGradient: 'linear-gradient(135deg, #10b981, #14b8a6)',
    nomadScore: 65,
    monthlyCostKrw: 88,
    internetMbps: 75,
    cafeScore: 50,
    transitScore: 45,
    safetyScore: 92,
    foreignScore: 40,
    costScore: 82,
    coworkingCount: 1,
    cafeCount: '35+',
    checkInCount: 8,
    tags: ['바다', '산', '힐링'],
    pros: ['자연 속 작업 환경', '낮은 생활비', '청정 공기'],
    cons: ['코워킹스페이스 거의 없음', '불편한 교통', '인터넷 속도 낮음'],
    description: '설악산과 동해를 품은 청정 도시. 자연 속 완전한 휴식을 원하는 노마드에게 적합.',
  },
]

export function filterAndSortCities(
  cities: CityData[],
  region: string | null,
  sort: SortKey | null,
  query: string | null,
): CityData[] {
  let result = [...cities]

  if (region && region !== '전체') {
    result = result.filter((city) => city.region === region)
  }

  if (query) {
    result = result.filter(
      (city) =>
        city.name.includes(query) ||
        city.region.includes(query) ||
        city.tags.some((tag) => tag.includes(query)),
    )
  }

  if (sort === 'monthlyCostKrw') {
    result.sort((a, b) => a.monthlyCostKrw - b.monthlyCostKrw)
  } else if (sort === 'internetMbps') {
    result.sort((a, b) => b.internetMbps - a.internetMbps)
  } else {
    result.sort((a, b) => b.nomadScore - a.nomadScore)
  }

  return result
}
```

- [ ] **Step 2: Create `lib/utils/score-utils.ts`**

```ts
export function getScoreColorClass(score: number): string {
  if (score >= 80) return 'text-green-500'
  if (score >= 65) return 'text-yellow-500'
  return 'text-red-500'
}

export function getScoreBarColor(score: number, maxScore = 100): string {
  const normalizedScore = (score / maxScore) * 100
  if (normalizedScore >= 80) return '#22C55E'
  if (normalizedScore >= 65) return '#EAB308'
  return '#EF4444'
}

export function generateProgressBar(
  value: number,
  maxValue: number,
  totalBars = 20,
): { filled: number; empty: number } {
  const filledCount = Math.min(totalBars, Math.round((value / maxValue) * totalBars))
  return { filled: filledCount, empty: totalBars - filledCount }
}
```

- [ ] **Step 3: Commit**

```bash
git add lib/
git commit -m "feat: add static city data, types, and score utilities"
```

---

## Task 5: Root layout

**Files:**
- Modify: `app/layout.tsx`

- [ ] **Step 1: Replace `app/layout.tsx`**

```tsx
import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'KNomad — 한국 디지털 노마드 도시 랭킹',
  description:
    '디지털 노마드가 직접 평가하는 한국 도시 랭킹. 인터넷 속도, 생활비, 카페 환경을 한눈에 비교하세요.',
  openGraph: {
    title: 'KNomad — 한국 디지털 노마드 도시 랭킹',
    description: '디지털 노마드가 직접 평가하는 한국 도시 랭킹',
    type: 'website',
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body className="min-h-screen bg-[#060f1e] antialiased">{children}</body>
    </html>
  )
}
```

- [ ] **Step 2: Commit**

```bash
git add app/layout.tsx
git commit -m "feat: root layout with OG metadata"
```

---

## Task 6: Footer

**Files:**
- Create: `components/footer.tsx`

- [ ] **Step 1: Create `components/footer.tsx`**

```tsx
export default function Footer() {
  return (
    <footer className="border-t border-slate-800 py-10 text-center">
      <p className="text-sm text-slate-500">
        <strong className="text-knomad-primary">KNomad</strong> · 디지털 노마드를 위한 한국 도시 평가 플랫폼
      </p>
      <p className="mt-2 font-mono text-[11px] text-slate-700">$ v1.0.0 · 2026</p>
    </footer>
  )
}
```

- [ ] **Step 2: Commit**

```bash
git add components/footer.tsx
git commit -m "feat: add footer"
```

---

## Task 7: Hero section

**Files:**
- Create: `components/hero-section.tsx`

- [ ] **Step 1: Create `components/hero-section.tsx`**

```tsx
export default function HeroSection() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-[#0f0a1e] to-[#060f1e] py-14 text-center">
      {/* Red radial glow */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse at 50% 0%, rgba(239,68,68,0.12) 0%, transparent 70%)',
        }}
      />

      <div className="relative mx-auto w-full max-w-xl px-4">
        {/* ASCII border box */}
        <div className="relative rounded border border-knomad-primary px-8 py-8">
          <span className="absolute -top-3 left-4 bg-[#060f1e] px-2 font-mono text-[11px] tracking-[2px] text-knomad-primary">
            K-NOMAD CITY RANKING v1.0
          </span>

          <h1
            className="mb-2.5 text-3xl font-extrabold leading-tight"
            style={{
              background: 'linear-gradient(90deg, #EF4444, #F97316, #EAB308)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}
          >
            🇰🇷 한국 최고의 노마드 도시는?
          </h1>

          <p className="mb-6 text-[13px] text-slate-400">
            디지털 노마드가 직접 평가하는 한국 도시 랭킹
          </p>

          <div className="flex flex-wrap justify-center gap-3">
            {[
              { icon: '🏙️', value: '10', label: '등록 도시' },
              { icon: '📊', value: '2,847', label: '총 평가' },
              { icon: '👥', value: '412', label: '이번달 방문자' },
            ].map(({ icon, value, label }) => (
              <span
                key={label}
                className="rounded-full border border-red-500/30 bg-white/5 px-4 py-1.5 text-[13px] text-slate-300"
              >
                {icon} <strong className="text-knomad-primary">{value}</strong> {label}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
```

- [ ] **Step 2: Commit**

```bash
git add components/hero-section.tsx
git commit -m "feat: hero section with ASCII border and gradient headline"
```

---

## Task 8: Header

**Files:**
- Create: `components/header/header-search.tsx`
- Create: `components/header/header.tsx`

- [ ] **Step 1: Create `components/header/header-search.tsx` (CC)**

```tsx
'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import { useCallback } from 'react'

export default function HeaderSearch() {
  const router = useRouter()
  const searchParams = useSearchParams()

  const handleSearch = useCallback(
    (searchQuery: string) => {
      const params = new URLSearchParams(searchParams.toString())
      if (searchQuery) {
        params.set('q', searchQuery)
      } else {
        params.delete('q')
      }
      router.push(`/?${params.toString()}`)
    },
    [router, searchParams],
  )

  return (
    <div className="mx-4 flex flex-1 max-w-sm items-center gap-2 rounded-lg border border-slate-700 bg-[#0f172a] px-3.5 py-2">
      <span className="text-slate-500 text-sm">🔍</span>
      <input
        type="text"
        placeholder="도시명 또는 태그 검색..."
        defaultValue={searchParams.get('q') ?? ''}
        onChange={(e) => handleSearch(e.target.value)}
        className="flex-1 bg-transparent text-sm text-slate-300 placeholder-slate-600 outline-none"
      />
    </div>
  )
}
```

- [ ] **Step 2: Create `components/header/header.tsx` (SC)**

```tsx
import { Suspense } from 'react'
import HeaderSearch from './header-search'

export default function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-800 bg-[#060f1e]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center px-4 py-3 sm:px-6">
        {/* Logo */}
        <div className="flex shrink-0 items-center gap-2">
          <div
            className="flex h-8 w-8 items-center justify-center rounded-lg text-sm font-bold text-white"
            style={{ background: 'linear-gradient(135deg, #EF4444, #F97316)' }}
          >
            K
          </div>
          <span className="text-lg font-bold text-slate-100">
            <span className="text-knomad-primary">K</span>Nomad
          </span>
        </div>

        {/* Search */}
        <Suspense
          fallback={
            <div className="mx-4 flex flex-1 max-w-sm items-center gap-2 rounded-lg border border-slate-700 bg-[#0f172a] px-3.5 py-2">
              <span className="text-slate-500 text-sm">🔍</span>
              <span className="text-sm text-slate-600">검색...</span>
            </div>
          }
        >
          <HeaderSearch />
        </Suspense>

        {/* Badges */}
        <div className="flex shrink-0 items-center gap-2">
          <div className="flex items-center gap-1 rounded-full border border-slate-700 bg-slate-800 px-3 py-1 text-xs text-slate-400">
            ❤️ <strong className="text-knomad-primary">2</strong>
          </div>
          <div className="flex items-center gap-1 rounded-full border border-slate-700 bg-slate-800 px-3 py-1 text-xs text-slate-400">
            📍 <strong className="text-knomad-primary">1</strong>
          </div>
        </div>
      </div>
    </header>
  )
}
```

- [ ] **Step 3: Commit**

```bash
git add components/header/
git commit -m "feat: sticky header with search and wishlist/checkin badges"
```

---

## Task 9: Filter bar

**Files:**
- Create: `components/filter-bar/filter-controls.tsx`
- Create: `components/filter-bar/filter-bar.tsx`

- [ ] **Step 1: Create `components/filter-bar/filter-controls.tsx` (CC)**

```tsx
'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import { useCallback } from 'react'

const REGIONS = ['전체', '수도권', '경상도', '전라도', '강원도', '제주도'] as const

const SORT_OPTIONS = [
  { value: 'nomadScore', label: '노마드점수 순' },
  { value: 'monthlyCostKrw', label: '생활비 낮은순' },
  { value: 'internetMbps', label: '인터넷 빠른순' },
] as const

export default function FilterControls() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const activeRegion = searchParams.get('region') ?? '전체'
  const activeSort = searchParams.get('sort') ?? 'nomadScore'

  const updateParam = useCallback(
    (key: string, value: string) => {
      const params = new URLSearchParams(searchParams.toString())
      params.set(key, value)
      router.push(`/?${params.toString()}`)
    },
    [router, searchParams],
  )

  return (
    <div className="flex items-center justify-between gap-3 flex-wrap">
      {/* Region tabs */}
      <div className="flex flex-wrap gap-1.5">
        {REGIONS.map((region) => (
          <button
            key={region}
            onClick={() => updateParam('region', region)}
            className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              activeRegion === region
                ? 'border-knomad-primary bg-knomad-primary text-white'
                : 'border-slate-700 bg-slate-800 text-slate-400 hover:border-slate-600 hover:text-slate-300'
            }`}
          >
            {region}
          </button>
        ))}
      </div>

      {/* Sort select */}
      <select
        value={activeSort}
        onChange={(e) => updateParam('sort', e.target.value)}
        className="shrink-0 cursor-pointer rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs text-slate-400 outline-none hover:border-slate-600"
      >
        {SORT_OPTIONS.map((option) => (
          <option key={option.value} value={option.value}>
            ▼ {option.label}
          </option>
        ))}
      </select>
    </div>
  )
}
```

- [ ] **Step 2: Create `components/filter-bar/filter-bar.tsx` (SC)**

```tsx
import { Suspense } from 'react'
import FilterControls from './filter-controls'

export default function FilterBar() {
  return (
    <div className="sticky top-[57px] z-30 border-b border-slate-800 bg-[#060f1e]/95 backdrop-blur-md">
      <div className="mx-auto max-w-7xl px-4 py-2.5 sm:px-6">
        <Suspense fallback={<div className="h-9" />}>
          <FilterControls />
        </Suspense>
      </div>
    </div>
  )
}
```

- [ ] **Step 3: Commit**

```bash
git add components/filter-bar/
git commit -m "feat: sticky filter bar with region tabs and sort select"
```

---

## Task 10: City modal

Create modal **before** city card because city card imports it.

**Files:**
- Create: `components/city-modal/modal-overview-tab.tsx`
- Create: `components/city-modal/modal-metrics-tab.tsx`
- Create: `components/city-modal/modal-review-tab.tsx`
- Create: `components/city-modal/city-modal.tsx`

- [ ] **Step 1: Create `components/city-modal/modal-overview-tab.tsx`**

```tsx
import type { CityData } from '@/lib/city-data'

interface ModalOverviewTabProps {
  cityData: CityData
}

export default function ModalOverviewTab({ cityData }: ModalOverviewTabProps) {
  return (
    <div className="space-y-4">
      <p className="text-sm leading-relaxed text-slate-400">{cityData.description}</p>

      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-xl bg-slate-800 p-3">
          <h4 className="mb-2 text-xs font-semibold text-green-500">👍 장점</h4>
          <ul className="space-y-1.5">
            {cityData.pros.map((pro) => (
              <li key={pro} className="flex items-start gap-1.5 text-xs text-slate-400">
                <span className="mt-0.5 text-green-500">✓</span> {pro}
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-xl bg-slate-800 p-3">
          <h4 className="mb-2 text-xs font-semibold text-red-500">👎 단점</h4>
          <ul className="space-y-1.5">
            {cityData.cons.map((con) => (
              <li key={con} className="flex items-start gap-1.5 text-xs text-slate-400">
                <span className="mt-0.5 text-red-500">✗</span> {con}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2">
        {[
          { value: `₩${cityData.monthlyCostKrw}만`, label: '월 생활비' },
          { value: `${cityData.coworkingCount}곳`, label: '코워킹스페이스' },
          { value: cityData.cafeCount, label: '카페' },
        ].map(({ value, label }) => (
          <div key={label} className="rounded-xl bg-slate-800 p-3 text-center">
            <div className="text-lg font-bold text-knomad-secondary">{value}</div>
            <div className="mt-0.5 text-[10px] text-slate-500">{label}</div>
          </div>
        ))}
      </div>
    </div>
  )
}
```

- [ ] **Step 2: Create `components/city-modal/modal-metrics-tab.tsx`**

```tsx
import type { CityData } from '@/lib/city-data'
import { generateProgressBar, getScoreBarColor } from '@/lib/utils/score-utils'

interface ModalMetricsTabProps {
  cityData: CityData
}

export default function ModalMetricsTab({ cityData }: ModalMetricsTabProps) {
  const metrics = [
    { icon: '📶', label: 'INTERNET__', value: cityData.internetMbps, maxValue: 200, display: `${cityData.internetMbps} Mbps` },
    { icon: '☕', label: 'CAFE_____', value: cityData.cafeScore, maxValue: 100, display: `${cityData.cafeScore}/100` },
    { icon: '🚌', label: 'TRANSIT__', value: cityData.transitScore, maxValue: 100, display: `${cityData.transitScore}/100` },
    { icon: '🛡', label: 'SAFETY___', value: cityData.safetyScore, maxValue: 100, display: `${cityData.safetyScore}/100` },
    { icon: '🌍', label: 'FOREIGN__', value: cityData.foreignScore, maxValue: 100, display: `${cityData.foreignScore}/100` },
    { icon: '💰', label: 'COST_____', value: cityData.costScore, maxValue: 100, display: cityData.costScore >= 70 ? '저렴' : cityData.costScore >= 50 ? '보통' : '비쌈' },
  ]

  return (
    <div className="rounded-xl bg-[#020817] p-4 font-mono text-xs">
      <div className="mb-4 text-[11px] text-knomad-primary">
        $ ./city_metrics --city={cityData.name} --verbose
      </div>

      {metrics.map(({ icon, label, value, maxValue, display }) => {
        const { filled, empty } = generateProgressBar(value, maxValue)
        const barColor = getScoreBarColor(value, maxValue)
        return (
          <div key={label} className="mb-2.5 flex items-center gap-2">
            <span className="w-[130px] shrink-0 text-slate-500">
              {icon} {label}
            </span>
            <span className="flex-1">
              <span style={{ color: barColor }}>{'█'.repeat(filled)}</span>
              <span className="text-slate-800">{'░'.repeat(empty)}</span>
            </span>
            <span className="w-24 shrink-0 text-right text-slate-400">{display}</span>
          </div>
        )
      })}

      <div className="mt-4 border-t border-slate-800 pt-3 text-[11px] text-green-500">
        ✓ NOMAD_SCORE: {cityData.nomadScore}/100 —{' '}
        {cityData.nomadScore >= 80 ? '최우수 도시' : cityData.nomadScore >= 65 ? '우수 도시' : '보통 도시'}
      </div>
    </div>
  )
}
```

- [ ] **Step 3: Create `components/city-modal/modal-review-tab.tsx` (CC)**

```tsx
'use client'

import { useState } from 'react'

export default function ModalReviewTab() {
  const [hoveredStar, setHoveredStar] = useState(0)
  const [selectedStar, setSelectedStar] = useState(0)
  const [reviewText, setReviewText] = useState('')

  return (
    <div className="space-y-4">
      <div className="rounded-xl bg-slate-800 p-4">
        <div className="mb-2 text-xs text-slate-500">후기 작성</div>
        <div className="mb-3 flex gap-1">
          {[1, 2, 3, 4, 5].map((star) => (
            <span
              key={star}
              className="cursor-pointer text-xl transition-colors"
              style={{ color: star <= (hoveredStar || selectedStar) ? '#EAB308' : '#334155' }}
              onMouseEnter={() => setHoveredStar(star)}
              onMouseLeave={() => setHoveredStar(0)}
              onClick={() => setSelectedStar(star)}
            >
              ⭐
            </span>
          ))}
        </div>
        <textarea
          value={reviewText}
          onChange={(e) => setReviewText(e.target.value)}
          placeholder="이 도시에서의 노마드 경험을 공유해주세요..."
          className="h-20 w-full resize-none rounded-lg border border-slate-700 bg-[#0f172a] px-3 py-2 text-xs text-slate-300 placeholder-slate-600 outline-none"
        />
        <div className="mt-2 flex justify-end">
          <button className="rounded-lg bg-knomad-primary px-4 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-red-600">
            등록
          </button>
        </div>
      </div>

      <div className="flex flex-col items-center justify-center py-8 text-center">
        <div className="mb-2 text-3xl">💬</div>
        <div className="text-sm text-slate-500">아직 후기가 없습니다</div>
        <div className="mt-1 text-xs text-slate-700">첫 번째 후기를 남겨보세요</div>
      </div>
    </div>
  )
}
```

- [ ] **Step 4: Create `components/city-modal/city-modal.tsx` (CC)**

```tsx
'use client'

import { useState } from 'react'
import { Dialog, DialogContent } from '@/components/ui/dialog'
import type { CityData } from '@/lib/city-data'
import { getScoreColorClass } from '@/lib/utils/score-utils'
import ModalOverviewTab from './modal-overview-tab'
import ModalMetricsTab from './modal-metrics-tab'
import ModalReviewTab from './modal-review-tab'

type TabId = 'overview' | 'metrics' | 'reviews'

interface CityModalProps {
  cityData: CityData
  isOpen: boolean
  onClose: () => void
}

const TABS: { id: TabId; label: string }[] = [
  { id: 'overview', label: '개요' },
  { id: 'metrics', label: '상세 지표' },
  { id: 'reviews', label: '후기 (0)' },
]

export default function CityModal({ cityData, isOpen, onClose }: CityModalProps) {
  const [activeTab, setActiveTab] = useState<TabId>('overview')
  const [isWishlisted, setIsWishlisted] = useState(false)
  const [userRating, setUserRating] = useState(0)
  const scoreColorClass = getScoreColorClass(cityData.nomadScore)

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-2xl overflow-hidden rounded-[20px] border-slate-800 bg-[#0f172a] p-0 text-slate-200 [&>button]:text-white [&>button]:top-3 [&>button]:right-3">
        {/* Banner */}
        <div className="relative p-6" style={{ background: cityData.bannerGradient }}>
          <div className="flex items-start justify-between pr-8">
            <div>
              <div className="text-4xl">{cityData.emoji}</div>
              <div className="mt-1 text-3xl font-extrabold text-white">{cityData.name}</div>
              <div className="text-sm text-white/75">{cityData.region}</div>
            </div>
            <div className="text-right font-mono">
              <div className={`text-6xl font-bold leading-none ${scoreColorClass}`}>
                {cityData.nomadScore}
              </div>
              <div className="text-[10px] tracking-widest text-white/75">NOMAD SCORE</div>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2 border-b border-slate-800 px-5 py-3">
          <button
            onClick={() => setIsWishlisted((prev) => !prev)}
            className="flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3.5 py-1.5 text-xs text-slate-400 transition-colors hover:border-slate-600"
          >
            {isWishlisted ? '❤️' : '🤍'} 찜하기
          </button>
          <button className="flex items-center gap-1.5 rounded-lg bg-knomad-primary px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-red-600">
            📍 지금 여기 있어요
          </button>
          <div className="ml-auto flex gap-0.5">
            {[1, 2, 3, 4, 5].map((star) => (
              <span
                key={star}
                className={`cursor-pointer text-base transition-colors ${star <= userRating ? 'text-yellow-400' : 'text-slate-700'}`}
                onClick={() => setUserRating(star)}
              >
                ⭐
              </span>
            ))}
          </div>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-slate-800">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`-mb-px border-b-2 px-5 py-3 text-sm font-medium transition-colors ${
                activeTab === tab.id
                  ? 'border-knomad-primary text-knomad-primary'
                  : 'border-transparent text-slate-500 hover:text-slate-300'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab content */}
        <div className="max-h-[400px] overflow-y-auto p-5">
          {activeTab === 'overview' && <ModalOverviewTab cityData={cityData} />}
          {activeTab === 'metrics' && <ModalMetricsTab cityData={cityData} />}
          {activeTab === 'reviews' && <ModalReviewTab />}
        </div>
      </DialogContent>
    </Dialog>
  )
}
```

- [ ] **Step 5: Commit**

```bash
git add components/city-modal/
git commit -m "feat: city modal with overview, metrics, and review tabs"
```

---

## Task 11: City card

**Files:**
- Create: `components/city-card.tsx`

- [ ] **Step 1: Create `components/city-card.tsx` (CC)**

```tsx
'use client'

import { useState } from 'react'
import type { CityData } from '@/lib/city-data'
import { getScoreColorClass, generateProgressBar } from '@/lib/utils/score-utils'
import CityModal from './city-modal/city-modal'

interface CityCardProps {
  cityData: CityData
}

export default function CityCard({ cityData }: CityCardProps) {
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [isWishlisted, setIsWishlisted] = useState(false)
  const [userRating, setUserRating] = useState(0)

  const scoreColorClass = getScoreColorClass(cityData.nomadScore)
  const rankLabel = String(cityData.rank).padStart(2, '0')

  const internetBar = generateProgressBar(cityData.internetMbps, 200)
  const cafeBar = generateProgressBar(cityData.cafeScore, 100)
  const transitBar = generateProgressBar(cityData.transitScore, 100)
  const safetyBar = generateProgressBar(cityData.safetyScore, 100)

  const metricRows = [
    { icon: '📶', label: 'INTERNET ', bar: internetBar, value: `${cityData.internetMbps} Mbps` },
    { icon: '☕', label: 'CAFE____ ', bar: cafeBar, value: `${cityData.cafeScore}/100` },
    { icon: '🚌', label: 'TRANSIT_ ', bar: transitBar, value: `${cityData.transitScore}/100` },
    { icon: '🛡', label: 'SAFETY__ ', bar: safetyBar, value: `${cityData.safetyScore}/100` },
  ]

  return (
    <>
      <article
        className="cursor-pointer overflow-hidden rounded-xl border border-slate-700 bg-[#1a202c] transition-transform hover:-translate-y-0.5 hover:border-slate-600 hover:shadow-lg"
        onClick={() => setIsModalOpen(true)}
      >
        {/* ① Color Banner */}
        <div className="relative p-4" style={{ background: cityData.bannerGradient }}>
          <span className="absolute left-2.5 top-2 rounded bg-black/40 px-2 py-0.5 font-mono text-[11px] font-bold text-white">
            #{rankLabel}
          </span>
          <button
            className="absolute right-2.5 top-2 text-base leading-none"
            onClick={(e) => {
              e.stopPropagation()
              setIsWishlisted((prev) => !prev)
            }}
          >
            {isWishlisted ? '❤️' : '🤍'}
          </button>

          <div className="mt-5 flex items-start justify-between">
            <div>
              <div className="text-3xl">{cityData.emoji}</div>
              <div className="mt-1 text-xl font-bold text-white">{cityData.name}</div>
              <div className="text-xs text-white/75">{cityData.region}</div>
            </div>
            <div className="text-right">
              <div className={`font-mono text-4xl font-bold leading-none ${scoreColorClass}`}>
                {cityData.nomadScore}
              </div>
              <div className="mt-0.5 text-[10px] tracking-widest text-white/75">NOMAD SCORE</div>
              <div className="mt-2 rounded-full bg-black/30 px-2 py-0.5 text-[10px] text-white">
                📍 {cityData.checkInCount}명 체크인
              </div>
            </div>
          </div>
        </div>

        {/* ② ASCII Terminal Metrics */}
        <div className="bg-[#0F172A] px-3.5 py-3 font-mono text-[11px] text-slate-500">
          <div className="mb-2 text-slate-600">▸ METRICS.LOG</div>
          {metricRows.map(({ icon, label, bar, value }) => (
            <div key={label} className="mb-1.5 flex items-center gap-1">
              <span className="w-[110px] shrink-0">
                {icon} {label}
              </span>
              <span>
                <span className="text-green-500">{'█'.repeat(bar.filled)}</span>
                <span className="text-slate-800">{'░'.repeat(bar.empty)}</span>
              </span>
              <span className="ml-auto text-slate-400">{value}</span>
            </div>
          ))}
          <div className="mt-3 border-t border-slate-800 pt-2.5 text-center text-lg font-bold text-knomad-secondary">
            ₩ {cityData.monthlyCostKrw}만 / 월
          </div>
        </div>

        {/* ③ Action Footer */}
        <div className="flex items-center justify-between bg-[#1a202c] px-3.5 py-2.5">
          <div className="flex flex-wrap gap-1.5">
            {cityData.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-full border border-slate-700 bg-slate-800 px-2.5 py-0.5 text-[10px] text-slate-400"
              >
                {tag}
              </span>
            ))}
          </div>
          <div className="flex gap-0.5" onClick={(e) => e.stopPropagation()}>
            {[1, 2, 3, 4, 5].map((star) => (
              <span
                key={star}
                className={`cursor-pointer text-sm ${star <= userRating ? 'text-yellow-400' : 'text-slate-700'}`}
                onClick={() => setUserRating(star)}
              >
                ⭐
              </span>
            ))}
          </div>
        </div>
      </article>

      <CityModal
        cityData={cityData}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </>
  )
}
```

- [ ] **Step 2: Commit**

```bash
git add components/city-card.tsx
git commit -m "feat: city card with ASCII metrics, wishlist, rating, and modal trigger"
```

---

## Task 12: City grid and empty state

**Files:**
- Create: `components/city-grid/empty-state.tsx`
- Create: `components/city-grid/city-grid.tsx`

- [ ] **Step 1: Create `components/city-grid/empty-state.tsx`**

```tsx
interface EmptyStateProps {
  query?: string
}

export default function EmptyState({ query }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-28 text-center">
      <div className="mb-3 text-5xl">🔍</div>
      <div className="text-base font-semibold text-slate-400">검색 결과가 없습니다</div>
      {query && (
        <div className="mt-1.5 text-sm text-slate-600">
          &ldquo;{query}&rdquo;에 해당하는 도시를 찾을 수 없습니다
        </div>
      )}
      <div className="mt-3 font-mono text-xs text-slate-700">$ no results found</div>
    </div>
  )
}
```

- [ ] **Step 2: Create `components/city-grid/city-grid.tsx` (SC)**

```tsx
import type { CityData } from '@/lib/city-data'
import CityCard from '@/components/city-card'
import EmptyState from './empty-state'

interface CityGridProps {
  cities: CityData[]
  query?: string
}

export default function CityGrid({ cities, query }: CityGridProps) {
  if (cities.length === 0) {
    return <EmptyState query={query} />
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="mb-4 font-mono text-[11px] tracking-widest text-slate-600">
        $ ls ./cities --sort=nomad_score
      </div>
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {cities.map((city) => (
          <CityCard key={city.id} cityData={city} />
        ))}
      </div>
    </div>
  )
}
```

- [ ] **Step 3: Commit**

```bash
git add components/city-grid/
git commit -m "feat: city grid with responsive layout and empty state"
```

---

## Task 13: Main page

**Files:**
- Modify: `app/page.tsx`

- [ ] **Step 1: Replace `app/page.tsx`**

```tsx
import { CITIES, filterAndSortCities, type SortKey } from '@/lib/city-data'
import Header from '@/components/header/header'
import HeroSection from '@/components/hero-section'
import FilterBar from '@/components/filter-bar/filter-bar'
import CityGrid from '@/components/city-grid/city-grid'
import Footer from '@/components/footer'

interface HomePageProps {
  searchParams: Promise<{
    region?: string
    sort?: string
    q?: string
  }>
}

export default async function HomePage({ searchParams }: HomePageProps) {
  const resolvedParams = await searchParams
  const region = resolvedParams.region ?? null
  const sort = (resolvedParams.sort as SortKey) ?? null
  const query = resolvedParams.q ?? null

  const filteredCities = filterAndSortCities(CITIES, region, sort, query)

  return (
    <>
      <Header />
      <main>
        <HeroSection />
        <FilterBar />
        <CityGrid cities={filteredCities} query={query ?? undefined} />
      </main>
      <Footer />
    </>
  )
}
```

- [ ] **Step 2: Commit**

```bash
git add app/page.tsx
git commit -m "feat: wire up main page with Server Component filter logic"
```

---

## Task 14: Final verification

- [ ] **Step 1: Run production build**

```bash
cd D:/AI/knomad
pnpm build
```

Expected: Build completes with no TypeScript errors. Output shows static + dynamic routes.

- [ ] **Step 2: Start and visually verify**

```bash
pnpm dev
```

Open `http://localhost:3000` and check each of the following:

| Check | URL | Expected |
|---|---|---|
| All 10 cards visible | `/` | 3-column grid |
| Region filter | `/?region=제주도` | Only 제주 card |
| Sort by cost | `/?sort=monthlyCostKrw` | 전주(₩85만) first |
| Sort by internet | `/?sort=internetMbps` | 서울(200Mbps) first |
| Search filter | `/?q=바다` | 부산, 강릉, 속초 only |
| Empty state | `/?q=없는도시` | 🔍 empty state message |
| Header sticky | Scroll down | Header stays fixed |
| Filter bar sticky | Scroll past hero | Filter bar stays below header |
| Card → modal | Click any card | Modal opens with 3 tabs |
| Modal tabs | Click 상세 지표, 후기 | Tab content switches |
| Wishlist toggle | Click 🤍 on card or modal | Toggles ❤️ |
| Star rating | Click stars | Stars highlight |
| Modal close | Click X or backdrop | Modal closes |

- [ ] **Step 3: Responsive check with DevTools**

Open DevTools → Toggle device toolbar:
- 375px (mobile): 1-column grid
- 768px (tablet): 2-column grid  
- 1280px (desktop): 3-column grid

- [ ] **Step 4: Final commit**

```bash
git add -A
git commit -m "feat: KNomad homepage MVP — UI complete"
```
