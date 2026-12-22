// 책 요약(mordern-js-deep-dive)과 공식 문서를 옮긴 프로그램 사용법(work-editor)은
// 직접 겪은 기록이 아니라서 목록·sitemap·광고에서 뺀다. 주소는 noindex로 계속 열린다.
const NON_INDEXABLE_POST_CATEGORIES = new Set(["mordern-js-deep-dive", "work-editor"]);

export function getPostCategoryFromSlug(slug: string) {
  return slug.split("/")[0] ?? "";
}

export function isIndexablePostSlug(slug: string) {
  const category = getPostCategoryFromSlug(slug);
  return !NON_INDEXABLE_POST_CATEGORIES.has(category);
}

export function filterIndexablePosts<T extends { slug: string }>(posts: T[]) {
  return posts.filter((post) => isIndexablePostSlug(post.slug));
}

export function filterIndexablePostGroups<T extends { slug: string }>(groups: Record<string, T[]>) {
  return Object.fromEntries(
    Object.entries(groups)
      .map(([category, posts]) => [category, filterIndexablePosts(posts)] as const)
      .filter(([, posts]) => posts.length > 0),
  );
}

export function getPostRobots(slug: string) {
  return isIndexablePostSlug(slug)
    ? undefined
    : {
        index: false,
        follow: true,
      };
}

// 글이 이보다 적은 카테고리와 태그는 목록이 글 상세와 거의 같은 내용이 된다.
// 카테고리는 색인하지 않고, 태그는 글에서 링크하지 않는다.
export const MIN_LISTING_POSTS = 3;

function getListedKeys<T>(posts: T[], getKeys: (post: T) => string[]) {
  const counts = new Map<string, number>();
  for (const post of posts) {
    for (const key of new Set(getKeys(post))) counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  return [...counts].filter(([, count]) => count >= MIN_LISTING_POSTS).map(([key]) => key);
}

export function getIndexableCategories(posts: { slug: string }[]) {
  return getListedKeys(filterIndexablePosts(posts), (post) => [getPostCategoryFromSlug(post.slug)]);
}

export function getLinkableTags(posts: { slug: string; tags?: string[] }[]) {
  return getListedKeys(filterIndexablePosts(posts), (post) => post.tags ?? []);
}

// 프로젝트 상세는 대부분 소개 카드에 가까운 짧은 페이지라 관련 글이 충분한 것만 색인한다.
const INDEXABLE_PROJECT_SLUGS = new Set(["mathcanvas"]);

export function isIndexableProjectSlug(slug: string) {
  return INDEXABLE_PROJECT_SLUGS.has(slug);
}
