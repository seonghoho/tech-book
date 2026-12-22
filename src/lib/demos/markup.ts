import { visit } from "unist-util-visit";
import type { Node } from "unist";
import { isDemoId, type DemoId } from "./ids.ts";

type CodeNode = { type: string; lang?: string | null; value?: string };
type ParentNode = { children: unknown[] };

const DEMO_MARKER = /<div data-post-demo="([a-z0-9-]+)"><\/div>/g;

/** 마크다운의 ```demo 블록을 데모 자리 표시 div로 바꾼다. */
export const remarkPostDemos = () => (tree: Node) => {
  visit(tree, "code", (node: unknown, index: number | undefined, parent: unknown) => {
    const code = node as CodeNode;
    if (code.lang !== "demo" || index === undefined || !parent) return;
    const id = (code.value ?? "").trim();
    if (!isDemoId(id)) throw new Error(`Unknown demo in post: ${id}`);
    (parent as ParentNode).children[index] = {
      type: "paragraph",
      children: [],
      data: { hName: "div", hProperties: { dataPostDemo: id } },
    };
  });
};

export type PostSegment = { kind: "html"; html: string } | { kind: "demo"; id: DemoId };

/** 렌더링된 본문 HTML을 데모 자리에서 나눈다. 데모가 없으면 조각 하나로 돌려준다. */
export function splitPostHtml(html: string): PostSegment[] {
  const segments: PostSegment[] = [];
  let cursor = 0;
  for (const match of html.matchAll(DEMO_MARKER)) {
    if (!isDemoId(match[1])) continue;
    const before = html.slice(cursor, match.index);
    if (before.trim()) segments.push({ kind: "html", html: before });
    segments.push({ kind: "demo", id: match[1] });
    cursor = match.index + match[0].length;
  }
  const rest = html.slice(cursor);
  if (rest.trim() || !segments.length) segments.push({ kind: "html", html: rest });
  return segments;
}
