# 지옥섬 대탈출

책장을 넘나들며 탈옥하는 90년대 게임북의 웹 버전. 빌드 과정 없는 정적 페이지라 `main`에 올리면 GitHub Pages로 바로 배포된다.

첫 화면(`index.html`)에서 세 가지 방식을 고른다. 저장은 저마다 따로 한다.

- **오리지널** (`index.html`): 원작 그대로 쪽을 넘나들며 읽는다. 그림은 새로 그린 것과 원본 스캔 가운데 고르고, 읽는 중에도 바꿀 수 있다
- **인터랙티브** (`play.html`): 원작을 넓힌 새 이야기. 미니게임이 있고, 잘못 골라도 끝나지 않으며, 엔딩이 7개다. 줄거리와 규칙은 `docs/story-plan.md`
- **종이 인형극** (`puppet.html`): 인터랙티브와 같은 이야기를 관절 있는 종이 인형과 손 조작으로 한다. 설계는 `docs/puppet-plan.md`

코드는 이렇게 나뉜다.

- `js/book.js`: 책 데이터 (페이지 연결, 선택지, 배드 마크, 마크 시트 위치)와 규칙
- `js/app.js`: 첫 화면과 오리지널
- `engine/`: 어느 책에나 쓰는 것. 상태와 저장, 소리, 갈림길(`core.js`), 첫 화면(`cover.js`), 메뉴, 인형극의 무대, 손으로 하는 놀이 스물여섯(`games/`). 책의 이름이나 인물은 적지 않는다 (`npm test`가 살핀다)
- `books/hell/`: 『지옥섬 대탈출』에만 있는 것. 장, 단서, 엔딩의 이름(`book.js`)과 종이 인형극
- `tools/art/`, `tools/paper-check.mjs`, `tools/browser.mjs`: 어느 책에나 쓰는 그림 도구와 점검 도구. `tools/cuts/`는 원작의 칸을 다루는 인터랙티브 전용이다
- `js/play-*.js`: 인터랙티브의 만화 칸. 상태와 갈림길은 `engine/core.js`를 쓴다
- `engine/cover.js`, `css/cover.css`: 인터랙티브와 종이 인형극의 첫 화면(장 고르기, 모은 엔딩). 스타일은 `index.html`도 함께 쓴다. 장 이름과 시작 상태는 `books/hell/book.js`
- `js/play*.js`: 인터랙티브 모드. 놀이판(`play-engine.js`), 쓰는 쪽과 칸(`play-pages.js`), 말풍선(`play-bubbles.js`), 움직임(`play-motion.js`, `play-faces.js`), 장(`play-ch*.js`), 시작점(`play.js`), 메뉴(`play-menu.js`)
- `test/`: 모든 길을 탐색해 막다른 길이 없는지, 최악의 코스가 책에 적힌 대로 32개인지, 인터랙티브 모드의 칸·말풍선·장면 이름이 맞는지 검사 (`npm test`)

로컬 실행: `python3 -m http.server` 후 http://localhost:8000

## 첫 화면 그림

`images/ui/`에 있다. 시작 화면 네 곳의 큰 그림(`home`, `book`, `play`, `paper`. `-t`는 세로 화면, `-w`는 가로 화면), 제목 글자(`logo`), 단추 재질(`plate-*`), 방식 카드(`mode-*`)는 `python3 tools/art/covers.py hell draw`로 그리고 `put`으로 옮긴다. 무엇을 그릴지는 `books/hell/art_covers.py`에 있다. `play-c1` 같은 장 그림은 인터랙티브의 칸에 색조를 입힌 것, `paper-c1` 같은 것은 종이 무대를 찍은 것이고, `end-*`는 엔딩 그림이다. 장 그림 이름의 끝은 `books/hell/book.js`의 첫 장면 이름과 같다.

## 인물 그림

표지(`images/modern/cover.jpg`)는 제목 글씨를 원본 그대로 두고 그림만 새로 그렸다. 원본은 `images/hell/hell_cover.webp`.

`tools/cast.json`은 등장인물 28명의 생김새와 페이지별 출연자, 새로 그리지 않은 페이지의 이유를 적은 표다. 다시 그릴 때 같은 사람이 같은 얼굴로 나오도록 이 표를 기준으로 삼는다.

## 인터랙티브 칸 만들기

칸은 하나마다 `images/play/칸.webp` 한 장이고 **말풍선 없이** 그린다. 말풍선과 해설 상자는 `js/play-bubbles.js`에 적은 자리에 코드가 글 길이에 맞춰 그리고, 얼굴이나 다른 말풍선을 가리면 스스로 비켜난다. 대사는 장면 파일(`js/play-ch*.js`)에서 글만 고치면 된다.

책의 칸을 새로 더하는 순서:

