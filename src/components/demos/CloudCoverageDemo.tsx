"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  cloudAlpha,
  cloudThreshold,
  coveredFraction,
  fbm,
  type CloudMode,
} from "@/lib/demos/clouds";
import DemoFrame, { Choice, Range } from "./DemoFrame";

const WIDTH = 280;
const HEIGHT = 120;
const MAX_ELEVATION = 40;
const HALF_VIEW = 45;

// 노을 하늘: 지평선 쪽 색에서 위쪽 색으로 섞는다.
const HORIZON = [244, 190, 150];
const ZENITH = [86, 124, 176];
const CLOUD = [255, 240, 226];
const RIDGE = [62, 72, 92];

/** 능선 높이(도). 셰이더가 낮은 고도에서 투영을 제한해 구름이 세로로 늘어나는 구간을 가린다. */
const ridgeElevation = (column: number) =>
  8 + 1.2 * Math.sin(column * 0.045) + 0.6 * Math.sin(column * 0.13 + 1);

const BINS = 40;
const toRadians = (degrees: number) => (degrees * Math.PI) / 180;

function noiseHistogram() {
  const bins = new Array<number>(BINS).fill(0);
  for (let i = 0; i < 160; i += 1) {
    for (let j = 0; j < 160; j += 1) {
      bins[Math.min(BINS - 1, Math.floor(fbm(i * 0.731, j * 0.617) * BINS))] += 1;
    }
  }
  const max = Math.max(...bins);
  return bins.map((count) => count / max);
}

export default function CloudCoverageDemo() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [mode, setMode] = useState<CloudMode>("naive");
  const [percent, setPercent] = useState(38);
  const coverage = percent / 100;

  const histogram = useMemo(noiseHistogram, []);
  const covered = useMemo(() => coveredFraction(mode, coverage), [mode, coverage]);
  const threshold = cloudThreshold(mode, coverage);

  useEffect(() => {
    const context = canvasRef.current?.getContext("2d");
    if (!context) return;
    const image = context.createImageData(WIDTH, HEIGHT);
    for (let row = 0; row < HEIGHT; row += 1) {
      const elevation = toRadians(MAX_ELEVATION * (1 - row / HEIGHT));
      const height = Math.sin(elevation);
      const radius = Math.cos(elevation);
      const up = 1 - row / HEIGHT;
      for (let column = 0; column < WIDTH; column += 1) {
        const azimuth = toRadians(HALF_VIEW * ((2 * column) / WIDTH - 1));
        const alpha = cloudAlpha(
          mode,
          coverage,
          radius * Math.sin(azimuth),
          height,
          radius * Math.cos(azimuth),
        );
        const offset = (row * WIDTH + column) * 4;
        const behindRidge = up * MAX_ELEVATION < ridgeElevation(column);
        for (let channel = 0; channel < 3; channel += 1) {
          const sky = HORIZON[channel] + (ZENITH[channel] - HORIZON[channel]) * up;
          image.data[offset + channel] = behindRidge
            ? RIDGE[channel]
            : sky + (CLOUD[channel] - sky) * alpha;
        }
        image.data[offset + 3] = 255;
      }
    }
    context.putImageData(image, 0, 0);
  }, [mode, coverage]);

  return (
    <DemoFrame
      title="덮임 값과 실제로 덮인 하늘 비교하기"
      hint="두 방식을 바꾸고 덮임 값을 움직여 보세요."
      controls={
        <Choice
          label="문턱을 정하는 방식"
          value={mode}
          onChange={setMode}
          options={[
            { value: "naive", label: "1 - coverage" },
            { value: "quantile", label: "분위수" },
          ]}
        />
      }
      result={
        <>
          coverage {coverage.toFixed(2)}에서 하늘의 <strong>{(covered * 100).toFixed(1)}%</strong>가
          구름입니다.
        </>
      }
    >
      <canvas
        ref={canvasRef}
        width={WIDTH}
        height={HEIGHT}
        role="img"
        aria-label={`구름이 하늘의 ${(covered * 100).toFixed(0)}%를 덮은 노을 하늘`}
        className="demo-surface block w-full"
      />
      <div className="mt-3">
        <Range
          label="coverage"
          value={percent}
          min={10}
          max={90}
          display={coverage.toFixed(2)}
          onChange={setPercent}
        />
      </div>
      <svg
        viewBox="0 0 400 74"
        role="img"
        aria-label={`노이즈 값 분포와 문턱 ${threshold.toFixed(2)}`}
        className="mt-3 block w-full text-[color:var(--color-text-muted)]"
      >
        {histogram.map((value, index) => (
          <rect
            key={index}
            x={index * 10 + 1}
            y={70 - value * 62}
            width={8}
            height={value * 62}
            className={
              (index + 0.5) / BINS > threshold
                ? "fill-[color:var(--color-accent)]"
                : "fill-[color:var(--color-border-strong)]"
            }
          />
        ))}
        <line x1="0" x2="400" y1="70" y2="70" stroke="currentColor" />
        <line
          x1={threshold * 400}
          x2={threshold * 400}
          y1="4"
          y2="74"
          stroke="currentColor"
          strokeWidth="2"
          strokeDasharray="4 3"
        />
      </svg>
      <div className="mt-1 flex justify-between text-xs tabular-nums text-[color:var(--color-text-muted)]">
        <span>노이즈 값 0</span>
        <span className="font-semibold text-[color:var(--color-text-primary)]">
          문턱 {threshold.toFixed(2)}
        </span>
        <span>1</span>
      </div>
    </DemoFrame>
  );
}
