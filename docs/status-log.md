# 작업 기록

## 2026-12-23 · Search Console sitemap 재제출과 색인 요청
- 한 일: sitemap.xml 재제출(성공, 52쪽). 색인 생성 요청 15건 접수: 홈, `cloud-coverage-fbm-distribution`, `korean-money-regex`, `return-path-dot-segments`, `snowflake-id-number-precision`, `today-before-9am-kst`, `svg-editor-interaction-debugging`, `svg-history-snapshot-undo-redo`, `svg-pointer-coordinate-transform`, `svg-resize-handle-constraint`, `three-js-gimbal-lock`, `three-js-line-basic-meterial`, `three-js-raycaster-hit-area`, `three-js-rendering-priority-debugging`, `http-cache-basics`.
- 확인: 색인 보고서(12/18 기준, 서브도메인 포함)는 색인 88, 미색인 93. 직접 조치 없음. 요청한 글 중 5편(구름, 겨냥도, 리사이즈, undo/redo, 좌표 변환)은 색인에 없던 상태였다. AdSense는 "주의 필요 · 가치가 별로 없는 콘텐츠"(최종 업데이트 12/19), ads.txt 승인됨.
- 결정: AdSense 재신청은 바뀐 글이 다시 크롤링된 뒤에 한다. 이번에는 신청하지 않았다.
- 다음: 요청한 글의 최근 크롤링 날짜 확인, 이후 재신청.

## 2026-12-22 · 근거 없는 1인칭 문장 교체
- 한 일: 글 5편의 문장 6개와 구름 글 "다른 방법" 표를 확인된 사실만 남기게 고쳐 배포(88e3316). 운영 글 5편에서 반영을 확인했다.
- 결정: 글을 보강할 때 직접 하지 않은 확인·실험을 1인칭 경험으로 쓰지 않는다. 확인한 버전과 사실만 적는다.
- 다음: sitemap 재제출과 색인 요청, 재크롤링 확인 뒤 재신청.

## 2026-12-22 · 1인칭 문장 대조와 서브도메인 소개 문구
- 한 일: 겨냥도 글 7절의 "2026년 12월에 다시 만들어 보고" 문장을 확인된 사실만 남기게 고쳐 배포(928d6c8). 이번에 넣은 다른 문장도 원래 글·3D 커밋과 대조해 고칠 6개를 추렸다. 서브도메인 홈 5곳에 소개 문구를 넣어 배포했다: rewind-tower 3ede7ac, cherry-wish 2f23528(example.com 임시 상품 버튼도 제거), mind-garden c4e7b7e, space-cleanup-defense 06242bc, green-putt PR 83(dbfba7e). green-putt PR 82(완성도 1차)도 머지했다(963b9a8).
- 결정: 서브도메인 dotori·hankan·relic-defence는 다른 정적 페이지에 소개가 있고 dogear는 로그인해야 쓰는 도구라 그대로 둔다.
- 다음: 6문장 교체 여부 결정, sitemap 재제출과 색인 요청, 재크롤링 확인 뒤 재신청.

## 2026-12-22 · AdSense 재반려 대응: 글 데모와 색인 정리
- 한 일: 운영 사이트 61쪽을 크롤링해 원인을 다시 봤다. 글 13편에 직접 조작하는 데모를 넣고(새 글 1편 포함) 틀린 설명을 고쳤다(리사이즈 비율과 최소 크기 순서, `visible = false`도 Raycaster에 잡힘, 겨냥도 앞뒤 분리). 메뉴를 글·프로젝트·소개로 바꾸고 홈에 "직접 해보는 글"을, 카테고리에 한글 이름과 소개문을 넣었다. 카테고리·태그의 `?page=2`가 1페이지로 나오던 문제도 고쳤다.
- 결정: 색인 수는 반려 원인이 아니라고 본다(44개에서도 반려). 프로젝트 상세는 mathcanvas만, 카테고리는 글 3편 이상만 색인한다. Upscayl 글은 공식 문서를 옮긴 사용법이라 noindex로 빼고 주소는 유지한다.
- 외부 기록: AdSense 두 번째 "가치가 별로 없는 콘텐츠" 반려(결과 확인 12/22, 재신청일은 기록 없음).
- 배포: e963a6d. 운영 sitemap 52개 응답과 새 글 데모를 확인했다.
- 다음: 1인칭 문장 검토, sitemap 재제출과 색인 요청, 재크롤링 확인 뒤 재신청.

