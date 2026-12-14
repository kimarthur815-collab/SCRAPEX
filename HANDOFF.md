# 로봇 칼싸움 (SCRAPEX) — 인수인계 (2026-12-15, 65까지)

## 0. 새 대화에서 처음 보낼 말 (복사해서 붙여넣기)

> GitHub 저장소 kimarthur815-collab/SCRAPEX 는 내가 만들고 있는 폰·PC용 HTML 3D 로봇 칼싸움 게임이야. 저장소를 연결해서 HANDOFF.md를 먼저 끝까지 읽어 줘. 거기 적힌 내 작업 규칙대로 이어서 해 줘. 게임은 index.html(+ 같은 폴더의 pose.html · manifest.json)이고, 결과는 아티팩트로 올리고(index.html · pose.html · manifest.json 셋 다) 저장소에도 올려 줘. 다음 할 일은 HANDOFF.md의 '6. 남은 일' 1번부터야.

---

## 1. 프로젝트 한눈에

- **무엇**: 폰·PC 브라우저에서 도는 3D 로봇 칼싸움 격투 게임. 파일 하나(index.html, 약 450KB)에 다 들어 있음.
- **바로 하기**: GitHub Pages — https://kimarthur815-collab.github.io/SCRAPEX/ (저장소 Settings → Pages → Deploy from a branch → main · / (root)로 켜 둬야 열림)
- **기술**: Three.js r0.170 (cdn.jsdelivr.net에서 importmap으로 불러옴), EffectComposer + UnrealBloom. 인터넷 연결이 있어야 실행됨.
- **pose.html**: 메뉴의 '자세 만들기'가 iframe으로 여는 자세 편집 도구. **index.html과 같은 폴더에 같은 이름으로** 있어야 함.
- **manifest.json (53)**: 홈 화면에 추가해서 열 때 전체화면 · 가로로 열리게 하는 설정. index.html과 같은 폴더에.
- **메뉴**: AI 대전(난이도 고르기) · 연습(주황 연습 로봇) · 자세 만들기 · 상점(65).
- **조작 (PC)**: W A S D 이동(두 번 꾹 누르면 달리기) · 마우스 시점 · Space 점프 · H 공격(누른 방향 쪽으로 벰, 꾹 누르면 강공격 모으기 → 놓으면 벰) · K 막기 · Ctrl(또는 C) 앉기(놓친 칼 위에서 앉으면 주움) · R 연습 로봇 새로 · Esc 메뉴(AI 대전).
- **조작 (폰)**: 방향 버튼 이동(두 번 꾹: 달리기) · 빈 곳 드래그로 시점 · 점프/공격/막기 버튼 · 방향 버튼 가운데로 앉기.
- **폰 가로 (52)**: 폰을 세로로 들면 화면 전체(메뉴·버튼 포함)를 시계 방향으로 90° 돌려 보여 줌 → 폰 윗부분을 왼쪽으로 돌려 가로로 들면 똑바로 보임 (자동 회전을 꺼 둬도 됨). PC·가로 폰은 그대로.
- **전체화면 (53)**: 위쪽 '전체화면' 버튼으로 켜고 끔. 폰은 처음 화면을 누를 때 저절로 전체화면 + 가로 고정(되는 기기만). 아이폰 Safari는 전체화면 기능이 없어서 버튼을 누르면 "공유 → 홈 화면에 추가" 안내가 뜸 (홈 화면에서 열면 주소창 없이 전체화면, 버튼은 숨김). claude.ai 아티팩트 안에서는 전체화면이 막혀 있어서 안내만 뜸.
- **아이폰 여백 (55)**: 화면을 90° 돌릴 때 노치·홈 막대 여백(safe-area)도 같이 돌려서 버튼이 가려지지 않게 함.

