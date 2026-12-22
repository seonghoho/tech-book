"use client";

import { useRef, useState, type PointerEvent } from "react";
import DemoFrame, { Choice, DemoButton } from "./DemoFrame";
import { clamp, toSvgPoint } from "./svgPoint";

type Mode = "every-move" | "on-release" | "shared";
type Position = { x: number; y: number };
type HistoryState = { shape: Position; undo: Position[]; redo: Position[] };

const VIEW = { width: 400, height: 180 };
const SIZE = 48;
const INITIAL: Position = { x: 40, y: 66 };

const MODES = [
  { value: "every-move", label: "움직일 때마다 저장" },
  { value: "on-release", label: "놓을 때 한 번 저장" },
  { value: "shared", label: "객체 참조를 저장" },
] as const;

const createState = (): HistoryState => ({ shape: { ...INITIAL }, undo: [], redo: [] });

export default function UndoHistoryDemo() {
  const svgRef = useRef<SVGSVGElement>(null);
  const drag = useRef<{ offset: Position; before: Position } | null>(null);
  const [mode, setMode] = useState<Mode>("every-move");
  const [state, setState] = useState<HistoryState>(createState);

  const handleDown = (event: PointerEvent<SVGRectElement>) => {
    const point = svgRef.current && toSvgPoint(svgRef.current, event.clientX, event.clientY);
    if (!point) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = {
      offset: { x: point.x - state.shape.x, y: point.y - state.shape.y },
      before: { ...state.shape },
    };
  };

  const handleMove = (event: PointerEvent<SVGRectElement>) => {
    const session = drag.current;
    const point = svgRef.current && toSvgPoint(svgRef.current, event.clientX, event.clientY);
    if (!session || !point) return;
    const next = {
      x: clamp(point.x - session.offset.x, 0, VIEW.width - SIZE),
      y: clamp(point.y - session.offset.y, 0, VIEW.height - SIZE),
    };
    setState((prev) =>
      mode === "every-move"
        ? { shape: next, undo: [...prev.undo, prev.shape], redo: [] }
        : { ...prev, shape: next },
    );
  };

  const handleUp = () => {
    const session = drag.current;
    drag.current = null;
    if (!session || mode === "every-move") return;
    setState((prev) => {
      const moved = prev.shape.x !== session.before.x || prev.shape.y !== session.before.y;
      if (!moved) return prev;
      // 참조를 저장하면 도형을 고칠 때 과거 기록도 같이 바뀐다. 모든 기록이 지금 도형을 가리키게 해 그 결과를 재현한다.
      if (mode === "shared") {
        return { ...prev, undo: [...prev.undo, prev.shape].map(() => prev.shape), redo: [] };
      }
      return { ...prev, undo: [...prev.undo, session.before], redo: [] };
    });
  };

  const undo = () =>
    setState((prev) => {
      const last = prev.undo.at(-1);
      if (!last) return prev;
      return { shape: last, undo: prev.undo.slice(0, -1), redo: [...prev.redo, prev.shape] };
    });

  const redo = () =>
    setState((prev) => {
      const next = prev.redo.at(-1);
      if (!next) return prev;
      return { shape: next, undo: [...prev.undo, prev.shape], redo: prev.redo.slice(0, -1) };
    });

  return (
    <DemoFrame
      title="드래그 한 번에 undo를 몇 번 눌러야 할까"
      hint="네모를 한 번 끌었다 놓은 뒤 undo를 눌러 보세요. 저장 방식마다 되돌아가는 정도가 다릅니다."
      controls={
        <Choice
          label="히스토리 저장 방식"
          value={mode}
          options={MODES}
          onChange={(next) => {
            setMode(next);
            setState(createState());
          }}
        />
      }
      result={
        <div className="flex flex-wrap items-center gap-3">
          <DemoButton onClick={undo} disabled={!state.undo.length}>
            undo
          </DemoButton>
          <DemoButton onClick={redo} disabled={!state.redo.length}>
            redo
          </DemoButton>
          <span className="tabular-nums">
            undo 스택 {state.undo.length}개 · redo 스택 {state.redo.length}개 · 위치 (
            {state.shape.x.toFixed(0)}, {state.shape.y.toFixed(0)})
          </span>
        </div>
      }
    >
      <svg
        ref={svgRef}
        viewBox={`0 0 ${VIEW.width} ${VIEW.height}`}
        className="demo-surface w-full"
        role="group"
        aria-label="도형을 끌어 옮기는 판"
      >
        <rect
          x={INITIAL.x}
          y={INITIAL.y}
          width={SIZE}
          height={SIZE}
          fill="none"
          stroke="var(--color-border-strong)"
          strokeDasharray="4 4"
        />
        <rect
          x={state.shape.x}
          y={state.shape.y}
          width={SIZE}
          height={SIZE}
          rx={4}
          fill="var(--color-accent)"
          className="cursor-grab touch-none"
          onPointerDown={handleDown}
          onPointerMove={handleMove}
          onPointerUp={handleUp}
          onPointerCancel={handleUp}
        />
      </svg>
    </DemoFrame>
  );
}
