# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 프로젝트 개요

Next.js 15.2.4 (App Router)와 React 19로 만든 암호화폐 랭킹 대시보드입니다. 단일 랭킹 테이블에서 암호화폐의 가격, 시가총액, 거래량, 24시간 변동률을 보여줍니다.

## 개발 명령어

이 프로젝트는 pnpm을 사용합니다 (package.json의 `packageManager` 참고).

```bash
pnpm install       # 의존성 설치
pnpm dev           # 개발 서버 실행 (http://localhost:3000)
pnpm build         # 프로덕션 빌드
pnpm start         # 프로덕션 서버 실행 (빌드 이후)
pnpm lint          # next lint 실행
```

```bash
pnpm test          # Jest 테스트 실행
pnpm test:coverage # 커버리지 측정 (coverageThreshold 80% 이상, coverageProvider: v8)
```

Jest + Testing Library 기반 테스트가 구성되어 있으며(`jest.config.mjs`, `coverageProvider: 'v8'`), `crypto-ranking-board`, `app/page`, `theme-provider`, `lib/utils`, `hooks/use-mobile`, `hooks/use-toast`를 커버하는 테스트 파일이 존재합니다.

## 아키텍처

`app/layout.tsx` → `app/page.tsx` → `crypto-ranking-board.tsx` (기본 export `Component`, 저장소 루트에 위치) 순으로 렌더링됩니다. 이 단일 파일이 `CoinData` 타입, 목업 데이터, 포맷팅 헬퍼, 테이블 UI를 모두 담고 있으며 데이터 페칭 레이어는 없습니다(전부 하드코딩). "CoinAPI 연동"이나 "60초 업데이트" 같은 문구는 UI 카피일 뿐 실제 구현은 아닙니다.

- **UI 라이브러리**: shadcn/ui (`components.json`)가 `components/ui/`에 Radix UI + Tailwind 프리미티브를 생성하지만, 대시보드는 그중 `Card`, `Badge`, lucide-react 아이콘만 사용합니다.
- **스타일링**: 다크 테마는 `next-themes` 없이 `crypto-ranking-board.tsx`에 Tailwind 클래스로 직접 하드코딩되어 있습니다.
- **경로 별칭**: `@/*` → 저장소 루트 (`tsconfig.json`).
- **빌드 설정**: `next.config.mjs`가 ESLint/TypeScript 빌드 에러와 이미지 최적화를 모두 무시하므로, 문제를 잡으려면 `pnpm lint`와 `tsc --noEmit`을 수동으로 실행해야 합니다.

## 공통 작업

### 새 암호화폐 추가하기
1. `public/coin/[coinname].png`에 로고 추가 (없어도 `/placeholder.svg`로 자동 대체됨).
2. `crypto-ranking-board.tsx`의 `mockCoinData` 배열에 항목 추가.

### 테이블/스타일 수정
테이블 구조, 반응형 컬럼 숨김, 숫자 포맷팅, 변동률 배지 색상 로직이 모두 `crypto-ranking-board.tsx` 한 파일 안에 있습니다.
