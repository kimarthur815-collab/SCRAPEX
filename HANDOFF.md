# 로봇 칼싸움 (SCRAPEX) — 인수인계 (2026-12-14, 56까지)

## 0. 새 대화에서 처음 보낼 말 (복사해서 붙여넣기)

> GitHub 저장소 kimarthur815-collab/SCRAPEX 는 내가 만들고 있는 폰·PC용 HTML 3D 로봇 칼싸움 게임이야. 저장소를 연결해서 HANDOFF.md를 먼저 끝까지 읽어 줘. 거기 적힌 내 작업 규칙대로 이어서 해 줘. 게임은 index.html(+ 같은 폴더의 pose.html · manifest.json)이고, 결과는 아티팩트로 올리고(index.html · pose.html · manifest.json 셋 다) 저장소에도 올려 줘. 다음 할 일은 HANDOFF.md의 '6. 남은 일' 1번부터야.

---

## 1. 프로젝트 한눈에

- **무엇**: 폰·PC 브라우저에서 도는 3D 로봇 칼싸움 격투 게임. 파일 하나(index.html, 약 420KB)에 다 들어 있음.
- **바로 하기**: GitHub Pages — https://kimarthur815-collab.github.io/SCRAPEX/ (저장소 Settings → Pages → Deploy from a branch → main · / (root)로 켜 둬야 열림)
- **기술**: Three.js r0.170 (cdn.jsdelivr.net에서 importmap으로 불러옴), EffectComposer + UnrealBloom. 인터넷 연결이 있어야 실행됨.
- **pose.html**: 메뉴의 '자세 만들기'가 iframe으로 여는 자세 편집 도구. **index.html과 같은 폴더에 같은 이름으로** 있어야 함.
- **manifest.json (53)**: 홈 화면에 추가해서 열 때 전체화면 · 가로로 열리게 하는 설정. index.html과 같은 폴더에.
- **메뉴**: AI 대전(난이도 고르기) · 연습(주황 연습 로봇) · 자세 만들기.
- **조작 (PC)**: W A S D 이동(두 번 꾹 누르면 달리기) · 마우스 시점 · Space 점프 · H 공격(누른 방향 쪽으로 벰, 꾹 누르면 강공격 모으기 → 놓으면 벰) · K 막기 · Ctrl(또는 C) 앉기 · R 연습 로봇 새로 · Esc 메뉴(AI 대전).
- **조작 (폰)**: 방향 버튼 이동(두 번 꾹: 달리기) · 빈 곳 드래그로 시점 · 점프/공격/막기 버튼 · 방향 버튼 가운데로 앉기.
- **폰 가로 (52)**: 폰을 세로로 들면 화면 전체(메뉴·버튼 포함)를 시계 방향으로 90° 돌려 보여 줌 → 폰 윗부분을 왼쪽으로 돌려 가로로 들면 똑바로 보임 (자동 회전을 꺼 둬도 됨). PC·가로 폰은 그대로.
- **전체화면 (53)**: 위쪽 '전체화면' 버튼으로 켜고 끔. 폰은 처음 화면을 누를 때 저절로 전체화면 + 가로 고정(되는 기기만). 아이폰 Safari는 전체화면 기능이 없어서 버튼을 누르면 "공유 → 홈 화면에 추가" 안내가 뜸 (홈 화면에서 열면 주소창 없이 전체화면, 버튼은 숨김). claude.ai 아티팩트 안에서는 전체화면이 막혀 있어서 안내만 뜸.
- **아이폰 여백 (55)**: 화면을 90° 돌릴 때 노치·홈 막대 여백(safe-area)도 같이 돌려서 버튼이 가려지지 않게 함.

