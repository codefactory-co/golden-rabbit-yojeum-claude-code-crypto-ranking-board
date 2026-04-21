# Authentication System Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Implement a full authentication system with email/password and social login (Google, GitHub, Kakao, Naver) using Auth.js v5 + Prisma + Neon PostgreSQL.

**Architecture:** Auth.js v5 handles session management and OAuth flows via JWT strategy. Prisma ORM connects to Neon PostgreSQL for persisting users, accounts, favorites, and settings. Route protection is enforced at the edge via `middleware.ts`.

**Tech Stack:** next-auth@beta, @auth/prisma-adapter, prisma, @prisma/client, bcryptjs, zod, react-hook-form (already installed), shadcn/ui (already installed)

---

## File Map

| File | Action | Responsibility |
|------|--------|----------------|
| `prisma/schema.prisma` | Create | DB models: User, Account, Session, VerificationToken, Favorite, UserSettings |
| `auth.ts` | Create | Auth.js config: providers, Prisma adapter, JWT callbacks |
| `middleware.ts` | Create | Route protection: redirect unauthenticated/unauthorized users |
| `app/api/auth/[...nextauth]/route.ts` | Create | Exposes Auth.js HTTP handlers |
| `lib/auth-utils.ts` | Create | hashPassword, verifyPassword (bcryptjs wrappers) |
| `lib/validations/auth.ts` | Create | Zod schemas for login and register forms |
| `components/auth/SocialButtons.tsx` | Create | Google / GitHub / Kakao / Naver sign-in buttons |
| `components/auth/LoginForm.tsx` | Create | Email + password form with social buttons |
| `components/auth/RegisterForm.tsx` | Create | Name + email + password + confirm form |
| `components/auth/UserMenu.tsx` | Create | Header avatar/dropdown when logged in, login button when not |
| `app/(auth)/layout.tsx` | Create | Centered card layout for auth pages |
| `app/(auth)/login/page.tsx` | Create | Login page |
| `app/(auth)/register/page.tsx` | Create | Register page |
| `app/(protected)/dashboard/page.tsx` | Create | Protected wrapper around existing CryptoRankingBoard |
| `app/layout.tsx` | Modify | Add SessionProvider, UserMenu in header |
| `__tests__/lib/auth-utils.test.ts` | Create | Tests for password hash/verify |
| `__tests__/components/LoginForm.test.tsx` | Create | Tests for LoginForm |
| `__tests__/components/RegisterForm.test.tsx` | Create | Tests for RegisterForm |
| `__tests__/components/UserMenu.test.tsx` | Create | Tests for UserMenu |

---

## Task 1: Install Dependencies

**Files:**
- Modify: `package.json` (via pnpm)

- [ ] **Step 1: Install auth and DB packages**

```bash
cd D:\AI\golden-rabbit-yojeum-claude-code-crypto-ranking-board
pnpm add next-auth@beta @auth/prisma-adapter prisma @prisma/client bcryptjs
pnpm add -D @types/bcryptjs
```

Expected output: packages added, no peer dependency errors.

- [ ] **Step 2: Initialize Prisma**

```bash
npx prisma init --datasource-provider postgresql
```

Expected: `prisma/schema.prisma` and `.env` file created.

- [ ] **Step 3: Commit**

```bash
git add package.json pnpm-lock.yaml prisma/schema.prisma .env
git commit -m "chore: install auth dependencies and init prisma"
```

---

## Task 2: Configure Environment Variables

**Files:**
- Modify: `.env` (local only, not committed)
- Create: `.env.example` (committed)

- [ ] **Step 1: Create `.env.example`**

Create `D:\AI\golden-rabbit-yojeum-claude-code-crypto-ranking-board\.env.example`:

```env
DATABASE_URL=postgresql://user:password@host/dbname?sslmode=require

AUTH_SECRET=your-secret-here  # generate with: openssl rand -base64 32

AUTH_GOOGLE_ID=
AUTH_GOOGLE_SECRET=

AUTH_GITHUB_ID=
AUTH_GITHUB_SECRET=

AUTH_KAKAO_ID=
AUTH_KAKAO_SECRET=

AUTH_NAVER_ID=
AUTH_NAVER_SECRET=
```

- [ ] **Step 2: Fill in `.env` with actual values**

  1. **Neon DB**: Create a project at neon.tech → copy the connection string to `DATABASE_URL`
  2. **AUTH_SECRET**: Run `openssl rand -base64 32` in terminal and paste the result
  3. **Google**: Go to console.cloud.google.com → Credentials → OAuth 2.0 → add `http://localhost:3000/api/auth/callback/google` as redirect URI
  4. **GitHub**: Go to github.com/settings/developers → OAuth Apps → add `http://localhost:3000/api/auth/callback/github`
  5. **Kakao**: Go to developers.kakao.com → My Application → add `http://localhost:3000/api/auth/callback/kakao`
  6. **Naver**: Go to developers.naver.com → Application → add `http://localhost:3000/api/auth/callback/naver`