## 2026-12-02 · PixiJS 청크 글 공개
- 한 일: draft로 두었던 `web-performance/pixi-manual-chunk-tradeoff.md`를 slime-village 커밋 f14440c(manualChunks·isEagerBackground, 이후 61커밋)와 대조하고 date 12/01로 공개(b028f2d). 로컬에서 그림·표 렌더 확인. 앞선 /projects 커밋 2개와 함께 push.
- 다음: 12/01 글 색인 요청, 다음 글은 benefitkr AdSense 반려 대응 또는 passedu 부정형 발문 비율.

## 2026-11-30 · /projects 앱 소개 갱신과 앱 3개 추가
- 한 일: 개인 앱 레포의 11/9 이후 커밋·STATUS를 보고 소개를 고쳤다(한칸 영어판, 다람쥐 퍼즐 일곱 언어·접근성, 궤도 청소대 프로덕션 승인, View Racer 차 24대·트랙 8개·힐링 도장, 그린 퍼팅 오늘의 홀·Android 포장). passedu·유물 랜덤 디펜스·꼬마법사 카드와 썸네일·스크린샷을 더해 커밋(580488e).
- 결정: passedu는 workers.dev 주소라 링크 없이 '개발 중'으로 둔다. benefitkr는 정보 블로그라 포트폴리오에서 애드센스용으로 읽힐 수 있고 AdSense·색인 재평가 중이라 보류. 되감기 탑은 레포의 현재 이름 '꼬마법사'로 싣는다. tsconfig.json·PixiJS draft 글은 기존 기록대로 커밋하지 않았다.
- 다음: push, passedu 링크·유물 디펜스 갤러리는 자료가 생기면 추가.

## 2026-11-17 · 궤도 청소대 app-ads.txt 누락 대응
- 한 일: AdMob "app-ads.txt 없음" 원인 확인. 궤도 청소대 Play 등록정보 웹사이트가 `https://seonghoho.com`인데 이 도메인에 `/app-ads.txt`가 404였다(도토리는 등록정보가 dotori.seonghoho.com이라 정상). `public/app-ads.txt`를 추가해 로컬 커밋(9b70c27)했다가 push 전에 되돌렸다.
- 결정: AdMob은 등록정보 웹사이트 주소 기준으로 찾는다. 이 사이트에 파일을 두지 않고 Play 등록정보 웹사이트를 `https://space-defence.seonghoho.com`으로 바꾼다.
- 다음: (궤도 청소대 쪽) Play 등록정보 변경 후 AdMob에서 업데이트 확인.

## 2026-11-12 · AdSense 재거절 진단과 매일 발행 시작
- 한 일: AdSense "가치가 별로 없는 콘텐츠" 결과를 Search Console과 대조(sitemap 기준 색인 21/51). 개인 레포 커밋에서 3주 치 주제 21개를 뽑아 `docs/post-backlog-2026-11.md`로 정리. 첫 글(한글 자모 흩어짐, date 11/13) 커밋·push(70f634c).
- 결정: 서브도메인은 주원인이 아니고 색인 부족과 짧은 이력이 원인으로 판단. 자동 생성 글은 이 도메인에 올리지 않고, 커밋·diff·테스트로 확인되는 내용만으로 글을 쓴다. 경험 빈칸(확인 필요 주석)은 남기지 않는다. 재신청은 색인 40개 이상 + 2~3주 뒤.
- 다음: 11/13 공개 확인과 색인 요청, 11/14 LitMood 세션 복구 글 초안, 미색인 17개 이유 확인.

