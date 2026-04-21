# Auth Pages Dark Theme Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Restyle existing login/register pages and the Navbar login button to match the dark terminal aesthetic of the homepage.

**Architecture:** Option A — only auth-related files are touched. No changes to `globals.css`, `:root` CSS variables, or `app/layout.tsx` structure. All changes are confined to `app/(auth)/layout.tsx`, `components/auth/LoginForm.tsx`, `components/auth/RegisterForm.tsx`, and `components/auth/UserMenu.tsx`.

**Tech Stack:** Next.js 15, React 19, Tailwind CSS (hardcoded gray-950/gray-900/green-400 palette to mirror `crypto-ranking-board.tsx`)

---

## File Map

| File | Action | What changes |
|---|---|---|
| `app/(auth)/layout.tsx` | Modify | Replace CSS-variable classes with dark hardcoded colors |
| `components/auth/LoginForm.tsx` | Modify | Dark inputs, labels, button, divider, link |
| `components/auth/RegisterForm.tsx` | Modify | Same dark styles as LoginForm |
| `components/auth/UserMenu.tsx` | Modify | Dark-themed login button |

---

### Task 1: Update Auth Layout

**Files:**
- Modify: `app/(auth)/layout.tsx`

- [ ] **Step 1: Replace the layout with the dark-themed version**

Open `app/(auth)/layout.tsx` and replace the entire file content with:

```tsx
export default function AuthLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-950">
      <div className="w-full max-w-md space-y-6 p-8">
        <div className="text-center">
          <h1 className="text-2xl font-bold font-mono text-green-400">
            CRYPTO RANKING
          </h1>
          <p className="text-gray-400 text-sm mt-1">
            실시간 암호화폐 랭킹 대시보드
          </p>
        </div>
        <div className="bg-gray-900 border border-gray-800 rounded-lg p-6">
          {children}
        </div>
      </div>
    </div>
  )
}
```

- [ ] **Step 2: Verify the dev server renders the dark background**

Run: `pnpm dev` and open `http://localhost:3000/login`
Expected: Near-black (`#030712`) full-screen background, green "CRYPTO RANKING" title, dark card

- [ ] **Step 3: Commit**

```bash
git add app/(auth)/layout.tsx
git commit -m "style: apply dark terminal theme to auth layout"
```

---

### Task 2: Update LoginForm

**Files:**
- Modify: `components/auth/LoginForm.tsx`

- [ ] **Step 1: Replace LoginForm with dark-styled version**

Open `components/auth/LoginForm.tsx` and replace the entire file content with:

```tsx
"use client"

import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { signIn } from "next-auth/react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { SocialButtons } from "@/components/auth/SocialButtons"
import { loginSchema, type LoginFormValues } from "@/lib/validations/auth"

export function LoginForm() {
  const router = useRouter()
  const [serverError, setServerError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
  })

  const onSubmit = async (formValues: LoginFormValues) => {
    setServerError(null)
    const result = await signIn("credentials", {
      email: formValues.email,
      password: formValues.password,
      redirect: false,
    })

    if (result?.error) {
      setServerError("이메일 또는 비밀번호가 올바르지 않습니다")
      return
    }

    router.push("/dashboard")
  }

  return (
    <div className="space-y-6">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="email" className="text-gray-400">이메일</Label>
          <Input
            id="email"
            type="email"
            placeholder="name@example.com"
            className="bg-gray-800 border-gray-700 text-white placeholder:text-gray-500 focus-visible:ring-green-400"
            {...register("email")}
          />
          {errors.email && (
            <p className="text-sm text-red-500">{errors.email.message}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="password" className="text-gray-400">비밀번호</Label>
          <Input
            id="password"
            type="password"
            placeholder="••••••••"
            className="bg-gray-800 border-gray-700 text-white placeholder:text-gray-500 focus-visible:ring-green-400"
            {...register("password")}
          />
          {errors.password && (
            <p className="text-sm text-red-500">{errors.password.message}</p>
          )}
        </div>

        {serverError && (
          <p className="text-sm text-red-500">{serverError}</p>
        )}

        <Button
          type="submit"
          className="w-full bg-green-400 text-black hover:bg-green-300 font-semibold"
          disabled={isSubmitting}
        >
          {isSubmitting ? "로그인 중..." : "로그인"}
        </Button>
      </form>

      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <span className="w-full border-t border-gray-700" />
        </div>
        <div className="relative flex justify-center text-xs uppercase">
          <span className="bg-gray-900 px-2 text-gray-500">또는</span>
        </div>
      </div>

      <SocialButtons />

      <p className="text-center text-sm text-gray-400">
        계정이 없으신가요?{" "}
        <Link href="/register" className="text-green-400 hover:text-green-300 hover:underline">
          회원가입
        </Link>
      </p>
    </div>
  )
}
```

- [ ] **Step 2: Verify login form appearance**

Open `http://localhost:3000/login`
Expected: Dark inputs (`bg-gray-800`), gray labels, green submit button, green "회원가입" link, gray divider

