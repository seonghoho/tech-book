# SEO And Publishing

## Summary

이 문서는 이 저장소의 SEO 및 게시 운영 기준을 정리한다. 목표는 검색 유입을 늘리는 것 자체보다, `Portfolio + Writing` 구조를 해치지 않으면서 검색 친화적인 페이지를 일관되게 발행하는 것이다.

관련 문서:

- [site-direction.md](./site-direction.md)
- [content-model.md](./content-model.md)

## Current SEO Infrastructure

현재 구현에는 아래 기반이 이미 존재한다.

- 공통 metadata 설정: `src/app/layout.tsx`
- 페이지별 metadata helper: `src/lib/seo.ts`
- sitemap: `src/app/sitemap.ts`
- robots: `src/app/robots.ts`
- RSS: `src/app/rss/route.ts`, `src/app/feed.xml/route.ts`
- OG 이미지 route: `src/app/og/[slug]/route.ts`
- 구조화 데이터: `WebSite`, `Article`, `BreadcrumbList`, `SoftwareApplication`

정책을 바꾸거나 페이지 유형을 늘릴 때는 위 지점과 함께 문서를 업데이트한다.

## Image Asset Policy

`public/` 에 이미지를 두는 현재 방식은 이 저장소의 운영 규모와 게시 흐름에 맞는다. 다만 단순 파일 보관이 아니라, 검색 친화적인 대표 이미지와 본문 설명 이미지를 분리해 관리해야 한다.

### Asset Roles

- 대표 이미지: metadata, OG, Twitter, JSON-LD에 연결되는 SEO 자산
- 본문 이미지: 문제 상황, 구현 과정, 결과를 설명하는 문맥 자산
- fallback OG: 대표 이미지가 없을 때만 사용하는 보조 자산

대표 이미지와 본문 첫 이미지는 완전히 다른 메시지를 주지 않는 편이 좋다. 검색과 공유에서 읽히는 주제 신호가 흐려지지 않게 유지한다.

### Public Directory Rule

- 글 대표 이미지와 본문 이미지는 `public/images/posts/<category>/<slug>/` 아래에 둔다.
- 프로젝트 이미지는 `public/images/projects/<project-slug>/` 아래에 둔다.
- `frontmatter.image` 는 대표 이미지 경로를 가리킨다.
- 본문 마크다운 이미지는 실제 공개 경로와 일치하는 `public/` 기준 절대 경로를 사용한다.

권장 예시:

```text
public/images/posts/svg-editor/three-js-gimbal-lock/cover-og.webp
public/images/posts/svg-editor/three-js-gimbal-lock/body-01.webp
public/images/posts/svg-editor/three-js-gimbal-lock/body-02.webp
```

### Naming And Format Rule

- 파일명은 `cover-og`, `thumb`, `body-01`, `detail-01`처럼 역할이 먼저 드러나게 작성한다.
- slug와 폴더가 이미 문맥을 가지므로, 파일명은 지나치게 길게 늘리지 않는다.
- 기본 포맷은 `webp`를 우선 고려한다.
- 투명도가 필요하거나, 현재 런타임의 폭/높이 자동 추론을 그대로 활용해야 하는 경우 `png`를 허용한다.

현재 구현 기준으로 본문 이미지의 `width` / `height` 자동 보강은 `src/lib/getPostData.ts` 에서 PNG에만 적용된다. 즉 `jpg`, `webp`를 쓰는 것은 가능하지만, 레이아웃 안정성은 별도 점검이 필요하다.

### Size And Usage Rule

- 대표 이미지는 공유 카드 기준으로 `1200x630` 비율을 기본으로 둔다.
- 본문 이미지는 일반적으로 가로 `1200~1600px` 범위를 우선 고려한다.
- 모바일 본문에서 과도하게 큰 이미지를 그대로 두지 않는다.
- 첫 화면에서 반드시 보여야 하는 대표 이미지가 아니라면, 본문 이미지는 lazy loading 기본 전략을 유지한다.
- 하나의 원본 이미지를 대표 이미지, 썸네일, 본문 캡처에 모두 재사용하려고 하지 않는다.

### Writing Rule For Images

- `alt` 텍스트는 파일명 반복이 아니라, 이미지가 설명하는 상태나 차이를 적는다.
- 이미지 앞뒤 문단에서 왜 이 이미지가 필요한지 문맥을 제공한다.
- 문제 상황, 중간 과정, 해결 결과 순서가 있다면 본문 이미지도 그 순서를 따른다.
- 캡션이 필요할 정도로 중요한 비교 이미지라면, 이미지 바로 앞이나 뒤에 설명 문장을 붙인다.

### Operational Recommendation

