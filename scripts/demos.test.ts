import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";
import { findMoneyFirst, findMoneyJoined, findMoneyNested } from "../src/lib/demos/money.ts";
import { safeReturnPathAfter, safeReturnPathBefore } from "../src/lib/demos/returnPath.ts";
import { inspectId } from "../src/lib/demos/snowflake.ts";
import { kstInstant, seoulDay, utcSliceDay } from "../src/lib/demos/kstDate.ts";
import { decideCache } from "../src/lib/demos/httpCache.ts";
import {
  applyAspectRatio,
  applyMinSize,
  applyMinSizeKeepingRatio,
  createBoxFromPoints,
  resizeNaive,
} from "../src/lib/demos/resize.ts";
import { cloudThreshold, coveredFraction } from "../src/lib/demos/clouds.ts";
import { FEATURED_DEMO_POSTS } from "../src/lib/demos/featured.ts";
import { DEMO_IDS } from "../src/lib/demos/ids.ts";

const values = (find: typeof findMoneyFirst, text: string) => find(text).map((m) => m.value);

describe("money demo", () => {
  it("matches the comparison table in the post", () => {
    const rows: [string, number[], number[], number[]][] = [
      ["월 36만 9천 원 지급", [9_000], [369_000], [369_000]],
      ["1억 2,000만 원 지원", [20_000_000], [120_000_000], [120_000_000]],
      ["3만5천원", [5_000], [35_000], [35_000]],
      ["최대 300만 원", [3_000_000], [3_000_000], [3_000_000]],
      ["295,200원", [295_200], [295_200], [295_200]],
      ["1.5만 원", [15_000], [15_000], [15_000]],
      ["12만원씩 3회", [120_000], [120_000], [120_000]],
      ["3천만 원 대출", [], [], [30_000_000]],
      ["2천5백만 원", [], [], [25_000_000]],
      ["1억 2천5백만 원", [], [], [125_000_000]],
    ];
    for (const [text, first, joined, nested] of rows) {
      assert.deepEqual(values(findMoneyFirst, text), first, text);
      assert.deepEqual(values(findMoneyJoined, text), joined, text);
      assert.deepEqual(values(findMoneyNested, text), nested, text);
    }
  });

  it("does not merge separate amounts or plain numbers", () => {
    assert.deepEqual(values(findMoneyNested, "3회 5만 원, 10월 3천만 원"), [50_000, 30_000_000]);
    assert.deepEqual(values(findMoneyNested, "2026년 300명"), []);
  });
});

describe("return path demo", () => {
  it("lets dot segments through before the fix and blocks them after", () => {
    for (const value of ["/stocks/../login", "/./login", "/x/%2e%2e/api/v1", "/stocks/../../api"]) {
      assert.equal(safeReturnPathBefore(value), value);
      assert.equal(safeReturnPathAfter(value), "/");
    }
    assert.equal(safeReturnPathAfter("/jobs/../stocks?q=한복"), "/jobs/../stocks?q=한복");
    assert.equal(safeReturnPathAfter("//evil.test"), "/");
  });
});

describe("snowflake demo", () => {
  it("shows precision loss and collisions", () => {
    const result = inspectId("751234567890123456");
    assert.equal(result?.display, "751234567890123500");
    assert.equal(result?.safe, false);
    assert.ok((result?.collisions ?? 0) > 0);
    assert.equal(inspectId("9007199254740991")?.roundTrips, true);
    assert.equal(inspectId("abc"), null);
  });
});

describe("kst date demo", () => {
  it("differs only before 9am", () => {
    const early = kstInstant("2026-10-12", 8 * 60 + 30);
    assert.equal(utcSliceDay(early), "2026-10-11");
    assert.equal(seoulDay(early), "2026-10-12");
    assert.equal(utcSliceDay(kstInstant("2026-10-12", 9 * 60)), "2026-10-12");
  });
});

describe("http cache demo", () => {
  it("keeps a stale file under heuristic freshness", () => {
    const base = { lastModifiedDays: 92, storedDays: 3, changed: true };
    assert.deepEqual(decideCache({ ...base, policy: "none" }).outcome, "cache");
    assert.equal(decideCache({ ...base, policy: "none" }).stale, true);
    assert.equal(decideCache({ ...base, policy: "no-cache" }).outcome, "200");
    assert.equal(decideCache({ ...base, policy: "no-cache", changed: false }).outcome, "304");
    assert.equal(decideCache({ ...base, policy: "no-store", changed: false }).outcome, "200");
  });
});

describe("resize demo", () => {
  const anchor = { x: 200, y: 150 };

  it("naive resize pushes the anchor when the handle crosses it", () => {
    const box = resizeNaive(anchor, { x: 230, y: 170 }, 24);
    assert.notEqual(box.x + box.width, anchor.x);
  });

  it("clamping width and height separately breaks the locked ratio", () => {
    const moving = { x: 190, y: 146 };
    const ratio = 2;
    const locked = applyAspectRatio(createBoxFromPoints(anchor, moving), anchor, moving, ratio);
    const clamped = applyMinSize(locked, anchor, moving, 24);
    assert.equal(clamped.width / clamped.height, 1);

    const kept = applyMinSizeKeepingRatio(anchor, moving, ratio, 24);
    assert.equal(kept.width / kept.height, ratio);
    assert.ok(kept.width >= 24 && kept.height >= 24);
    assert.equal(kept.x + kept.width, anchor.x);
  });

  it("keeps the ratio when the size is zero", () => {
    const kept = applyMinSizeKeepingRatio(anchor, anchor, 1.5, 24);
    assert.equal(kept.width / kept.height, 1.5);
  });
});

describe("cloud coverage demo", () => {
  const percent = (value: number) => Number((value * 100).toFixed(1));

  it("matches the before and after table in the post", () => {
    const table = [0.2, 0.38, 0.5, 0.7].map((coverage) => [
      percent(coveredFraction("naive", coverage)),
      percent(coveredFraction("quantile", coverage)),
    ]);
    assert.deepEqual(table, [
      [0, 25.4],
      [3, 42],
      [16.8, 52],
      [58, 68.6],
    ]);
    assert.equal(percent(coveredFraction("quantile", 0.32)), 36.7);
  });

  it("puts the thresholds where the post says", () => {
    assert.equal(cloudThreshold("naive", 0.38).toFixed(2), "0.76");
    assert.equal(cloudThreshold("quantile", 0.38).toFixed(2), "0.54");
  });
});

describe("demo blocks in posts", () => {
  it("home only features posts that contain a demo", () => {
    for (const { slug } of FEATURED_DEMO_POSTS) {
      const file = path.join(process.cwd(), "src/content/posts", `${slug}.md`);
      assert.match(fs.readFileSync(file, "utf8"), /^```demo$/m, slug);
    }
  });

  it("only reference registered demos", () => {
    const root = path.join(process.cwd(), "src/content/posts");
    const used = new Set<string>();
    for (const file of fs.readdirSync(root, { recursive: true, encoding: "utf8" })) {
      if (!file.endsWith(".md")) continue;
      const markdown = fs.readFileSync(path.join(root, file), "utf8");
      for (const match of markdown.matchAll(/^```demo\n([\s\S]*?)\n```$/gm)) {
        const id = match[1].trim();
        assert.ok((DEMO_IDS as readonly string[]).includes(id), `${file}: ${id}`);
        used.add(id);
      }
    }
    assert.deepEqual([...used].sort(), [...DEMO_IDS].sort());
  });
});