- [ ] **Step 3: Commit**

```bash
git add components/auth/LoginForm.tsx
git commit -m "style: apply dark terminal theme to LoginForm"
```

---

### Task 3: Update RegisterForm

**Files:**
- Modify: `components/auth/RegisterForm.tsx`

- [ ] **Step 1: Replace RegisterForm with dark-styled version**

Open `components/auth/RegisterForm.tsx` and replace the entire file content with:

```tsx
"use client"

import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { signIn } from "next-auth/react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { SocialButtons } from "@/components/auth/SocialButtons"
import { registerSchema, type RegisterFormValues } from "@/lib/validations/auth"

export function RegisterForm() {
  const router = useRouter()
  const [serverError, setServerError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
  })

  const onSubmit = async (formValues: RegisterFormValues) => {
    setServerError(null)
    const response = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: formValues.name,
        email: formValues.email,
        password: formValues.password,
        confirmPassword: formValues.confirmPassword,
      }),
    })

    if (!response.ok) {
      const errorData = await response.json()
      setServerError(errorData.error ?? "회원가입에 실패했습니다")
      return
    }

    await signIn("credentials", {
      email: formValues.email,
      password: formValues.password,
      callbackUrl: "/dashboard",
    })
  }

  return (
    <div className="space-y-6">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="name" className="text-gray-400">이름</Label>
          <Input
            id="name"
            placeholder="홍길동"
            className="bg-gray-800 border-gray-700 text-white placeholder:text-gray-500 focus-visible:ring-green-400"
            {...register("name")}
          />
          {errors.name && (
            <p className="text-sm text-red-500">{errors.name.message}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="email" className="text-gray-400">이메일</Label>
          <Input
            id="email"
            type="email"
            placeholder="name@example.com"
            className="bg-gray-800 border-gray-700 text-white placeholder:text-gray-500 focus-visible:ring-green-400"
            {...register("email")}
          />
          {errors.email && (
            <p className="text-sm text-red-500">{errors.email.message}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="password" className="text-gray-400">비밀번호</Label>
          <Input
            id="password"
            type="password"
            placeholder="••••••••"
            className="bg-gray-800 border-gray-700 text-white placeholder:text-gray-500 focus-visible:ring-green-400"
            {...register("password")}
          />
          {errors.password && (
            <p className="text-sm text-red-500">{errors.password.message}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="confirmPassword" className="text-gray-400">비밀번호 확인</Label>
          <Input
            id="confirmPassword"
            type="password"
            placeholder="••••••••"
            className="bg-gray-800 border-gray-700 text-white placeholder:text-gray-500 focus-visible:ring-green-400"
            {...register("confirmPassword")}
          />
          {errors.confirmPassword && (
            <p className="text-sm text-red-500">{errors.confirmPassword.message}</p>
          )}
        </div>

        {serverError && (
          <p className="text-sm text-red-500">{serverError}</p>
        )}

        <Button
          type="submit"
          className="w-full bg-green-400 text-black hover:bg-green-300 font-semibold"
          disabled={isSubmitting}
        >
          {isSubmitting ? "가입 중..." : "회원가입"}
        </Button>
      </form>

      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <span className="w-full border-t border-gray-700" />
        </div>
        <div className="relative flex justify-center text-xs uppercase">
          <span className="bg-gray-900 px-2 text-gray-500">또는</span>
        </div>
      </div>

      <SocialButtons />

      <p className="text-center text-sm text-gray-400">
        이미 계정이 있으신가요?{" "}
        <Link href="/login" className="text-green-400 hover:text-green-300 hover:underline">
          로그인
        </Link>
      </p>
    </div>
  )
}
```

- [ ] **Step 2: Verify register form appearance**

Open `http://localhost:3000/register`
Expected: Same dark styling as login page — dark inputs, gray labels, green submit button, green "로그인" link

- [ ] **Step 3: Commit**

```bash
git add components/auth/RegisterForm.tsx
git commit -m "style: apply dark terminal theme to RegisterForm"
```

---

### Task 4: Update Navbar Login Button

**Files:**
- Modify: `components/auth/UserMenu.tsx`

- [ ] **Step 1: Update the unauthenticated login button style**

In `components/auth/UserMenu.tsx`, find the `!sessionData?.user` branch and replace the `Button` with dark-themed classes:

```tsx
if (!sessionData?.user) {
  return (
    <Link href="/login">
      <Button
        variant="outline"
        size="sm"
        className="border-gray-700 text-gray-300 hover:bg-gray-800 hover:text-white"
      >
        로그인
      </Button>
    </Link>
  )
}
```

- [ ] **Step 2: Verify Navbar login button**

Open `http://localhost:3000` (while logged out)
Expected: Dark-bordered "로그인" button with gray text in the Navbar top-right; hover darkens the background

- [ ] **Step 3: Commit**

```bash
git add components/auth/UserMenu.tsx
git commit -m "style: apply dark terminal theme to Navbar login button"
```
