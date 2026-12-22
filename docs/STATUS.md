---
dogear: 1
name: "seonghoho / tech-book"
summary: "프론트엔드 기술 블로그 겸 포트폴리오(seonghoho.com). AdSense가 12월에 다시 '가치가 별로 없는 콘텐츠'로 반려해, 글에 직접 조작하는 데모를 넣고 얇은 페이지를 색인에서 뺐다. 12/22 배포하고 12/23 색인을 요청했다. 재크롤링을 기다린다."
stage: live
platforms: [web]
updated: 2026-12-23T08:17:47+09:00
monetization: [adsense]
links:
  site: https://seonghoho.com
milestone:
  name: "AdSense 재신청 준비(데모 13개 · 배포 · 재크롤링 확인)"
  done: 2
  total: 3
local_path: ~/Documents/projects/tech-book
---

## 지금

- AdSense가 12월에 다시 "가치가 별로 없는 콘텐츠"로 반려했다(AdSense 사이트 목록의 최종 업데이트 12/19, 결과 확인 12/22). 12월 초 sitemap 기준 색인이 44개였으므로 11월에 세운 "색인 부족" 가설은 맞지 않았다.
- 12/22 운영 사이트를 크롤링해 다시 진단했다. 응답·canonical·ads.txt·광고 스크립트는 정상. SVG·Three.js 글 13편이 비슷한 틀에 확인할 거리가 없고, 600~1,600자짜리 프로젝트 상세 14쪽이 색인 대상이며, 글 1편짜리 태그 페이지가 70개 넘게 링크돼 있었다. 첫인상도 포트폴리오에 가까웠다.
- 고친 것: 직접 조작하는 데모 13개, 글의 틀린 설명 수정과 반복 정리 문단 삭제, 메뉴·홈·카테고리를 글 중심으로 변경, 얇은 페이지 noindex. sitemap은 61개에서 52개가 됐다.
- 새 글 `frontend-troubleshooting/cloud-coverage-fbm-distribution.md`(12/22)를 썼다. 3D 레포 e51cd7d·aec1064와 대조했고 수치는 테스트로 확인한다. 공개 글은 41편(Upscayl 글은 noindex로 목록에서 뺌).
- 12/22 배포(e963a6d). 운영 사이트에서 sitemap 52개 모두 200·canonical 일치, 데모 글 13편과 새 글 데모 동작 확인.
- 이번에 넣은 1인칭 문장을 원래 글·게임 커밋과 대조했다. 근거가 없는 7문장(겨냥도, 금액 정규식, 리사이즈, 짐벌락, Raycaster, 구름 글 2곳)과 구름 글 표의 열 이름을 고쳐 배포했다(928d6c8, 88e3316).
- 서브도메인 rewind·wish·mind-garden·space-defence·putt 홈에 소개 문구를 넣어 각 레포에서 배포했다(12/22). dotori·hankan·relic-defence·dogear는 그대로 둔다.
- 12/23 Search Console에서 sitemap을 다시 제출하고(성공, 52쪽) 색인 생성을 15건 요청했다: 홈, 새 구름 글, 데모를 넣은 기존 글 12편, 렌더링 순서 글. 직접 조치는 없다. 요청 전 겨냥도·리사이즈·좌표 변환·undo/redo·구름 글은 색인에 없었다.
- 브랜치 `master`. `tsconfig.json`(빌드가 바꾸는 로컬 변경)은 커밋 금지. 원래부터 미추적: `docs/testing-study/`, 7월 AdSense spec·plan 2개, `.claude/`.

## 다음

1. URL 검사로 색인을 요청한 글의 최근 크롤링 날짜가 12/23 이후로 바뀌었는지 확인한다.
2. 확인되면 AdSense 재신청. 심사 중에는 구조를 바꾸지 않는다.
3. 다음 글감은 `post-backlog-2026-11.md`에서 고른다. 데모로 보여 줄 수 있는 주제를 먼저 쓴다.
4. (passedu 레포) sqld-1-0092가 정답 길이 단서 문항(1.3배 이상)이라 다시 써야 함.
5. /projects 후속: passedu 도메인이 생기면 링크 추가, 유물 랜덤 디펜스 게임 화면 캡처 추가, benefitkr 재판단.
6. 후속글: iOS 스마트 앱 배너 정리, 유니버설 링크 PoC 결과 덧붙이기.

## 작업 흐름

- [x] AdSense 거절 원인 진단과 보완 제안서(10/13)
- [x] 사이트 톤 정리, AI 말투 제거(10/15)
- [x] Pretendard dynamic subset으로 모바일 LCP 개선(10/15)
- [x] 소프트 404 → 실제 404 수정(10/21)
- [x] 글 목록·상세 재설계, 홈·About 개편(10/20~10/29)
- [x] 글 30편 채우기(34편)
- [x] draft 7편 발행(11/06)
- [x] /projects에 개인 앱 6개와 앱 상세 페이지 추가(11/09)
- [x] AdSense 재심사 결과 확인(11/12, 가치가 별로 없는 콘텐츠)
- [x] 3주 치 글 주제 목록(11/12)
- [x] /projects 앱 소개 갱신과 passedu·유물 랜덤 디펜스·꼬마법사 추가(11/30)
- [x] 예약 발행(11/13~12/01, 7편)
- [x] 색인 40개 넘기기(12월 초 44개)
- [x] AdSense 두 번째 반려 뒤 재진단과 사이트 개편·배포(12/22)
- [x] 게임 서브도메인 5곳 홈에 소개 문구(12/22)
- [x] 새로 넣은 1인칭 문장 대조와 수정(12/22)
- [x] sitemap 재제출과 색인 요청 15건(12/23)
- [~] 바뀐 글 재크롤링 확인
- [ ] AdSense 재신청
- [ ] 스마트 앱 배너 후속글

## 문서

- [README](../README.md)
- [사이트 방향](site-direction.md)
- [콘텐츠 모델](content-model.md)
- [SEO·게시 운영](seo-publishing.md)
- [UI 리팩터링 메모](site-ui-refactor-notes.md)
- [관리자 에디터](admin-editor.md)
- [AdSense 승인 보완 제안서](adsense-approval-proposal.md)
- [AI 말투 점검(2026-10-15)](ai-tone-review-2026-10-15.md)
- [글 주제 목록(2026-11)](post-backlog-2026-11.md)
- 테스트 공부 노트: `testing-study/01-test-map-hankan-dotori.md` (로컬 전용, 아직 커밋 안 됨)
- 설계·계획: `superpowers/specs/`, `superpowers/plans/`