### 게임 규칙 (지금까지 사용자가 정한 것)
- 가슴의 **코어**가 두동강 나면 짐. 3판 2선승. 30초 동안 아무도 못 맞히면 무승부.
- **재기불능**(칼 쥘 팔이 없음 · 칼을 놓침 · 팔다리가 다 없음)이면 "재기불능 3·2·1"을 센 뒤 짐. 둘 다 재기불능이면 무승부.
- 다리가 잘려도 지지 않음: 한 다리면 외다리로 콩콩 뛰며 싸우고, 두 다리가 다 없으면 팔로 기면서 싸움. 골반도 잘림.
- 다리 없이 팔 하나만 남으면 칼은 계속 쥐고, 대신 기어가지 못함(제자리에서 천천히 돌기·베기는 됨).
- **맞는 규칙**: 흰(주황) 장갑판은 맞으면 떨어져 나가고 칼이 튕김. 검은 부분은 약한 공격 1번째엔 칼자국만(칼이 박혀 멈춤), 2번째에 잘림. 벤 자리 그대로 잘리고 전선이 나옴.
- **강공격**: 모은 만큼 셈. 장갑째로 베고 검은 부분도 한 번에 자름(많이 모으면 여러 군데, 가드도 뚫음).
- **공중 내려베기(㊸)**: 점프해서 떠 있을 때 공격 키 = 방향 상관없이 내려베기. 장갑을 떼고 계속 지나가며 검은 부분을 한 번에 자르되 한 군데까지. 착지하면 0.32초 쉼.
- **다리 없을 때 방향별 기술 (㊹~㊼)**: ↑ 올려베기(CRU) · → 왼쪽→오른쪽 낮은 가로베기(CRR) · ← 와 방향 없음 = 오른쪽→왼쪽 낮은 가로베기(CR) · ↓ 앞 바닥까지 내려찍기(CRD) · ↖ ↗ 비스듬히 올려베기(CRUL·CRUR) · ↙ ↘ 비스듬히 내려베기(CRDL·CRDR). 왼손으로 쥐면 좌우 반대. 연계기술 없이 방향마다 기술 하나.
- **떨어진 조각 (51)**: 바닥에 떨어진 팔·다리·장갑 조각도 베는 칼에 닿으면 벤 자리대로 한 번에 두 조각, 칼은 멈추지 않고 지나감. 작아질 때까지 계속(반지름 5cm보다 작은 조각은 안 잘림). 칼은 바닥에서 5cm 아래로 안 내려가서 아주 납작한 조각은 못 벰.
- **조각 수 (54)**: 바닥에 떨어진 조각은 최대 40개. 넘으면 오래된 것부터 바닥 아래로 천천히(약 4초) 가라앉아 사라짐.
- **앉아서 공격 (56)**: ↓(거의 똑바로 아래) = 앞 바닥까지 내려찍기(CLD) — 서 있는 로봇도 바닥에 떨어진 조각·누운 상대를 벰(칼이 바닥 5cm 위까지). ↑ = 올려베기(U), 방향 없음·←·→·대각선 = 낮은 가로베기(CL). AI는 CLD를 아직 안 씀(앉은 채로 벨 땐 전처럼 CL).
- **AI**: 다리 없으면 상대가 서 있을 땐 ↑ ↖ ↗ ← → 위주, 낮으면(앉음·다리 없음·누움) ↓ ↙ ↘ 위주(열 번에 두 번쯤 아무 방향). 거리는 어려울수록 바짝(어려움은 몸이 닿을 만큼, 지쳐도 1.0m까지만 물러남 · 보통 1.4m · 쉬움 그대로). 베기 시작하는 거리는 전과 같음.
- **스테미나**: 약한 공격 15 (2초에 가득 참), 공중 내려베기 21, 강공격 30+20×모은 정도.
- **무기**: 메카 느낌 카타나. 칼집 없이 등에 대각선으로 매달고 있다가 라운드 시작 때 오른손으로 뽑음. 평소엔 한 손, 막기·강공격은 두 손.
- 머리 디자인은 B(날렵형).

---