## 2026-11-09 · /projects에 개인 앱 소개와 상세 페이지 추가
- 한 일: 개인 앱 6개를 팀 프로젝트와 한 그리드로 보여주고 필터 칩·구분 배지·Play/플레이 버튼을 달았다(eb70822). 앱마다 상세 페이지와 스크린샷 갤러리를 만들고 문구를 입니다체로 맞췄다(eb58281). 리뷰에서 나온 필터 링크 하이드레이션 오류와 정적 HTML 카드 중복을 고쳤다.
- 결정: 완성도 높은 앱만 싣는다(퍼팅게임은 체험 가능해서 포함). 영수증 포토부스는 작업 기록만 보여주고 자체 사이트로는 링크하지 않는다. 앱과 팀 프로젝트는 같은 `/projects/{slug}` 주소를 쓴다.
- 다음: 커밋 2개 push와 배포 확인, View Racer·그린 퍼팅 화면 캡처는 선택.

## 2026-11-06 · draft 7편 발행
- 한 일: draft 7편(10/29~11/04)의 draft 표시를 지우고 운영 빌드로 7편 페이지 생성을 확인한 뒤 push(93c1b5f). 미추적이던 return-path·r2 글도 함께 올림. 글 34편으로 재신청 기준 30편 달성.
- 다음: 새 글 색인 요청, Search Console 확인 후 AdSense 재신청, 스마트 앱 배너 후속글.

## 2026-11-05 · 유니버설 링크·캐시 초안 3편 draft 커밋
- 한 일: iOS 커스텀 스킴 오류 알림과 유니버설 링크 PoC 글 작성, HTTP 캐시 기본·정적 JS 캐시 전략 글과 함께 draft로 커밋·push(e21a139). 날짜를 11/01·11/02·11/03으로 조정해 기존 10/31·11/04 draft 사이에 배치. app-link 카테고리 등록.
- 결정: 저장소가 공개라 회사 기능 흐름·회사 코드·운영 도메인·내부 프로젝트명은 글에서 빼고 일반 사례와 직접 쓴 예제로 대체.
- 다음: draft 발행 일정 정하기, 스마트 앱 배너 후속글, 유니버설 링크 PoC 결과 덧붙이기.

## 2026-11-04 · Dogear 상태 문서 생성
- 한 일: README, AGENTS.md, docs(사이트 방향·AdSense 제안서·testing-study), 10/21 인계 문서, 최근 60일 git log, 글 파일의 draft 상태를 읽고 STATUS.md 초안을 만들었다.
- 다음: 사용자 검토 후 확인 필요 항목(지난 초안 발행 일정, 재신청 시점, 7월 AdSense 계획 유효 여부, 색인 글 수) 채우기.

## 2026-10-29 · 홈·About 개편과 작성자 구조화 데이터
- 한 일: 홈을 최소 인덱스 레이아웃으로 교체, About 중복 소개 제거와 고정 섹션 탭, 글 목록 행 전체 클릭, Blog·BlogPosting·ProfilePage를 한 작성자로 연결, 글 페이지 카테고리 레일 제거.

## 2026-10-26 · frontend-testing 연재와 네이버 인증
- 한 일: jsdom 없이 컴포넌트 테스트 글 작성(10/27 발행, 10/28 테스트 층위 글 추가), SSR onError·오전 9시 KST 글 발행, 네이버 서치어드바이저 인증 메타 추가.

## 2026-10-21 · 404 수정과 폰트 서브셋 글
- 한 일: loading.tsx와 Suspense 때문에 생기던 소프트 404를 실제 404로 수정, Pretendard dynamic subset 글(모바일 LCP 13.7s → 4.5s) 발행, 초안 4편 추가.
- 결정: 예약 발행 때문에 dynamicParams=false는 쓰지 않는다.

## 2026-10-20 · 글 목록·상세 재설계
- 한 일: /posts를 줄 목록으로, 글 상세 단순화, 1,500자 미만 글 3편 합침(308 리디렉션), 페이지네이션 아카이브 noindex 유지, BFF 연재 3편째 발행.

## 2026-10-15 · 사이트 톤 정리와 폰트 서브셋
- 한 일: 사이트 문구와 글에서 AI 말투 제거, Pretendard를 dynamic subset으로 제공, Claude Code 워크플로우 글 발행.
