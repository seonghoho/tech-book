import type { RefObject } from "react";
import type { StageStatus } from "./useThreeStage";

type Props = {
  canvasRef: RefObject<HTMLCanvasElement | null>;
  status: StageStatus;
  label: string;
};

export default function StageCanvas({ canvasRef, status, label }: Props) {
  return (
    <div className="demo-surface relative h-[300px] overflow-hidden sm:h-[340px]">
      <canvas
        ref={canvasRef}
        role="img"
        aria-label={label}
        className="block h-full w-full touch-pan-y"
      />
      {status !== "ready" ? (
        <p className="absolute inset-0 flex items-center justify-center px-6 text-center text-sm text-[color:var(--color-text-muted)]">
          {status === "failed"
            ? "이 브라우저에서 WebGL을 켤 수 없어 데모를 표시하지 못했습니다."
            : "3D 장면을 불러오는 중입니다."}
        </p>
      ) : null}
    </div>
  );
}