## 2. 사용자 작업 규칙 (꼭 지킬 것)

1. **"내가 말 안한건 임의로 정하지 말고 질문해 그리고 오브젝트같은 건 버티컬 슬라이싱으로 하나하나 공들여서 만들어"**
   - 정해지지 않은 건 만들기 전에 물어보기 (고를 수 있는 보기 + 추천 표시).
2. **"하나 할 때마다 간단하게 설명만 하고 보여줘"**
   - 하나 끝날 때마다: 짧은 한국어 설명 + 아티팩트에 새 버전 올리기. 번호는 57부터.
   - **영상(MP4)은 만들지 않기**: "만들고 영상으로 보여주는 거 토큰 많이 들면 하지마" → 지금은 영상 없이 설명 + 아티팩트만. 확인용 그림도 꼭 필요할 때만 조금.
3. 코딩 지침: 코딩 전에 가정을 밝히고 모르면 질문 · 단순하게(요청하지 않은 기능 추가 금지) · 최소한으로 고치기(요청과 관련된 줄만) · 확인할 수 있는 목표를 세우고 실제로 확인.
4. 한국어로, 쉬운 말로 답하기.
5. 아티팩트 「로봇 칼싸움」 (claude.ai 아티팩트, index.html + pose.html + manifest.json)에 새 버전으로 올림. 저장소에도 올려 달라고 하면 이 저장소(main)에.

---

## 3. 버전 기록 (최근)

| 번호 | 내용 |
|---|---|
| ㊶ | 재기불능 3·2·1 패배 · 다리 없고 팔 하나면 칼 쥔 채 제자리 |
| ㊷ | 외다리 앉기 · 떨어진 조각이 바닥에 눌려 들어가던 버그 고침 |
| ㊸ | 공중 내려베기 (서서 점프 · 다리 없을 때 팔 점프) — 영상은 건너뜀 |
| ㊹ | 다리 없을 때 ↑ 올려베기 (방향별 기술 고르는 코드 포함) |
| ㊺ | 다리 없을 때 → 가로베기 |
| ㊻ | 다리 없을 때 ↖ ↗ 비스듬히 올려베기 |
| ㊼ | 다리 없을 때 ↙ ↘ 비스듬히 내려베기 |
| ㊽ | 다리 없는 AI도 방향 기술 사용 (상대 따라 고름) |
| ㊾ | AI 거리: 어려울수록 바짝 (near·far·back·reach 값) |
| ㊿ | 겹침 고치기: 칼 뽑기 칼자루→팔뚝 5.1→2.4cm · 붙어 싸울 때 칼·손·팔이 상대 몸을 피함(맞히는 순간 빼고) · 앉아 강공격 팔→왼허벅지 없앰 · 앉아 베기(CL) 무릎 쪽 겹침 줄임 · 앉은 자세 칼 조금 높게 |
| 51 | 떨어진 조각도 다시 베기 · 다리 없을 때 ↓의 맞히는 구간을 칼끝이 바닥에 닿을 때까지 늘림 |
| 52 | 폰을 세로로 들면 화면 전체를 90° 돌려 가로로 보여 줌 |
| 53 | 전체화면: 버튼 + 폰은 첫 터치 때 저절로 · 가로 고정(되는 기기만) · 아이폰은 홈 화면 앱(manifest.json · 메타 태그) |
| 54 | 떨어진 조각 최대 40개 (넘으면 오래된 것부터 바닥으로 가라앉아 사라짐) |
| 55 | 화면을 90° 돌릴 때 아이폰 여백(safe-area)도 같이 돌림 |
| 56 | 앉아서 ↓ = 앞 바닥까지 내려찍기(CLD) · AI는 앉아서 벨 때 전처럼 CL |

---

## 4. 코드 지도 (index.html 안, 이름으로 찾기)

