// 글 frontend-troubleshooting/return-path-dot-segments 의 수정 전·후 함수.
const SITE_ORIGIN = "http://site.invalid";
const CONTROL_CHARS = /[\u0000-\u001f\u007f]/;

function isBlocked(path: string) {
  const normalized = path.toLowerCase().split(";")[0].replace(/\/+$/, "");
  return normalized === "/login" || normalized === "/api" || normalized.startsWith("/api/");
}

export function safeReturnPathBefore(value: string): string {
  if (!value || value.length > 512) return "/";
  if (!value.startsWith("/") || value.startsWith("//") || value.includes("\\")) return "/";
  if (CONTROL_CHARS.test(value)) return "/";
  return isBlocked(value.split(/[?#]/)[0]) ? "/" : value;
}

export function resolveSitePath(value: string): string | null {
  if (!value.startsWith("/") || value.startsWith("//") || value.includes("\\")) return null;
  if (CONTROL_CHARS.test(value)) return null;
  try {
    const url = new URL(value, SITE_ORIGIN);
    return url.origin === SITE_ORIGIN ? url.pathname + url.search + url.hash : null;
  } catch {
    return null;
  }
}

export function safeReturnPathAfter(value: string): string {
  if (!value || value.length > 512) return "/";
  const resolved = resolveSitePath(value);
  if (resolved === null) return "/";
  return isBlocked(resolved.split(/[?#]/)[0]) ? "/" : value;
}

/** 브라우저가 이 값으로 이동했을 때 도착하는 주소 */
export function browserDestination(value: string): string {
  try {
    const url = new URL(value, SITE_ORIGIN);
    const rest = url.pathname + url.search + url.hash;
    return url.origin === SITE_ORIGIN ? rest : `${url.origin}${rest} (다른 사이트)`;
  } catch {
    return "해석할 수 없는 주소";
  }
}
