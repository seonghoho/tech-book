---
title: "PixiJS를 manualChunks로 떼어 낸 결과: 재배포 때 312KB 덜 받고, 첫 방문 때 84KB 더 받는다"
date: "2026-12-01"
description: "PixiJS로 만든 웹 게임에서 pixi.js를 Vite manualChunks로 따로 떼고, 첫 챕터 배경 그림만 먼저 받게 바꿨습니다. 두 빌드를 브라우저에서 다시 재 보니 게임 코드만 바뀐 배포에서는 다시 받는 JS가 816KB에서 504KB로 줄었지만, 첫 방문 때 받는 JS는 1,014KB에서 1,098KB로 늘어 있었습니다. 필요할 때만 받던 PixiJS 렌더러 청크가 pixi 청크 안으로 합쳐졌기 때문입니다. 측정 방법과 결과, 배경 그림을 뒤에서 받게 한 구조를 적었습니다."
tags: ["Vite", "Rollup", "PixiJS", "Code Splitting", "Web Performance"]
---

# PixiJS를 manualChunks로 떼어 낸 결과

## 바꾼 이유

PixiJS로 만든 타워 디펜스 웹 게임이 있습니다. 밸런스나 문구를 고치는 작은 배포가 잦은데, 배포할 때마다 플레이어가 PixiJS까지 다시 받아야 했습니다. Vite 기본 설정에서는 앱 코드와 PixiJS 본체가 `index-*.js` 한 파일에 들어가서, 게임 코드가 한 줄만 바뀌어도 파일 이름의 해시가 바뀌기 때문입니다.

그래서 두 가지를 바꿨습니다.

- pixi.js를 별도 청크로 떼어, 게임 코드만 바뀐 배포에서는 그 청크를 브라우저 캐시에서 그대로 쓰게 한다.
- 시작할 때 배경 그림 30장을 모두 기다리지 않고, 첫 챕터 배경 6장만 기다린다.

## 바꾼 코드

### pixi.js를 별도 청크로

```ts
// vite.config.ts
build: {
  outDir: 'dist',
  target: 'es2020',
  // pixi.js(약 0.5MB)를 따로 떼어 게임 코드만 바뀐 배포에서도 브라우저 캐시를 그대로 쓰게 한다.
  rollupOptions: {
    output: {
      manualChunks: (id) =>
        id.includes('/node_modules/pixi.js/') || id.includes('/node_modules/@pixi/') ? 'pixi' : undefined,
    },
  },
},
```

모듈 경로에 `node_modules/pixi.js`가 들어 있으면 `pixi`라는 청크로 모읍니다.

### 첫 챕터 배경만 기다리기

게임은 시작할 때 `manifest.json`에 적힌 스프라이트 시트와 배경 그림을 불러옵니다. 예전에는 배경 30장을 모두 받을 때까지 기다렸고, 4초가 넘으면 그때까지 받은 것만으로 시작했습니다.

첫 챕터 맵(`low_orbit_*`) 배경만 기다리고, 나머지 24장은 시작한 뒤 뒤에서 받게 바꿨습니다.

```ts
export const isEagerBackground = (mapId: string): boolean => mapId.startsWith('low_orbit_');

// 시작 전에 기다리는 배경
const bgJobs = man.backgrounds.filter(isEagerBackground).map(async (id) => { /* ... */ });
// 나머지는 목록에 모아 두었다가
deferred.push(...man.backgrounds.filter((id) => !isEagerBackground(id)));

// 시작을 막지 않고 뒤에서 받는다
for (const id of deferred) {
  void loader(`${baseUrl}bg/${id}.png`).then(
    (tex) => {
      if (!isTexture(tex)) return;
      nearest(tex);
      bgs.set(id, tex);
    },
    () => undefined, // 못 받으면 그 맵은 Graphics 바탕
  );
}
```

받기 전에 그 맵을 열면 예전처럼 PixiJS `Graphics`로 그린 바탕을 쓰고, 받은 뒤에 열면 그림을 씁니다. 테스트도 이 순서대로 넣었습니다. 첫 챕터 배경은 뱅크를 돌려받는 시점에 이미 있어야 하고, 다른 챕터 배경은 처음에 `null`이었다가 받은 뒤에 채워져야 합니다.

## 다시 재 보니

이 글을 쓰면서 바꾸기 전 커밋과 바꾼 커밋을 각각 빌드해, 로컬 서버에 띄우고 브라우저에서 게임이 뜰 때 받은 JS를 셌습니다. 크기는 압축 전 기준입니다.

![첫 방문 때 받는 JS는 분리 전 1,014kB에서 분리 후 1,098kB로 84kB 늘었다. 게임 코드만 바뀐 배포 뒤 다시 받는 JS는 816kB에서 504kB로 312kB 줄었다. 시작 전에 기다리는 배경 그림은 944kB에서 188kB로 줄었다](/images/posts/web-performance/pixi-manual-chunk-tradeoff/chunk-bytes.png)

| 항목 | 분리 전 | 분리 후 |
|---|---|---|
| 첫 방문 때 받은 JS | 7개 파일, 1,014.1 kB | 2개 파일, 1,097.6 kB |
| 게임 코드만 바뀐 배포 뒤 다시 받는 JS | `index` 815.7 kB | `index` 503.7 kB |
| 시작 전에 기다리는 배경 그림 | 30장, 944 kB | 6장, 188 kB |

