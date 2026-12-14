# SCRAPEX — 로봇 칼싸움

폰·PC 브라우저에서 하는 3D 로봇 칼싸움 격투 게임 (Three.js).

- **바로 하기**: https://kimarthur815-collab.github.io/SCRAPEX/
- 폰은 가로로 들고 하세요. 세로로 들면 화면이 옆으로 돌아가 보여요.
- 위쪽 '전체화면' 버튼으로 전체화면이 돼요 (폰은 처음 누를 때 저절로). 아이폰은 Safari 공유 → '홈 화면에 추가'로 열면 전체화면이에요.
- 이어서 작업하려면 [HANDOFF.md](HANDOFF.md)를 먼저 읽어 주세요.

## 파일

- `index.html` — 게임
- `pose.html` — 자세 만들기 도구 (게임 메뉴에서 열림, index.html과 같은 폴더에 있어야 함)
- `manifest.json` — 홈 화면 앱 설정 (전체화면 · 가로)
- `tests/` — 개발용 시험 스크립트 (Playwright)
