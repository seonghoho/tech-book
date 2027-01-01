---
title: "Three.js 첫 프레임이 멈추던 이유: 반사 화면 때문에 셰이더가 두 벌 컴파일됐다"
date: "2027-01-01"
description: "물에 비친 풍경을 그리는 Three.js 장면에서 compileAsync로 셰이더를 미리 준비했는데도 첫 프레임이 1.7초 걸렸습니다. 같은 재질이 캔버스용과 렌더 타깃용으로 따로 컴파일됐기 때문입니다. 출력 색 공간을 맞춰 셰이더 프로그램을 37개에서 22개로 줄인 방법과, 수정 전후와 다른 방법까지 다시 잰 결과를 적었습니다."
image: "/images/posts/web-performance/three-js-duplicate-shader-programs/cover-og.webp"
tags: ["Three.js", "WebGL", "Shader", "Web Performance"]
---

# Three.js 첫 프레임이 멈추던 이유

## 미리 컴파일했는데도 첫 프레임이 느렸다

[3D 초대장](/projects/invite-3d)의 첫 장면은 배를 타고 호수를 건너는 풍경입니다. 물에 산과 하늘이 비쳐야 해서, 한 프레임에 장면을 두 번 그립니다.

1. 카메라를 수면 아래로 뒤집어 렌더 타깃에 반사 화면을 그린다.
2. 원래 카메라로 캔버스에 본 화면을 그린다. 물 재질은 1번 결과를 텍스처로 읽는다.

![단풍 든 산과 노을 진 하늘이 물에 비치는 호수. 화면 아래에는 타고 있는 배의 앞부분이 보인다](/images/posts/web-performance/three-js-duplicate-shader-programs/body-01.png)

셰이더 컴파일로 화면이 멈추지 않도록 첫 프레임 전에 `compileAsync`를 불렀습니다.

```js
await gl.compileAsync(scene, cam);
frame(0.016); // 반사 화면과 본 화면을 차례로 그린다
```

그런데 여기서 준비되는 셰이더는 본 화면용뿐이었습니다. 반사 화면에 쓸 셰이더는 첫 프레임을 그리는 도중에 새로 컴파일됐습니다.

## 프로그램 수로 확인하기

`renderer.info.programs`에는 지금까지 만든 셰이더 프로그램이 들어 있습니다. `compileAsync` 직후와 첫 프레임 직후의 개수를 비교하면 미리 준비하지 못한 셰이더가 있는지 알 수 있습니다.

```js
await gl.compileAsync(scene, cam);
console.log(gl.info.programs.length); // 22

frame(0.016);
console.log(gl.info.programs.length); // 37
```

첫 프레임에서 15개가 늘었습니다. 재질을 새로 추가하지 않았는데도 늘었으니, 이미 있는 재질이 다른 설정으로 한 번 더 컴파일된 것입니다.

## 그리는 곳에 따라 출력 색 공간이 다르다

Three.js는 재질의 설정을 모아 키를 만들고, 키가 같으면 셰이더 프로그램을 함께 씁니다. 이 키에 출력 색 공간이 들어갑니다. 이 프로젝트가 쓰는 r170의 `WebGLPrograms.js`에서는 이렇게 정합니다.

```js
outputColorSpace:
  currentRenderTarget === null
    ? renderer.outputColorSpace
    : currentRenderTarget.isXRRenderTarget === true
      ? currentRenderTarget.texture.colorSpace
      : LinearSRGBColorSpace,
```

- 캔버스에 그릴 때는 `renderer.outputColorSpace`를 씁니다. 기본값은 sRGB입니다.
- 일반 렌더 타깃에 그릴 때는 항상 선형 sRGB입니다.

그래서 같은 재질이라도 캔버스용과 렌더 타깃용의 키가 달라지고, 프로그램이 따로 만들어집니다. 반사 화면에도 본 화면에도 나오는 재질은 모두 두 벌이 됩니다.

`compileAsync`는 부른 시점의 렌더 타깃을 기준으로 준비합니다. 렌더 타깃을 지정하지 않고 불렀으니 캔버스용만 만들어졌습니다.

## 색 변환을 셰이더에서 직접 하기

두 경우의 출력 색 공간이 같아지면 키도 같아집니다. 렌더러의 출력 색 공간을 선형으로 두고, sRGB 변환은 셰이더 조각에서 직접 하게 바꿨습니다.

```js
gl.outputColorSpace = THREE.LinearSRGBColorSpace;
THREE.ShaderChunk.colorspace_fragment =
  'gl_FragColor = sRGBTransferOETF(gl_FragColor);';
```

`colorspace_fragment`는 내장 재질의 프래그먼트 셰이더 끝에 들어가는 조각입니다. 원래는 출력 색 공간에 맞는 변환 함수를 부르는데, 이 조각이 항상 sRGB로 변환하게 했습니다. 재질을 만들기 전에 바꿔야 합니다.

직접 쓴 `ShaderMaterial`에는 이 조각이 저절로 들어가지 않습니다. 끝에 `#include <colorspace_fragment>`를 적어야 같은 변환을 거칩니다.

## 다시 재 보니

이 수정은 저장소의 첫 커밋부터 들어 있었습니다. 당시 문서에는 첫 로딩이 9초에서 1.4~3.9초로 줄었다고 적혀 있지만, 어떤 기기와 네트워크에서 쟀는지는 남아 있지 않습니다.

