"use client";

import { useRef, useState, type PointerEvent } from "react";
import DemoFrame, { Choice } from "./DemoFrame";
import { toSvgPoint } from "./svgPoint";

const VIEW = { width: 400, height: 200 };

type Method = "rect" | "ratio" | "ctm";

const METHODS = [
  { value: "rect", label: "rect만 빼기" },
  { value: "ratio", label: "viewBox 비율 곱하기" },
  { value: "ctm", label: "getScreenCTM 역행렬" },
] as const;

function convert(svg: SVGSVGElement, method: Method, clientX: number, clientY: number) {
  if (method === "ctm") return toSvgPoint(svg, clientX, clientY);
  const rect = svg.getBoundingClientRect();
  const x = clientX - rect.left;
  const y = clientY - rect.top;
  if (method === "rect") return { x, y };
  return { x: (x * VIEW.width) / rect.width, y: (y * VIEW.height) / rect.height };
}

export default function SvgCoordinatesDemo() {
  const svgRef = useRef<SVGSVGElement>(null);
  const [method, setMethod] = useState<Method>("rect");
  const [client, setClient] = useState<{ x: number; y: number } | null>(null);
  const [result, setResult] = useState<{
    dot: { x: number; y: number };
    error: number;
  } | null>(null);

  const measure = (nextMethod: Method, x: number, y: number) => {
    const svg = svgRef.current;
    const ctm = svg?.getScreenCTM();
    if (!svg || !ctm) return;
    const dot = convert(svg, nextMethod, x, y);
    if (!dot) return;
    // 계산한 점이 실제로 화면 어디에 그려지는지 되돌려 포인터와의 거리를 잰다.
    const drawn = new DOMPoint(dot.x, dot.y).matrixTransform(ctm);
    setResult({ dot, error: Math.hypot(drawn.x - x, drawn.y - y) });
  };

  const handleMove = (event: PointerEvent<SVGSVGElement>) => {
    setClient({ x: event.clientX, y: event.clientY });
    measure(method, event.clientX, event.clientY);
  };

  return (
    <DemoFrame
      title="포인터와 점이 얼마나 어긋날까"
      hint="아래 판 위에서 포인터를 움직이거나 눌러 보세요. 빨간 점이 각 방식으로 계산한 위치입니다."
      controls={
        <Choice
          label="좌표 변환 방식"
          value={method}
          options={METHODS}
          onChange={(next) => {
            setMethod(next);
            if (client) measure(next, client.x, client.y);
          }}
        />
      }
      result={
        result ? (
          <>
            계산한 SVG 좌표 ({result.dot.x.toFixed(1)}, {result.dot.y.toFixed(1)}), 화면에서
            포인터와{" "}
            <strong className="tabular-nums text-[color:var(--color-text-primary)]">
              {result.error.toFixed(1)}px
            </strong>{" "}
            떨어져 있습니다.
          </>
        ) : (
          <>
            이 SVG는 viewBox가 {VIEW.width}×{VIEW.height}이고 화면 비율과 달라 좌우나 위아래에
            여백이 생깁니다.
          </>
        )
      }
    >
      <svg
        ref={svgRef}
        viewBox={`0 0 ${VIEW.width} ${VIEW.height}`}
        onPointerMove={handleMove}
        onPointerDown={handleMove}
        className="demo-surface h-[320px] w-full cursor-crosshair"
        role="img"
        aria-label="좌표 변환을 시험하는 SVG 판"
      >
        <rect
          width={VIEW.width}
          height={VIEW.height}
          fill="var(--color-surface-tint)"
          stroke="var(--color-border-strong)"
          vectorEffect="non-scaling-stroke"
        />
        {[100, 200, 300].map((x) => (
          <line key={x} x1={x} x2={x} y1={0} y2={VIEW.height} stroke="var(--color-border)" />
        ))}
        <line x1={0} x2={VIEW.width} y1={100} y2={100} stroke="var(--color-border)" />
        {result ? (
          <circle cx={result.dot.x} cy={result.dot.y} r={6} className="demo-bad-fill" />
        ) : null}
      </svg>
    </DemoFrame>
  );
}
