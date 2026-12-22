import type { Metadata } from "next";
import { buildBreadcrumbJsonLd, buildCollectionPageJsonLd, buildPageMetadata } from "@/lib/seo";
import { getAllPosts } from "@/lib/getAllPosts";
import { categoryDescriptions, categoryMap } from "@/lib/categoryMap";
import { filterIndexablePosts, getIndexableCategories } from "@/lib/contentVisibility";
import { notFound } from "next/navigation";
import CategoryTabs, { type CategoryTab } from "@/components/posts/CategoryTabs";
import PostListItem from "@/components/posts/PostListItem";

// ISR: 카테고리별 목록은 정적 생성 + 주기적 재검증.
// force-static에서는 searchParams가 항상 비어 ?page=2가 1페이지로 렌더링된다. 나누지 않고 모두 보여 준다.
export const dynamic = "force-static";
export const revalidate = 300;

interface PageProps {
  params: Promise<{ category: string }>;
}

export function generateStaticParams() {
  const categories = new Set(
    filterIndexablePosts(getAllPosts("posts")).flatMap((post) =>
      post.category ? [post.category] : [],
    ),
  );
  return Array.from(categories).map((category) => ({ category }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { category } = await params;
  const label = categoryMap[category] ?? category;
  return buildPageMetadata({
    title: `${label} 글 모음`,
    description: categoryDescriptions[category] ?? `${label} 글 모음입니다.`,
    path: `/categories/${category}`,
    robots: getIndexableCategories(getAllPosts("posts")).includes(category)
      ? undefined
      : { index: false, follow: true },
  });
}

export default async function CategoryPage({ params }: PageProps) {
  const { category } = await params;
  const allPosts = filterIndexablePosts(getAllPosts("posts"));
  const posts = allPosts
    .filter((post) => post.category === category)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  // 글이 없는 카테고리는 빈 목록(200) 대신 404로 응답한다.
  if (posts.length === 0) notFound();

  const label = categoryMap[category] ?? category;

  const counts = new Map<string, number>();
  for (const post of allPosts) {
    if (post.category) counts.set(post.category, (counts.get(post.category) ?? 0) + 1);
  }
  const tabs: CategoryTab[] = [
    { value: "", label: "전체", count: allPosts.length, href: "/posts" },
    ...[...counts.entries()]
      .sort((a, b) => b[1] - a[1])
      .map(([value, count]) => ({
        value,
        label: categoryMap[value] ?? value,
        count,
        href: `/categories/${value}`,
      })),
  ];

  const breadcrumbJsonLd = buildBreadcrumbJsonLd({
    items: [
      { name: "홈", item: "/" },
      { name: "글", item: "/posts" },
      { name: label, item: `/categories/${category}` },
    ],
  });

  const description = categoryDescriptions[category];
  const collectionJsonLd = buildCollectionPageJsonLd({
    name: label,
    description: description ?? `${label} 글 모음입니다.`,
    path: `/categories/${category}`,
    items: posts.map((post) => ({ name: post.title, path: `/posts/${post.slug}` })),
  });

  return (
    <div className="page-shell">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([breadcrumbJsonLd, collectionJsonLd]),
        }}
      />
      <div className="mx-auto max-w-[820px]">
        <div className="flex items-baseline gap-2">
          <h1 className="text-2xl font-bold tracking-[-0.02em] text-[color:var(--color-text-primary)]">
            {label}
          </h1>
          <span className="text-[15px] font-medium tabular-nums text-[color:var(--color-text-muted)]">
            {posts.length}편
          </span>
        </div>

        {description ? (
          <p className="mt-3 text-[15px] leading-7 text-[color:var(--color-text-secondary)] [text-wrap:pretty] [word-break:keep-all]">
            {description}
          </p>
        ) : null}

        <CategoryTabs tabs={tabs} activeValue={category} />

        <ol className="mt-3.5 border-t border-[color:var(--color-border)]">
          {posts.map((post) => (
            <PostListItem key={post.slug} post={post} />
          ))}
        </ol>
      </div>
    </div>
  );
}
