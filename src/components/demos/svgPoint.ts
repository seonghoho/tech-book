/** 화면 좌표를 SVG 내부 좌표로 바꾼다. */
export function toSvgPoint(svg: SVGSVGElement, clientX: number, clientY: number) {
  const ctm = svg.getScreenCTM();
  if (!ctm) return null;
  const point = new DOMPoint(clientX, clientY).matrixTransform(ctm.inverse());
  return { x: point.x, y: point.y };
}

export const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));
