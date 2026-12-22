// 카테고리 폴더 이름을 화면에 보이는 이름으로 바꾼다.
export const categoryMap: Record<string, string> = {
  "svg-editor": "SVG·Three.js 에디터",
  "voca-study": "Voca Study 개발기",
  "ai-workflow": "AI 작업 방식",
  "web-performance": "웹 성능",
  "frontend-troubleshooting": "프론트엔드 문제 해결",
  "frontend-bff": "BFF와 인증",
  "work-editor": "업무 도구",
  "frontend-testing": "프론트엔드 테스트",
  "backend-serverless": "서버와 백엔드",
  "app-link": "앱 링크",
};

// 카테고리 페이지 제목 아래에 보이는 소개. 색인되는 카테고리는 metadata description에도 쓴다.
export const categoryDescriptions: Record<string, string> = {
  "svg-editor":
    "수학교구 에디터를 만들며 겪은 문제를 모았습니다. SVG 좌표 변환, 리사이즈 핸들, 실행 취소처럼 2D 편집에서 나온 문제와 Three.js의 선 렌더링, 클릭 판정, 카메라 방향 문제를 다룹니다. 글 안의 예제를 직접 움직여 볼 수 있습니다.",
  "frontend-troubleshooting":
    "운영 중이거나 개발 중인 서비스에서 만난 버그 기록입니다. 증상에서 원인을 찾은 과정, 고친 코드, 다시 생기지 않게 넣은 테스트를 함께 적었습니다. 날짜와 시간대, 큰 정수, 로그인 뒤 이동 경로, 하이드레이션 문제가 있습니다.",
  "web-performance":
    "폰트, 캐시, 번들, 인라인 CSS를 바꾸고 전후를 잰 기록입니다. 첫 방문 때 받는 용량이 늘거나 CLS가 새로 생긴 경우도 수치로 남겼습니다.",
  "ai-workflow":
    "Claude Code로 개발하면서 정한 작업 순서와 직접 만든 스킬, AI가 만든 문제를 검수한 방법입니다. 잘 안 맞아서 고친 규칙도 적었습니다.",
  "frontend-bff":
    "브라우저에 있던 인증 토큰을 서버 세션으로 옮기는 BFF를 검토하고 PoC로 만들어 본 기록입니다. 보안 검토, 구조, 만들면서 생긴 문제 순서로 읽으면 됩니다.",
  "frontend-testing":
    "단위 테스트부터 인수 테스트까지 어느 층에서 무엇을 확인할지 정하고 Vitest와 Playwright로 나눠 쓴 기록입니다.",
  "backend-serverless":
    "Cloudflare Workers, R2, 서버 렌더링 요청의 호출 한도처럼 프론트엔드 바깥에서 만난 문제입니다.",
  "voca-study": "영단어 학습 서비스의 화면과 퀴즈, 학습 세션 상태를 만든 기록입니다.",
  "app-link": "웹에서 앱을 여는 링크를 iOS 유니버설 링크로 바꾸려고 확인한 기록입니다.",
  "work-editor": "업무에 쓰는 무료 도구의 설치와 사용법입니다.",
};