- 새 글은 가능하면 대표 이미지를 함께 게시한다.
- 대표 이미지가 없다면 fallback OG에만 의존하는 상태로 오래 두지 않는다.
- 대표 이미지와 `description` 은 같은 검색 의도와 문제 맥락을 말해야 한다.
- 이미지가 많은 글이라도, 핵심 설명과 직접 연결되지 않는 캡처는 남발하지 않는다.

## Page Roles

### Home

- 역할: 브랜드 허브이자 대표 글/대표 프로젝트 진입점
- 인덱싱: 허용
- 목표: 사이트 정체성을 가장 짧은 시간에 전달

### Projects Archive

- 역할: 대표 작업과 앞으로 누적될 토이/사이드 프로젝트의 중심 아카이브
- 인덱싱: 허용
- 목표: 이름 검색, 프로젝트명 검색, 포트폴리오 탐색 유입 대응

### Project Detail

- 역할: 개별 작업의 맥락과 기여를 설명하는 랜딩 페이지
- 인덱싱: `mathcanvas`만 허용. 나머지는 `noindex, follow`이고 sitemap에서도 뺀다. 본문이 600~1,600자로 짧기 때문이다. 내용을 보강하면 `src/lib/contentVisibility.ts`의 `INDEXABLE_PROJECT_SLUGS`에 추가한다
- 목표: 프로젝트명, 기술 조합, 구현 사례 검색 대응

### Posts Archive

- 역할: 글 아카이브와 탐색 허브
- 인덱싱: 허용
- 목표: 주제 기반 탐색과 검색 유입 분산 수용

### Post Detail

- 역할: 검색 유입을 받는 핵심 지식 자산
- 인덱싱: 허용
- 목표: 문제 해결 과정, 구현 맥락, 전문성 증명

### About

- 역할: 경력과 강점을 빠르게 검증하는 신뢰 보강 페이지
- 인덱싱: 허용
- 목표: 이름 검색, 프로필 확인, 이력 검증

### Search

- 역할: 내부 탐색 보조
- 인덱싱: 금지
- 현재 정책: `/search` 는 `noindex, follow`

### Games

- 역할: 유지 중인 실험/플레이 자산
- 인덱싱: `noindex, follow`
- 원칙: 검색과 내비게이션에서 `Projects`와 `Writing`보다 앞세우지 않는다

### UX Lab

- 역할: Three.js/GSAP 기반 인터랙션 실험 공간
- 인덱싱: `noindex, follow`
- 원칙: 포트폴리오와 글의 보조 증거로만 사용하고, 독립 검색 유입 축으로 키우지 않는다

### Categories / Tags

- 역할: 내부 탐색 보조
- 카테고리: 글이 3편 이상이면 색인하고 sitemap에 넣는다. 3편 미만은 `noindex, follow`. 이름과 소개문은 `src/lib/categoryMap.ts`에 둔다
- 태그: 항상 `noindex, follow`. 글이 3편 이상인 태그만 글에서 링크하고 나머지는 글자로 보여 준다
- 기준값은 `src/lib/contentVisibility.ts`의 `MIN_LISTING_POSTS`다
- 원칙: 얇은 목록 페이지가 검색/광고 평가의 중심이 되지 않게 한다
- 정적 페이지라 `?page=`를 읽지 못한다. 목록을 나누지 않고 전부 보여 준다

## 직접 해보기 데모

글에서 다룬 버그와 해결 방법을 독자가 비교해 볼 수 있게 본문에 넣는 예제다.

