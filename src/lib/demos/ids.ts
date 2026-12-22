// 글 본문의 ```demo 블록에 쓸 수 있는 이름. 컴포넌트 연결은 components/demos/PostDemo.tsx 에 있다.
export const DEMO_IDS = [
  "svg-coordinates",
  "resize-handle",
  "undo-history",
  "drag-target-order",
  "hidden-edges",
  "raycast-hit-area",
  "camera-top-view",
  "money-regex",
  "snowflake-id",
  "kst-today",
  "return-path",
  "http-cache",
  "cloud-coverage",
] as const;

export type DemoId = (typeof DEMO_IDS)[number];

export function isDemoId(value: string): value is DemoId {
  return (DEMO_IDS as readonly string[]).includes(value);
}