### 게임 규칙 (지금까지 사용자가 정한 것)
- 가슴의 **코어**가 두동강 나면 짐. 3판 2선승. 30초 동안 아무도 못 맞히면 무승부.
- **재기불능**(칼 쥘 팔이 없음 · 칼을 놓쳤는데 주울 손이 없음 · 팔다리가 다 없음)이면 "재기불능 3·2·1"을 센 뒤 짐. 둘 다 재기불능이면 무승부.
- 다리가 잘려도 지지 않음: 한 다리면 외다리로 콩콩 뛰며 싸우고, 두 다리가 다 없으면 팔로 기면서 싸움. 골반도 잘림.
- 다리 없이 팔 하나만 남으면 칼은 계속 쥐고, 대신 기어가지 못함(제자리에서 천천히 돌기·베기는 됨).
- **맞는 규칙**: 흰(주황) 장갑판은 맞으면 떨어져 나가고 칼이 튕김. 검은 부분은 약한 공격 1번째엔 칼자국만(칼이 박혀 멈춤), 2번째에 잘림. 벤 자리 그대로 잘리고 전선이 나옴.
- **강공격 (58 · 63)**: 공격 키를 꾹 누르면 모음(0.22초보다 짧게 누르면 그냥 약한 공격). 모으는 동안 두 손으로 칼을 머리 위로 들어 등 뒤로 크게 젖힘(많이 모을수록 더 뒤로, 몸도 뒤로 젖히고 낮아짐). 놓으면 약 0.5초 동안 크게 휘둘러 **똑바로 내려벰** — 상대가 보고 막을 수 있게. 모은 만큼 셈: 조금 모으면 칼자국만, 더 모으면 한 군데, 가득(1.5초) 모으면 여러 군데 (시험: 0.3초 → 칼자국만 · 0.8초 → 가슴 · 1.6초 → 가슴 + 골반). 장갑째로 벰.
- **강공격 막기 (58)**: 그냥 막고 있으면 가드가 깨져 휘청하고 칼을 놓침(61). 칼이 닿기 0.3초 안쪽에 막기를 누르면 **패링** → 칼만 튕김. 강공격을 막을 땐 칼을 머리 위로 가로로 들고 왼손으로 칼 가운데를 받침.
- **공중 내려베기(㊸)**: 점프해서 떠 있을 때 공격 키 = 방향 상관없이 내려베기. 장갑을 떼고 계속 지나가며 검은 부분을 한 번에 자르되 한 군데까지. 착지하면 0.32초 쉼.
- **공중 강공격 (60)**: 떠 있을 때 강공격 = 센 공중 내려베기 (한 손 — 두 손이면 팔이 가슴에 박혀서).
- **칼 놓침 · 줍기 (61 · 62)**: 칼 쥔 손이 잘리거나 가드가 깨지면(강공격을 그냥 막음 · 스테미나가 바닥남) 칼을 놓침. 주울 손이 남아 있으면 재기불능으로 안 셈. 서 있으면 **칼 위에서 앉으면** 손을 뻗어 주움, 다리가 없으면 **칼 위로 기어가면** 주움 (놓치고 0.5초 뒤 · 칼이 거의 멈춘 뒤). AI도 칼을 주우러 감(다리 없으면 기어서).
- **다리 없을 때 방향별 기술 (㊹~㊼)**: ↑ 올려베기(CRU) · → 왼쪽→오른쪽 낮은 가로베기(CRR) · ← 와 방향 없음 = 오른쪽→왼쪽 낮은 가로베기(CR) · ↓ 앞 바닥까지 내려찍기(CRD) · ↖ ↗ 비스듬히 올려베기(CRUL·CRUR) · ↙ ↘ 비스듬히 내려베기(CRDL·CRDR). 왼손으로 쥐면 좌우 반대. 연계기술 없이 방향마다 기술 하나.
- **떨어진 조각 (51)**: 바닥에 떨어진 팔·다리·장갑 조각도 베는 칼에 닿으면 벤 자리대로 한 번에 두 조각, 칼은 멈추지 않고 지나감. 작아질 때까지 계속(반지름 5cm보다 작은 조각은 안 잘림). 칼은 바닥에서 5cm 아래로 안 내려가서 아주 납작한 조각은 못 벰.
- **조각 수 (54)**: 바닥에 떨어진 조각은 최대 40개. 넘으면 오래된 것부터 바닥 아래로 천천히(약 4초) 가라앉아 사라짐. 놓친 칼은 이 수에 안 들어감.
- **앉아서 공격 (56 · 57)**: ↓(거의 똑바로 아래) = 앞 바닥까지 내려찍기(CLD) — 서 있는 로봇도 바닥에 떨어진 조각·누운 상대를 벰(칼이 바닥 5cm 위까지). ↑ = 올려베기(U), 방향 없음·←·→·대각선 = 낮은 가로베기(CL). AI도 CLD를 씀(57).
- **AI**: 다리 없으면 상대가 서 있을 땐 ↑ ↖ ↗ ← → 위주, 낮으면(앉음·다리 없음·누움) ↓ ↙ ↘ 위주(열 번에 두 번쯤 아무 방향). 거리는 어려울수록 바짝(어려움은 몸이 닿을 만큼, 지쳐도 1.0m까지만 물러남 · 보통 1.4m · 쉬움 그대로). 베기 시작하는 거리는 전과 같음. 강공격은 칼이 내려오는 때에 맞춰 막음(어긋남: 쉬움 ±0.14초 · 보통 ±0.08 · 어려움 ±0.03 → 시험에서 어려움 10번 중 9번 패링, 보통 6번, 쉬움 0번). 강공격엔 앉아서 피하지 않음.
- **스테미나**: 약한 공격 15 (2초에 가득 참), 공중 내려베기 21, 강공격 30+20×모은 정도.
- **무기**: 메카 느낌 카타나. 칼집 없이 등에 대각선으로 매달고 있다가 라운드 시작 때 오른손으로 뽑음. 평소엔 한 손, 막기·강공격은 두 손(공중 강공격은 한 손).
- 머리 디자인은 B(날렵형). **얼굴은 빛나는 동그라미 고리 (64)** — 눈 색 그대로(나 파랑 · 상대는 장갑 색 따라).
- **상점 (65)**: 메뉴 '상점' → 흰 미래풍 탁자 뒤에 상점 로봇(상체만 보임) · '← 돌아가기'로 메뉴. 상점 로봇: 앞으로 숙인 네모 머리(큰 검은 얼굴 + 노란 세로 눈 2개) · 노란 빛 테두리 둥근 귀 · 검은 앞치마(카트 그림 · 어깨끈 · 은색 네모 버클) · 두 손은 탁자를 짚음 · 숨쉬기 · 6초마다 고개 갸웃 · 가끔 눈 깜박. **탁자는 아직 비어 있음.** 라운드에서 지면 상점이 나오게 하는 것과 부품·증강 팔기는 나중에.

