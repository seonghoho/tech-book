import Link from "next/link";
import { formatDotDate } from "@/lib/formatDate";
import type { PostMeta } from "@/types/post";

type ProjectPostListProps = {
  posts: PostMeta[];
};

export default function ProjectPostList({ posts }: ProjectPostListProps) {
  return (
    <ul className="border-t border-[color:var(--color-border)]">
      {posts.map((post) => (
        <li key={post.slug} className="border-b border-[color:var(--color-border)]">
          <Link
            href={`/posts/${post.slug}`}
            className="flex items-baseline justify-between gap-4 py-3 text-[15px] text-[color:var(--color-text-primary)] transition-colors duration-200 ease-out hover:text-[color:var(--color-accent)]"
          >
            <span className="[word-break:keep-all]">{post.title}</span>
            <time
              dateTime={post.date}
              className="shrink-0 text-xs tabular-nums text-[color:var(--color-text-muted)]"
            >
              {formatDotDate(post.date)}
            </time>
          </Link>
        </li>
      ))}
    </ul>
  );
}