- **Motion 클래스** (로봇 한 대의 움직임): `update(dt,t)` 순서 = 입력·조준 → 막기/앉기(`crW`)/강공격 모으기(`chgW`) → 공격 입력(`attackQueue`) · 기억해 둔 베기(`atkBuf`) · 공중 베기 예약(`airQ`) → 원하는 속도(`vDes`) → 몸 돌림 → 점프(`startJump`/`startArmJump`) → 다리 모드별 `walk()`/`limp()`/`crawl()` → `solveLeg` · `stumpIK` → `upper()` · `swordIK()`(칼·손: 안에서 `atkStep` → `swordAvoid`) · `armAvoid`.
- **공격**: `attackQueue` → `atkTry`(스테미나) → `atkBegin`(동작 이름 고르기 — 다리 없을 땐 `cid` = 'CR'+세로(U/D)+가로(L/R), ←와 방향 없음은 'CR', 없는 이름이면 'CR' · 앉았을 땐(`crW`>0.5) ↑ 'U' · ↓ 'CLD' · 나머지 'CL') → `atkStep` · `movePose` → `atkDone`.
- **동작 열쇠 `KMOVE`**: D · UL · U · CR · CRD · CRU · CRR · CRUL · CRUR · CRDL · CRDR · S(강공격) · CL(앉아) · CLD(앉아서 ↓) · JD(공중). `level:true` = 칼 길을 몸 방향·가슴 자리의 수평 기준으로 정함(다리 없을 때·앉았을 때). 열쇠: t · wB · hip · hipR · spine · chest · nod · arm · path(h 손잡이, a 칼날 방향, p 팔꿈치 쪽) · pt/px · wEnd · on(맞히는 구간).
- **상수**: `KATK`(약한 공격, `air`), `KSTR`(강공격), `KCRO`(앉기), `KHOLD`(쥔 자세, `crouch`), `KDRAW`/`KRISE`(칼 뽑기), `KBLK`(막기), `AI_DIFF`(near·far 지키는 거리 · reach 베기 시작 거리 · back 지쳤을 때 물러나는 거리 …).
- **겹침 피하기**: `swordAvoid`(칼이 내 몸 + 상대 몸(맞히는 순간 빼고, 칼에 맞아 멈춘 동안은 2.5cm까지)), `armAvoid`(팔이 내 몸 + 상대 몸), 몸 거리장 `BF`/`bfLive`/`bfDeep`, 상대는 `foeOf`.
- **맞히기**: `swordHits`(칼날 선으로 상대 부품) → `impact` · `strongImpact` · `blockHit` · `gash` · `sliceAt`(자르기) · `cutQ`/`cutStep`.
- **떨어진 조각 베기 (51)**: `debrisHits`(칼날 선으로 `physics.bodies` 조각) → `debQ`/`debStep` → `cutDebris`(조각을 둘로, `sliceMesh` 재사용, `makeBodyFromGroup`으로 새 물리 조각). 떨어진 메시는 `userData.kind='loose'`, 원래 종류는 `userData.k0`. `DEB_MIN`=0.05 · `DEB_MAX`=40 (넘으면 `physics.trim()`이 오래된 것부터 `sink`로 옮겨 가라앉힌 뒤 지움).
- **떨어진 조각 물리**: `physics` (`add` · `step` · `stepBody` · `collide` · `vsRobot`).
- **AI**: `Brain.update()` — 자기 조종값(`c.mx c.my c.atkQ c.blk c.crouch c.yaw`), 다리 없을 땐 `lowF`(상대가 낮음)에 따라 방향 고름. 앉은 채로 ↓를 고르면 방향 없음으로 바꿔 CL (CLD는 안 씀, `c.atkQ` 줄).
- **화면·입력**: `fitView`(화면 크기 · 세로 폰이면 body를 90° 돌림) · `ROT` · `vwW()/vwH()`(게임 화면 너비·높이) · `pt(e)`(터치 자리 → 돌린 화면 안 자리) · `padAt` · `turnView` · `goFull`/`exitFull`(전체화면 + `screen.orientation.lock('landscape')`, 막히면 `toast`) · 폰 첫 터치 자동 전체화면(`pointerdown` 한 번) · 안전 여백은 CSS 변수 `--sat --sar --sab --sal` (돌렸을 땐 `html.rot`에서 서로 바꿔 넣음).
- **경기 흐름**: `GAME`(mode, state intro/fight/ko/over, wins, round) · `gameTick` · `startMatch` · `startRound` · `downOf` · `banner()`.