---

## 2. 사용자 작업 규칙 (꼭 지킬 것)

1. **"내가 말 안한건 임의로 정하지 말고 질문해 그리고 오브젝트같은 건 버티컬 슬라이싱으로 하나하나 공들여서 만들어"**
   - 정해지지 않은 건 만들기 전에 물어보기 (고를 수 있는 보기 + 추천 표시).
   - 예외: 사용자가 "나중 질문은 걍 니가 임의로 하고"라고 한 **예약 작업**에서만 스스로 정하고, 정한 것을 설명에 짧게 적음. 평소에는 꼭 물어보기.
2. **"하나 할 때마다 간단하게 설명만 하고 보여줘"**
   - 하나 끝날 때마다: 짧은 한국어 설명 + 아티팩트에 새 버전 올리기. 번호는 **66부터**.
   - **영상(MP4)은 만들지 않기**: "만들고 영상으로 보여주는 거 토큰 많이 들면 하지마" → 지금은 영상 없이 설명 + 아티팩트만. 확인용 그림도 꼭 필요할 때만 조금.
3. 코딩 지침: 코딩 전에 가정을 밝히고 모르면 질문 · 단순하게(요청하지 않은 기능 추가 금지) · 최소한으로 고치기(요청과 관련된 줄만) · 확인할 수 있는 목표를 세우고 실제로 확인.
4. 한국어로, 쉬운 말로 답하기.
5. 아티팩트 「로봇 칼싸움」 (claude.ai 아티팩트, index.html + pose.html + manifest.json)에 새 버전으로 올림. 저장소에는 **올려 달라고 할 때만** 이 저장소(main)에.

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
| 56 | 앉아서 ↓ = 앞 바닥까지 내려찍기(CLD) |
| 57 | AI도 앉아서 ↓(CLD) 씀 |
| 58 | 강공격 막기 · 패링(칼만 튕김) · 조금만 모으면 약하게(칼자국만) · 크게 휘둘러 내려와서 보고 막을 수 있게 · 가드가 칼 사이로 빠지던 것 고침(쓸고 지나가는 가드 검사) |
| 59 | 가득 모으면 칼을 등 뒤 아래까지 젖힘 (→ 63에서 새로 만듦) |
| 60 | 공중 강공격 = 센 공중 내려베기 (한 손) |
| 61 | 칼 놓치기(칼 쥔 손이 잘림 · 가드가 깨짐) · 칼 위에서 앉으면 줍기 · 다리 없으면 기어가서 줍기 |
| 62 | AI도 칼 주우러 감 (다리 없으면 기어서) |
| 63 | 강공격 새로: 머리 위로 똑바로 크게 뒤로 젖혔다가 한 번에 똑바로 내려베기 · 막는 쪽은 머리 위 가로 가드(왼손이 칼 가운데 받침) · AI는 강공격에 앉아 피하지 않음 |
| 64 | 얼굴: 가로 선 대신 빛나는 동그라미 고리 (나 · 연습 로봇 · AI 모두) |
| 65 | 상점: 메뉴 '상점' 버튼 · 흰 미래풍 탁자 + 상점 로봇(상체만, 숨쉬기·갸웃·깜박) · 탁자 위는 비어 있음 |

