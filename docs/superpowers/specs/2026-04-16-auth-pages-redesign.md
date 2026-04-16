# Auth Pages Dark Theme Redesign

**Date:** 2026-04-16  
**Scope:** Option A — auth pages only, no global CSS variable changes

## Goal

Redesign the existing `/login` and `/register` pages (and the Navbar login button) to match the dark terminal aesthetic of the homepage (`crypto-ranking-board.tsx`). No new features — visual alignment only.

## Files to Change

| File | Change |
|---|---|
| `app/(auth)/layout.tsx` | Replace CSS-variable classes with hardcoded dark colors |
| `components/auth/LoginForm.tsx` | Dark input/label/button/link styles |
| `components/auth/RegisterForm.tsx` | Same dark styles as LoginForm |
| `components/auth/UserMenu.tsx` | Dark-themed login button border/text |

## Design Tokens (mirroring `crypto-ranking-board.tsx`)

| Role | Value |
|---|---|
| Page background | `bg-gray-950` |
| Card background | `bg-gray-900` |
| Card border | `border-gray-800` |
| Primary text | `text-white` |
| Secondary text / labels | `text-gray-400` |
| Input background | `bg-gray-800` |
| Input border | `border-gray-700` |
| Input placeholder | placeholder `text-gray-500` |
| Primary action (button) | `bg-green-400 text-black hover:bg-green-300` (#4ade80) |
| Link / accent | `text-green-400 hover:text-green-300` |
| Divider | `border-gray-700` |
| Navbar login button | `border-gray-700 text-gray-300 hover:bg-gray-800 hover:text-white` |

## Auth Layout Structure

```
Full screen bg-gray-950
  └─ centered column (max-w-md)
       ├─ "CRYPTO RANKING" — font-mono text-green-400 font-bold
       ├─ subtitle — text-gray-400 text-sm
       └─ card — bg-gray-900 border border-gray-800 rounded-lg p-6
            └─ {children}  (LoginForm or RegisterForm)
```

## Out of Scope

- No changes to `globals.css` or `:root` CSS variables
- No changes to `app/layout.tsx` (Navbar structure unchanged)
- No new functionality — purely visual
- Social buttons keep their brand colors (Google white, GitHub dark, Kakao yellow, Naver green) as they are brand-mandated