---

## 5. 테스트 만드는 법 (tests/)

- **준비**: Node + `npm i three@0.170.0 playwright`, 크롬(`/usr/bin/google-chrome`). 테스트들은 게임을 `/home/claude/robot/robot.html`로, three를 `/home/claude/robot/node_modules/three`에서 읽게 되어 있음 → `mkdir -p /home/claude/robot && cp index.html /home/claude/robot/robot.html && cp pose.html /home/claude/robot/ && cp -r tests/fx tests/dbg_reset.mjs /home/claude/robot/` 후 거기서 `npm i` (`FILE=파일명` 환경변수로 다른 파일도 됨).
- **테스트 모드**: 주소 뒤에 `?test` → `window.__T`. `T.frame(dt)`로 한 프레임씩 돌리고 `T.setRender(false)` 뒤 필요할 때만 `T.render()`. 주요 것: startMatch(난이도) · startPractice · setDummy · slashNode · cutDummy · motion/robot/dummy · ctl(입력) · CLOCK · GAME · KMOVE · KRISE · physics · aiPlayer.
- **크롬 옵션**: `--use-gl=angle --use-angle=swiftshader --enable-unsafe-swiftshader`, three CDN 요청은 page.route로 로컬 파일을 돌려줌.
- **회귀 테스트 묶음**: `fx/live_atk.mjs` · `dbg_reset.mjs` · `fx/menu_check.mjs` · `fx/real_input2.mjs` · `fx/pad_input.mjs` · `fx/strong_test.mjs` · `fx/contact_test.mjs` · `fx/ai_match.mjs 난이도1 난이도2 초` · `fx/air_test.mjs` · `fx/down_test.mjs`. 문법은 `python3 fx/chk.py` (모듈 스크립트를 뽑아 `node --check`).
- **겹침 검사**: `fx/clip_tour.mjs [장면이름]` (`SPLIT=1`이면 동작별) — 장면 '기며 방향별' 추가. 한 동작 프레임별: `fx/cr_clipf.mjs`(다리 없이 · `DIR` `CRAWL` `MOVES`), `fx/crouch_atk.mjs`·`fx/crouch_str.mjs`(앉아서 · `DIR=0,-1`이면 CLD), `fx/draw_clip.mjs`(칼 뽑기), `fx/ai_pen.mjs`(AI끼리 칼이 상대 몸에 박힌 순간), `fx/var_eval.sh`·`var_eval2.sh`(변형 json 비교).
- **새로 만든 시험**: `fx/crpk.mjs`(다리 없이 벤 동작 그림 · `MOVES=json`으로 KMOVE를 파일 고치지 않고 바꿔 끼움) · `fx/crhit.mjs`(연습 로봇의 어디에 맞나) · `fx/ai_legless_dir.mjs`·`ai_legless_hit.mjs`(다리 없는 AI 기술) · `fx/ai_dist.mjs`(난이도별 AI 거리) · `fx/deb_test.mjs`(떨어진 조각 베기) · `fx/reach_floor.mjs`(기술마다 칼이 가장 낮게 가는 높이 · `MOVES` 됨) · `fx/rot_test.mjs`(폰 세로 90° 돌리기 · 입력 방향) · `fx/full_test.mjs`(전체화면 버튼 · 폰 첫 터치) · `fx/deb_perf.mjs`(조각 수에 따른 한 프레임 계산 시간) · `fx/deb_crouch.mjs`(앉아서 ↓로 바닥 조각 베기 · `MOVES` 됨) · `fx/crpk.mjs`에 `CROUCH=1`(다리 안 자르고 앉아서) · `fx/m_cld.json`(CLD 최종 열쇠).
- **테스트 함정**
  - `T.motion`·`T.robot`은 `startPractice()`/`startMatch()` **뒤에** 다시 받아야 함 (새 로봇이 만들어짐) — 같은 evaluate 안에서도.
  - `setDummy(true)`는 `startPractice()` **앞에**.
  - 로봇은 켜지는 데 약 230프레임(칼 뽑기) 걸림. AI 대전은 시작 연출 3.3초, AI는 약 2.3m 떨어져 시작.
  - 다리 하나만 자를 땐 `slashNode('thighL',-0.25,[0,0,-1])`처럼 **앞에서**.
  - 30초 동안 아무도 못 맞히면 무승부 → 긴 시험에선 `T.GAME.lastHit=T.CLOCK.now`.
  - 테스트 모드에선 그리기를 꺼 두므로 옮긴 물체는 `updateMatrixWorld(true)`가 필요할 수 있음.

