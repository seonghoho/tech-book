"use client";

import { useRef, useState, type PointerEvent } from "react";
import DemoFrame, { Choice, DemoButton } from "./DemoFrame";
import { clamp, toSvgPoint } from "./svgPoint";

type Order = "drag-first" | "select-first";
type Shape = { id: string; x: number; y: number };

const VIEW = { width: 400, height: 180 };
const SIZE = 56;
const INITIAL: Shape[] = [
  { id: "A", x: 70, y: 62 },
  { id: "B", x: 250, y: 62 },
];

const ORDERS = [
  { value: "drag-first", label: "드래그 세션 먼저" },
  { value: "select-first", label: "선택 먼저" },
] as const;

export default function DragTargetOrderDemo() {
  const svgRef = useRef<SVGSVGElement>(null);
  const session = useRef<{ targetId: string; last: { x: number; y: number } } | null>(null);
  const [order, setOrder] = useState<Order>("drag-first");
  const [shapes, setShapes] = useState(INITIAL);
  const [selectedId, setSelectedId] = useState("A");
  const [log, setLog] = useState("");

  const reset = () => {
    session.current = null;
    setShapes(INITIAL);
    setSelectedId("A");
    setLog("");
  };

  const handleDown = (event: PointerEvent<SVGGElement>, shapeId: string) => {
    const point = svgRef.current && toSvgPoint(svgRef.current, event.clientX, event.clientY);
    if (!point) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    // drag-first: 세션을 만들 때 아직 이전 선택이 남아 있다.
    const targetId = order === "drag-first" ? selectedId : shapeId;
    session.current = { targetId, last: point };
    setSelectedId(shapeId);
    setLog(`누른 도형 ${shapeId} · 드래그 세션의 대상 ${targetId}`);
  };

  const handleMove = (event: PointerEvent<SVGGElement>) => {
    const current = session.current;
    const point = svgRef.current && toSvgPoint(svgRef.current, event.clientX, event.clientY);
    if (!current || !point) return;
    const dx = point.x - current.last.x;
    const dy = point.y - current.last.y;
    current.last = point;
    setShapes((prev) =>
      prev.map((shape) =>
        shape.id === current.targetId
          ? {
              ...shape,
              x: clamp(shape.x + dx, 0, VIEW.width - SIZE),
              y: clamp(shape.y + dy, 0, VIEW.height - SIZE),
            }
          : shape,
      ),
    );
  };

  const end = () => {
    session.current = null;
  };

  return (
    <DemoFrame
      title="선택되지 않은 도형을 바로 끌기"
      hint="A가 선택된 상태입니다. B를 바로 끌어 보세요."
      controls={
        <>
          <Choice
            label="pointerdown 처리 순서"
            value={order}
            options={ORDERS}
            onChange={(next) => {
              setOrder(next);
              reset();
            }}
          />
          <DemoButton onClick={reset}>처음으로</DemoButton>
        </>
      }
      result={log || "아직 누른 도형이 없습니다."}
    >
      <svg
        ref={svgRef}
        viewBox={`0 0 ${VIEW.width} ${VIEW.height}`}
        className="demo-surface w-full"
        role="group"
        aria-label="도형 두 개가 있는 판"
      >
        {shapes.map((shape) => (
          <g
            key={shape.id}
            className="cursor-grab touch-none select-none"
            onPointerDown={(event) => handleDown(event, shape.id)}
            onPointerMove={handleMove}
            onPointerUp={end}
            onPointerCancel={end}
          >
            <rect
              x={shape.x}
              y={shape.y}
              width={SIZE}
              height={SIZE}
              rx={4}
              fill="var(--color-accent-soft)"
              stroke={
                shape.id === selectedId ? "var(--color-accent)" : "var(--color-border-strong)"
              }
              strokeWidth={shape.id === selectedId ? 3 : 1.5}
            />
            <text
              x={shape.x + SIZE / 2}
              y={shape.y + SIZE / 2 + 6}
              textAnchor="middle"
              fontSize={18}
              fontWeight={600}
              fill="var(--color-text-primary)"
            >
              {shape.id}
            </text>
          </g>
        ))}
      </svg>
    </DemoFrame>
  );
}
