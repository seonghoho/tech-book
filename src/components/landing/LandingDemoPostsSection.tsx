import Link from "next/link";
import { FEATURED_DEMO_POSTS } from "@/lib/demos/featured";
import type { PostMeta } from "@/types/post";

type Props = {
  posts: PostMeta[];
};

export default function LandingDemoPostsSection({ posts }: Props) {
  const items = FEATURED_DEMO_POSTS.flatMap(({ slug, prompt }) => {
    const post = posts.find((candidate) => candidate.slug === slug);
    return post ? [{ post, prompt }] : [];
  });

  if (!items.length) return null;

  return (
    <section className="border-t border-[color:var(--color-border)] pt-10">
      <h2 className="text-xl font-bold tracking-[-0.02em] text-[color:var(--color-text-primary)]">
        직접 해보는 글
      </h2>
      <p className="mt-2 text-sm leading-6 text-[color:var(--color-text-secondary)] [word-break:keep-all]">
        글에서 다룬 버그와 해결 방법을 예제로 넣었습니다.
      </p>
      <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {items.map(({ post, prompt }) => (
          <li key={post.slug}>
            <Link
              href={`/posts/${post.slug}`}
              className="surface-subtle group flex h-full flex-col gap-2 px-5 py-4 transition-colors duration-200 ease-out hover:border-[color:var(--color-accent)]"
            >
              <h3 className="text-[15px] font-semibold leading-6 text-[color:var(--color-text-primary)] transition-colors duration-200 ease-out [word-break:keep-all] group-hover:text-[color:var(--color-accent)]">
                {post.title}
              </h3>
              <p className="text-sm leading-6 text-[color:var(--color-text-secondary)] [word-break:keep-all]">
                {prompt}
              </p>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