### 꼭 기억할 버그 습관
- **한 줄 중간에 `//` 주석을 넣고 그 뒤에 코드를 이어 쓰면 뒤 코드가 통째로 주석이 됨.** 주석은 줄 맨 끝에만, 고친 뒤엔 항상 `python3 fx/chk.py`.
- KMOVE를 스크립트로 만들어 넣을 땐 `path:[…]` 끝의 `],` 쉼표를 빠뜨리지 말 것 (이번에 한 번 났음).

---

## 6. 남은 일 (순서대로)

1. **AI도 앉아서 ↓(CLD) 쓰게 할지**: 사용자에게 **물어본 상태 (답 기다림)**. 지금은 AI가 앉은 채로 ↓를 고르면 CL로 바꿔 씀.
2. **실제 폰에서 확인할 것**: 가로 고정(53) · 아이폰 여백(55)은 에뮬레이션으로는 확인 못 함.
3. **남은 겹침** (작음): 앉아서 ↓(CLD) 칼·손이 오른 정강이·허벅지에 3cm, 준비 때 칼→오른 위팔 4cm · 앉을 때 허리-허벅지 2~3cm · 앉아 강공격 되돌아올 때 팔-오른허벅지 5cm · 빠르게 돌 때 발끼리 3cm · AI끼리 싸울 때 칼이 막히는 바로 그 순간(1~2프레임) 칼이 상대 몸에 5~12cm · 칼자루 끝이 팔뚝(손목 쪽)에 묻힘 4~5cm(서서 ↑ ↗ → 등 원래 있던 것, 새 기술 ↗도 비슷) · AI끼리 다리 없이 싸울 때 손이 바닥 아래로 잠깐 내려간 적 있음(원래 있던 것, 다시 만들기 어려움).
4. **온라인 2인 대전(방 코드)**: '나중에 하기'로 정함. 아티팩트의 room 기능으로 만들 수 있음 (친구도 아티팩트를 편집자로 공유받아야 함, 신호가 늦거나 빠질 수 있음, 큰 작업).
5. **소리**: 사용자가 파일을 보내주기로 함 (기다림).
6. **증강 목록**: '나중에 정하기'로 함.
7. 한 기기 2인 모드는 빼기로 함.

---

## 7. 저장소 안

- `index.html` — 게임 최신판 (56)
- `pose.html` — 자세 만들기 도구
- `manifest.json` — 홈 화면 앱 설정 (전체화면 · 가로)
- `tests/` — 테스트 스크립트 (`fx/` 폴더 + `dbg_reset.mjs`)
- `HANDOFF.md` — 이 문서
