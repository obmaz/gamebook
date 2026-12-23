# 지옥섬 대탈출

책장을 넘나들며 탈옥하는 90년대 게임북의 웹 버전. 빌드 과정 없는 정적 페이지라 `main`에 올리면 GitHub Pages로 바로 배포된다.

첫 화면에서 두 가지 방식을 고른다.

- **게임북** (`index.html`): 원작 그대로 쪽을 넘나들며 읽는다
- **인터랙티브** (`play.html`): 원작을 넓힌 새 이야기. 미니게임이 있고, 잘못 골라도 끝나지 않으며, 엔딩이 7개다. 줄거리와 규칙은 `docs/story-plan.md`

코드는 이렇게 나뉜다.

- `js/book.js`: 책 데이터 (페이지 연결, 선택지, 배드 마크, 마크 시트 위치)와 규칙
- `js/app.js`: 게임북 화면
- `js/play*.js`: 인터랙티브 모드. 놀이판(`play-engine.js`), 쓰는 쪽과 칸(`play-pages.js`), 말풍선(`play-bubbles.js`), 움직임(`play-motion.js`, `play-faces.js`), 장(`play-ch*.js`), 첫 화면과 메뉴(`play.js`)
- `test/`: 모든 길을 탐색해 막다른 길이 없는지, 최악의 코스가 책에 적힌 대로 32개인지, 인터랙티브 모드의 칸·말풍선·장면 이름이 맞는지 검사 (`npm test`)

로컬 실행: `python3 -m http.server` 후 http://localhost:8000

## 인물 그림

표지(`images/modern/cover.jpg`)는 제목 글씨를 원본 그대로 두고 그림만 새로 그렸다. 원본은 `images/hell/hell_cover.jpg`.

`tools/cast.json`은 등장인물 28명의 생김새와 페이지별 출연자, 새로 그리지 않은 페이지의 이유를 적은 표다. 다시 그릴 때 같은 사람이 같은 얼굴로 나오도록 이 표를 기준으로 삼는다.

## 인터랙티브 칸 만들기

새 칸은 **말풍선 없이** 그린다. 말풍선과 해설 상자는 `js/play-bubbles.js`에 적은 자리에 코드가 글 길이에 맞춰 그리고, 얼굴이나 다른 말풍선을 가리면 스스로 비켜난다. 대사는 장면 파일(`js/play-ch*.js`)에서 글만 고치면 된다. 1장은 모두 이 방식이고, 나머지 장에는 말풍선이 그림에 박힌 옛 칸이 섞여 있다.

옛 칸을 바꾸는 순서:

1. `js/play-bubbles.js`에 칸을 더한다. 글마다 `at`(자리)과 `tail`(말하는 입)을 적는다
2. `python3 tools/cuts/cuts.py prep 24C`, 이어서 `draw`, `fit`. `.cuts/24Cr.png`를 눈으로 본다
3. `install`을 돌리고 `js/play-pages.js`의 `REDRAWN`에 칸을 더한다. `PLACES`에 있던 줄은 지운다
4. `node tools/cuts/check.mjs`와 `npm test`. 앞의 것은 진짜 크롬으로 화면 다섯 가지에서 잘림, 겹침, 얼굴 가림, 작은 글씨, 빈 말풍선을 찾는다

## 글자 층과 번역

페이지는 글자를 지우고 인물을 새로 그린 그림(`images/modern/`) 위에 진짜 텍스트를 얹어 보여준다. 새로 그리지 않은 20쪽(`js/book.js`의 `CLASSIC`)과 본문 앞 안내·프롤로그 3쪽은 글자만 지운 그림(`images/clean/`)을 쓴다. 화면 아래 **원본 그림** 버튼을 누르면 글자가 인쇄된 원래 그림(`images/hell/`)으로 바뀌고, 다시 누르면 돌아온다.

- `text/ko.json`: 모든 문구. `ui`(버튼 등), `choices`(선택지), `questions`(갈림길 질문, 번역 참고용), `pages`(페이지별 글상자)
- `text/layout.json`: 글상자의 위치와 크기. `pages`와 순서가 같다. 언어와 무관하므로 번역할 때 건드리지 않는다.

언어 추가: `ko.json`을 `text/en.json`으로 복사해 번역하고, `js/app.js`의 `LANGS`에 `'en'`을 더한 뒤 `?lang=en`으로 연다. 빠진 문구는 한국어로 나오고, 긴 문장은 말풍선에 맞게 자동으로 줄바꿈되고 작아진다. `npm test`가 글상자 개수를 검사한다.

손글씨 효과음(타닥, 쾅), 말줄임표만 있는 말풍선, 그림 속 간판, PROLOGUE/PART/HAPPY END, 페이지 번호는 그림에 남아 있다.

한국어 문구는 `ko.json`을 바로 고쳐도 된다. 다만 `python3 tools/build_text.py`(글자 지우기와 배치 다시 만들기)를 실행하면 `pages`가 `tools/ocr.json`+`tools/fixes.txt`에서 새로 만들어져 덮어써진다.
