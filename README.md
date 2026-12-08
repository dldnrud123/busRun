# BusRun (버스런)

> **"지금 뛰면 탈까?"** 부산·울산 실시간 버스 생존 타이머

단순 도착 시간표가 아니라, 내 정류장까지의 **도보·뛰기 실측 시간**을 차감해
지금 **걸어갈지 / 뛸지 / 다음 차를 탈지**를 1초 만에 판정해 주는 모바일 웹 앱입니다.

| 신호 | 조건 | 의미 |
|---|---|---|
| **WALK · 여유** (초록) | 남은 시간 ≥ 도보 + 30초 | 걸어가도 여유 있게 탑승 |
| **RUN · 지금 뛰기!** (주황) | 뛰기 ≤ 남은 시간 < 도보 + 30초 | 지금 뛰면 탑승 가능 |
| **MISS · 다음 차** (회색) | 남은 시간 < 뛰기 | 이번 차는 놓침, 다음 차 안내 |

---

## 주요 기능 (1차 MVP)

- **지역 전환 검색**: 부산(21)·울산(26) 전환, 정류장명 또는 5자리 정류장번호 검색
- **즐겨찾기 & 별칭**: localStorage 저장, 상·하행 동명 정류장 구분용 별칭 (예: `광안역 - 출근 방면`)
- **실시간 도착 보드**: 15초 자동 폴링 + 1초 카운트다운 + 수동 새로고침
- **3색 생존 신호등**: 도보/뛰기 시간 기반 WALK · RUN · MISS 판정
- **1회 실측 스톱워치**: 현관 → 정류장 1회 측정, 뛰기 시간 자동 추정(×0.6) 및 ±15초 보정
- **동적 노선 필터**: 정류장별 노선유형(일반·급행·좌석·마을) 칩 자동 생성
- **바로가기 라우팅**: `/stop/{cityCode}/{nodeId}` 를 모바일 홈 화면에 추가해 1탭 진입

> Phase 2 후보: GPS 근접 정류장, 경유노선 방면 표시, 특정 노선 집중 추적

---

## 기술 스택

| 구분 | 사용 기술 |
|---|---|
| Framework | Next.js 16 (App Router), React 19 |
| Language | TypeScript (strict, `any` 금지) |
| Server State | TanStack Query v5 |
| Styling | Tailwind CSS v4 |
| External API | 국토교통부 TAGO 버스정류소정보 / 버스도착정보 Open API |
| Storage | localStorage (로그인·DB 없음) |
| Deploy | Vercel (예정) |

---

## 아키텍처

```
TAGO Open API ──▶ Next.js BFF (Route Handler) ──▶ TanStack Query ──▶ React UI
 정류소: 일 1회      serviceKey 은닉                정류장 검색 1시간 캐시     1초 타이머 (파생 계산)
 도착: 10~20초      XML 에러 선감지                 도착정보 15초 폴링        3색 신호등
                   0/1/N건 배열 정규화              백그라운드 폴링 중지       실측 스톱워치
                   routeId 그룹핑 · 오름차순 정렬
```

| 계층 | 책임 |
|---|---|
| **Next.js BFF** | API 키 은닉, CORS 우회, TAGO 변칙 응답을 공통 DTO로 정규화 |
| **TanStack Query** | 데이터 수명별 캐싱 (검색 1시간 vs 도착 15초), 에러·재시도 |
| **React** | localStorage 개인화, 1초 카운트다운, 신호등 판정 등 클라이언트 상태 |

### BFF가 방어하는 TAGO 응답 이슈

1. `_type=json`이어도 에러(쿼터 22, 키 오류 30·31, 파라미터 99)는 **XML**로 응답
2. 결과 0건이면 `items: ""`, 1건이면 단일 객체, N건이면 배열
3. 같은 노선(routeid)이 중복으로 오고 도착 시간이 역순으로 정렬됨
4. 마을버스 노선번호는 문자열(`남구5`), 정류장번호는 옵션 필드(0)
5. 상·하행 동명 정류장 다수 존재 (예: 광안역 14062 / 14061)
6. 요청 파라미터 대소문자 불일치 (`nodeId` vs `nodeid`), 145분 이상 장기 도착 값

---

## 시작하기

### 요구사항

