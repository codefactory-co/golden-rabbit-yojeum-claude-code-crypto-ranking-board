# CLAUDE.md

이 파일은 Claude Code(claude.ai/code)가 이 저장소에서 작업할 때 참고하는 가이드입니다.

## 프로젝트 개요

Next.js 15.2.4와 React 19로 구축된 암호화폐 순위 대시보드입니다. 주요 암호화폐의 가격, 시가총액, 거래량, 24시간 변동률을 표시합니다. 현재는 목 데이터를 사용하며, API 연동은 계획 중입니다.

## 개발 명령어

```bash
# 의존성 설치 (pnpm 사용)
pnpm install

# 개발 서버 시작
pnpm dev

# 프로덕션 빌드
pnpm build

# 프로덕션 서버 시작
pnpm start

# 린팅 실행
pnpm lint

# 테스트 실행 (Jest 설정됨)
pnpm test

# 테스트 워치 모드
pnpm test --watch

# 커버리지와 함께 테스트 실행
pnpm test --coverage
```

## 아키텍처

### 애플리케이션 구조
- **프레임워크**: Next.js 15 App Router
- **진입점**: `app/page.tsx`가 `crypto-ranking-board.tsx`를 렌더링
- **메인 컴포넌트**: `crypto-ranking-board.tsx` (루트 레벨) - 목 데이터, 포맷팅 유틸리티, 테이블 UI를 포함한 독립 컴포넌트
- **레이아웃**: `app/layout.tsx` - 한국어 로케일과 SEO 메타데이터를 포함한 최소 루트 레이아웃

### 데이터 흐름
현재 애플리케이션은 외부 데이터 페칭이 없습니다. 모든 암호화폐 데이터는 `crypto-ranking-board.tsx` 내의 `mockCoinData` 배열에 정의되어 있습니다. API 연동 추가 시:
- `CoinData` 인터페이스를 표준 데이터 형태로 유지
- 데이터 업데이트는 API → state → UI 순서로 흘러야 함
- 컴포넌트에 에러 상태와 로딩 상태 추가 고려

### UI 아키텍처
- **컴포넌트 라이브러리**: shadcn/ui - Radix UI 프리미티브를 사용하는 `components/ui/`의 사전 구축 컴포넌트
- **스타일링**: Tailwind CSS, 기본 다크 테마 (`app/globals.css` 참조)
- **반응형 디자인**: Tailwind 브레이크포인트 클래스로 작은 화면에서 테이블 컬럼 숨김 (`hidden md:table-cell`, `hidden lg:table-cell`)
- **숫자 포맷팅**: `crypto-ranking-board.tsx`의 두 가지 유틸리티 함수:
  - `formatNumber(num)` - 큰 숫자를 T/B/M/K 표기법으로 포맷
  - `formatPrice(price)` - 가격을 적절한 소수점 자리수로 포맷

### 테스트 설정
Jest 설정 내용:
- TypeScript 지원을 위한 `ts-jest` 프리셋
- React 컴포넌트 테스트를 위한 `jest-environment-jsdom`
- `jest.setup.js`에서 로드되는 `@testing-library/jest-dom` 매처
- `tsconfig.json`의 경로 별칭 매핑 (`@/` 프리픽스)
- 현재 프로젝트에 작성된 테스트 없음

## 중요 설정 사항

1. **빌드 경고 무시**: `next.config.mjs`에서 TypeScript와 ESLint 에러를 빌드 시 무시합니다. 이는 문제를 숨길 수 있습니다.

2. **MCP 통합**: `.mcp.json`에 토스페이먼츠 통합 가이드 MCP 서버가 설정되어 있으나, 결제 기능은 구현되지 않았습니다.

3. **경로 별칭**: `@/`는 프로젝트 루트로 매핑됩니다 - 모든 내부 임포트에 사용하세요.

4. **이미지 최적화 비활성화**: Next.js 설정에서 `images.unoptimized: true` - 모든 이미지가 최적화 없이 제공됩니다.

## 기능 추가하기

### 암호화폐 데이터
`public/coin/`에 다음 코인 로고가 존재합니다: bitcoin, ethereum, tether, bnb, solana, xrp, usdc, cardano. 새 코인을 추가하려면:
1. `public/coin/[이름].png` 또는 `.webp`에 로고 이미지 추가
2. `CoinData` 인터페이스에 맞춰 `mockCoinData` 배열에 항목 추가

### 스타일링
- 테마 CSS 변수는 `app/globals.css`의 `:root`와 `.dark` 셀렉터에 정의
- 테마 확장이나 커스텀 유틸리티는 `tailwind.config.ts` 수정
- shadcn/ui 컴포넌트는 `components/ui/` 파일을 편집하여 커스터마이징 가능