export const SITE_CONFIG = {
  name: "seonghoho",
  title: "seonghoho - 프론트엔드 개발 기록",
  description:
    "웹 서비스와 SVG·Three.js 에디터를 만들며 겪은 문제와 해결 과정을 기록하는 프론트엔드 기술 블로그입니다.",
  url: "https://seonghoho.com",
  author: {
    name: "최성호",
    englishName: "Choi Seongho",
    url: "https://seonghoho.com/about",
    bio: "프론트엔드 엔지니어. SVG, Three.js, 인터랙션 UI, 에디터 구조를 다룹니다.",
    sameAs: ["https://github.com/seonghoho"],
  },
  locale: "ko_KR",
} as const;

export function getSiteUrl() {
  return SITE_CONFIG.url;
}

export function absoluteUrl(path = "/") {
  if (/^https?:\/\//.test(path)) {
    return path;
  }
  const normalizedPath = `/${path.replace(/^\/+/, "")}`;
  return `${SITE_CONFIG.url}${normalizedPath}`;
}