---

## 4. 코드 지도 (index.html 안, 이름으로 찾기)

- **Motion 클래스** (로봇 한 대의 움직임): `update(dt,t)` 순서 = 입력·조준 → 막기/앉기(`crW`)/강공격 모으기(`chgW`) → 공격 입력(`attackQueue`) · 기억해 둔 베기(`atkBuf`) · 공중 베기 예약(`airQ`) → 원하는 속도(`vDes`) → 몸 돌림 → 점프(`startJump`/`startArmJump`) → 다리 모드별 `walk()`/`limp()`/`crawl()` → `solveLeg` · `stumpIK` → `upper()` · `swordIK()`(칼·손: 안에서 `atkStep` → `swordAvoid`) · `armAvoid`.
- **공격**: `attackQueue` → `atkTry`(스테미나) → `atkBegin`(동작 이름 고르기 — 다리 없을 땐 `cid` = 'CR'+세로(U/D)+가로(L/R), ←와 방향 없음은 'CR', 없는 이름이면 'CR' · 앉았을 땐(`crW`>0.5) ↑ 'U' · ↓ 'CLD' · 나머지 'CL') → `atkStep` · `movePose` → `atkDone`.
- **강공격**: 모으기 `chg`/`chgC`(0~1) → 놓으면 `atkBeginStrong(c,t)`: 떠 있으면 `KMOVE.JD`에 `air·strong·pow`, 땅이면 `KMOVE.S`를 복사해서 첫 열쇠만 모은 만큼 `KSTR.deep` 쪽으로 섞음(`mv.path[0]`). 모으는 자세는 `holdTarget`(path[0] → deep을 `chgC`로 섞음, 칼날 방향 `z0` → `deep.z`). 몸 젖힘 `chgB`(놓은 뒤 `KSTR.rise` 동안 유지) · `chgD` — 엉덩이 낮추기는 **꼭 `fitHips(fl,h-dh)`의 입력으로** 넣어야 함(뒤에서 하면 fitHips가 덮어씀).
- **동작 열쇠 `KMOVE`**: D · UL · U · CR · CRD · CRU · CRR · CRUL · CRUR · CRDL · CRDR · S(강공격, 63: 머리 위 → 똑바로 내려베기, `on:[0.52,0.69]`) · CL(앉아) · CLD(앉아서 ↓) · JD(공중). `level:true` = 칼 길을 몸 방향·가슴 자리의 수평 기준으로 정함(다리 없을 때·앉았을 때). 열쇠: t · wB · hip · hipR · spine · chest · nod · arm · path(h 손잡이, a 칼날 방향, p 팔꿈치 쪽) · pt/px · wEnd · on(맞히는 구간). 좌표는 가슴 기준(x 로봇 왼쪽, y 위, z 앞).
- **상수**: `KATK`(약한 공격, `air`), `KSTR`(강공격: tap 0.22 · full 1.5 · rise 0.43 · parry 0.3 · breakC · deep(가득 모은 자세) …), `KCRO`(앉기), `KHOLD`(쥔 자세, `crouch`), `KDRAW`/`KRISE`(칼 뽑기), `KBLK`(막기: parry · reach · reachS(강공격 잡는 거리)), `KPICK`(칼 줍기: range · reach · drop · bow · wait …), `AI_DIFF`(near·far 지키는 거리 · reach 베기 시작 거리 · back 지쳤을 때 물러나는 거리 · pErr 강공격 막는 때 어긋남 …).
- **막기**: `strikeLine()`(상대 칼이 지나갈 선 예측 → `A._sl`) → `guardTarget()`(강공격이면 머리 위 가로 가드 `ohG`) · `swordIK`의 `ohW`(왼손이 칼 가운데를 받침) · `swordHits` 안의 쓸고 지나가는 가드 검사(`A.gPrev`, 칼날 사이를 4cm 간격으로 채움, 강공격은 `KBLK.reachS`) → `blockHit`(막기 누른 지 `KSTR.parry`/`KBLK.parry` 안이면 패링 · 강공격을 그냥 막으면 가드 깨짐 + `dropSword('guard')`).
- **칼 놓침 · 줍기**: `dropSword(why)`(칼을 물리 조각 `K.body`로, `keep=true`라 조각 수 제한·조각 베기에서 빠짐) · `canPickUp()`(손이 남았나) · `pickTry`(줍기 시작 조건) · `pickReach`(바깥으로 둥글게 손 뻗어 쥠 → `draw.ph` 'hand', `mainHand`) · `draw.ph` 'dropped' / 'pick' · 줍는 동안 숙이기·돌기 `pickW`/`pickT` · `downOf`는 주울 손이 있으면 칼 놓친 걸 안 셈.
- **겹침 피하기**: `swordAvoid`(칼이 내 몸 + 상대 몸(맞히는 순간 빼고, 칼에 맞아 멈춘 동안은 2.5cm까지)), `armAvoid`(팔이 내 몸 + 상대 몸), 몸 거리장 `BF`/`bfLive`/`bfDeep`, 상대는 `foeOf`.
- **맞히기**: `swordHits`(칼날 선으로 상대 부품) → `impact` · `strongImpact` · `blockHit` · `gash` · `sliceAt`(자르기) · `cutQ`/`cutStep`.
- **떨어진 조각 베기 (51)**: `debrisHits`(칼날 선으로 `physics.bodies` 조각) → `debQ`/`debStep` → `cutDebris`(조각을 둘로, `sliceMesh` 재사용, `makeBodyFromGroup`으로 새 물리 조각). 떨어진 메시는 `userData.kind='loose'`, 원래 종류는 `userData.k0`. `DEB_MIN`=0.05 · `DEB_MAX`=40 (넘으면 `physics.trim()`이 오래된 것부터 `sink`로 옮겨 가라앉힌 뒤 지움).
- **떨어진 조각 물리**: `physics` (`add` · `step` · `stepBody` · `collide` · `vsRobot`).
- **AI**: `Brain.update()` — 맨 위에 칼 줍기(칼자루로 걸어가 0.6m 안이면 앉음 · 다리 없으면 기어감), 자기 조종값(`c.mx c.my c.atkQ c.blk c.crouch c.yaw`), 다리 없을 땐 `lowF`(상대가 낮음)에 따라 방향 고름. 강공격 막는 때 `bAt`(내려오는 때 ± `pErr`), 강공격엔 앉아 피하기 안 함.
- **얼굴 (64)**: `headVisor(hd,o)` — 머리 앞면에 레이캐스트해서 빛나는 고리(Torus)를 붙임. 머리마다 `ringR` · `ringV`.
- **상점 (65)**: `SHOP`(top 탁자 높이 · hands 손 짚는 자리 · apron 앞치마 · pose0 몸 숙임) · `buildShop()`(따로 된 `SHOP.scene` · `SHOP.cam` · 빛 · 탁자 · 상점 로봇 = `new Robot(0,{dummy:true})`에서 칼·칼 이펙트를 게임 장면에서 빼고 옮김) · `dressShopBot()`(원래 머리·가슴 코어 숨기고 상자 머리·앞치마·허리띠) · `shopStep(dt)`(숨쉬기·갸웃·깜박 + `shopHandIK`로 손바닥을 탁자에) · `renderShop()`(RenderPass의 scene/camera를 잠깐 바꿔 그림, 번짐 약하게) · `openShop()` · `#shopOv`/`#shopX` · CSS `body.shop`이 게임 버튼들을 숨김 · `frame()`은 `SHOP.on`이면 상점만 그리고 게임은 멈춤.
- **화면·입력**: `fitView`(화면 크기 · 세로 폰이면 body를 90° 돌림) · `ROT` · `vwW()/vwH()`(게임 화면 너비·높이) · `pt(e)`(터치 자리 → 돌린 화면 안 자리) · `padAt` · `turnView` · `goFull`/`exitFull`(전체화면 + `screen.orientation.lock('landscape')`, 막히면 `toast`) · 폰 첫 터치 자동 전체화면(`pointerdown` 한 번) · 안전 여백은 CSS 변수 `--sat --sar --sab --sal` (돌렸을 땐 `html.rot`에서 서로 바꿔 넣음).
- **경기 흐름**: `GAME`(mode, state intro/fight/ko/over, wins, round) · `gameTick` · `startMatch` · `startRound` · `downOf` · `banner()` · 메뉴 `showMenu` · `startPractice` · `openPose` · `openShop`.