`pixi` 청크가 정말 캐시에 남는지도 확인했습니다. 바꾼 커밋과 그 뒤로 61개 커밋이 쌓인 지금 코드를 각각 빌드해 보니 둘 다 `pixi-m43kzZ0y.js`(593.9 kB)로 이름이 같았습니다. 그사이 게임 코드 커밋이 61개 쌓였지만 이 파일 이름은 바뀌지 않았으니, 한 번 받은 플레이어는 다시 받을 필요가 없습니다.

## 첫 방문이 84KB 늘어난 이유

의도한 효과는 났지만, 첫 방문 때 받는 JS는 오히려 늘어 있었습니다.

분리 전 빌드에는 PixiJS 청크가 여러 개 있었습니다. PixiJS v8은 렌더러를 동적 import로 불러오기 때문에, Vite가 `WebGLRenderer`, `WebGPURenderer`, `CanvasRenderer` 같은 모듈을 각각 다른 청크로 나눠 둡니다. 브라우저는 실제로 쓰는 렌더러만 받습니다. 이 측정에서는 WebGL 렌더러를 썼고, 렌더러 관련 청크 6개(198.4 kB)만 받았습니다.

`manualChunks` 함수는 경로가 `pixi.js`인 모듈을 모두 `pixi` 청크로 보냅니다. 동적 import로만 쓰이던 렌더러 모듈도 예외가 아닙니다. 그래서 쓰지 않는 WebGPU 렌더러(55.9 kB)와 Canvas 렌더러(17.9 kB) 같은 모듈까지 한 청크에 합쳐졌고, `index.html`이 이 청크를 `modulepreload`로 처음부터 받게 됐습니다. 빌드 결과의 JS 파일 수도 23개에서 15개로 줄어 있었습니다.

정리하면 이렇습니다.

- 처음 오는 플레이어: JS를 84 kB 더 받는다.
- 다시 오는 플레이어: 게임 코드만 바뀐 배포마다 312 kB 덜 받는다.

어느 쪽이 이득인지는 처음 오는 플레이어와 다시 오는 플레이어의 비율, 그리고 배포 빈도에 달려 있습니다. 어느 경우든 첫 방문이 늘어난 건 의도한 결과가 아니었습니다.

## 다른 방법

| 방법 | 첫 방문 | 재배포 뒤 | 비고 |
|---|---|---|---|
| 기본 분할 (분리 전) | 가장 적다 | PixiJS 본체까지 다시 받는다 | 설정이 필요 없다 |
| 경로로 pixi 전체를 묶는다 (지금) | 렌더러 전부를 받는다 | 앱 코드만 다시 받는다 | 동적 import 청크가 합쳐진다 |
| 정적 import되는 pixi 모듈만 묶는다 | 기본 분할과 비슷할 것으로 보인다 | 앱 코드만 다시 받는다 | 아직 시도하지 않았다 |

세 번째 방법은 Rollup 문서에 근거가 있습니다. `manualChunks` 함수는 두 번째 인자로 `getModuleInfo`를 받고, 이걸로 모듈 그래프에서 그 모듈이 어디에 있는지 보고 청크를 정할 수 있습니다. 동적 import로만 닿는 렌더러 모듈을 `pixi` 청크에서 빼면 기본 분할처럼 필요할 때만 받게 할 수 있을 것으로 봅니다. 이 방법은 아직 재 보지 않았습니다.

배경 그림도 방법이 몇 가지 있습니다.

| 방법 | 내용 |
|---|---|
| 모두 시작 전에 받는다 (분리 전) | 시작이 가장 늦지만, 어느 맵을 열어도 그림이 있다 |
| 맵을 열 때 받는다 | 시작은 빠르지만, 맵을 열 때마다 잠깐 단색 바탕이 보인다 |
| 첫 챕터만 먼저, 나머지는 뒤에서 받는다 (지금) | 시작은 빠르고, 뒤에서 받기 전에 다른 챕터 맵을 열면 그 판만 Graphics 바탕이 보인다 |

## 비슷한 문제를 알아보는 법

`manualChunks`로 라이브러리를 떼어 낸 뒤라면 아래를 확인해 볼 만합니다.

- 빌드 결과의 JS 파일 수가 크게 줄었다
- 라이브러리 이름으로 된 청크가 생각보다 크다
- `index.html`에 그 청크가 `modulepreload`로 들어가 있다
- 개발자 도구 네트워크 탭에서, 예전에는 나중에 받던 파일이 첫 화면부터 받아진다

빌드 로그에서 분리 전후의 청크 목록을 나란히 놓고 보면, 어떤 청크가 사라지고 어디로 합쳐졌는지 바로 보입니다.

## 함께 보면 좋은 글

배포 후 브라우저가 옛 JS를 계속 쓰는 문제와 파일 이름 해시 전략은 [정적 JS 캐시 전략 비교](/posts/web-performance/static-js-cache-strategy)에서 다뤘습니다. `immutable` 캐시와 재검증은 [HTTP 캐시 정리](/posts/web-performance/http-cache-basics)에 있습니다. HTML 쪽에서 같은 CSS가 여러 번 실렸던 일은 [정적 블로그 HTML이 300KB였던 이유](/posts/web-performance/inline-css-html-size)에 정리했습니다.

## 참고

- [output.manualChunks](https://rollupjs.org/configuration-options/#output-manualchunks) (Rollup): 함수형 `manualChunks`와 `getModuleInfo`
- [Renderers](https://pixijs.com/8.x/guides/components/renderers) (PixiJS): `autoDetectRenderer`와 렌더러 선택
- [rel=modulepreload](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Attributes/rel/modulepreload) (MDN): 모듈 스크립트를 미리 받는 방식
