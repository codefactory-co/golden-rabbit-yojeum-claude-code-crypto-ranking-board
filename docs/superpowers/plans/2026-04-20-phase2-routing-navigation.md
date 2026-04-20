# Phase 2: 라우팅 구조 & 내비게이션 정비 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 공개 랜딩 페이지와 보호된 대시보드를 분리하고, 미구현 설정 페이지를 추가하며, 헤더 내비게이션을 정비한다.

**Architecture:** `middleware.ts`가 인증 기반 리디렉션을 담당한다. `app/page.tsx`는 비로그인 사용자를 위한 정적 랜딩 페이지로 전환한다. 헤더의 "CRYPTO RANKING" 텍스트는 `NavLink` 클라이언트 컴포넌트로 분리해 현재 경로에 따른 활성 스타일을 적용한다.

**Tech Stack:** Next.js 15 App Router, NextAuth v5, React 19, Tailwind CSS, Jest + Testing Library

---

## File Map

| 작업 | 파일 | 변경 종류 |
|------|------|-----------|
| 미들웨어 리디렉션 | `middleware.ts` | Modify |
| 랜딩 페이지 | `app/page.tsx` | Modify (전면 교체) |
| 설정 플레이스홀더 | `app/settings/page.tsx` | Create |
| NavLink 컴포넌트 | `components/layout/NavLink.tsx` | Create |
| 레이아웃 헤더 | `app/layout.tsx` | Modify |
| 랜딩 페이지 테스트 | `__tests__/app/landing.test.tsx` | Create |
| 설정 페이지 테스트 | `__tests__/app/settings.test.tsx` | Create |
| NavLink 테스트 | `__tests__/components/NavLink.test.tsx` | Create |

---

## Task 1: Middleware — 로그인 사용자의 `/` 접근 시 `/dashboard` 리디렉션

**Files:**
- Modify: `middleware.ts`

현재 미들웨어는 로그인 사용자가 `/login`·`/register`에 접근하면 `/dashboard`로 보내지만, `/`에 대한 처리가 없다. `/`도 같은 조건에 추가한다.

- [ ] **Step 1: `middleware.ts` 수정 — `/` 포함**

`middleware.ts` 28번째 줄의 조건을 다음과 같이 수정한다:

```ts
if (
  isLoggedIn &&
  (nextUrl.pathname === "/" ||
    nextUrl.pathname === "/login" ||
    nextUrl.pathname === "/register")
) {
  return NextResponse.redirect(new URL("/dashboard", req.url))
}
```

- [ ] **Step 2: lint & typecheck 실행**

```bash
pnpm lint && pnpm tsc --noEmit
```

Expected: 에러 없음

- [ ] **Step 3: 기존 테스트 통과 확인**

```bash
pnpm test
```

Expected: 모든 기존 테스트 PASS

- [ ] **Step 4: 커밋**

```bash
git add middleware.ts
git commit -m "feat: redirect authenticated users from / to /dashboard"
```

---

## Task 2: `app/page.tsx` — 공개 랜딩 페이지 전환

**Files:**
- Create: `__tests__/app/landing.test.tsx`
- Modify: `app/page.tsx`

랜딩 페이지는 서버 컴포넌트로 유지하되, 인증 호출 없이 정적 콘텐츠만 렌더링한다. 미들웨어가 로그인 사용자를 이미 `/dashboard`로 보내므로 페이지 자체는 auth를 체크할 필요가 없다.

- [ ] **Step 1: 실패하는 테스트 작성**

`__tests__/app/landing.test.tsx` 생성:

```tsx
import React from "react"
import { render, screen } from "@testing-library/react"
import LandingPage from "@/app/page"

describe("LandingPage", () => {
  it("renders the brand heading", () => {
    render(<LandingPage />)
    expect(screen.getByText("CRYPTO RANKING")).toBeInTheDocument()
  })

  it("renders a login link pointing to /login", () => {
    render(<LandingPage />)
    const loginLink = screen.getByRole("link", { name: /로그인/i })
    expect(loginLink).toHaveAttribute("href", "/login")
  })

  it("renders a register link pointing to /register", () => {
    render(<LandingPage />)
    const registerLink = screen.getByRole("link", { name: /회원가입/i })
    expect(registerLink).toHaveAttribute("href", "/register")
  })

  it("renders the service description", () => {
    render(<LandingPage />)
    expect(
      screen.getByText(/실시간 상위 20개 암호화폐/)
    ).toBeInTheDocument()
  })
})
```

- [ ] **Step 2: 테스트 실행해서 FAIL 확인**

```bash
pnpm test -- --testPathPattern=landing
```

Expected: FAIL (현재 page.tsx는 CryptoRankingBoard를 렌더링함)

- [ ] **Step 3: `app/page.tsx` 랜딩 페이지로 교체**