- 본문에 ```` ```demo ```` 블록을 쓰고 안에 데모 이름을 한 줄로 적는다
- 이름은 `src/lib/demos/ids.ts`에 등록하고 `src/components/demos/PostDemo.tsx`에서 컴포넌트와 연결한다. 등록하지 않은 이름을 쓰면 빌드가 실패한다
- 계산은 `src/lib/demos/`에 순수 함수로 두고, 글의 표와 수치를 `scripts/demos.test.ts`에서 확인한다
- 홈의 "직접 해보는 글"은 `src/lib/demos/featured.ts`에서 고른다

## AdSense Review Policy

AdSense 심사와 광고 품질 신호를 고려해, Google 광고 스크립트는 핵심 퍼블리셔 콘텐츠가 있는 페이지에만 로드한다.

광고 로드 허용 범위:

- `/`
- `/posts/[...slug]` (색인 대상 카테고리만)

광고 로드 제외 범위:

- `/about`, `/projects`, `/projects/[slug]` (포트폴리오 페이지는 게시자 콘텐츠가 아님)
- `/posts`
- `/games`
- `/games/[...slug]`
- `/play`
- `/ux-lab`
- `/search`
- `/categories/[category]`
- `/tags/[tag]`
- 요약형 또는 원본 경험이 약한 글 카테고리

이 기준은 `src/lib/adsense.ts` 에서 관리한다. 스크립트는 `src/components/common/AdsenseScript.tsx` 서버 컴포넌트를 홈과 글 상세 페이지에서 직접 렌더링해 초기 HTML `<head>`에 포함시킨다. `next/script` 의 `afterInteractive` 는 정적 생성된 홈 HTML에 태그를 남기지 않아 심사 크롤러가 코드를 확인하지 못할 수 있으므로 쓰지 않는다.

## Publish Date Policy

- `date` 는 사이트에 실제로 공개한 날짜다. 과거 작업을 나중에 정리하는 경우에도 소급하지 않는다.
- 작업 시점이 공개일과 크게 다르면 본문 제목 아래에 `> YYYY년 M월에 진행한 작업을 YYYY년 M월에 정리한 기록입니다.` 를 둔다.
- 게시 후에는 `date` 를 바꾸지 않고, 내용 보강 시 `updated` 만 갱신한다.

`/games`, `/ux-lab`, `/tags/*`, 글 3편 미만 카테고리, `mathcanvas`를 뺀 프로젝트 상세, 원본 경험이 약한 요약형 글(`mordern-js-deep-dive`, `work-editor`)은 sitemap에서도 제외한다. 해당 페이지들은 내부 탐색과 실험 보존 목적은 유지하지만, 사이트의 대표 검색 자산이나 광고 인벤토리로 제출하지 않는다.

## Publishing Checklist

새 글이나 프로젝트를 게시할 때 아래 항목을 확인한다.

- 제목이 검색 의도와 페이지 성격을 분명히 드러내는가
- `description`이 목록, OG, RSS에서 그대로 노출되어도 괜찮은가
- canonical 경로가 실제 라우트와 일치하는가
- OG 이미지 또는 대표 이미지가 준비되었는가
- 구조화 데이터가 해당 페이지 유형과 맞는가
- 내부 링크가 최소 1개 이상 연결되는가
- slug가 지나치게 일반적이거나 중복되지 않는가
- 수정 이력이 있으면 `updated`를 관리하는가
- 페이지가 `Projects`, `Posts`, `About` 중 어느 축을 강화하는지 분명한가
- 대표 이미지와 본문 이미지가 각자 어떤 역할인지 분리되어 있는가
- AdSense 광고 로드 허용 범위에 포함할 만큼 충분한 게시자 콘텐츠가 있는가

## Post-Specific Checklist

- 파일 경로가 category 규칙과 맞는가
- `title`, `date`, `description`이 모두 채워졌는가
- `featured`는 홈에서 먼저 보여줘도 되는 글에만 사용했는가
- `image`는 대표 이미지 경로이며 실제 공개 경로와 일치하는가
- 대표 이미지는 가능하면 `public/images/posts/<category>/<slug>/cover-og.*` 규칙을 따르는가
- 본문 이미지는 실제 설명 흐름에 기여하며, alt와 문맥이 함께 제공되는가
- 관련 글 또는 관련 프로젝트로 내부 링크를 연결했는가

## Project-Specific Checklist

- `aboutProjects`에 필요한 필드를 빠뜨리지 않았는가
- `summary`, `overview`, `context`가 서로 다른 역할을 하고 있는가
- `cardPoints`, `keyContributions`, `technicalHighlights`, `outcomes`가 중복 없이 읽히는가
- `preview`와 `gallery`가 실제 프로젝트를 설명하는 자산인가
- 프로젝트가 실험성 작업이어도 `Projects` 아카이브 안에서 설명 가능한가

## Internal Linking Principles

- 홈은 대표 글과 대표 프로젝트로 자연스럽게 이어져야 한다.
- 글 상세에서는 관련 글, 카테고리, 태그, 프로젝트 축으로 이어지는 연결을 고려한다.
- 프로젝트 상세에서는 관련 기술 글이나 외부 결과물 링크를 고려한다.
- `Games` 링크는 보조 탐색으로는 가능하지만 핵심 흐름을 가로막지 않게 둔다.

## Known Operational Issues

2026년 3월 20일 기준으로 확인된 운영 이슈는 아래와 같다.

- `npm run build` 는 통과한다.
- `npm run lint` 는 현재 `package.json` 에서 `next lint` 를 실행하지만, 현 설정에서는 정상 동작하지 않는다.
- 같은 날 `next build` 실행 과정에서 `tsconfig.json` 의 `jsx` 설정이 `react-jsx` 로 자동 수정되었다. Next.js 16.1.0 환경의 툴링 부수효과로 보고 있으며, 이후 자동화나 스크립트 정비 시 주의가 필요하다.

이 문서는 현재 상태를 과장하지 않는다. build 통과만 확인되었고, lint는 아직 운영상 broken 상태다.
