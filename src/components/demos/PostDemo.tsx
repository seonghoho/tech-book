import type { ComponentType } from "react";
import dynamic from "next/dynamic";
import type { DemoId } from "@/lib/demos/ids";

// 데모마다 청크를 나눠, 글에 쓴 데모의 코드만 내려가게 한다.
const DEMOS: Record<DemoId, ComponentType> = {
  "svg-coordinates": dynamic(() => import("./SvgCoordinatesDemo")),
  "resize-handle": dynamic(() => import("./ResizeHandleDemo")),
  "undo-history": dynamic(() => import("./UndoHistoryDemo")),
  "drag-target-order": dynamic(() => import("./DragTargetOrderDemo")),
  "hidden-edges": dynamic(() => import("./HiddenEdgesDemo")),
  "raycast-hit-area": dynamic(() => import("./RaycastHitAreaDemo")),
  "camera-top-view": dynamic(() => import("./CameraTopViewDemo")),
  "money-regex": dynamic(() => import("./MoneyRegexDemo")),
  "snowflake-id": dynamic(() => import("./SnowflakeIdDemo")),
  "kst-today": dynamic(() => import("./KstTodayDemo")),
  "return-path": dynamic(() => import("./ReturnPathDemo")),
  "http-cache": dynamic(() => import("./HttpCacheDemo")),
  "cloud-coverage": dynamic(() => import("./CloudCoverageDemo")),
};

export default function PostDemo({ id }: { id: DemoId }) {
  const Demo = DEMOS[id];
  return <Demo />;
}