---

## 5. 테스트 만드는 법 (tests/)

- **준비**: Node + `npm i three@0.170.0 playwright`, 크롬(`/usr/bin/google-chrome`). 테스트들은 게임을 `/home/claude/robot/robot.html`로, three를 `/home/claude/robot/node_modules/three`에서 읽게 되어 있음 → `mkdir -p /home/claude/robot && cp index.html /home/claude/robot/robot.html && cp pose.html /home/claude/robot/ && cp -r tests/fx tests/dbg_reset.mjs /home/claude/robot/` 후 거기서 `npm i` (`FILE=파일명` 환경변수로 다른 파일도 됨 — **절대 경로로**).
- **테스트 모드**: 주소 뒤에 `?test` → `window.__T`. `T.frame(dt)`로 한 프레임씩 돌리고 `T.setRender(false)` 뒤 필요할 때만 `T.render()`. 주요 것: startMatch(난이도) · startPractice · showMenu · setDummy · slashNode · cutDummy · motion/robot/dummy · ctl(입력) · CLOCK · GAME · KMOVE · KRISE · physics · aiPlayer · SHOP · openShop · renderShop · shopStep.
- **크롬 옵션**: `--use-gl=angle --use-angle=swiftshader --enable-unsafe-swiftshader`, three CDN 요청은 page.route로 로컬 파일을 돌려줌 (경로는 `u.pathname.split('/three@0.170.0/')[1]`).
- **회귀 테스트 묶음**: `fx/live_atk.mjs` · `dbg_reset.mjs` · `fx/menu_check.mjs` · `fx/real_input2.mjs` · `fx/pad_input.mjs` · `fx/strong_test.mjs` · `fx/strong_parry.mjs` · `fx/contact_test.mjs` · `fx/ai_match.mjs 난이도1 난이도2 초` · `fx/air_test.mjs` · `fx/down_test.mjs` · `fx/shop_shot.mjs`. 문법은 `python3 fx/chk.py` (모듈 스크립트를 뽑아 `node --check`).
- **겹침 검사**: `fx/clip_tour.mjs [장면이름]` (`SPLIT=1`이면 동작별, 장면 '강공격' 있음). 한 동작 프레임별: `fx/cr_clipf.mjs`(다리 없이 · `DIR` `CRAWL` `MOVES`), `fx/crouch_atk.mjs`·`fx/crouch_str.mjs`(앉아서 · `DIR=0,-1`이면 CLD), `fx/draw_clip.mjs`(칼 뽑기), `fx/ai_pen.mjs`(AI끼리 칼이 상대 몸에 박힌 순간), `fx/chg_move_clip.mjs`(강공격 모으며 서기·걷기·돌기·앉기 · `SCEN`), `fx/guard_clip.mjs`(머리 위 가드), `fx/var_eval.sh`·`var_eval2.sh`(변형 json 비교).
- **시험 스크립트 (이번에 새로)**: `fx/ai_cld.mjs`(AI가 CLD 쓰나 · `MELEG` `SEED`) · `fx/strong_parry.mjs`(막기 누르는 때마다 가드 깨짐/패링/맞음 표 · `DLYS` `HOLD` `NORMAL`) · `fx/ai_parry.mjs`(AI 난이도별 패링 · `DIFFS` `N`) · `fx/dbg_guard.mjs`·`fx/dbg_sl.mjs`(가드 자리·예측 선 살펴보기) · `fx/strong_shot.mjs`(강공격 자세 그림 · `HOLD` `AT` `CAMS`) · `fx/strong_path.mjs`(강공격 칼 길) · `fx/air_strong.mjs`(공중 강공격 · `CASES` `DIST`) · `fx/pick_test.mjs`(칼 줍기 · `SHOT`) · `fx/ai_pick.mjs`(AI 칼 줍기 · 서서 / 다리 없이 / 다리 없는 나) · `fx/face_shot.mjs`(얼굴 고리 그림) · `fx/head_cut.mjs`(머리 여러 번 자르기) · `fx/shop_shot.mjs`(메뉴 '상점' 누르기 → 그림 → 돌아가기 → 연습 · `CAMS=main,close,side,high` `W` `H` `OUT`) · `fx/shop_measure.mjs`(상점 로봇 관절 높이).
- **예전 시험**: `fx/crpk.mjs`(다리 없이 벤 동작 그림 · `MOVES=json`으로 KMOVE를 파일 고치지 않고 바꿔 끼움 · `CROUCH=1`이면 앉아서) · `fx/crhit.mjs` · `fx/ai_legless_dir.mjs`·`ai_legless_hit.mjs` · `fx/ai_dist.mjs` · `fx/deb_test.mjs` · `fx/reach_floor.mjs` · `fx/rot_test.mjs` · `fx/full_test.mjs` · `fx/deb_perf.mjs` · `fx/deb_crouch.mjs` · `fx/m_cld.json`.
- **테스트 함정**
  - `T.motion`·`T.robot`은 `startPractice()`/`startMatch()` **뒤에** 다시 받아야 함 (새 로봇이 만들어짐) — 같은 evaluate 안에서도.
  - `setDummy(true)`는 `startPractice()` **앞에**.
  - 로봇은 켜지는 데 약 230프레임(칼 뽑기) 걸림. AI 대전은 시작 연출 3.3초, AI는 약 2.3m 떨어져 시작.
  - 다리 하나만 자를 땐 `slashNode('thighL',-0.25,[0,0,-1])`처럼 **앞에서**.
  - 30초 동안 아무도 못 맞히면 무승부 → 긴 시험에선 `T.GAME.lastHit=T.CLOCK.now`.
  - 테스트 모드에선 그리기를 꺼 두므로 옮긴 물체는 `updateMatrixWorld(true)`가 필요할 수 있음.
  - `page.evaluate` 안에서는 `process.env`를 못 씀 → 값을 인자로 넘기기.
  - `CLIP.check`의 held 옵션은 함수여야 함.

