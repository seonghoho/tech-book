// 글 web-performance/http-cache-basics 의 판단 순서(신선도 → 재검증)를 코드로 옮겼다.
export type CachePolicy = "none" | "no-cache" | "no-store" | "max-age" | "immutable";

export type CacheInput = {
  policy: CachePolicy;
  /** 응답을 받았을 때 Last-Modified가 며칠 전이었는지 */
  lastModifiedDays: number;
  /** 응답을 받은 뒤 지난 날수 */
  storedDays: number;
  /** 그 사이 서버의 파일이 바뀌었는지 */
  changed: boolean;
};

export const POLICY_HEADER: Record<CachePolicy, string> = {
  none: "(Cache-Control 없음)",
  "no-cache": "Cache-Control: no-cache",
  "no-store": "Cache-Control: no-store",
  "max-age": "Cache-Control: max-age=86400",
  immutable: "Cache-Control: public, max-age=31536000, immutable",
};

export function freshnessDays({ policy, lastModifiedDays }: CacheInput) {
  switch (policy) {
    case "none":
      return lastModifiedDays * 0.1;
    case "max-age":
      return 1;
    case "immutable":
      return 365;
    default:
      return 0;
  }
}

export function decideCache(input: CacheInput) {
  const fresh = freshnessDays(input);
  if (input.policy === "no-store") {
    return { fresh, outcome: "200" as const, stale: false };
  }
  if (input.storedDays < fresh) {
    return { fresh, outcome: "cache" as const, stale: input.changed };
  }
  return { fresh, outcome: input.changed ? ("200" as const) : ("304" as const), stale: false };
}