그래서 이 글을 쓰면서 첫 커밋의 장면으로 다시 쟀습니다. 위의 두 줄이 있는 버전과 뺀 버전을 비교했고, 반사용 셰이더까지 미리 컴파일하는 방법도 함께 쟀습니다.

| 항목 | 수정 전 | 둘 다 미리 컴파일 | 색 공간 통일 |
|---|---|---|---|
| 첫 프레임 직후 프로그램 수 | 37개 | 44개 | 22개 |
| `compileAsync` | 555ms | 894ms | 454ms |
| 첫 프레임 | 1,742ms | 955ms | 903ms |
| 둘을 더한 시간 | 2,283ms | 1,844ms | 1,344ms |

각각 6번씩 순서를 섞어 잰 중앙값입니다. 항목마다 중앙값을 따로 구해 위의 두 줄을 더한 값과 마지막 줄이 조금 다릅니다.

- M1 맥, Chrome 159 헤드리스, 로컬 서버, 화면 500×757에 픽셀 비율 2
- 매번 새 프로필로 열고, 드라이버가 이전 컴파일 결과를 다시 쓰지 않도록 셰이더의 변수 이름을 실행할 때마다 바꿨습니다.
- 첫 프레임 시간에는 `gl.finish()`로 GPU 작업이 끝나기를 기다린 시간이 들어 있습니다.

준비부터 첫 프레임까지 걸린 시간이 2,283ms에서 1,344ms로 약 41% 줄었습니다. 데스크톱에서 잰 값이라 휴대폰에서 얼마나 줄어드는지는 알 수 없습니다. 첫 프레임에 남은 903ms가 어디에 쓰이는지도 이번에는 나눠 재지 않았습니다.

## 다른 방법: 둘 다 미리 컴파일하기

표의 가운데는 렌더 타깃을 지정한 채로 `compileAsync`를 한 번 더 부른 결과입니다.

```js
gl.setRenderTarget(reflection);
await gl.compileAsync(scene, mirrorCamera);
gl.setRenderTarget(null);
await gl.compileAsync(scene, cam);
```

첫 프레임은 955ms로 줄어 색 공간을 통일한 경우와 비슷했습니다. 대신 프로그램은 44개로 가장 많았습니다. 반사 화면에서는 숨기는 물이나 안개의 재질도 렌더 타깃용으로 만들어졌기 때문입니다.

Three.js의 내부 조각을 건드리지 않는다는 장점이 있습니다. 외부 라이브러리의 재질이나 후처리를 함께 쓴다면 이 방법이 더 안전합니다. 이 장면은 후처리가 없고 직접 쓴 셰이더가 많아 색 공간을 통일한 상태로 두었습니다.

## 색 공간을 통일할 때 확인할 것

- **렌더 타깃의 값도 sRGB가 됩니다.** 텍스처로 읽는 쪽에서 선형으로 되돌려야 합니다. 이 장면의 물 셰이더는 반사 색을 읽은 뒤 `pow(color, vec3(2.2))`로 근사해 되돌립니다.
- **배경색이 달라질 수 있습니다.** `setClearColor`로 정한 색은 셰이더를 거치지 않고 `outputColorSpace`에 맞춰 변환됩니다. 출력 색 공간을 선형으로 바꾸면 더 어둡게 나옵니다.
- **`ShaderChunk`는 전역입니다.** 같은 페이지에서 같은 Three.js를 쓰는 다른 렌더러에도 적용됩니다.
- **Three.js 버전을 올릴 때 다시 봐야 합니다.** 공개 API로 정해진 동작이 아니라 내부 조각의 이름과 키를 만드는 방식에 기대고 있습니다.

## 비슷한 문제를 알아보는 법

반사, 거울, 후처리처럼 렌더 타깃을 쓰는 장면에서 아래에 해당하면 프로그램 수를 세어 볼 만합니다.

- `compileAsync`를 기다렸는데도 첫 프레임에서 화면이 멈춘다.
- 첫 프레임 뒤에 `renderer.info.programs.length`가 늘어난다.
- 반사를 켜거나 후처리를 처음 켜는 순간에만 끊긴다.

프로그램 수가 늘지 않는데도 느리다면 셰이더가 아니라 텍스처 업로드나 그리는 양을 먼저 봐야 합니다.

## 함께 보면 좋은 글

Three.js에서 물체가 가려지는 순서를 다룬 글은 [depthTest, depthWrite, renderOrder로 정리한 기준](/posts/svg-editor/three-js-rendering-priority-debugging)입니다. 시작할 때 받는 JS와 그림을 나눠 본 기록은 [PixiJS를 manualChunks로 떼어 낸 결과](/posts/web-performance/pixi-manual-chunk-tradeoff)에 있습니다.

## 참고

- [WebGLPrograms.js (r170)](https://github.com/mrdoob/three.js/blob/r170/src/renderers/webgl/WebGLPrograms.js): 셰이더 프로그램의 키와 `outputColorSpace`
- [WebGLRenderer](https://threejs.org/docs/#api/en/renderers/WebGLRenderer): `compileAsync`, `info`, `outputColorSpace`
- [KHR_parallel_shader_compile](https://registry.khronos.org/webgl/extensions/KHR_parallel_shader_compile/): 컴파일이 끝났는지 기다리지 않고 확인하는 확장
