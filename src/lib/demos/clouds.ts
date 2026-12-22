// 게임 하늘 셰이더의 구름 식을 CPU로 옮긴 것. naive는 고치기 전, quantile은 고친 뒤 문턱이다.
export type CloudMode = "naive" | "quantile";

/** 5옥타브 값 노이즈 FBM의 표준편차. 평균은 0.5다. */
export const FBM_SIGMA = 0.128;
const EDGE_Z = 0.6;
const MAX_ALPHA = 0.85;

const fract = (x: number) => x - Math.floor(x);
const smoothstep = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

function hash(x: number, y: number) {
  const px = fract(x * 123.34);
  const py = fract(y * 456.21);
  const d = px * (px + 45.32) + py * (py + 45.32);
  return fract((px + d) * (py + d));
}

function valueNoise(x: number, y: number) {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);
  const bottom = hash(ix, iy) + (hash(ix + 1, iy) - hash(ix, iy)) * ux;
  const top = hash(ix, iy + 1) + (hash(ix + 1, iy + 1) - hash(ix, iy + 1)) * ux;
  return bottom + (top - bottom) * uy;
}

export function fbm(x: number, y: number, octaves = 5) {
  let value = 0;
  let amplitude = 0.5;
  let norm = 0;
  for (let i = 0; i < octaves; i += 1) {
    value += amplitude * valueNoise(x, y);
    norm += amplitude;
    x = x * 2.03 + 17.1;
    y = y * 2.03 + 9.2;
    amplitude *= 0.5;
  }
  return value / norm;
}

/** 표준정규분포의 분위수. Acklam 근사. */
export function probit(p: number): number {
  const a = [
    -39.69683028665376, 220.9460984245205, -275.9285104469687, 138.357751867269, -30.66479806614716,
    2.506628277459239,
  ];
  const b = [
    -54.47609879822406, 161.5858368580409, -155.6989798598866, 66.80131188771972,
    -13.28068155288572,
  ];
  const c = [
    -0.007784894002430293, -0.3223964580411365, -2.400758277161838, -2.549732539343734,
    4.374664141464968, 2.938163982698783,
  ];
  const d = [0.007784695709041462, 0.3224671290700398, 2.445134137142996, 3.754408661907416];
  if (p > 0.97575) return -probit(1 - p);
  if (p < 0.02425) {
    const q = Math.sqrt(-2 * Math.log(p));
    return (
      (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) /
      ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1)
    );
  }
  const q = p - 0.5;
  const r = q * q;
  return (
    ((((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q) /
    (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1)
  );
}

/** 구름 농도가 절반이 되는 노이즈 값. */
export function cloudThreshold(mode: CloudMode, coverage: number) {
  return mode === "naive" ? 1 - coverage + 0.14 : 0.5 + FBM_SIGMA * probit(1 - coverage);
}

/** 고도 마스크를 뺀 구름 농도(0~1). */
export function cloudDensity(mode: CloudMode, coverage: number, noise: number) {
  if (mode === "naive") return smoothstep(1 - coverage, 1 - coverage + 0.28, noise);
  const z = (noise - 0.5) / FBM_SIGMA;
  const threshold = probit(1 - coverage);
  return smoothstep(threshold - EDGE_Z, threshold + EDGE_Z, z);
}

/** 하늘 방향의 구름 불투명도. height는 sin(고도). */
export function cloudAlpha(
  mode: CloudMode,
  coverage: number,
  x: number,
  height: number,
  z: number,
) {
  if (height <= 0) return 0;
  const scale = 1.6 / Math.max(height, 0.12);
  const density = cloudDensity(mode, coverage, fbm(x * scale, z * scale));
  const mask =
    mode === "naive"
      ? smoothstep(0.04, 0.22, height)
      : smoothstep(0, 0.035, height) * (0.6 + 0.4 * smoothstep(0.035, 0.14, height));
  return density * mask * MAX_ALPHA;
}

/** 고도 2~35도 하늘에서 불투명도가 0.3을 넘는 비율. */
export function coveredFraction(mode: CloudMode, coverage: number, rows = 300, columns = 80) {
  const low = Math.sin((2 * Math.PI) / 180);
  const high = Math.sin((35 * Math.PI) / 180);
  let hit = 0;
  for (let i = 0; i < rows; i += 1) {
    const y = low + ((high - low) * (i + 0.5)) / rows;
    const radius = Math.sqrt(1 - y * y);
    for (let j = 0; j < columns; j += 1) {
      const angle = (2 * Math.PI * (j + (0.37 * (i % 7)) / 7)) / columns;
      if (cloudAlpha(mode, coverage, radius * Math.sin(angle), y, radius * Math.cos(angle)) > 0.3) {
        hit += 1;
      }
    }
  }
  return hit / (rows * columns);
}
