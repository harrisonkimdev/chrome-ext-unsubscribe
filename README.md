# Unsubscribe Tracker

이메일 구독 취소 확인 페이지를 자동으로 감지하고 기록하는 Chrome 익스텐션입니다.

## 기능

### 핵심 기능
- 🔍 **자동 감지**: Unsubscribe 페이지를 URL 패턴과 키워드로 자동 감지
- 📸 **스크린샷 저장**: 구독 취소 확인 페이지를 자동으로 캡처 및 압축 저장
- 📝 **메모 기능**: 구독 취소 이유나 기타 정보를 메모로 기록
- 🔄 **재방문 알림**: 이미 구독 취소한 사이트에 다시 방문하면 경고 표시
- 📧 **이메일 추적**: 어떤 이메일 주소로 받던 메일인지 자동 파싱 또는 수동 입력
- 📊 **CSV 내보내기**: 모든 기록을 CSV 파일로 내보내기

### 기술 스택
- **Frontend**: React 18 + TypeScript
- **Build Tool**: Vite + CRXJS Plugin
- **Storage**: Chrome Storage API (로컬 저장)
- **Manifest**: V3

## 설치 및 실행

### 1. 의존성 설치
```bash
npm install
```

### 2. 빌드
```bash
npm run build
```

### 3. Chrome에 로드
1. Chrome 브라우저에서 `chrome://extensions/` 열기
2. 우측 상단의 "개발자 모드" 활성화
3. "압축 해제된 확장 프로그램을 로드합니다." 클릭
4. 프로젝트의 `dist/` 폴더 선택

### 4. 개발 모드 (Hot Reload)
```bash
npm run dev
```

## 사용 방법

### 자동 감지
1. 이메일에서 "Unsubscribe" 링크 클릭
2. 확인 페이지가 열리면 익스텐션이 자동으로 감지
3. 익스텐션 아이콘에 주황색 배지(!) 표시
4. 이미 기록된 사이트라면 페이지 상단에 경고 배너 표시

### 수동 저장
1. 원하는 페이지에서 익스텐션 아이콘 클릭
2. "현재 페이지 저장" 버튼 클릭
3. 회사명, 이메일 주소, 메모 입력
4. "스크린샷과 함께 저장" 클릭

### 기록 보기
1. 익스텐션 아이콘 클릭하여 팝업 열기
2. 저장된 기록 목록 확인
3. 기록 클릭하여 상세 정보 및 스크린샷 보기
4. 메모 추가/수정, 이메일 주소 수정 가능

### 데이터 내보내기
1. 팝업에서 "CSV 내보내기" 버튼 클릭
2. `unsubscribe-records-YYYY-MM-DD.csv` 파일 다운로드

## 프로젝트 구조

```
chrome-ext-unsubscribe/
├── manifest.json              # Chrome 익스텐션 설정
├── package.json
├── vite.config.ts
├── tsconfig.json
├── public/
│   └── icons/                 # 익스텐션 아이콘
├── src/
│   ├── types/
│   │   └── index.ts          # TypeScript 타입 정의
│   ├── utils/
│   │   ├── storage.ts        # Storage CRUD 함수
│   │   ├── detection.ts      # 페이지 감지 로직
│   │   ├── screenshot.ts     # 스크린샷 캡처/압축
│   │   └── export.ts         # CSV 내보내기
│   ├── content/
│   │   └── content-script.ts # 페이지 분석 및 감지
│   ├── background/
│   │   └── service-worker.ts # 백그라운드 처리
│   └── popup/
│       ├── index.html
│       ├── main.tsx
│       ├── App.tsx           # 메인 앱 컴포넌트
│       ├── styles.css
│       └── components/
│           ├── RecordList.tsx     # 기록 목록
│           ├── RecordDetail.tsx   # 기록 상세
│           └── CaptureForm.tsx    # 캡처 폼
└── dist/                     # 빌드 결과물
```

## 감지 로직

### URL 패턴
다음 패턴을 포함한 URL을 감지합니다:
- `/unsubscribe`
- `/opt-out`, `/opt_out`
- `/email-preferences`, `/email_preferences`
- `/preferences`
- `/subscription`
- `/manage-subscription`
- `/email-settings`
- `/notifications`
- `/remove`

### 키워드 감지
페이지 본문에서 다음 키워드를 검색합니다:
- "unsubscribed"
- "successfully unsubscribed"
- "opt out", "opted out"
- "removed from list"
- "email preferences"
- "you've been unsubscribed"
- "no longer receive"
- "subscription removed"
- "successfully removed"
- "unsubscribe successful"

## 데이터 구조

```typescript
interface UnsubscribeRecord {
  id: string;                    // UUID
  url: string;                   // 페이지 URL
  domain: string;                // 도메인
  companyName: string;           // 회사/단체명
  emailAddress?: string;         // 이메일 주소
  timestamp: number;             // 저장 시간
  screenshotDataUrl?: string;    // 스크린샷 (JPEG, 압축)
  note?: string;                 // 메모
  detectionMethod: string[];     // 감지 방법
  pageTitle?: string;            // 페이지 제목
}
```

## 개발

### 빌드 명령어
```bash
npm run dev      # 개발 모드 (Hot Reload)
npm run build    # 프로덕션 빌드
npm run preview  # 빌드 결과 미리보기
```

### TypeScript 설정
- Strict mode 활성화
- Chrome API 타입 포함

## 라이선스

MIT

## 기여

이슈 및 PR 환영합니다!
