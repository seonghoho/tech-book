import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import {
  filterPostsForProject,
  getProjectSlugForPost,
  linkedPostSlugs,
  linkedProjectSlugs,
} from "../src/lib/projectPosts.ts";

test("연결한 글 파일이 모두 있다", () => {
  for (const slug of linkedPostSlugs) {
    assert.ok(fs.existsSync(`src/content/posts/${slug}.md`), slug);
  }
});

test("연결한 프로젝트가 모두 있다", () => {
  const source = ["src/lib/appsData.ts", "src/lib/aboutData.ts"]
    .map((file) => fs.readFileSync(file, "utf8"))
    .join("\n");
  for (const slug of linkedProjectSlugs) {
    assert.ok(source.includes(`slug: "${slug}"`), slug);
  }
});

test("글에서 프로젝트를, 프로젝트에서 글을 찾는다", () => {
  const cloud = "frontend-troubleshooting/cloud-coverage-fbm-distribution";
  const posts = [{ slug: cloud }, { slug: "svg-editor/use-line" }, { slug: "app-link/other" }];
  assert.equal(getProjectSlugForPost(cloud), "view-racer");
  assert.equal(getProjectSlugForPost("app-link/other"), undefined);
  assert.deepEqual(filterPostsForProject("view-racer", posts), [{ slug: cloud }]);
  assert.deepEqual(filterPostsForProject("mathcanvas", posts), [{ slug: "svg-editor/use-line" }]);
  assert.deepEqual(filterPostsForProject("hankan", posts), []);
});
