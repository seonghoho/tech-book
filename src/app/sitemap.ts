import type { MetadataRoute } from "next";
import { aboutProjects } from "@/lib/aboutData";
import { absoluteUrl } from "@/lib/site";
import { getAllPosts } from "@/lib/getAllPosts";
import {
  filterIndexablePosts,
  getIndexableCategories,
  isIndexableProjectSlug,
} from "@/lib/contentVisibility";
import type { PostMeta } from "@/types/post";

export const revalidate = 3600;

const getLastModified = (posts: PostMeta[]) =>
  new Date(Math.max(...posts.map((post) => new Date(post.updated ?? post.date).getTime())));

// noindex 페이지는 넣지 않는다. 수정일을 알 수 없는 페이지는 lastModified를 비운다.
export default function sitemap(): MetadataRoute.Sitemap {
  const posts = filterIndexablePosts(getAllPosts("posts"));
  const latest = getLastModified(posts);

  return [
    { url: absoluteUrl("/"), lastModified: latest },
    { url: absoluteUrl("/posts"), lastModified: latest },
    ...getIndexableCategories(posts).map((category) => ({
      url: absoluteUrl(`/categories/${category}`),
      lastModified: getLastModified(posts.filter((post) => post.category === category)),
    })),
    ...posts.map((post) => ({
      url: absoluteUrl(`/posts/${post.slug}`),
      lastModified: new Date(post.updated ?? post.date),
    })),
    { url: absoluteUrl("/about") },
    { url: absoluteUrl("/projects") },
    ...aboutProjects
      .filter((project) => isIndexableProjectSlug(project.slug))
      .map((project) => ({ url: absoluteUrl(`/projects/${project.slug}`) })),
    { url: absoluteUrl("/privacy") },
  ];
}