```tsx
import Link from "next/link"
import { Button } from "@/components/ui/button"

export default function LandingPage() {
  return (
    <div className="min-h-[calc(100vh-57px)] flex flex-col items-center justify-center bg-background font-mono">
      <div className="text-center space-y-8 max-w-lg px-4">
        <div className="space-y-2">
          <h1 className="text-primary text-4xl font-bold tracking-widest">
            CRYPTO RANKING
          </h1>
          <p className="text-muted-foreground text-sm leading-relaxed">
            실시간 상위 20개 암호화폐 시세를 터미널 스타일로 모니터링하세요.
          </p>
        </div>
        <div className="flex gap-4 justify-center">
          <Link href="/login">
            <Button
              variant="outline"
              className="border-primary text-primary hover:bg-primary hover:text-black font-mono"
            >
              로그인
            </Button>
          </Link>
          <Link href="/register">
            <Button className="bg-primary text-black hover:bg-primary/90 font-mono">
              회원가입
            </Button>
          </Link>
        </div>
      </div>
    </div>
  )
}
```

- [ ] **Step 4: 테스트 통과 확인**

```bash
pnpm test -- --testPathPattern=landing
```

Expected: 4개 테스트 PASS

- [ ] **Step 5: lint & typecheck 실행**

```bash
pnpm lint && pnpm tsc --noEmit
```

Expected: 에러 없음

- [ ] **Step 6: 커밋**

```bash
git add app/page.tsx __tests__/app/landing.test.tsx
git commit -m "feat: convert / to public landing page with login/register CTA"
```

---

## Task 3: `app/settings/page.tsx` — 설정 플레이스홀더 페이지 생성

**Files:**
- Create: `__tests__/app/settings.test.tsx`
- Create: `app/settings/page.tsx`

`/settings`는 현재 UserMenu에서 링크하고 있지만 페이지가 없어 404가 발생한다. 터미널 테마를 적용한 플레이스홀더 페이지를 추가한다.

- [ ] **Step 1: 실패하는 테스트 작성**

`__tests__/app/settings.test.tsx` 생성:

```tsx
import React from "react"
import { render, screen } from "@testing-library/react"
import SettingsPage from "@/app/settings/page"

describe("SettingsPage", () => {
  it("renders the settings heading", () => {
    render(<SettingsPage />)
    expect(screen.getByText("[SETTINGS]")).toBeInTheDocument()
  })

  it("renders the placeholder message", () => {
    render(<SettingsPage />)
    expect(screen.getByText(/설정 준비 중/)).toBeInTheDocument()
  })
})
```

- [ ] **Step 2: 테스트 실행해서 FAIL 확인**

```bash
pnpm test -- --testPathPattern=settings
```

Expected: FAIL (파일이 없으므로 모듈 not found)

- [ ] **Step 3: `app/settings/page.tsx` 생성**

```tsx
export default function SettingsPage() {
  return (
    <div className="min-h-[calc(100vh-57px)] flex items-center justify-center bg-background font-mono">
      <div className="text-center space-y-4">
        <h1 className="text-primary text-xl font-bold tracking-widest">
          [SETTINGS]
        </h1>
        <p className="text-muted-foreground text-sm">설정 준비 중...</p>
      </div>
    </div>
  )
}
```

- [ ] **Step 4: 테스트 통과 확인**

```bash
pnpm test -- --testPathPattern=settings
```

Expected: 2개 테스트 PASS

- [ ] **Step 5: lint & typecheck 실행**

```bash
pnpm lint && pnpm tsc --noEmit
```

Expected: 에러 없음

- [ ] **Step 6: 커밋**

```bash
git add app/settings/page.tsx __tests__/app/settings.test.tsx
git commit -m "feat: add settings placeholder page"
```

---

## Task 4: `NavLink` 컴포넌트 & 헤더 업데이트

**Files:**
- Create: `__tests__/components/NavLink.test.tsx`
- Create: `components/layout/NavLink.tsx`
- Modify: `app/layout.tsx`

`app/layout.tsx`는 서버 컴포넌트라 `usePathname`을 직접 쓸 수 없다. "CRYPTO RANKING" 텍스트를 `/dashboard` 링크로 감싸면서 현재 경로에 따른 활성 스타일을 적용하기 위해 `NavLink` 클라이언트 컴포넌트를 분리한다.

- [ ] **Step 1: 실패하는 테스트 작성**

`__tests__/components/NavLink.test.tsx` 생성:

