"use client";

import { useEffect, useRef, useState } from "react";
import DemoFrame, { Choice, Range } from "./DemoFrame";
import StageCanvas from "./StageCanvas";
import { useThreeStage } from "./useThreeStage";

type HitMode = "transparent" | "debug" | "invisible";
type Settings = { radius: number; mode: HitMode; distance: number };

const MODES = [
  { value: "transparent", label: "opacity 0" },
  { value: "debug", label: "디버그 표시" },
  { value: "invisible", label: "visible = false" },
] as const;

const INITIAL: Settings = { radius: 0.02, mode: "debug", distance: 9 };

export default function RaycastHitAreaDemo() {
  const [settings, setSettings] = useState(INITIAL);
  const [picked, setPicked] = useState<{ edge: number | null; at: number }>({ edge: null, at: 0 });
  const update = useRef<((settings: Settings) => void) | null>(null);

  const { canvasRef, status } = useThreeStage(({ THREE, canvas, scene, camera, requestRender }) => {
    const source = new THREE.EdgesGeometry(new THREE.BoxGeometry(3, 3, 3)).attributes.position;
    const baseMaterial = new THREE.MeshBasicMaterial({ color: "#475569" });
    const activeMaterial = new THREE.MeshBasicMaterial({ color: "#0f766e" });
    const hitMaterial = new THREE.MeshBasicMaterial({
      color: "#d97706",
      transparent: true,
      depthWrite: false,
    });
    const visibleEdges: InstanceType<typeof THREE.Mesh>[] = [];
    const hitEdges: InstanceType<typeof THREE.Mesh>[] = [];

    for (let index = 0; index < source.count; index += 2) {
      const start = new THREE.Vector3().fromBufferAttribute(source, index);
      const end = new THREE.Vector3().fromBufferAttribute(source, index + 1);
      const direction = end.clone().sub(start);
      const place = (radius: number, material: InstanceType<typeof THREE.Material>) => {
        const mesh = new THREE.Mesh(
          new THREE.CylinderGeometry(radius, radius, direction.length(), 12),
          material,
        );
        mesh.position.copy(start).add(end).multiplyScalar(0.5);
        mesh.quaternion.setFromUnitVectors(
          new THREE.Vector3(0, 1, 0),
          direction.clone().normalize(),
        );
        scene.add(mesh);
        return mesh;
      };
      visibleEdges.push(place(0.02, baseMaterial));
      // 반지름은 x, z 배율로 바꾼다.
      hitEdges.push(place(1, hitMaterial));
    }

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let current: number | null = null;

    const pick = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointer.set(
        ((event.clientX - rect.left) / rect.width) * 2 - 1,
        -((event.clientY - rect.top) / rect.height) * 2 + 1,
      );
      raycaster.setFromCamera(pointer, camera);
      const hit = raycaster.intersectObjects(hitEdges, false)[0];
      const next = hit ? hitEdges.indexOf(hit.object as (typeof hitEdges)[number]) : null;
      if (next === current) return;
      current = next;
      visibleEdges.forEach((edge, index) => {
        edge.material = index === next ? activeMaterial : baseMaterial;
      });
      setPicked((prev) => ({ edge: next, at: prev.at + 1 }));
      requestRender();
    };
    canvas.addEventListener("pointermove", pick);
    canvas.addEventListener("pointerdown", pick);

    update.current = ({ radius, mode, distance }) => {
      hitEdges.forEach((edge) => {
        edge.scale.set(radius, 1, radius);
        edge.visible = mode !== "invisible";
        edge.updateMatrixWorld();
      });
      hitMaterial.opacity = mode === "debug" ? 0.25 : 0;
      camera.position.set(0.62, 0.5, 1).normalize().multiplyScalar(distance);
      camera.lookAt(0, 0, 0);
      camera.updateMatrixWorld();
      requestRender();
    };
    update.current(INITIAL);

    return () => {
      canvas.removeEventListener("pointermove", pick);
      canvas.removeEventListener("pointerdown", pick);
      activeMaterial.dispose();
      update.current = null;
    };
  });

  useEffect(() => {
    update.current?.(settings);
  }, [settings, status]);

  const change = (patch: Partial<Settings>) => setSettings((prev) => ({ ...prev, ...patch }));

  return (
    <DemoFrame
      title="얇은 모서리를 포인터로 잡기"
      hint="모서리에 포인터를 올리거나 눌러 보세요. 보이는 선의 반지름은 0.02로 그대로이고 선택 영역만 바뀝니다."
      controls={
        <Choice
          label="선택 영역 표시"
          value={settings.mode}
          options={MODES}
          onChange={(mode) => change({ mode })}
        />
      }
      result={
        <>
          {picked.edge === null
            ? "지금 잡힌 모서리가 없습니다."
            : `모서리 ${picked.edge + 1}번이 잡혔습니다.`}
          {settings.mode === "invisible"
            ? " 선택 영역의 visible을 꺼도 Raycaster에는 그대로 잡힙니다."
            : ""}
        </>
      }
    >
      <StageCanvas canvasRef={canvasRef} status={status} label="모서리를 고를 수 있는 정육면체" />
      <div className="mt-3 grid gap-4 sm:grid-cols-2">
        <Range
          label="선택 영역 반지름"
          value={settings.radius}
          min={0.02}
          max={0.3}
          step={0.02}
          display={settings.radius.toFixed(2)}
          onChange={(radius) => change({ radius })}
        />
        <Range
          label="카메라 거리"
          value={settings.distance}
          min={7}
          max={30}
          display={String(settings.distance)}
          onChange={(distance) => change({ distance })}
        />
      </div>
    </DemoFrame>
  );
}