1. `js/play-pages.js`의 `PANELS`에 칸의 자리를, `js/play-bubbles.js`에 말풍선을 적는다. 글마다 `at`(자리)과 `tail`(말하는 입)을 둔다
2. `python3 tools/cuts/cuts.py prep 24C`, 이어서 `draw`, `fit`. `.cuts/24Cr.png`를 눈으로 본다
3. `install`을 돌린다
4. `node tools/cuts/check.mjs`와 `npm test`. 앞의 것은 진짜 크롬으로 화면 다섯 가지에서 잘림, 겹침, 얼굴 가림, 작은 글씨, 빈 말풍선을 찾는다

### 움직이는 컷과 눈·입

`tools/cuts/motion.py`가 만든다. 쓰는 차례는 파일 맨 위에 적혀 있다.

- **사람이 움직이는 컷**: `tools/cuts/scenes.json`에 여섯 자세를 적고 `act`, `build`, `look`, 필요하면 `blink`, 마지막에 `install`. 지금 쓰는 컷의 장면 글도 모두 이 파일에 있다. 사람 얼굴은 같은 파일의 `cast`에 적은 칸을 본떠 그린다
- **가만히 있는 컷**: `face`로 눈 감은 얼굴과 바뀐 입을 만들고 `look`으로 살핀 뒤 `face-install`
- `install`이 보여 주는 줄을 `js/play-pages.js`의 `PANELS`, `js/play-motion.js`의 `MOTION`, `js/play-faces.js`의 `FACES`에 옮겨 적는다. 새 쪽이면 `PAGES`에도 더한다

그림을 휘지 않고, 액자 속 초상화와 조각상은 움직이지 않는다. 그림 생성에는 `codex` 명령이 있어야 하고, 같은 글로 다시 그려도 그림은 조금씩 다르게 나온다.

### 종이 인형극

`puppet.html`은 인터랙티브 모드를 관절 있는 종이 인형극으로 옮긴 판이다. 1장부터 8장, 엔딩 7개까지 있다.

- `engine/stage.js`: 무대, 깊이와 그림자, 인형, 말풍선, 손 조작. `engine/poses.js`: 자세. `engine/games/`: 손으로 하는 놀이의 노는 법. `books/hell/games.js`: 놀이마다 이 책의 무대, 인물, 값, 글. `books/hell/ch*.js`: 장면
- 놀이의 글은 `say`로 넘긴다. 꼭 있어야 하는 글이 빠지면 놀이가 시작될 때 이름을 알려 주며 멈춘다. 단추 이름처럼 어느 책이든 같은 말은 적지 않아도 된다
- 글에 나온 행동과 물건은 화면에도 있어야 한다. 이야기의 열쇠가 되는 물건은 마디에 `show: '그림'` 또는 `show: ['그림', '이름표']`를 적어 가운데에 크게 보여 준다 (`then` 안에도 쓸 수 있고, `stay: true`면 다음 마디까지 남는다). 강조는 위에서 내려오는 조명 하나로 한다. 사방으로 퍼지는 빛살은 욱일기로 보이므로 어디에도 쓰지 않는다
- 물건을 주고, 빼앗고, 내려놓는 것은 `item`만 바꾸면 무대가 알아서 보여 준다. 다른 이가 들고 있던 물건이면 그 손에서 날아오고, 같은 이름의 종이를 새로 놓으면 손에서 떠난다. 집는 자리를 따로 정하려면 `via: [x, y]`를 적는다. `then` 안에 다시 `hit`과 `then`을 적으면 동작이 이어진다
- 놀이에서 모은 물건은 `pouch([[이름, 그림], ...])`로 무대 위 검은 여백에 칸을 미리 잡아 두고 보여 준다. 글 아래에 줄을 더하면 화면이 흔들린다
- 장면을 고치면 `node tools/paper-check.mjs hell --shots 폴더 --size 390x844 갈래`로 찍어 **눈으로** 본다. 겹친 얼굴, 떠 있는 몸, 손에 안 닿은 물건은 자동 검사가 잡지 못한다. 사진은 한 번에 한 갈래씩 찍는다
- `engine/life.js`, `books/hell/scenery.js`: 살아 움직이는 배경. 움직임은 엔진에 있고, 책에는 장소마다 새, 구름, 나무, 파도, 매달린 물건, 지나가는 사람을 적은 표(`LIFE`)와 군중의 두 번째 동작(`CROWD`, 그림 이름 뒤에 `_2`), 종이에 매달린 물건(`HANG`)이 있다. 움직임은 시각만으로 셈하므로 저장할 것이 없고, 움직임을 줄인 화면에서는 멈춘다
- `books/hell/cast.js`: 인물마다 관절 자리와 옷과 표정. `books/hell/props.js`: 손에 드는 소품
- 부품 그림은 `images/puppet/`에 있다. `python3 tools/art/puppet.py hell draw`가 그리고 `cut`이 오린다. `people`은 관절 인형만 다시 오린다. 무엇을 그리고 어떻게 오릴지는 `books/hell/art_puppet.py`에 있다 (목 이음새는 `neck`의 자리에서 잘라 옷깃에 맞춘다)
- `node tools/paper-check.mjs hell`: `books/hell/routes.js`에 적은 마흔여덟 갈래를 놀아 보며 오류, 멈춤, 가려진 얼굴, 끝난 값을 살핀다. 한 번에 셋씩 이름을 적어 돌린다 (한꺼번에 돌리면 느려져 시간 초과가 난다). `--again`을 붙이면 마디마다 움직임이 멈추는지, 다시 보기를 누른 뒤 같은 모습으로 끝나는지도 본다

