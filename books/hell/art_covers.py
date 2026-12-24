"""이 책의 시작 화면 그림. 도구는 tools/art/covers.py"""
from PIL import Image
from common import ROOT, WORK
from words import plate

DESK = WORK  # 작업 폴더. 원래 모드의 도구(tools/cuts)와 함께 쓴다
UI = 'images/ui'  # 줄인 그림이 들어갈 곳. book.js의 ui와 같다

MAN = 'the same young man as in the first reference (black wavy hair, sharp brows, blue prison shirt, grey trousers), identical face'
INK = ' Full-colour 1990s Japanese adventure manga cover illustration: bold black ink outlines, cel shading, deep navy night, one strong pale-yellow searchlight colour, exactly the style of the first reference. No text, no letters, no logo, no border, no speech balloons.'
CALM = 'very dark navy'  # 큰 그림에서 메뉴가 놓일 쪽의 빛깔
# 큰 그림: 이름 → (글, 본뜰 그림들). 세로 화면과 가로 화면을 따로 그린다
ART = {
    'home': (f'A walled prison island at night in a stormy sea, seen from the wall top: {MAN}, leaping off the high stone wall straight towards the viewer, watchtower with searchlight behind him, guards as small black silhouettes, waves far below.' + INK, ['cover']),
    'play': (f'A tense close shot: {MAN}, gripping two cell bars and looking past the viewer with determination, half of the face lit by a passing yellow searchlight, long prison corridor behind him with a guard silhouette and a ring of keys.' + INK, ['cover']),
    'paper': ('A real handmade paper pop-up theatre standing on a dark wooden desk at night, lit by one warm desk lamp, photographed with shallow depth of field: layered cut-out paper prison island, stone walls, a watchtower with a yellow paper searchlight beam, paper waves, '
              'and three black-and-white manga cut-out paper puppets with thick cream paper edges standing on the stage, the young man with black wavy hair in front, arms ready to fight, like the paper figures in the references. Thin strings hang from above. No brass pins or round joints on the puppets. Tactile paper fibres, soft shadows, deep navy darkness around. No text, no letters.', ['stage', 'cover']),
    'book': ('A 1990s Korean childhood desk at night seen from a high angle: an old worn paperback comic gamebook lying open, both pages showing black-and-white manga panels like the second reference, page edges yellowed, one red pencil, two worn white dice, a small brown clay figurine, warm lamp light from one side, deep navy darkness around. '
             'Painted in the illustration style of the first reference: bold ink outlines, cel shading. The manga pages show only pictures, no readable text anywhere, no letters, no logo.', ['cover', 'page']),
}
# 화면 시안. 재질과 배치를 정할 때 본다
SCREEN = (' High-fidelity mobile game title-screen design, tall portrait 9:19 phone screen filling the whole picture, no phone frame. Polished commercial adventure-game interface, not a web page. Palette: deep navy, pale searchlight yellow, warm paper white, ink black. '
      'Heavy condensed Korean display lettering. Integrated diegetic buttons, clear hierarchy, generous spacing, no gradients of purple, no rounded pastel cards. ')
MOCK = {
    'home': SCREEN + 'Title 지옥섬 대탈출 in cracked yellow letters like the first reference, key art of the man leaping from the prison wall, and three large choices: 오리지널, 인터랙티브, 종이 인형극, each with its own picture and texture (old printed book page, inked animated panel, cut-out paper stage).',
    'play': SCREEN + 'Start screen of the 인터랙티브 mode: key art of the man behind bars crossed by a searchlight, title 지옥섬 대탈출, one big main button 이어서 한다 and small secondary choices 처음부터, 장 고르기, 모은 엔딩.',
    'paper': SCREEN + 'Start screen of the 종이 인형극 mode: a pop-up paper theatre with cut-out puppets under a lamp, the buttons are torn or cut paper tags hanging on strings: 이어서 한다, 처음부터, 장 고르기, 모은 엔딩.',
    'book': SCREEN + 'Start screen of the 오리지널 mode: an open worn 1990s comic gamebook with dice and a pencil on a desk, two picture-style choices 새 그림 and 원본, one big main button 이어서 읽는다, and 처음부터 다시.',
}

PLATE = plate('Bold black ink outlines, cel-shaded 1990s manga illustration, like the buttons in the first reference.')
# 초록 바탕에 그려 오릴 것: 제목 글씨와 단추의 재질
PARTS = {
    'title': ('Only the Korean comic title lettering 지옥섬 대탈출 (exactly these six syllables with one gap after the third, on ONE line), redrawn from the first reference as a crisp game logo: very thick angular hand-cut letters with small cracks, solid bright yellow (#f8e11e) fill, a heavy black outline around every letter and a slightly offset black block shadow down-right, slight dynamic slant. Letters are large and fill the width of a wide 3:1 picture with a margin. Background is one perfectly flat pure green (#00ff00), nothing else in the picture.', ['cover', 'mock_play']),
    'plate_a': ('A sheet of exactly THREE wide horizontal blank game-menu buttons stacked in one column, each about 5 times as wide as tall. Top: a pale-yellow worn enamel metal plate with chipped rusty edges and small rivets only in the corners. Middle: a pale-yellow old raffle ticket with notched corners and faint paper wrinkles. Bottom: a pale-yellow strip of torn craft paper with ragged edges and one brass eyelet hole near each end.' + PLATE, ['mock_play', 'mock_book', 'mock_paper']),
    'plate_b': ('A sheet of exactly THREE wide horizontal blank cards stacked in one column. Top: a cream strip of torn craft paper with ragged edges and one brass eyelet hole near each end, about 5 times as wide as tall. Middle: a cream sheet of old yellowed book paper with slightly curled worn corners, about 4 times as wide as tall. Bottom: a sheet of cream cardboard with an irregular hand-cut edge and visible layered thickness, about 4 times as wide as tall.' + PLATE, ['mock_paper', 'mock_home']),
}

# 오린 물건의 이름과 너비, 품질: 그림 → [(이름, 너비, 품질), ...] 위에서부터 차례로
PLATES = {
    'plate_a': [(f'plate-{n}', 860, 82) for n in ('metal', 'ticket', 'tag-y')],
    'plate_b': [(f'plate-{n}', 860, 82) for n in ('tag', 'page', 'board')],
    'title': [('logo', 1100, 88)],
}
# 첫 화면의 카드 그림은 그 방식의 시작 화면에서 오린다. 비율은 [왼쪽, 위, 오른쪽, 아래]
CARDS = {'book': (0.02, 0.0, 0.98, 0.43), 'play': (0.0, 0.0, 1.0, 0.45), 'paper': (0.04, 0.02, 0.96, 0.54)}


def refs():
    """본뜰 그림: 이름 → 파일. 여기 없는 이름은 앞에서 그린 그림이다"""
    out = {'cover': DESK / 'ref_cover.png', 'stage': DESK / 'ref_stage.png', 'page': DESK / 'ref_page.png'}
    Image.open(ROOT / 'images/modern/cover.jpg').save(out['cover'])
    Image.open(ROOT / 'images/modern/028.webp').convert('RGB').save(out['page'])
    Image.open(ROOT / 'images/ui/mode-paper.webp').convert('RGB').save(out['stage'])
    return out