### 꼭 기억할 버그 습관
- **한 줄 중간에 `//` 주석을 넣고 그 뒤에 코드를 이어 쓰면 뒤 코드가 통째로 주석이 됨.** 주석은 줄 맨 끝에만, 고친 뒤엔 항상 `python3 fx/chk.py`.
- KMOVE를 스크립트로 만들어 넣을 땐 `path:[…]` 끝의 `],` 쉼표를 빠뜨리지 말 것.
- 페이지가 읽힐 때 바로 도는 함수(`fitView` 등)에서 **아래쪽에 `const`로 선언된 이름을 쓰면** "Cannot access … before initialization" 오류로 게임이 아예 안 켜짐 — `typeof`로도 못 피함.
- 장갑 재질 `MAT.armor`는 꼭짓점 색(vertexColors)을 씀 → 새로 만든 도형에 그대로 쓰면 **까맣게** 나옴 (clone 해서 `vertexColors=false`).
- 공용 임시 벡터 `_mv`는 12개(0~11)뿐 — `_mv[12]`는 없음.

---

## 6. 남은 일 (순서대로)

1. **상점 이어서**: 라운드에서 지면 상점이 나오게 연결 · 탁자 위에 부품·증강 진열하고 사기. 부품·증강 목록, 돈(무엇으로 사는지), 언제 나오는지는 **사용자에게 물어보기**.
2. **실제 폰에서 확인할 것**: 가로 고정(53) · 아이폰 여백(55) · 상점 화면(65)은 에뮬레이션으로만 확인함.
3. **약한 공격 막기**: 58에서 가드 검사를 '쓸고 지나가는 검사'로 바꾼 뒤, 약한 공격 막기가 잘 되는지는 따로 다시 안 봄.
4. **남은 겹침** (작음): 칼 줍기 때 팔-허벅지 약 6cm(잠깐) · 앉아 강공격 팔-오른허벅지 5.6cm, 칼-오른발 6.1cm(4프레임) · 강공격 맞을 때 머리 위 가드 왼팔-가슴 1.4cm · 앉아서 ↓(CLD) 칼·손이 오른 정강이·허벅지에 3cm, 준비 때 칼→오른 위팔 4cm · 앉을 때 허리-허벅지 2~3cm · 빠르게 돌 때 발끼리 3cm · AI끼리 싸울 때 칼이 막히는 바로 그 순간(1~2프레임) 칼이 상대 몸에 5~12cm · 칼자루 끝이 팔뚝(손목 쪽)에 묻힘 4~5cm · AI끼리 다리 없이 싸울 때 손이 바닥 아래로 잠깐 내려간 적 있음(다시 만들기 어려움).
5. **온라인 2인 대전(방 코드)**: '나중에 하기'로 정함. 아티팩트의 room 기능으로 만들 수 있음 (친구도 아티팩트를 편집자로 공유받아야 함, 신호가 늦거나 빠질 수 있음, 큰 작업).
6. **소리**: 사용자가 파일을 보내주기로 함 (기다림).
7. **증강 목록**: '나중에 정하기'로 함 (상점과 같이).
8. 한 기기 2인 모드는 빼기로 함.

---

## 7. 저장소 안

- `index.html` — 게임 최신판 (65)
- `pose.html` — 자세 만들기 도구
- `manifest.json` — 홈 화면 앱 설정 (전체화면 · 가로)
- `tests/` — 테스트 스크립트 (`fx/` 폴더 + `dbg_reset.mjs`)
- `HANDOFF.md` — 이 문서
