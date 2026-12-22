"use client";

import { useEffect, useRef, useState } from "react";
import DemoFrame, { Choice, Range } from "./DemoFrame";
import StageCanvas from "./StageCanvas";
import { useThreeStage } from "./useThreeStage";

type Mode = "overlay" | "less" | "greater";

const MODES = [
  { value: "overlay", label: "점선 depthTest 끄기" },
  { value: "less", label: "점선 depthTest 켜기" },
  { value: "greater", label: "GreaterDepth로 나누기" },
] as const;

const EXPLAIN: Record<Mode, string> = {
  overlay:
    "실선이 면보다 먼저 그려져 뒤쪽 모서리에도 실선이 비칩니다. 그 위에 점선이 겹쳐서 앞뒤가 완전히 나뉘지 않습니다.",
  less: "면이 깊이를 먼저 기록해서 뒤쪽 점선은 깊이 검사에서 떨어집니다. 남아 보이는 뒤쪽 선은 비쳐 보이는 실선입니다.",
  greater:
    "깊이만 먼저 기록한 뒤, 실선은 앞에 있을 때만, 점선은 뒤에 있을 때만 그립니다. 돌려도 앞뒤가 나뉩니다.",
};

export default function HiddenEdgesDemo() {
  const [mode, setMode] = useState<Mode>("overlay");
  const [angle, setAngle] = useState(35);
  const update = useRef<((mode: Mode, angle: number) => void) | null>(null);

  const { canvasRef, status } = useThreeStage(({ THREE, scene, camera, requestRender }) => {
    const size = [3.4, 2.4, 2.4] as const;
    const box = new THREE.BoxGeometry(...size);
    const edges = new THREE.EdgesGeometry(box);

    // 색은 그리지 않고 깊이만 남기는 면. 모서리와 정확히 겹치지 않게 살짝 뒤로 민다.
    const depthOnly = new THREE.Mesh(
      box,
      new THREE.MeshBasicMaterial({
        colorWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: 1,
        polygonOffsetUnits: 1,
      }),
    );
    depthOnly.renderOrder = 0;

    const solidMaterial = new THREE.LineBasicMaterial({ color: "#0f172a" });
    const solid = new THREE.LineSegments(edges, solidMaterial);
    solid.renderOrder = 1;

    const faceMaterial = new THREE.MeshBasicMaterial({
      color: "#58c9b9",
      transparent: true,
      opacity: 0.45,
    });
    const face = new THREE.Mesh(box, faceMaterial);
    face.renderOrder = 2;

    const dashedMaterial = new THREE.LineDashedMaterial({
      color: "#b91c1c",
      dashSize: 0.14,
      gapSize: 0.1,
      transparent: true,
      depthWrite: false,
    });
    const dashed = new THREE.LineSegments(edges, dashedMaterial);
    dashed.computeLineDistances();
    dashed.renderOrder = 3;

    scene.add(depthOnly, solid, face, dashed);

    update.current = (nextMode, nextAngle) => {
      const split = nextMode === "greater";
      depthOnly.visible = split;
      faceMaterial.depthWrite = !split;
      dashedMaterial.depthTest = nextMode !== "overlay";
      dashedMaterial.depthFunc = split ? THREE.GreaterDepth : THREE.LessEqualDepth;
      const radians = (nextAngle * Math.PI) / 180;
      camera.position.set(Math.sin(radians) * 8, 4, Math.cos(radians) * 8);
      camera.lookAt(0, 0, 0);
      requestRender();
    };
    update.current("overlay", 35);

    return () => {
      update.current = null;
    };
  });

  useEffect(() => {
    update.current?.(mode, angle);
  }, [mode, angle, status]);

  return (
    <DemoFrame
      title="뒤쪽 모서리만 점선으로 남기기"
      hint="방식을 바꾸고 상자를 돌려 보세요. 검은 선이 실선, 붉은 선이 점선입니다."
      controls={<Choice label="점선 처리 방식" value={mode} options={MODES} onChange={setMode} />}
      result={EXPLAIN[mode]}
    >
      <StageCanvas canvasRef={canvasRef} status={status} label="실선과 점선을 그린 직육면체" />
      <div className="mt-3">
        <Range
          label="보는 각도"
          value={angle}
          min={0}
          max={360}
          display={`${angle}°`}
          onChange={setAngle}
        />
      </div>
    </DemoFrame>
  );
}
