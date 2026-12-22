"use client";

import { useEffect, useRef, useState } from "react";
import type * as ThreeNamespace from "three";

export type Three = typeof ThreeNamespace;

export type Stage = {
  THREE: Three;
  renderer: ThreeNamespace.WebGLRenderer;
  canvas: HTMLCanvasElement;
  scene: ThreeNamespace.Scene;
  camera: ThreeNamespace.PerspectiveCamera;
  /** 값이 바뀐 뒤 다음 프레임에 한 번 그린다. 계속 도는 렌더 루프는 두지 않는다. */
  requestRender: () => void;
};

export type StageStatus = "idle" | "ready" | "failed";

// 화면 가까이 왔을 때만 three를 받아 캔버스를 만든다. setup은 정리 함수를 돌려줄 수 있다.
export function useThreeStage(setup: (stage: Stage) => (() => void) | void) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const setupRef = useRef(setup);
  const [status, setStatus] = useState<StageStatus>("idle");

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let disposed = false;
    let cleanup: (() => void) | undefined;

    const start = async () => {
      try {
        const THREE = await import("three");
        if (disposed) return;
        const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
        const scene = new THREE.Scene();
        scene.background = new THREE.Color("#f8fbfd");
        const camera = new THREE.PerspectiveCamera(40, 2, 0.1, 200);
        let frame = 0;
        const requestRender = () => {
          if (frame || disposed) return;
          frame = requestAnimationFrame(() => {
            frame = 0;
            renderer.render(scene, camera);
          });
        };
        const resize = () => {
          const { clientWidth, clientHeight } = canvas;
          if (!clientWidth || !clientHeight) return;
          renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
          renderer.setSize(clientWidth, clientHeight, false);
          camera.aspect = clientWidth / clientHeight;
          camera.updateProjectionMatrix();
          requestRender();
        };
        const teardown = setupRef.current({
          THREE,
          renderer,
          canvas,
          scene,
          camera,
          requestRender,
        });
        const observer = new ResizeObserver(resize);
        observer.observe(canvas);
        resize();
        cleanup = () => {
          cancelAnimationFrame(frame);
          observer.disconnect();
          teardown?.();
          scene.traverse((object) => {
            const mesh = object as ThreeNamespace.Mesh;
            mesh.geometry?.dispose();
            const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
            materials.forEach((material) => material?.dispose());
          });
          renderer.dispose();
        };
        setStatus("ready");
      } catch {
        if (!disposed) setStatus("failed");
      }
    };

    const visibility = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        visibility.disconnect();
        void start();
      },
      { rootMargin: "300px" },
    );
    visibility.observe(canvas);

    return () => {
      disposed = true;
      visibility.disconnect();
      cleanup?.();
    };
  }, []);

  return { canvasRef, status };
}
