import { filterIndexablePosts } from "./contentVisibility.ts";
import type { PostMeta } from "@/types/post";

// 프로젝트를 관련 글. 실제로 그 프로젝트에서 나온 글만 적는다(소재가 비슷한 것만으로는 넣지 않는다).
// 글 상세의 "함께 읽을 글"과 프로젝트 상세의 "관련 글"이 모두 이 표를 쓴다.
const PROJECT_POST_SLUGS: Record<string, string[]> = {
  "invite-3d": ["web-performance/three-js-duplicate-shader-programs"],
  "view-racer": ["frontend-troubleshooting/cloud-coverage-fbm-distribution"],
  passedu: ["ai-workflow/answer-length-cue"],
  "receipt-photobooth": [
    "frontend-troubleshooting/compose-hangul-jamo-split",
    "backend-serverless/r2-if-none-match-idempotency",
  ],
};

// 카테고리의 글이 모두 한 프로젝트에서 나온 경우
const PROJECT_POST_CATEGORIES: Record<string, string> = {
  mathcanvas: "svg-editor",
};

export const linkedPostSlugs = Object.values(PROJECT_POST_SLUGS).flat();
export const linkedProjectSlugs = [
  ...Object.keys(PROJECT_POST_SLUGS),
  ...Object.keys(PROJECT_POST_CATEGORIES),
];

export function getProjectSlugForPost(postSlug: string) {
  const category = postSlug.split("/")[0];
  return linkedProjectSlugs.find(
    (project) =>
      PROJECT_POST_SLUGS[project]?.includes(postSlug) ||
      PROJECT_POST_CATEGORIES[project] === category,
  );
}

/** 공개된 글만 받은 순서대로 고른다. 초안, 예약 글, 색인하지 않는 글은 나오지 않는다. */
export function filterPostsForProject<T extends Pick<PostMeta, "slug">>(
  projectSlug: string,
  posts: T[],
) {
  return filterIndexablePosts(posts).filter(
    (post) => getProjectSlugForPost(post.slug) === projectSlug,
  );
}
