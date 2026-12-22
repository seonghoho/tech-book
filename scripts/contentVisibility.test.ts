import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { isAdsenseEligiblePath } from "../src/lib/adsense.ts";
import {
  filterIndexablePosts,
  getIndexableCategories,
  getLinkableTags,
  isIndexablePostSlug,
  isIndexableProjectSlug,
} from "../src/lib/contentVisibility.ts";

describe("content visibility policy", () => {
  it("excludes summary-style Deep Dive posts from indexable publisher content", () => {
    assert.equal(isIndexablePostSlug("mordern-js-deep-dive/04"), false);
    assert.equal(isAdsenseEligiblePath("/posts/mordern-js-deep-dive/04"), false);
    assert.equal(isAdsenseEligiblePath("/posts/work-editor/upscayl"), false);
  });

  it("keeps original implementation notes eligible as publisher content", () => {
    assert.equal(isIndexablePostSlug("svg-editor/three-js-line-geometry-error"), true);
    assert.equal(isAdsenseEligiblePath("/posts/svg-editor/three-js-line-geometry-error"), true);
  });

  it("does not load AdSense on archive or utility pages", () => {
    assert.equal(isAdsenseEligiblePath("/posts"), false);
    assert.equal(isAdsenseEligiblePath("/projects"), false);
    assert.equal(isAdsenseEligiblePath("/search"), false);
    assert.equal(isAdsenseEligiblePath("/games"), false);
  });

  it("loads AdSense only on the home page and indexable post details", () => {
    assert.equal(isAdsenseEligiblePath("/"), true);
    assert.equal(isAdsenseEligiblePath("/about"), false);
    assert.equal(isAdsenseEligiblePath("/projects/mathcanvas"), false);
  });

  it("removes non-indexable posts from primary writing surfaces", () => {
    const posts = [
      { slug: "mordern-js-deep-dive/04", title: "04장 변수" },
      { slug: "svg-editor/three-js-line-geometry-error", title: "Three.js LineGeometry 문제 해결" },
    ];

    assert.deepEqual(filterIndexablePosts(posts), [posts[1]]);
  });

  it("indexes categories and links tags only when enough posts share them", () => {
    const posts = [
      { slug: "svg-editor/a", tags: ["SVG", "SVG", "Line"] },
      { slug: "svg-editor/b", tags: ["SVG"] },
      { slug: "svg-editor/c", tags: ["SVG"] },
      { slug: "app-link/a", tags: ["iOS", "Line"] },
      { slug: "mordern-js-deep-dive/1", tags: ["Line"] },
      { slug: "mordern-js-deep-dive/2", tags: [] },
      { slug: "mordern-js-deep-dive/3" },
    ];

    assert.deepEqual(getIndexableCategories(posts), ["svg-editor"]);
    assert.deepEqual(getLinkableTags(posts), ["SVG"]);
  });

  it("indexes only project details backed by enough writing", () => {
    assert.equal(isIndexableProjectSlug("mathcanvas"), true);
    assert.equal(isIndexableProjectSlug("green-putt"), false);
  });
});
