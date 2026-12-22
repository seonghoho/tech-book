// 홈의 "직접 해보는 글"에 올리는 글과, 데모에서 무엇을 확인할 수 있는지 적은 한 줄.
export const FEATURED_DEMO_POSTS = [
  {
    slug: "frontend-troubleshooting/cloud-coverage-fbm-distribution",
    prompt: "덮임 값을 움직여 노이즈 문턱에 따라 하늘이 얼마나 덮이는지 봅니다.",
  },
  {
    slug: "svg-editor/svg-pointer-coordinate-transform",
    prompt: "포인터를 움직여 좌표 계산 세 가지가 몇 픽셀씩 어긋나는지 비교합니다.",
  },
  {
    slug: "svg-editor/three-js-line-basic-meterial",
    prompt: "상자를 돌려 보며 뒤쪽 모서리만 점선으로 남는 설정을 찾습니다.",
  },
  {
    slug: "svg-editor/svg-resize-handle-constraint",
    prompt: "핸들을 고정점 너머로 끌어 도형이 밀리거나 비율이 깨지는 순간을 봅니다.",
  },
  {
    slug: "frontend-troubleshooting/korean-money-regex",
    prompt: "금액이 든 문장을 넣고 세 정규식이 어디까지 잡는지 비교합니다.",
  },
  {
    slug: "web-performance/http-cache-basics",
    prompt: "캐시 헤더와 날짜를 바꿔 배포 뒤 옛 파일을 보게 되는 조건을 확인합니다.",
  },
] as const;
