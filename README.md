# 지옥섬 대탈출

책장을 넘나들며 탈옥하는 90년대 게임북의 웹 버전. 빌드 과정 없는 정적 페이지라 `main`에 올리면 GitHub Pages로 바로 배포된다.

- `js/book.js`: 책 데이터 (페이지 연결, 선택지, 배드 마크, 마크 시트 위치)와 규칙
- `js/app.js`: 화면
- `test/`: 모든 길을 탐색해 막다른 길이 없는지, 최악의 코스가 책에 적힌 대로 32개인지 검사 (`npm test`)

로컬 실행: `python3 -m http.server` 후 http://localhost:8000
