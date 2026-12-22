"use client";

import { useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import {
  applyAspectRatio,
  applyMinSize,
  applyMinSizeKeepingRatio,
  createBoxFromPoints,
  resizeNaive,
  type Point,
} from "@/lib/demos/resize";
import DemoFrame, { Choice, Toggle } from "./DemoFrame";
import { clamp, toSvgPoint } from "./svgPoint";

const VIEW = { width: 400, height: 240 };
const ANCHOR: Point = { x: 260, y: 160 };
const START: Point = { x: 140, y: 80 };
const RATIO = (ANCHOR.x - START.x) / (ANCHOR.y - START.y);
const MIN_SIZE = 40;

type Mode = "naive" | "anchor" | "uniform";

const MODES = [
  { value: "naive", label: "크기만 제한" },
  { value: "anchor", label: "고정점 기준" },
  { value: "uniform", label: "고정점 + 같은 배율" },
] as const;

function resize(mode: Mode, moving: Point, lockRatio: boolean) {
  if (mode === "naive") return resizeNaive(ANCHOR, moving, MIN_SIZE);
  if (lockRatio && mode === "uniform") {
    return applyMinSizeKeepingRatio(ANCHOR, moving, RATIO, MIN_SIZE);
  }
  const raw = createBoxFromPoints(ANCHOR, moving);
  const box = lockRatio ? applyAspectRatio(raw, ANCHOR, moving, RATIO) : raw;
  return applyMinSize(box, ANCHOR, moving, MIN_SIZE);
}

export default function ResizeHandleDemo() {
  const svgRef = useRef<SVGSVGElement>(null);
  const [mode, setMode] = useState<Mode>("naive");
  const [lockRatio, setLockRatio] = useState(false);
  const [moving, setMoving] = useState<Point>(START);
  const [dragging, setDragging] = useState(false);

  const box = resize(mode, moving, lockRatio);
  const anchorHeld =
    [box.x, box.x + box.width].includes(ANCHOR.x) && [box.y, box.y + box.height].includes(ANCHOR.y);
  const ratioKept = Math.abs(box.width / box.height - RATIO) < 0.01;

  const move = (next: Point) =>
    setMoving({ x: clamp(next.x, 0, VIEW.width), y: clamp(next.y, 0, VIEW.height) });

  const handleMove = (event: PointerEvent<SVGCircleElement>) => {
    if (!dragging || !svgRef.current) return;
    const point = toSvgPoint(svgRef.current, event.clientX, event.clientY);
    if (point) move(point);
  };

  const handleKey = (event: KeyboardEvent) => {
    const step: Record<string, Point> = {
      ArrowLeft: { x: -10, y: 0 },
      ArrowRight: { x: 10, y: 0 },
      ArrowUp: { x: 0, y: -10 },
      ArrowDown: { x: 0, y: 10 },
    };
    const delta = step[event.key];
    if (!delta) return;
    event.preventDefault();
    move({ x: moving.x + delta.x, y: moving.y + delta.y });
  };

  return (
    <DemoFrame
      title="왼쪽 위 핸들을 고정점 너머로 끌기"
      hint="초록 핸들을 까만 고정점 가까이, 또 그 너머로 끌어 보세요. 핸들을 선택하고 방향키로도 움직일 수 있습니다."
      controls={
        <>
          <Choice label="리사이즈 계산 방식" value={mode} options={MODES} onChange={setMode} />
          <Toggle label="비율 고정 (3:2)" checked={lockRatio} onChange={setLockRatio} />
        </>
      }
      result={
        <>
          크기 {box.width.toFixed(0)} × {box.height.toFixed(0)}, 최소 {MIN_SIZE}. 고정점은{" "}
          <strong className={anchorHeld ? "text-[color:var(--color-accent)]" : "demo-bad"}>
            {anchorHeld ? "제자리에 있습니다" : "밀려났습니다"}
          </strong>
          {lockRatio && mode !== "naive" ? (
            <>
              . 비율은{" "}
              <strong className={ratioKept ? "text-[color:var(--color-accent)]" : "demo-bad"}>
                {ratioKept ? "유지됩니다" : `깨졌습니다 (${(box.width / box.height).toFixed(2)}:1)`}
              </strong>
            </>
          ) : null}
          .
        </>
      }
    >
      <svg
        ref={svgRef}
        viewBox={`0 0 ${VIEW.width} ${VIEW.height}`}
        className="demo-surface w-full"
        role="group"
        aria-label="리사이즈 판"
      >
        <rect
          x={box.x}
          y={box.y}
          width={box.width}
          height={box.height}
          fill="var(--color-accent-soft)"
          stroke="var(--color-accent)"
          strokeWidth={2}
        />
        <circle cx={ANCHOR.x} cy={ANCHOR.y} r={5} fill="var(--color-text-primary)" />
        <circle
          cx={moving.x}
          cy={moving.y}
          r={11}
          fill="var(--color-accent)"
          stroke="var(--color-surface)"
          strokeWidth={3}
          tabIndex={0}
          role="button"
          aria-label="왼쪽 위 리사이즈 핸들"
          className="cursor-grab touch-none outline-none focus-visible:stroke-[color:var(--color-text-primary)]"
          onKeyDown={handleKey}
          onPointerDown={(event) => {
            event.currentTarget.setPointerCapture(event.pointerId);
            setDragging(true);
          }}
          onPointerMove={handleMove}
          onPointerUp={() => setDragging(false)}
          onPointerCancel={() => setDragging(false)}
        />
      </svg>
    </DemoFrame>
  );
}
