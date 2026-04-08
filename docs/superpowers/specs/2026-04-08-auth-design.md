# Authentication System Design

**Date:** 2026-04-08
**Project:** golden-rabbit-yojeum-claude-code-crypto-ranking-board

## Context

현재 프로젝트는 인증 없는 단일 페이지 크립토 랭킹 대시보드입니다. 다음 세 가지 목적을 위해 인증 시스템이 필요합니다:

1. 특정 사용자만 대시보드에 접근할 수 있도록 접근 제한
2. 즐겨찾기, 개인 설정 등 사용자별 데이터 저장
3. 관리자 전용 기능 구분

**선택된 스택:** Auth.js v5 (NextAuth) + Prisma + Neon PostgreSQL

---

## Architecture

```
Next.js App Router
├── middleware.ts                          ← 라우트 접근 제어
├── auth.ts                                ← Auth.js 설정
├── app/
│   ├── api/auth/[...nextauth]/route.ts    ← Auth API 핸들러
│   ├── (auth)/
│   │   ├── login/page.tsx
│   │   └── register/page.tsx
│   └── (protected)/
│       └── dashboard/
├── components/auth/
│   ├── LoginForm.tsx
│   ├── RegisterForm.tsx
│   ├── SocialButtons.tsx
│   └── UserMenu.tsx
└── prisma/
    └── schema.prisma
```

---

## Database Schema (Prisma)

```prisma
model User {
  id            String    @id @default(cuid())
  email         String    @unique
  emailVerified DateTime?
  name          String?
  image         String?
  password      String?   // 이메일 로그인용 (소셜은 null)
  role          Role      @default(USER)
  createdAt     DateTime  @default(now())

  accounts      Account[]
  sessions      Session[]
  favorites     Favorite[]
  settings      UserSettings?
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
  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@unique([userId, coinId])
}

model UserSettings {
  userId          String  @id
  currency        String  @default("usd")
  refreshInterval Int     @default(60)
  user            User    @relation(fields: [userId], references: [id], onDelete: Cascade)
}

enum Role {
  USER
  ADMIN
}
```

---

## Auth Providers

| Provider | 방식 | 설정 |
|----------|------|------|
| Google | OAuth 2.0 | Auth.js 공식 GoogleProvider |
| GitHub | OAuth 2.0 | Auth.js 공식 GitHubProvider |
| Kakao | Custom OAuth | `https://kauth.kakao.com/oauth` |
| Naver | Custom OAuth | `https://nid.naver.com/oauth2.0` |
| 이메일/비밀번호 | CredentialsProvider | bcrypt 해싱, zod 유효성 검사 |

---

## Route Protection (middleware.ts)

| 경로 | 접근 조건 |
|------|-----------|
| `/`, `/login`, `/register` | 공개 |
| `/dashboard/*`, `/settings/*` | 로그인 필요 |
| `/admin/*` | role === "ADMIN" 필요 |
| `/api/user/*` | 로그인 필요 |

- 비로그인 → `/login` 리다이렉트
- 로그인 상태로 `/login` 접근 → `/dashboard` 리다이렉트
- ADMIN 아닌 사용자가 `/admin` 접근 → 403

**세션 전략:** JWT (Vercel 서버리스 환경 최적화)

---

## UI Components

### 공통 원칙
- 기존 터미널/매트릭스 테마 유지 (near-black background, green primary)
- shadcn/ui 컴포넌트 활용 (Card, Button, Input, Form — 이미 설치됨)
- react-hook-form + zod 폼 유효성 검사 (이미 설치됨)
- 에러 알림: sonner toast (이미 설치됨)

### LoginForm
- 이메일 / 비밀번호 입력
- "회원가입" 링크
- SocialButtons 포함

### RegisterForm
- 이름 / 이메일 / 비밀번호 / 비밀번호 확인
- SocialButtons 포함

### SocialButtons
- Google / GitHub / Kakao / Naver 버튼
- lucide-react 아이콘 활용

### UserMenu (헤더)
- 비로그인: "로그인" 버튼
- 로그인: 아바타 + 이름, 드롭다운 (설정 / 로그아웃)

---

## Environment Variables

```env
DATABASE_URL=          # Neon PostgreSQL connection string
AUTH_SECRET=           # openssl rand -base64 32
AUTH_GOOGLE_ID=
AUTH_GOOGLE_SECRET=
AUTH_GITHUB_ID=
AUTH_GITHUB_SECRET=
AUTH_KAKAO_ID=
AUTH_KAKAO_SECRET=
AUTH_NAVER_ID=
AUTH_NAVER_SECRET=
```

---

## Critical Files

**New files:**
- `auth.ts`
- `middleware.ts`
- `prisma/schema.prisma`
- `app/api/auth/[...nextauth]/route.ts`
- `app/(auth)/login/page.tsx`
- `app/(auth)/register/page.tsx`
- `components/auth/LoginForm.tsx`
- `components/auth/RegisterForm.tsx`
- `components/auth/SocialButtons.tsx`
- `components/auth/UserMenu.tsx`
- `lib/auth-utils.ts`

**Modified files:**
- `app/layout.tsx` — SessionProvider 추가, UserMenu 헤더 추가

---

## Verification

```bash
pnpm build
pnpm dev

# 테스트 시나리오
# - /dashboard 접근 → /login 리다이렉트 확인
# - 이메일/비밀번호 회원가입 → 로그인 확인
# - Google / GitHub / Kakao / Naver OAuth 로그인 확인
# - 로그인 후 /login 접근 → /dashboard 리다이렉트 확인
# - ADMIN 역할 없이 /admin 접근 → 403 확인
# - 즐겨찾기 저장 후 재로그인 시 유지 확인

pnpm test
```