### 새 책 만들기

`books/새책/`에 아래 파일을 두고, `puppet.html`을 복사해 제목과 시작 파일(`books/새책/puppet.js`)만 바꾼다.

| 파일 | 적는 것 |
|---|---|
| `book.js` | `open({ id, title, hero, ui, chapters, clues, endings, state, words })`. `id`는 저장 이름이 되므로 책마다 다르게 하고 나중에 바꾸지 않는다. `hero`는 다친 자국이 보이는 주인공 |
| `cast.js` | `RIG`(관절), `WEAR`(옷), `SKULL`(한 장짜리 인물의 머리), `FACE`(표정) |
| `scenery.js` | `LIFE`(장소마다 움직이는 것), `CROWD`, `ACT`, `STRIDE`, `FLOAT`, `HANG`, `SMOKE`. 없으면 `{}` |
| `props.js` | `items`(손에 드는 것), `drawn`(코드로 그리는 종이), `worn`(수갑처럼 품에서 꺼내지 않고 그 자리에 생기는 것) |
| `pads.js` | 그림마다 흰 테두리의 너비 |
| `kit.js` | 위의 것을 `open`으로 엔진에 건네준다. `art`는 그림 폴더 |
| `games.js` | 쓸 놀이마다 `engine/games/`에 넘길 `set`(무대), 인형과 그림의 이름, 규칙의 값, `say`(글) |
| `ch*.js` | `ART`(쓰는 그림 이름들)와 `scenes`(장면) |
| `puppet.js` | 첫 줄에서 `kit.js`를 불러오고 `perform`에 장을 차례로 넘긴다 |
| `art_puppet.py` | 부품 그림의 주문서(`steps`)와 오리는 법(`PEOPLE`, `DRESS`, `SINGLE`, `LIVES`, `WALLS`). 주문하는 글의 틀은 `tools/art/words.py`에 있다. `DESK`(작업 폴더)는 책마다 다르게 `.cuts/새책`으로 둔다 |
| `art_covers.py` | 시작 화면 그림의 주문서와 줄이는 크기 |
| `routes.js` | 점검 도구가 놀아 볼 길 |

엔진은 불러오는 순간 열린 책을 읽으므로 `kit.js`가 반드시 맨 먼저여야 한다. 첫 화면과 엔딩의 그림은 `ui` 폴더에 `books/hell`과 같은 이름으로 둔다.

## 글자 층과 번역

페이지는 글자를 지우고 인물을 새로 그린 그림(`images/modern/`) 위에 진짜 텍스트를 얹어 보여준다. 새로 그리지 않은 20쪽(`js/book.js`의 `CLASSIC`)과 본문 앞 안내·프롤로그 3쪽은 글자만 지운 그림(`images/clean/`)을 쓴다. 화면 위 **원본** 버튼을 누르면 글자가 인쇄된 원래 그림(`images/hell/`)으로 바뀌고, 다시 누르면 돌아온다.

- `text/ko.json`: 모든 문구. `ui`(버튼 등), `choices`(선택지), `questions`(갈림길 질문, 번역 참고용), `pages`(페이지별 글상자)
- `text/layout.json`: 글상자의 위치와 크기. `pages`와 순서가 같다. 언어와 무관하므로 번역할 때 건드리지 않는다.

언어 추가: `ko.json`을 `text/en.json`으로 복사해 번역하고, `js/app.js`의 `LANGS`에 `'en'`을 더한 뒤 `?lang=en`으로 연다. 빠진 문구는 한국어로 나오고, 긴 문장은 말풍선에 맞게 자동으로 줄바꿈되고 작아진다. `npm test`가 글상자 개수를 검사한다.

손글씨 효과음(타닥, 쾅), 말줄임표만 있는 말풍선, 그림 속 간판, PROLOGUE/PART/HAPPY END, 페이지 번호는 그림에 남아 있다.

한국어 문구는 `ko.json`을 바로 고쳐도 된다. 다만 `python3 tools/build_text.py`(글자 지우기와 배치 다시 만들기)를 실행하면 `pages`가 `tools/ocr.json`+`tools/fixes.txt`에서 새로 만들어져 덮어써진다.
