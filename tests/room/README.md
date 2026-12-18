# 경기장 방(92) 확인 스크립트

`/home/claude/harness/`에서 쓰던 것을 그대로 옮김. three 모듈이 있는 폴더에서 돌림.

1. `python3 build.py ../../index.html game.mjs THREE,Robot,scene,MAT,KMOVE,CTL,CLOCK,HEAD,TRIPO,ROOM,camera`
2. `node room.mjs` — 40초 AI 싸움 동안 로봇이 벽 밖으로 안 나가는지 (`ROOM.out` 최대값이 음수면 통과)
3. `node cam.mjs` — 로봇이 벽에 붙었을 때 카메라가 벽 0.3m 안에 있는지
4. `node g5.mjs` — AI 대 AI 어려움 30초 (KO·프레임 시간)
5. `node room_shot.mjs wide play back side low` → `python3 topng.py /tmp/room_wide ...` — 소프트웨어로 그린 그림 (그림자·빛 번짐 없음)

`canvas2d.mjs`는 캔버스 2D를 실제 픽셀로 그리는 흉내 (글자는 상자로 그림), `raster2.mjs`는 텍스처 반복·빛 맵·안개를 넣은 소프트웨어 그리기.