- [ ] **Step 3: Commit `.env.example` only**

```bash
git add .env.example
git commit -m "chore: add env example for auth configuration"
```

---

## Task 3: Define Prisma Schema

**Files:**
- Modify: `prisma/schema.prisma`

- [ ] **Step 1: Write schema**

Replace the contents of `prisma/schema.prisma`:

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model User {
  id            String    @id @default(cuid())
  email         String    @unique
  emailVerified DateTime?
  name          String?
  image         String?
  password      String?
  role          Role      @default(USER)
  createdAt     DateTime  @default(now())

  accounts  Account[]
  sessions  Session[]
  favorites Favorite[]
  settings  UserSettings?
}

model Account {
  userId            String
  type              String
  provider          String
  providerAccountId String
  refresh_token     String?
  access_token      String?
  expires_at        Int?
  token_type        String?
  scope             String?
  id_token          String?
  session_state     String?

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@id([provider, providerAccountId])
}

model Session {
  sessionToken String   @unique
  userId       String
  expires      DateTime
  user         User     @relation(fields: [userId], references: [id], onDelete: Cascade)
}

model VerificationToken {
  identifier String
  token      String
  expires    DateTime

  @@id([identifier, token])
}

model Favorite {
  id        String   @id @default(cuid())
  userId    String
  coinId    String
  createdAt DateTime @default(now())

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@unique([userId, coinId])
}

model UserSettings {
  userId          String @id
  currency        String @default("usd")
  refreshInterval Int    @default(60)

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)
}

enum Role {
  USER
  ADMIN
}
```

- [ ] **Step 2: Run migration**

```bash
npx prisma migrate dev --name init_auth
```

Expected: Migration applied, `prisma/migrations/` folder created.

- [ ] **Step 3: Generate Prisma client**

```bash
npx prisma generate
```

Expected: `@prisma/client` types generated.

- [ ] **Step 4: Commit**

```bash
git add prisma/
git commit -m "feat: add prisma schema for auth (User, Account, Favorite, UserSettings)"
```

---

## Task 4: Auth Utilities (TDD)

**Files:**
- Create: `lib/auth-utils.ts`
- Create: `__tests__/lib/auth-utils.test.ts`

- [ ] **Step 1: Write failing tests**

Create `__tests__/lib/auth-utils.test.ts`:

```typescript
import { hashPassword, verifyPassword } from "@/lib/auth-utils"

describe("hashPassword", () => {
  it("returns a bcrypt hash string", async () => {
    const hashedPassword = await hashPassword("secret123")
    expect(hashedPassword).toMatch(/^\$2[aby]\$/)
  })

  it("returns a different hash for the same input (salt randomness)", async () => {
    const firstHash = await hashPassword("secret123")
    const secondHash = await hashPassword("secret123")
    expect(firstHash).not.toBe(secondHash)
  })
})

describe("verifyPassword", () => {
  it("returns true when password matches the hash", async () => {
    const hashedPassword = await hashPassword("secret123")
    const isMatch = await verifyPassword("secret123", hashedPassword)
    expect(isMatch).toBe(true)
  })

  it("returns false when password does not match the hash", async () => {
    const hashedPassword = await hashPassword("secret123")
    const isMatch = await verifyPassword("wrong-password", hashedPassword)
    expect(isMatch).toBe(false)
  })
})
```

- [ ] **Step 2: Run test to verify it fails**

```bash
pnpm test -- --testPathPattern=auth-utils
```

Expected: FAIL — "Cannot find module '@/lib/auth-utils'"

- [ ] **Step 3: Write implementation**

Create `lib/auth-utils.ts`:

```typescript
import bcrypt from "bcryptjs"

const SALT_ROUNDS = 12

export async function hashPassword(plainPassword: string): Promise<string> {
  return bcrypt.hash(plainPassword, SALT_ROUNDS)
}

export async function verifyPassword(
  plainPassword: string,
  hashedPassword: string
): Promise<boolean> {
  return bcrypt.compare(plainPassword, hashedPassword)
}
```

- [ ] **Step 4: Run test to verify it passes**

```bash
pnpm test -- --testPathPattern=auth-utils
```

Expected: PASS — 4 tests passing.

- [ ] **Step 5: Commit**

```bash
git add lib/auth-utils.ts __tests__/lib/auth-utils.test.ts
git commit -m "feat: add password hash/verify utilities"
```

---

## Task 5: Zod Validation Schemas

**Files:**
- Create: `lib/validations/auth.ts`

- [ ] **Step 1: Write schemas**

Create `lib/validations/auth.ts`:

```typescript
import { z } from "zod"

