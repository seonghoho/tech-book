"use client";

import { useEffect, useRef, useState } from "react";
import DemoFrame, { Choice } from "./DemoFrame";
import StageCanvas from "./StageCanvas";
import { useThreeStage } from "./useThreeStage";

type Preset = "exact" | "minus-x" | "plus-x" | "plus-z";

const EPSILON = 0.00001;

const PRESETS = [
  { value: "exact", label: "(0, 20, 0)" },
  { value: "minus-x", label: "(-ε, 20, 0)" },
  { value: "plus-x", label: "(ε, 20, 0)" },
  { value: "plus-z", label: "(0, 20, ε)" },
] as const;

const POSITION: Record<Preset, [number, number, number]> = {
  exact: [0, 20, 0],
  "minus-x": [-EPSILON, 20, 0],
  "plus-x": [EPSILON, 20, 0],
  "plus-z": [0, 20, EPSILON],
};

export default function CameraTopViewDemo() {
  const [preset, setPreset] = useState<Preset>("exact");
  const [screenUp, setScreenUp] = useState("");
  const update = useRef<((preset: Preset) => string) | null>(null);

  const { canvasRef, status } = useThreeStage(({ THREE, scene, camera, requestRender }) => {
    scene.add(new THREE.GridHelper(10, 10, "#94a3b8", "#d8e0ea"));

    const addAxis = (name: string, color: string, direction: [number, number, number]) => {
      const vector = new THREE.Vector3(...direction);
      const arrow = new THREE.ArrowHelper(vector, new THREE.Vector3(), 4, color, 0.7, 0.45);
      scene.add(arrow);

      const label = document.createElement("canvas");
      label.width = 96;
      label.height = 96;
      const context = label.getContext("2d");
      if (context) {
        context.font = "600 60px sans-serif";
        context.textAlign = "center";
        context.textBaseline = "middle";
        context.fillStyle = color;
        context.fillText(name, 48, 50);
      }
      const sprite = new THREE.Sprite(
        new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(label), depthTest: false }),
      );
      sprite.position.copy(vector).multiplyScalar(4.8);
      sprite.scale.setScalar(1.5);
      scene.add(sprite);
    };
    addAxis("+X", "#b91c1c", [1, 0, 0]);
    addAxis("+Z", "#1d4ed8", [0, 0, 1]);

    update.current = (next) => {
      camera.position.set(...POSITION[next]);
      camera.lookAt(0, 0, 0);
      camera.updateMatrixWorld();
      requestRender();
      const up = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 1);
      const [axis, value] = (
        [
          ["X", up.x],
          ["Y", up.y],
          ["Z", up.z],
        ] as const
      ).reduce((best, entry) => (Math.abs(entry[1]) > Math.abs(best[1]) ? entry : best));
      return `${value > 0 ? "+" : "-"}${axis}`;
    };

    return () => {
      update.current = null;
    };
  });

  useEffect(() => {
    const up = update.current?.(preset);
    if (up) setScreenUp(up);
  }, [preset, status]);

  return (
    <DemoFrame
      title="미세값을 어느 축에 줄지에 따라 달라지는 위쪽"
      hint="카메라 위치를 바꿔 보세요. ε은 0.00001이고, 네 경우 모두 원점을 바라봅니다."
      controls={
        <Choice label="카메라 위치" value={preset} options={PRESETS} onChange={setPreset} />
      }
      result={
        screenUp ? (
          <>
            화면 위쪽을 향하는 축은{" "}
            <strong className="text-[color:var(--color-text-primary)]">{screenUp}</strong>입니다.
          </>
        ) : (
          "장면을 불러오면 화면 위쪽을 향하는 축을 계산합니다."
        )
      }
    >
      <StageCanvas canvasRef={canvasRef} status={status} label="위에서 내려다본 X축과 Z축" />
    </DemoFrame>
  );
}