- Node.js 20 이상
- [공공데이터포털](https://www.data.go.kr) TAGO API 활용 신청 (버스정류소정보, 버스도착정보)

### 환경변수

`.env.example`을 복사해 `.env.local`을 만들고 발급받은 키를 넣습니다.

```bash
cp .env.example .env.local
```

| 변수 | 설명 |
|---|---|
| `TAGO_SERVICE_KEY` | 공공데이터포털 일반 인증키 (Decoding). **서버 전용, `NEXT_PUBLIC_` 접두사 금지** |

### 실행

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # 프로덕션 빌드
npm run lint       # ESLint
npx tsc --noEmit   # 타입 체크
```

---

## 폴더 구조

```
src/
├── app/
│   ├── api/bus/
│   │   ├── stops/route.ts         # 정류소 검색 BFF
│   │   └── arrivals/route.ts      # 도착정보 BFF
│   ├── stop/[cityCode]/[nodeId]/
│   │   └── page.tsx               # 실시간 도착 보드
│   ├── layout.tsx                 # 루트 레이아웃 + Providers
│   ├── providers.tsx              # QueryClientProvider
│   └── page.tsx                   # 홈 · 검색 · 즐겨찾기
├── components/                    # StopSearchBar, FavoriteStopList, ArrivalBoard, ArrivalCard ...
├── hooks/                         # useStopSearch, useBusArrivals, useFavoriteStops, useNowTick
├── lib/
│   ├── tagoNormalizer.ts          # TAGO 응답 정제 (XML 에러 · 배열화 · 그룹핑 · 정렬)
│   └── boardingStatus.ts          # 신호등 판정 순수 함수
└── types/bus.ts                   # 공통 DTO 계약
```

---

## 진행 현황

> 목표 완료일: **2026-12-29**

- [ ] 0. 환경 세팅 (Git 연결, 환경변수, 폴더 뼈대)
- [ ] 1. 공통 DTO 계약 (`types/bus.ts`)
- [ ] 2. TAGO 응답 정규화 (`lib/tagoNormalizer.ts`)
- [ ] 3. 정류소 BFF (`/api/bus/stops`)
- [ ] 4. 도착정보 BFF (`/api/bus/arrivals`)
- [ ] 5. 정류장 검색 (BR-S02)
- [ ] 6. 즐겨찾기 · 별칭 모달 (BR-S01, BR-P01)
- [ ] 7. 실시간 도착 보드 (BR-S03)
- [ ] 8. 3색 신호등 카드 · 1초 타이머 (BR-C01)
- [ ] 9. 1회 실측 스톱워치 (BR-P02)
- [ ] 10. 공통 예외 상태 · 필터 칩 (BR-E01)
- [ ] 11. Vercel 배포 · 출퇴근길 실테스트

---

## Git 커밋 규칙

[Conventional Commits](https://www.conventionalcommits.org/ko/v1.0.0/) 형식을 따릅니다.

### 형식

```
<type>(<scope>): <subject>

<body>        # 선택: 무엇을, 왜 바꿨는지
<footer>      # 선택: 이슈 번호, BREAKING CHANGE
```

### type

| type | 용도 | 예시 |
|---|---|---|
| `feat` | 새 기능 추가 | `feat(search): 정류장 검색 300ms 디바운스 적용` |
| `fix` | 버그 수정 | `fix(bff): items 빈 문자열 응답 시 빈 배열 반환` |
| `refactor` | 동작 변경 없는 구조 개선 | `refactor(card): 1초 틱을 ArrivalCard 내부로 격리` |
| `style` | 포맷팅, 세미콜론 등 (로직 변경 없음) | `style: prettier 포맷 적용` |
| `design` | UI/CSS 변경 | `design(card): RUN 상태 테두리 펄스 애니메이션` |
| `types` | 타입 정의만 변경 | `types(bus): GroupedBusArrival DTO 정의` |
| `test` | 테스트 추가·수정 | `test(status): boardingStatus 경계값 테스트` |
| `docs` | 문서 수정 | `docs: README 시작하기 섹션 보완` |
| `chore` | 설정, 패키지, 빌드 등 기타 | `chore: TanStack Query devtools 설치` |

### scope (선택)

| scope | 대상 |
|---|---|
| `bff` | `app/api/bus/*` Route Handler |
| `normalizer` | `lib/tagoNormalizer.ts` |
| `status` | `lib/boardingStatus.ts` |
| `bus` | `types/bus.ts` |
| `search` | 정류장 검색 (BR-S02) |
| `favorite` | 즐겨찾기 · 별칭 (BR-S01, BR-P01) |
| `board` | 도착 보드 (BR-S03) |
| `card` | 도착 카드 · 신호등 (BR-C01) |
| `stopwatch` | 실측 스톱워치 (BR-P02) |
| `ui` | 공통 컴포넌트 · 예외 상태 (BR-E01) |

### 작성 규칙

1. subject는 **한글 명령형, 50자 이내, 마침표 없음**
2. 한 커밋에는 **하나의 의도**만 담는다 (기능 추가와 리팩터링을 섞지 않기)
3. 학습 단계 하나가 끝날 때마다 최소 1회 커밋한다
4. 커밋 전 `npx tsc --noEmit`과 `npm run lint`를 통과시킨다
5. `.env*`, API 키, 개인 메모 파일은 절대 커밋하지 않는다 (`git add` 후 `git status`로 확인)

### 브랜치 (선택)

- `main`: 항상 실행 가능한 상태 유지
- `feat/<단계명>`: 단계별 작업 브랜치 (예: `feat/bff-normalizer`) → 완료 후 `main`에 머지