export const loginSchema = z.object({
  email: z.string().email("유효한 이메일을 입력해주세요"),
  password: z.string().min(1, "비밀번호를 입력해주세요"),
})

export const registerSchema = z
  .object({
    name: z.string().min(2, "이름은 2자 이상이어야 합니다"),
    email: z.string().email("유효한 이메일을 입력해주세요"),
    password: z
      .string()
      .min(8, "비밀번호는 8자 이상이어야 합니다")
      .regex(/[A-Z]/, "대문자를 하나 이상 포함해야 합니다")
      .regex(/[0-9]/, "숫자를 하나 이상 포함해야 합니다"),
    confirmPassword: z.string(),
  })
  .refine((formData) => formData.password === formData.confirmPassword, {
    message: "비밀번호가 일치하지 않습니다",
    path: ["confirmPassword"],
  })

export type LoginFormValues = z.infer<typeof loginSchema>
export type RegisterFormValues = z.infer<typeof registerSchema>
```

- [ ] **Step 2: Commit**

```bash
git add lib/validations/auth.ts
git commit -m "feat: add zod validation schemas for auth forms"
```

---

## Task 6: Configure Auth.js

**Files:**
- Create: `auth.ts`
- Create: `lib/prisma.ts`

- [ ] **Step 1: Create Prisma singleton**

Create `lib/prisma.ts`:

```typescript
import { PrismaClient } from "@prisma/client"

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient }

export const prismaClient =
  globalForPrisma.prisma ?? new PrismaClient()

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prismaClient
}
```

- [ ] **Step 2: Create `auth.ts`**

Create `auth.ts` in the project root:

```typescript
import NextAuth from "next-auth"
import { PrismaAdapter } from "@auth/prisma-adapter"
import Google from "next-auth/providers/google"
import GitHub from "next-auth/providers/github"
import Credentials from "next-auth/providers/credentials"
import type { Provider } from "next-auth/providers"
import { prismaClient } from "@/lib/prisma"
import { verifyPassword } from "@/lib/auth-utils"
import { loginSchema } from "@/lib/validations/auth"

const kakaoProvider: Provider = {
  id: "kakao",
  name: "Kakao",
  type: "oauth",
  authorization: "https://kauth.kakao.com/oauth/authorize?scope=profile_nickname,profile_image,account_email",
  token: "https://kauth.kakao.com/oauth/token",
  userinfo: "https://kapi.kakao.com/v2/user/me",
  clientId: process.env.AUTH_KAKAO_ID,
  clientSecret: process.env.AUTH_KAKAO_SECRET,
  profile(kakaoProfile) {
    return {
      id: String(kakaoProfile.id),
      name: kakaoProfile.kakao_account?.profile?.nickname ?? null,
      email: kakaoProfile.kakao_account?.email ?? null,
      image: kakaoProfile.kakao_account?.profile?.profile_image_url ?? null,
    }
  },
}

const naverProvider: Provider = {
  id: "naver",
  name: "Naver",
  type: "oauth",
  authorization: "https://nid.naver.com/oauth2.0/authorize",
  token: "https://nid.naver.com/oauth2.0/token",
  userinfo: "https://openapi.naver.com/v1/nid/me",
  clientId: process.env.AUTH_NAVER_ID,
  clientSecret: process.env.AUTH_NAVER_SECRET,
  profile(naverProfile) {
    return {
      id: naverProfile.response.id,
      name: naverProfile.response.name ?? null,
      email: naverProfile.response.email ?? null,
      image: naverProfile.response.profile_image ?? null,
    }
  },
}

export const { handlers, signIn, signOut, auth } = NextAuth({
  adapter: PrismaAdapter(prismaClient),
  session: { strategy: "jwt" },
  providers: [
    Google,
    GitHub,
    kakaoProvider,
    naverProvider,
    Credentials({
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const parsed = loginSchema.safeParse(credentials)
        if (!parsed.success) return null

        const existingUser = await prismaClient.user.findUnique({
          where: { email: parsed.data.email },
        })
        if (!existingUser?.password) return null

        const passwordMatches = await verifyPassword(
          parsed.data.password,
          existingUser.password
        )
        if (!passwordMatches) return null

        return {
          id: existingUser.id,
          email: existingUser.email,
          name: existingUser.name,
          image: existingUser.image,
          role: existingUser.role,
        }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.role = (user as typeof user & { role: string }).role
      }
      return token
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.sub!
        ;(session.user as typeof session.user & { role: string }).role =
          token.role as string
      }
      return session
    },
  },
  pages: {
    signIn: "/login",
    error: "/login",
  },
})
```

- [ ] **Step 3: Commit**

```bash
git add auth.ts lib/prisma.ts
git commit -m "feat: configure auth.js with Google, GitHub, Kakao, Naver, and Credentials providers"
```

---

## Task 7: Auth API Route

**Files:**
- Create: `app/api/auth/[...nextauth]/route.ts`

- [ ] **Step 1: Create route handler**

Create `app/api/auth/[...nextauth]/route.ts`:

```typescript
import { handlers } from "@/auth"

