// 글 svg-editor/svg-resize-handle-constraint 의 계산.
export type Point = { x: number; y: number };
export type Box = { x: number; y: number; width: number; height: number };

export function createBoxFromPoints(anchor: Point, moving: Point): Box {
  return {
    x: Math.min(anchor.x, moving.x),
    y: Math.min(anchor.y, moving.y),
    width: Math.abs(moving.x - anchor.x),
    height: Math.abs(moving.y - anchor.y),
  };
}

const direction = (anchor: Point, moving: Point) => ({
  x: moving.x >= anchor.x ? 1 : -1,
  y: moving.y >= anchor.y ? 1 : -1,
});

const boxFromSize = (anchor: Point, moving: Point, width: number, height: number) => {
  const dir = direction(anchor, moving);
  return createBoxFromPoints(anchor, {
    x: anchor.x + width * dir.x,
    y: anchor.y + height * dir.y,
  });
};

/** 처음 구현: 왼쪽 위 핸들을 끌 때 x, y는 포인터를 따라가고 크기만 제한한다. */
export function resizeNaive(anchor: Point, moving: Point, minSize: number): Box {
  return {
    x: moving.x,
    y: moving.y,
    width: Math.max(anchor.x - moving.x, minSize),
    height: Math.max(anchor.y - moving.y, minSize),
  };
}

export function applyMinSize(box: Box, anchor: Point, moving: Point, minSize: number): Box {
  return boxFromSize(anchor, moving, Math.max(box.width, minSize), Math.max(box.height, minSize));
}

export function applyAspectRatio(box: Box, anchor: Point, moving: Point, ratio: number): Box {
  return box.width / box.height > ratio
    ? boxFromSize(anchor, moving, box.width, box.width / ratio)
    : boxFromSize(anchor, moving, box.height * ratio, box.height);
}

/** 가로세로를 따로 늘리면 비율이 깨지므로, 모자란 쪽을 기준으로 둘을 같은 배율로 키운다. */
export function applyMinSizeKeepingRatio(
  anchor: Point,
  moving: Point,
  ratio: number,
  minSize: number,
): Box {
  const raw = createBoxFromPoints(anchor, moving);
  const height = Math.max(raw.height, raw.width / ratio, minSize, minSize / ratio);
  return boxFromSize(anchor, moving, height * ratio, height);
}