```tsx
import React from "react"
import { render, screen } from "@testing-library/react"

jest.mock("next/navigation", () => ({
  usePathname: jest.fn(),
}))

import { NavLink } from "@/components/layout/NavLink"
import { usePathname } from "next/navigation"

const mockUsePathname = usePathname as jest.MockedFunction<typeof usePathname>

describe("NavLink", () => {
  it("renders a link with the correct href", () => {
    mockUsePathname.mockReturnValue("/dashboard")
    render(<NavLink href="/dashboard">CRYPTO RANKING</NavLink>)
    expect(screen.getByRole("link", { name: "CRYPTO RANKING" })).toHaveAttribute(
      "href",
      "/dashboard"
    )
  })

  it("applies active style when pathname matches href", () => {
    mockUsePathname.mockReturnValue("/dashboard")
    render(<NavLink href="/dashboard">CRYPTO RANKING</NavLink>)
    const link = screen.getByRole("link")
    expect(link.className).toContain("text-primary")
  })

  it("applies inactive style when pathname does not match href", () => {
    mockUsePathname.mockReturnValue("/")
    render(<NavLink href="/dashboard">CRYPTO RANKING</NavLink>)
    const link = screen.getByRole("link")
    expect(link.className).toContain("text-muted-foreground")
  })
})
```

- [ ] **Step 2: 테스트 실행해서 FAIL 확인**

```bash
pnpm test -- --testPathPattern=NavLink
```

Expected: FAIL (모듈 not found)

- [ ] **Step 3: `components/layout/NavLink.tsx` 생성**

```tsx
"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"

interface NavLinkProps {
  href: string
  children: React.ReactNode
}

export function NavLink({ href, children }: NavLinkProps) {
  const pathname = usePathname()
  const isActive = pathname === href || pathname.startsWith(href + "/")

  return (
    <Link
      href={href}
      className={`font-mono text-sm font-bold transition-colors ${
        isActive
          ? "text-primary"
          : "text-muted-foreground hover:text-primary"
      }`}
    >
      {children}
    </Link>
  )
}
```

- [ ] **Step 4: 테스트 통과 확인**

```bash
pnpm test -- --testPathPattern=NavLink
```

Expected: 3개 테스트 PASS

- [ ] **Step 5: `app/layout.tsx` 헤더 업데이트**

`app/layout.tsx`의 `<span>` 태그를 `NavLink`로 교체한다:

```tsx
import type { Metadata } from "next"
import { SessionProvider } from "next-auth/react"
import { auth } from "@/auth"
import { UserMenu } from "@/components/auth/UserMenu"
import { NavLink } from "@/components/layout/NavLink"
import "./globals.css"

export const metadata: Metadata = {
  title: "Crypto Ranking Board",
  description: "Real-time top 20 cryptocurrency rankings",
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await auth()

  return (
    <html lang="ko" className="dark">
      <body>
        <SessionProvider session={session}>
          <header className="border-b border-border px-6 py-3 flex items-center justify-between">
            <NavLink href="/dashboard">CRYPTO RANKING</NavLink>
            <UserMenu />
          </header>
          <main>{children}</main>
        </SessionProvider>
      </body>
    </html>
  )
}
```

- [ ] **Step 6: lint & typecheck 실행**

```bash
pnpm lint && pnpm tsc --noEmit
```

Expected: 에러 없음

- [ ] **Step 7: 전체 테스트 통과 확인**

```bash
pnpm test
```

Expected: 모든 테스트 PASS

- [ ] **Step 8: 커밋**

```bash
git add components/layout/NavLink.tsx __tests__/components/NavLink.test.tsx app/layout.tsx
git commit -m "feat: add NavLink component and wrap header brand with /dashboard link"
```

---

## Task 5: 최종 빌드 검증

- [ ] **Step 1: 프로덕션 빌드 실행**

```bash
pnpm build
```

Expected: 에러 없이 완료

- [ ] **Step 2: 전체 테스트 최종 확인**

```bash
pnpm test
```

Expected: 모든 테스트 PASS

- [ ] **Step 3: SPEC.md Phase 2 체크박스 업데이트**

`SPEC.md`의 Phase 2 항목들을 `- [x]`로 표시하고, 진행 순서 요약의 Phase 2도 체크한다.

```bash
git add SPEC.md
git commit -m "docs: mark Phase 2 as complete in SPEC.md"
```

---

## 검증 체크리스트

| 항목 | 검증 방법 |
|------|-----------|
| 비로그인 `/` 접근 → 랜딩 페이지 표시 | `pnpm dev` 후 로그아웃 상태에서 `/` 접근 |
| 로그인 `/` 접근 → `/dashboard` 리디렉션 | 로그인 후 `/` 접근, 302 리디렉션 확인 |
| 비로그인 `/dashboard` 접근 → `/login` 리디렉션 | 로그아웃 상태에서 `/dashboard` 직접 접근 |
| UserMenu "설정" 클릭 → 설정 페이지 렌더링 | 로그인 후 UserMenu → 설정 클릭 |
| 헤더 "CRYPTO RANKING" 클릭 → `/dashboard` 이동 | 클릭 후 URL 확인 |
| `/dashboard`에서 헤더 링크 활성 스타일 | `text-primary` 클래스 적용 확인 |
| 다른 페이지에서 헤더 링크 비활성 스타일 | `text-muted-foreground` 클래스 적용 확인 |