export const { GET, POST } = handlers
```

- [ ] **Step 2: Commit**

```bash
git add app/api/auth/
git commit -m "feat: add auth API route handler"
```

---

## Task 8: Register API Route

**Files:**
- Create: `app/api/auth/register/route.ts`

- [ ] **Step 1: Create register endpoint**

Create `app/api/auth/register/route.ts`:

```typescript
import { NextResponse } from "next/server"
import { prismaClient } from "@/lib/prisma"
import { hashPassword } from "@/lib/auth-utils"
import { registerSchema } from "@/lib/validations/auth"

export async function POST(request: Request) {
  const body = await request.json()

  const parsed = registerSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.errors[0].message },
      { status: 400 }
    )
  }

  const { name, email, password } = parsed.data

  const existingUser = await prismaClient.user.findUnique({
    where: { email },
  })

  if (existingUser) {
    return NextResponse.json(
      { error: "이미 사용 중인 이메일입니다" },
      { status: 409 }
    )
  }

  const hashedPassword = await hashPassword(password)

  await prismaClient.user.create({
    data: { name, email, password: hashedPassword },
  })

  return NextResponse.json({ success: true }, { status: 201 })
}
```

- [ ] **Step 2: Commit**

```bash
git add app/api/auth/register/
git commit -m "feat: add user registration API endpoint"
```

---

## Task 9: Middleware for Route Protection

**Files:**
- Create: `middleware.ts`

- [ ] **Step 1: Create middleware**

Create `middleware.ts` in the project root:

```typescript
import { auth } from "@/auth"
import { NextResponse } from "next/server"

const publicRoutes = ["/", "/login", "/register"]
const adminRoutes = ["/admin"]

export default auth((req) => {
  const { nextUrl, auth: session } = req
  const isLoggedIn = !!session?.user
  const userRole = (session?.user as typeof session.user & { role?: string })?.role

  const isPublicRoute = publicRoutes.includes(nextUrl.pathname)
  const isAdminRoute = adminRoutes.some((route) =>
    nextUrl.pathname.startsWith(route)
  )

  if (isAdminRoute && userRole !== "ADMIN") {
    return NextResponse.rewrite(new URL("/403", req.url))
  }

  if (!isLoggedIn && !isPublicRoute) {
    return NextResponse.redirect(new URL("/login", req.url))
  }

  if (isLoggedIn && (nextUrl.pathname === "/login" || nextUrl.pathname === "/register")) {
    return NextResponse.redirect(new URL("/dashboard", req.url))
  }

  return NextResponse.next()
})

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|.*\\.png$).*)"],
}
```

- [ ] **Step 2: Commit**

```bash
git add middleware.ts
git commit -m "feat: add route protection middleware"
```

---

## Task 10: SocialButtons Component (TDD)

**Files:**
- Create: `components/auth/SocialButtons.tsx`
- Create: `__tests__/components/SocialButtons.test.tsx`

- [ ] **Step 1: Write failing tests**

Create `__tests__/components/SocialButtons.test.tsx`:

```typescript
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { SocialButtons } from "@/components/auth/SocialButtons"

jest.mock("next-auth/react", () => ({
  signIn: jest.fn(),
}))

import { signIn } from "next-auth/react"
const mockSignIn = signIn as jest.Mock

describe("SocialButtons", () => {
  beforeEach(() => {
    mockSignIn.mockClear()
  })

  it("renders buttons for all four providers", () => {
    render(<SocialButtons />)
    expect(screen.getByRole("button", { name: /google/i })).toBeInTheDocument()
    expect(screen.getByRole("button", { name: /github/i })).toBeInTheDocument()
    expect(screen.getByRole("button", { name: /kakao/i })).toBeInTheDocument()
    expect(screen.getByRole("button", { name: /naver/i })).toBeInTheDocument()
  })

  it("calls signIn with 'google' when Google button is clicked", async () => {
    render(<SocialButtons />)
    await userEvent.click(screen.getByRole("button", { name: /google/i }))
    expect(mockSignIn).toHaveBeenCalledWith("google", { callbackUrl: "/dashboard" })
  })

  it("calls signIn with 'kakao' when Kakao button is clicked", async () => {
    render(<SocialButtons />)
    await userEvent.click(screen.getByRole("button", { name: /kakao/i }))
    expect(mockSignIn).toHaveBeenCalledWith("kakao", { callbackUrl: "/dashboard" })
  })
})
```

- [ ] **Step 2: Run test to verify it fails**

```bash
pnpm test -- --testPathPattern=SocialButtons
```

Expected: FAIL — "Cannot find module '@/components/auth/SocialButtons'"

- [ ] **Step 3: Write implementation**

Create `components/auth/SocialButtons.tsx`:

```typescript
"use client"

