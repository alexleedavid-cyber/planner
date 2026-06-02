# 추후 확장 포인트

MVP 이후 추가할 수 있는 기능들을 정리합니다.

## 1. AI API 연결
- **위치**: `src/utils/aiMock.ts`
- **현재**: 규칙 기반(mock)으로 요약/투두 초안 생성
- **확장**: `generateMeetingSummaryDraft`, `generateWeeklyTodoDraft`, `generateMonthlyFeedback` 등에 OpenAI API 호출 추가
- **예시**:
  ```ts
  // src/services/ai.ts (신규)
  export async function callOpenAI(prompt: string): Promise<string> {
    const res = await fetch('/api/ai', { method: 'POST', body: JSON.stringify({ prompt }) });
    return res.json();
  }
  ```

## 2. DB 저장
- **위치**: `src/context/AppContext.tsx`
- **현재**: 로컬 React state (새로고침 시 초기화)
- **확장**: Supabase, Firebase, 또는 REST API로 tasks, weeklyRecords, monthlyGoal 저장
- **예시**: `useEffect`로 로드, `updateTask`/`updateWeeklyRecord` 시 API 호출

## 3. 로그인/인증
- **위치**: `src/App.tsx`, 라우팅
- **확장**: Auth0, Firebase Auth, Supabase Auth 등 적용 후 인증된 사용자별 데이터 분리

## 4. 타이머 기능
- **위치**: `src/features/TimeRecordTab.tsx`, `src/types/index.ts`
- **현재**: 업무별 시간 직접 입력
- **확장**: 타이머 시작/일시정지/종료로 actualHours 자동 누적. `Task`에 `timerRunningAt?: string` 등 필드 추가

## 5. 구글 캘린더/시트 연동
- **위치**: 신규 `src/services/googleCalendar.ts`, `src/services/googleSheets.ts`
- **확장**: OAuth로 캘린더 이벤트 동기화, 시트로 리포트 내보내기

## 6. 카테고리 사용자 정의
- **위치**: `src/types/index.ts`, `src/context/AppContext.tsx`
- **현재**: `DEFAULT_CATEGORIES` + `addCategory` 준비
- **확장**: 카테고리 CRUD UI, DB 저장

## 7. 프로젝트별 필터
- **위치**: `src/features/*.tsx`
- **확장**: project 필드로 필터링/그룹핑 UI