import { signIn } from "next-auth/react"
import { Button } from "@/components/ui/button"

const socialProviders = [
  { providerId: "google", label: "Google", bgColor: "bg-white text-gray-900 border border-gray-300 hover:bg-gray-50" },
  { providerId: "github", label: "GitHub", bgColor: "bg-gray-900 text-white hover:bg-gray-800" },
  { providerId: "kakao", label: "Kakao", bgColor: "bg-yellow-400 text-gray-900 hover:bg-yellow-300" },
  { providerId: "naver", label: "Naver", bgColor: "bg-green-500 text-white hover:bg-green-400" },
] as const

export function SocialButtons() {
  const handleSocialSignIn = (providerId: string) => {
    signIn(providerId, { callbackUrl: "/dashboard" })
  }

  return (
    <div className="grid grid-cols-2 gap-2">
      {socialProviders.map(({ providerId, label, bgColor }) => (
        <Button
          key={providerId}
          type="button"
          variant="outline"
          className={bgColor}
          onClick={() => handleSocialSignIn(providerId)}
        >
          {label}로 계속
        </Button>
      ))}
    </div>
  )
}
```

- [ ] **Step 4: Run test to verify it passes**

```bash
pnpm test -- --testPathPattern=SocialButtons
```

Expected: PASS — 3 tests passing.

- [ ] **Step 5: Commit**

```bash
git add components/auth/SocialButtons.tsx __tests__/components/SocialButtons.test.tsx
git commit -m "feat: add SocialButtons component for OAuth sign-in"
```

---

## Task 11: LoginForm Component (TDD)

**Files:**
- Create: `components/auth/LoginForm.tsx`
- Create: `__tests__/components/LoginForm.test.tsx`

- [ ] **Step 1: Write failing tests**

Create `__tests__/components/LoginForm.test.tsx`:

```typescript
import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { LoginForm } from "@/components/auth/LoginForm"

jest.mock("next-auth/react", () => ({ signIn: jest.fn() }))
jest.mock("next/navigation", () => ({ useRouter: () => ({ push: jest.fn() }) }))
jest.mock("@/components/auth/SocialButtons", () => ({
  SocialButtons: () => <div data-testid="social-buttons" />,
}))

import { signIn } from "next-auth/react"
const mockSignIn = signIn as jest.Mock

describe("LoginForm", () => {
  beforeEach(() => mockSignIn.mockClear())

  it("renders email, password fields and submit button", () => {
    render(<LoginForm />)
    expect(screen.getByLabelText(/이메일/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/비밀번호/i)).toBeInTheDocument()
    expect(screen.getByRole("button", { name: /로그인/i })).toBeInTheDocument()
  })

  it("shows validation error when email is empty", async () => {
    render(<LoginForm />)
    await userEvent.click(screen.getByRole("button", { name: /로그인/i }))
    expect(await screen.findByText(/유효한 이메일/i)).toBeInTheDocument()
  })

  it("calls signIn with credentials on valid submit", async () => {
    mockSignIn.mockResolvedValueOnce({ error: null })
    render(<LoginForm />)
    await userEvent.type(screen.getByLabelText(/이메일/i), "user@example.com")
    await userEvent.type(screen.getByLabelText(/비밀번호/i), "password123")
    await userEvent.click(screen.getByRole("button", { name: /로그인/i }))
    await waitFor(() =>
      expect(mockSignIn).toHaveBeenCalledWith("credentials", {
        email: "user@example.com",
        password: "password123",
        redirect: false,
      })
    )
  })

  it("shows error message when credentials are invalid", async () => {
    mockSignIn.mockResolvedValueOnce({ error: "CredentialsSignin" })
    render(<LoginForm />)
    await userEvent.type(screen.getByLabelText(/이메일/i), "user@example.com")
    await userEvent.type(screen.getByLabelText(/비밀번호/i), "wrongpassword")
    await userEvent.click(screen.getByRole("button", { name: /로그인/i }))
    expect(await screen.findByText(/이메일 또는 비밀번호/i)).toBeInTheDocument()
  })
})
```

- [ ] **Step 2: Run test to verify it fails**

```bash
pnpm test -- --testPathPattern=LoginForm
```

Expected: FAIL — "Cannot find module '@/components/auth/LoginForm'"

- [ ] **Step 3: Write implementation**

Create `components/auth/LoginForm.tsx`:

```typescript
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
          <Label htmlFor="email">이메일</Label>
          <Input
            id="email"
            type="email"
            placeholder="name@example.com"
            {...register("email")}
          />
          {errors.email && (
            <p className="text-sm text-red-500">{errors.email.message}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="password">비밀번호</Label>
          <Input
            id="password"
            type="password"
            placeholder="••••••••"
            {...register("password")}
          />
          {errors.password && (
            <p className="text-sm text-red-500">{errors.password.message}</p>
          )}
        </div>

        {serverError && (
          <p className="text-sm text-red-500">{serverError}</p>
        )}

        <Button type="submit" className="w-full" disabled={isSubmitting}>
          {isSubmitting ? "로그인 중..." : "로그인"}
        </Button>
      </form>

      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <span className="w-full border-t border-border" />
        </div>
        <div className="relative flex justify-center text-xs uppercase">
          <span className="bg-card px-2 text-muted-foreground">또는</span>
        </div>
      </div>

      <SocialButtons />

      <p className="text-center text-sm text-muted-foreground">
        계정이 없으신가요?{" "}
        <Link href="/register" className="text-primary hover:underline">
          회원가입
        </Link>
      </p>
    </div>
  )
}
```

- [ ] **Step 4: Run test to verify it passes**

```bash
pnpm test -- --testPathPattern=LoginForm
```

Expected: PASS — 4 tests passing.

- [ ] **Step 5: Commit**

```bash
git add components/auth/LoginForm.tsx __tests__/components/LoginForm.test.tsx
git commit -m "feat: add LoginForm component with validation and error handling"
```

---

## Task 12: RegisterForm Component (TDD)

**Files:**
- Create: `components/auth/RegisterForm.tsx`
- Create: `__tests__/components/RegisterForm.test.tsx`

- [ ] **Step 1: Write failing tests**

Create `__tests__/components/RegisterForm.test.tsx`:

```typescript
import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { RegisterForm } from "@/components/auth/RegisterForm"

jest.mock("next-auth/react", () => ({ signIn: jest.fn() }))
jest.mock("next/navigation", () => ({ useRouter: () => ({ push: jest.fn() }) }))
jest.mock("@/components/auth/SocialButtons", () => ({
  SocialButtons: () => <div data-testid="social-buttons" />,
}))

global.fetch = jest.fn()

describe("RegisterForm", () => {
  beforeEach(() => (fetch as jest.Mock).mockClear())

  it("renders all required fields", () => {
    render(<RegisterForm />)
    expect(screen.getByLabelText(/이름/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/이메일/i)).toBeInTheDocument()
    expect(screen.getByLabelText("비밀번호")).toBeInTheDocument()
    expect(screen.getByLabelText(/비밀번호 확인/i)).toBeInTheDocument()
  })

  it("shows error when passwords do not match", async () => {
    render(<RegisterForm />)
    await userEvent.type(screen.getByLabelText(/이름/i), "홍길동")
    await userEvent.type(screen.getByLabelText(/이메일/i), "user@example.com")
    await userEvent.type(screen.getByLabelText("비밀번호"), "Password1")
    await userEvent.type(screen.getByLabelText(/비밀번호 확인/i), "Password2")
    await userEvent.click(screen.getByRole("button", { name: /회원가입/i }))
    expect(await screen.findByText(/비밀번호가 일치하지 않습니다/i)).toBeInTheDocument()
  })

  it("calls POST /api/auth/register on valid submit", async () => {
    ;(fetch as jest.Mock).mockResolvedValueOnce({ ok: true, json: async () => ({ success: true }) })
    render(<RegisterForm />)
    await userEvent.type(screen.getByLabelText(/이름/i), "홍길동")
    await userEvent.type(screen.getByLabelText(/이메일/i), "user@example.com")
    await userEvent.type(screen.getByLabelText("비밀번호"), "Password1")
    await userEvent.type(screen.getByLabelText(/비밀번호 확인/i), "Password1")
    await userEvent.click(screen.getByRole("button", { name: /회원가입/i }))
    await waitFor(() =>
      expect(fetch).toHaveBeenCalledWith("/api/auth/register", expect.objectContaining({ method: "POST" }))
    )
  })
})
```

- [ ] **Step 2: Run test to verify it fails**

```bash
pnpm test -- --testPathPattern=RegisterForm
```

Expected: FAIL — "Cannot find module '@/components/auth/RegisterForm'"

- [ ] **Step 3: Write implementation**

Create `components/auth/RegisterForm.tsx`:

```typescript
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
          <Label htmlFor="name">이름</Label>
          <Input id="name" placeholder="홍길동" {...register("name")} />
          {errors.name && (
            <p className="text-sm text-red-500">{errors.name.message}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="email">이메일</Label>
          <Input id="email" type="email" placeholder="name@example.com" {...register("email")} />
          {errors.email && (
            <p className="text-sm text-red-500">{errors.email.message}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="password">비밀번호</Label>
          <Input id="password" type="password" placeholder="••••••••" {...register("password")} />
          {errors.password && (
            <p className="text-sm text-red-500">{errors.password.message}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="confirmPassword">비밀번호 확인</Label>
          <Input id="confirmPassword" type="password" placeholder="••••••••" {...register("confirmPassword")} />
          {errors.confirmPassword && (
            <p className="text-sm text-red-500">{errors.confirmPassword.message}</p>
          )}
        </div>

        {serverError && (
          <p className="text-sm text-red-500">{serverError}</p>
        )}

        <Button type="submit" className="w-full" disabled={isSubmitting}>
          {isSubmitting ? "가입 중..." : "회원가입"}
        </Button>
      </form>

      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <span className="w-full border-t border-border" />
        </div>
        <div className="relative flex justify-center text-xs uppercase">
          <span className="bg-card px-2 text-muted-foreground">또는</span>
        </div>
      </div>

      <SocialButtons />

      <p className="text-center text-sm text-muted-foreground">
        이미 계정이 있으신가요?{" "}
        <Link href="/login" className="text-primary hover:underline">
          로그인
        </Link>
      </p>
    </div>
  )
}
```

- [ ] **Step 4: Run test to verify it passes**

```bash
pnpm test -- --testPathPattern=RegisterForm
```

Expected: PASS — 3 tests passing.

- [ ] **Step 5: Commit**

```bash
git add components/auth/RegisterForm.tsx __tests__/components/RegisterForm.test.tsx
git commit -m "feat: add RegisterForm component"
```

---

## Task 13: UserMenu Component (TDD)

**Files:**
- Create: `components/auth/UserMenu.tsx`
- Create: `__tests__/components/UserMenu.test.tsx`

- [ ] **Step 1: Write failing tests**

Create `__tests__/components/UserMenu.test.tsx`:

```typescript
import { render, screen } from "@testing-library/react"
import { UserMenu } from "@/components/auth/UserMenu"

jest.mock("next-auth/react", () => ({
  useSession: jest.fn(),
  signOut: jest.fn(),
}))
jest.mock("next/navigation", () => ({ useRouter: () => ({ push: jest.fn() }) }))

import { useSession } from "next-auth/react"
const mockUseSession = useSession as jest.Mock

describe("UserMenu", () => {
  it("shows login button when not authenticated", () => {
    mockUseSession.mockReturnValue({ data: null, status: "unauthenticated" })
    render(<UserMenu />)
    expect(screen.getByRole("link", { name: /로그인/i })).toBeInTheDocument()
  })

  it("shows user name when authenticated", () => {
    mockUseSession.mockReturnValue({
      data: { user: { name: "홍길동", email: "user@example.com", image: null } },
      status: "authenticated",
    })
    render(<UserMenu />)
    expect(screen.getByText("홍길동")).toBeInTheDocument()
  })
})
```

- [ ] **Step 2: Run test to verify it fails**

```bash
pnpm test -- --testPathPattern=UserMenu
```

Expected: FAIL — "Cannot find module '@/components/auth/UserMenu'"

- [ ] **Step 3: Write implementation**

Create `components/auth/UserMenu.tsx`:

```typescript
"use client"

import Link from "next/link"
import { useSession, signOut } from "next-auth/react"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"

export function UserMenu() {
  const { data: sessionData, status } = useSession()

  if (status === "loading") {
    return <div className="h-8 w-8 rounded-full bg-muted animate-pulse" />
  }

  if (!sessionData?.user) {
    return (
      <Link href="/login">
        <Button variant="outline" size="sm">
          로그인
        </Button>
      </Link>
    )
  }

  const userInitials = sessionData.user.name
    ? sessionData.user.name.slice(0, 2).toUpperCase()
    : "??"

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button className="flex items-center gap-2 rounded-md p-1 hover:bg-accent">
          <Avatar className="h-8 w-8">
            <AvatarImage src={sessionData.user.image ?? undefined} />
            <AvatarFallback className="bg-primary text-primary-foreground text-xs">
              {userInitials}
            </AvatarFallback>
          </Avatar>
          <span className="text-sm font-medium">{sessionData.user.name}</span>
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem asChild>
          <Link href="/settings">설정</Link>
        </DropdownMenuItem>
        <DropdownMenuItem
          className="text-red-500"
          onClick={() => signOut({ callbackUrl: "/" })}
        >
          로그아웃
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
```

- [ ] **Step 4: Run test to verify it passes**

```bash
pnpm test -- --testPathPattern=UserMenu
```

Expected: PASS — 2 tests passing.

- [ ] **Step 5: Commit**

```bash
git add components/auth/UserMenu.tsx __tests__/components/UserMenu.test.tsx
git commit -m "feat: add UserMenu component for header"
```

---

## Task 14: Auth Pages and Layout

**Files:**
- Create: `app/(auth)/layout.tsx`
- Create: `app/(auth)/login/page.tsx`
- Create: `app/(auth)/register/page.tsx`

- [ ] **Step 1: Create auth layout**

Create `app/(auth)/layout.tsx`:

```typescript
export default function AuthLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="w-full max-w-md space-y-6 p-8">
        <div className="text-center">
          <h1 className="text-2xl font-bold font-mono text-primary">
            CRYPTO RANKING
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            실시간 암호화폐 랭킹 대시보드
          </p>
        </div>
        <div className="bg-card border border-border rounded-lg p-6">
          {children}
        </div>
      </div>
    </div>
  )
}
```

- [ ] **Step 2: Create login page**

Create `app/(auth)/login/page.tsx`:

```typescript
import { LoginForm } from "@/components/auth/LoginForm"

export const metadata = { title: "로그인 | Crypto Ranking" }

export default function LoginPage() {
  return (
    <>
      <h2 className="text-xl font-semibold text-center mb-6">로그인</h2>
      <LoginForm />
    </>
  )
}
```

- [ ] **Step 3: Create register page**

Create `app/(auth)/register/page.tsx`:

```typescript
import { RegisterForm } from "@/components/auth/RegisterForm"

export const metadata = { title: "회원가입 | Crypto Ranking" }

export default function RegisterPage() {
  return (
    <>
      <h2 className="text-xl font-semibold text-center mb-6">회원가입</h2>
      <RegisterForm />
    </>
  )
}
```

- [ ] **Step 4: Commit**

```bash
git add app/\(auth\)/
git commit -m "feat: add login and register pages with auth layout"
```

---

## Task 15: Protected Dashboard Page

**Files:**
- Create: `app/(protected)/dashboard/page.tsx`

- [ ] **Step 1: Create protected dashboard**

Create `app/(protected)/dashboard/page.tsx`:

```typescript
import { auth } from "@/auth"
import { redirect } from "next/navigation"
import CryptoRankingBoard from "@/crypto-ranking-board"

export default async function DashboardPage() {
  const session = await auth()
  if (!session) redirect("/login")

  return <CryptoRankingBoard />
}
```

- [ ] **Step 2: Commit**

```bash
git add app/\(protected\)/
git commit -m "feat: add protected dashboard page wrapping CryptoRankingBoard"
```

---

## Task 16: Update App Layout

**Files:**
- Modify: `app/layout.tsx`

- [ ] **Step 1: Read current layout**

Read `app/layout.tsx` to understand current structure before modifying.

- [ ] **Step 2: Add SessionProvider and UserMenu**

Wrap the layout with `SessionProvider` and add `UserMenu` to the header. The updated `app/layout.tsx` should look like:

```typescript
import type { Metadata } from "next"
import { SessionProvider } from "next-auth/react"
import { auth } from "@/auth"
import { UserMenu } from "@/components/auth/UserMenu"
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
    <html lang="ko">
      <body>
        <SessionProvider session={session}>
          <header className="border-b border-border px-6 py-3 flex items-center justify-between">
            <span className="font-mono text-primary font-bold text-sm">
              CRYPTO RANKING
            </span>
            <UserMenu />
          </header>
          <main>{children}</main>
        </SessionProvider>
      </body>
    </html>
  )
}
```

- [ ] **Step 3: Commit**

```bash
git add app/layout.tsx
git commit -m "feat: add SessionProvider and UserMenu to root layout"
```

---

## Task 17: Full Test Run and Build Verification

- [ ] **Step 1: Run all tests**

```bash
pnpm test
```

Expected: All tests pass with no failures.

- [ ] **Step 2: Run build**

```bash
pnpm build
```

Expected: Build completes successfully.

- [ ] **Step 3: Start dev server and verify manually**

```bash
pnpm dev
```

Manually verify:
- `http://localhost:3000/dashboard` → redirects to `/login`
- Email/password registration at `/register` works
- Email/password login at `/login` works
- Google OAuth login works
- Kakao OAuth login works
- Naver OAuth login works
- UserMenu shows name after login
- Logout works and redirects to `/`

---

## Verification Checklist

- [ ] All 4 social providers log in successfully
- [ ] Email/password registration creates a user in Neon DB
- [ ] Invalid credentials show error message (not crash)
- [ ] `/dashboard` is inaccessible without login
- [ ] `/login` redirects to `/dashboard` when already logged in
- [ ] UserMenu shows avatar/name when logged in
- [ ] Logout clears session and redirects
- [ ] `pnpm test` passes
- [ ] `pnpm build` passes
