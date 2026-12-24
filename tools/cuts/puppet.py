"""종이 인형 부품을 만드는 도구. 저장소 맨 위에서 부른다. puppet.html(종이 인형극)의 그림이 여기서 나온다.

  python3 tools/cuts/puppet.py draw   부품 그림을 초록 바탕에 그린다 (codex 명령이 있어야 한다. 있는 그림은 다시 그리지 않는다)
  python3 tools/cuts/puppet.py cut    부품을 오려 흰 종이 테두리를 두르고 images/puppet/에 넣는다. 테두리 너비는 books/hell/pads.js에 적는다

작업 파일은 .cuts/에 생긴다.
부품 번호: 0 머리, 1 몸통, 2 위팔, 3 아래팔, 4 허벅지, 5 종아리. 머리 뒤의 a~d는 뒤집어 바꾸는 표정이다.
관절 자리는 books/hell/cast.js의 RIG에 부품 크기에 대한 비율로 적는다.
"""
import json, sys
from concurrent.futures import ThreadPoolExecutor
import cv2
import numpy as np
from PIL import Image
from cuts import ROOT, WORK, paint, prep

OUT = ROOT / 'images/puppet'
INK = (' Black-and-white manga ink line art with flat grey screentone, exactly the drawing style and face of the references. '
       'Background is one perfectly flat pure green (#00ff00) with no shadows, no grid lines, no labels, no text.')
EDIT = ' Keep the same framing, perspective, line art and screentones. Complete what was hidden in the same clean ink style. No text, no speech balloons, no colour.'

GREY = 'a plain grey short-sleeved prison shirt and plain grey trousers with black shoes'


def body(who, way):
    return (f'A cut-out paper puppet parts sheet for a jointed 2D animation of {who}, side view facing {way}, wearing '
            f'{GREY}. Landscape 3:2 picture, exactly SIX separate parts, in a grid of three columns and two rows, one part centred '
            f'in each cell with wide green gaps, nothing touching. Top row: (1) head with hair and a short neck, in profile facing {way}; (2) torso only, from collar '
            'to hips, side view, with NO arms, NO head and NO legs, upright; (3) one upper arm in its short sleeve, bare elbow at the bottom, hanging straight down. '
            'Bottom row: (4) one bare forearm with a clenched fist, hanging straight down, elbow at the top; (5) one trouser thigh, hanging straight down, hip at the '
            f'top and knee at the bottom; (6) one trouser lower leg with a shoe, hanging straight down, toe pointing {way}, knee at the top. All parts drawn at the '
            'same scale as one body, limb ends rounded with a complete black outline.' + INK)


def dressed(who, way, clothes, long=True):
    """죄수복이 아닌 옷을 입은 인물"""
    text = body(who, way).replace(GREY, clothes)
    if long:
        text = text.replace('in its short sleeve, bare elbow at the bottom', 'in its LONG sleeve, sleeve covering the elbow').replace('one bare forearm with a clenched fist', 'one forearm in the same LONG sleeve down to the wrist, bare clenched fist')
    return text


def heads(who, left, right, way):
    return (f'A cut-out paper puppet parts sheet: exactly TWO separate heads of the same man, {who}, the very same head as in the first reference (same hair, same '
            f'face, same size, same profile facing {way}, same short neck stump at the bottom), side by side with a wide green gap, landscape 3:2. '
            f'Left head: {left}. Right head: {right}. Only the expression changes.' + INK)


def group(what):
    return f'Cut-out paper characters for a 2D animation. {what} Landscape 3:2 picture, wide green gaps, nothing touching the picture edge.' + INK


def things(what):
    return f'A sheet of separate cut-out paper props for a 2D animation, in one clean grid, one object centred per cell, wide green gaps, nothing touching. {what} Complete black outlines, simple shapes.' + INK


ROOM = (' as a clean background plate for a paper theatre, square picture, eye-level camera, straight-on flat back wall filling the picture, a narrow strip of floor along the '
        'bottom edge. Black-and-white manga ink line art with flat grey screentones like the reference: ruler-straight lines, few objects, calm empty wall space. No people, no text, no lettering, no colour.')


def draw():
    cast = json.loads((ROOT / 'tools/cuts/scenes.json').read_text())['cast']
    people = ('isamu', 'c_cell_boss', 'c_ally', 'c_guard_S', 'c_warden_R', 'c_assassin', 'c_riot_leader')
    prep([cast[p] for p in people] + ['41A', '42D', '45A', '43A', '48A'])
    fight = WORK / 'ref229A-1.png'
    Image.open(ROOT / 'images/anim/229A-1.webp').convert('RGB').save(fight)
    face = lambda name: WORK / f'{cast[name]}p.png'
    made = lambda name: WORK / f'{name}.png'
    style = made('rig_isamu')
    guard = 'dark prison guard uniform jacket with long sleeves, belt, dark trousers and black shoes'
    steps = [  # 뒤의 그림은 앞에서 그린 것을 본떠 그린다
        [('rig_isamu', body('the slim young man with black wavy hair in the references', 'right'), [face('isamu'), fight]),
         ('rig_boss', body('the burly prisoner with shaggy black hair and moustache in the references, teeth clenched in anger', 'left'), [face('c_cell_boss'), fight]),
         ('bg_cell', 'Edit the attached manga panel: remove the two fighting men in the foreground completely, leaving the prison cell with its barred door and the frightened prisoners in the background.' + EDIT, [fight])],
        [('toy_ih', heads('the young man with black wavy hair', 'shouting fiercely with the mouth wide open, brows down', 'hurt, eye squeezed shut, teeth clenched, a drop of sweat', 'right'), [style]),
         ('toy_ih2', heads('the young man with black wavy hair', 'a small warm smile, relaxed brow', 'startled, eye wide open, mouth slightly open, brow raised', 'right'), [style]),
         ('toy_bh', heads('the burly man with shaggy black hair and moustache', 'taking a painful blow, eye squeezed shut, mouth open', 'knocked out and dizzy, eye drawn as a simple spiral, tongue hanging out', 'left'), [made('rig_boss')]),
         ('toy_men', 'The two frightened prisoners standing in the background of the reference, as one cut-out group: two men in plain grey prison shirts and trousers huddled side by side, full figures from hair to shoes, hands raised, scared faces with clearly drawn eyes, looking to the right. Square picture, the group centred and filling most of the height, wide green margin all around.' + INK, [made('bg_cell')]),
         ('toy_wall', 'Edit the attached picture: remove the two men completely, leaving the empty prison cell: wall, barred window and floor.' + EDIT, [made('bg_cell')]),
         ('rig_gab', body('the dark-skinned young man with short curly black hair of the first reference, calm face, skin drawn with an even mid-grey screentone', 'left'), [face('c_ally'), style]),
         ('rig_guard', body('the prison guard of the first reference, wearing his peaked cap', 'left').replace(GREY, guard), [face('c_guard_S'), style]),
         ('rig_warden', body('the prison warden of the first reference, long slicked-back black hair and thick moustache', 'left').replace(GREY, 'a light dotted three-piece suit jacket with long sleeves, striped tie, light trousers and black shoes'), [face('c_warden_R'), style]),
         ('rig_thug', body('a tall mean prisoner with a shaved head, a scar over one brow and a broad jaw, smirking', 'left'), [made('rig_boss'), style]),
         ('toy_sit', group('Exactly TWO separate groups side by side. Left group: three tired prisoners in plain grey prison shirts and trousers crammed together sitting on the floor with drawn-up knees, facing and staring to the right. Right group: three other prisoners crammed together sitting on the floor, facing and staring to the left.'), [fight, style]),
         ('toy_laugh', group('Exactly TWO separate groups side by side. Left group: three standing prisoners in plain grey prison shirts and trousers, laughing out loud and pointing to the right. Right group: three other standing prisoners laughing out loud and pointing to the left.'), [fight, style]),
         ('toy_props', things('Exactly EIGHT objects, four columns and two rows. Top row: a round loaf of bread; one half of the same loaf, torn, showing the crumb; an empty tin bowl; a small wooden stool. Bottom row: an empty tall tin can; an open box of cigars; a banded bundle of banknotes; a short sharp strip of broken iron.'), [style]),
         ('toy_bed', things('Exactly THREE objects side by side. Left: a two-tier steel prison bunk bed seen straight from the long side, thin mattresses, one ladder. Middle: a messy pile of two folded blankets, low and wide. Right: a tall prison cell door made only of vertical steel bars in a steel frame with a big lock, straight front view, the green showing between the bars.'), [style]),
         ('toy_desk', things('Exactly TWO objects side by side. Left: a big buttoned leather office armchair, straight front view. Right: a long wide heavy wooden office desk, straight front view, flat top, panelled front.'), [WORK / '41Ap.png']),
         ('set_office', "The empty prison warden's office" + ROOM + ' The wall has simple white wainscot panelling on the lower half, one framed certificate with a blank page, one tall window with a blind at the right.', [WORK / '41Ap.png']),
         ('set_room', 'A comfortable single prison cell of the privileged block' + ROOM + ' A made-up single bed with a pillow along the wall on the left, a small shelf with two bottles, a barred window with a night sky on the right.', [made('toy_wall') if made('toy_wall').exists() else fight])],
        [('toy_turn', group('Exactly TWO separate full standing figures of the very same slim young man with black wavy hair from the references, side by side, same size, wearing a plain grey short-sleeved prison shirt, plain grey trousers and black shoes, arms hanging down. Left figure: seen straight from the FRONT, serious tense face, eyes clearly drawn. Right figure: seen straight from BEHIND, back of the head and back of the shirt.'), [style, face('isamu')]),
         ('toy_arms', things('Exactly FOUR arm parts for jointed paper puppets in one row, each hanging straight down, side view, limb ends rounded. (1) upper arm of the warden of the first reference in the LONG sleeve of his light suit jacket, sleeve covering everything from shoulder to elbow; (2) his forearm in the same LONG jacket sleeve from the elbow at the top to a white shirt cuff at the wrist, with his relaxed hand at the bottom; (3) upper arm of the prison guard of the second reference in the LONG sleeve of his dark uniform jacket, from shoulder to elbow; (4) his forearm in the same LONG dark sleeve from the elbow at the top to the wrist, with his hand at the bottom. All at the same scale.'), [made('rig_warden'), made('rig_guard')]),
         ('toy_gh', heads('the dark-skinned young man with short curly hair', 'shouting a warning, mouth wide open, brows down', 'a warm broad smile', 'left'), [made('rig_gab')]),
         ('toy_wh', heads('the warden with long slicked-back hair and thick moustache', 'a sly smirk with a lit cigar in the corner of the mouth', 'furious, shouting, veins on the temple', 'left'), [made('rig_warden')])]]
    steps += [  # 3장
        [('rig_crowd', 'Cut-out paper characters for a 2D animation: exactly SIX separate full figures of rioting prisoners in grey prison shirts and trousers, three columns and two rows, each running straight towards the viewer, shouting, some with a raised fist, all different men. Square picture, wide green gaps, nothing touching.' + INK, [WORK / f'{cast["c_riot_leader"]}p.png']),
         ('bg_corridor', 'A long prison corridor in one-point perspective' + ROOM + ' Barred cell doors standing open along both sides, ceiling lamps in a row.', [WORK / f'{cast["c_riot_leader"]}p.png']),
         ('rig_killer', body('the big heavy man of the first reference: short tightly curled black hair, thick black chinstrap beard without moustache, scarred brow, cold stare', 'left'), [face('c_assassin'), style]),
         ('rig_mate', body('an ordinary nervous thin prisoner with short straw-blond hair and round glasses', 'left'), [style]),
         ('toy_escape', group('Exactly TWO separate full standing figures side by side, front view, same size. Left: the balding riot leader with side hair and goatee of the first reference in grey prison shirt and trousers, shouting, one arm raised high holding a big ring of keys. Right: a tired middle-aged prison doctor in a white coat with glasses, holding a big old open ledger book in both hands, looking down at it.'), [WORK / f'{cast["c_riot_leader"]}p.png', style]),
         ('toy_suspects', group('Exactly TWO separate full standing figures side by side, front view, from hair to shoes, in grey prison shirts and trousers. Left: the thin gaunt man A of the reference with very short fair hair, hands in his pockets. Right: the big heavy man B of the reference with short black hair and black chinstrap beard, arms crossed. Leave out the letters.'), [WORK / '42Ds.png', face('c_assassin')]),
         ('toy_climb', things('Parts of ONE cut-out paper puppet of a slim muscular young man climbing a wall, seen straight from BEHIND, bare back, grey prison trousers. Exactly THREE objects side by side, all at the same scale. (1) the back of his black wavy-haired head, bare back and trouser hips in one piece, with NO arms and NO legs; (2) one bare LEFT arm stretched straight up, shoulder at the bottom, hand gripping at the top; (3) one LEFT leg in grey trousers seen from behind, bent at the knee outward to the left, with a black shoe, hip at the top.'), [style]),
         ('toy_tools', things('Exactly EIGHT objects, four columns and two rows. Top row: a rectangular metal canteen tray with compartments; a pointed knife; an instant photo with a small portrait of a young man with black wavy hair; an iron ring with four keys. Bottom row: a long wet grey short-sleeved prison shirt hanging straight down by its collar; a flat straight steel paper-binder strip with a row of fine saw teeth on one long edge, lying horizontally; a police baton; a searchlight lamp on a stand.'), [style]),
         ('toy_ward', things('Exactly TWO objects side by side. Left: an old iron hospital bed with white sheet, blanket and pillow, seen straight from the long side, pillow on the left. Right: a tall window grille only: a steel frame with five thick vertical bars, straight front view, the green showing between the bars.'), [style]),
         ('set_gate', 'The main gate of an old prison at night' + ROOM + ' High brick wall with one big closed iron-studded double gate in the middle, a small guard booth with a lit window at the right, dark night sky above the wall.', [WORK / '45As.png']),
         ('set_court', 'An empty prison exercise yard by day' + ROOM + ' A high plain concrete wall across the whole picture with barbed wire on top, pale sky, one watchtower far left behind the wall.', [WORK / '42Ds.png']),
         ('set_ward', 'An empty old prison infirmary room' + ROOM + ' Plaster wall with cracks, one barred window in the upper middle, a wall clock at the left, a plain door at the far right.', [WORK / '48As.png']),
         ('set_slum', 'A narrow street of a poor shanty town at night' + ROOM + ' Crooked shacks of boards and corrugated iron side by side across the whole width, dark doorways, electric poles with wires, dark night sky.', [WORK / '43As.png'])],
        [('toy_kh', heads('the big heavy man with short curly black hair and black chinstrap beard', 'an enraged snarl showing his teeth', 'taking a painful blow, eye squeezed shut, mouth open', 'left'), [made('rig_killer')]),
         ('toy_mh', heads('the thin prisoner with short straw-blond hair and round glasses', 'panicking, mouth wide open', 'relieved small smile', 'left'), [made('rig_mate')])]]
    prep(['3D', '4A', '1D', '2B', '216B', '37C', '219A', '49D', '220A', '9C', '53B', '53D', '58D', '58E', '217A', '6A', '7A', '14B', '222A', '223A', '58A', '31C', '49E', '59C', '16A'])
    seen = lambda *cuts: [WORK / f'{c}s.png' for c in cuts]
    young = 'the slim young man with black wavy hair of the first reference'
    steps += [  # 1장
        [('rig_bare', dressed(young, 'right', 'NO shirt at all (bare slim torso like a swimmer, plain bare chest, back and shoulder with a few ink lines, tastefully simple) and plain grey trousers with a belt line and black shoes', False).replace('in its short sleeve, bare elbow at the bottom', 'completely BARE from the shoulder down, bare elbow at the bottom'), [style])],
        [('rig_tee', dressed(young, 'right', 'a horizontally striped short-sleeved T-shirt and plain light trousers with black shoes', False), [style]),
         ('rig_suit', dressed(young, 'right', 'a mid-grey business suit jacket, white shirt collar, striped tie, matching grey trousers and black shoes'), [style]),
         ('rig_det1', dressed('the police detective with thick black hair, sideburns and a big black moustache in the references', 'left', 'a white dress shirt with a dark dotted tie, belt, dark trousers and black shoes'), [*seen('222A', '49E'), style]),
         ('rig_det2', dressed('the lean clean-shaven police detective with slicked-back black hair and long sideburns (the man WITHOUT moustache) in the references', 'left', 'a white dress shirt with a plain black tie, belt, dark trousers and black shoes'), [*seen('49E', '14B'), style]),
         ('rig_alice', dressed('the young woman with light blond hair in a ponytail and round glasses in the references', 'left', 'an open white lab coat over a striped top, slim dark trousers and flat black shoes'), [*seen('3D', '4A'), style]),
         ('toy_family', group('Exactly THREE separate full standing figures side by side, same scale. Left: the dignified older man with slicked-back light hair of the first reference in a dark pinstripe suit, hand on his chest, looking aside to the right. Middle: the cold elegant woman with very long straight black hair and bangs of the second reference in a long pale evening gown and pendant, arms folded. Right: the very same woman in the same gown holding a telephone receiver to her ear, cold smile.'), seen('216B', '2B', '37C')),
         ('toy_vendor', group('Exactly TWO separate standing figures from hair to shoes, both the same street vendor with short curly black hair and a big toothy grin of the references, in an open-collared shirt and loose trousers. Left: grinning, holding out a small ancient clay figurine in both hands towards the right. Right: hunched and sly, rubbing his hands, a thick envelope sticking out of his trouser pocket.'), seen('219A', '49D')),
         ('toy_chief', group('Exactly TWO separate standing figures from hat to shoes, both the same huge police chief with a brimmed hat, thick black moustache, light uniform shirt, black tie and belt of the references. Left: furiously shouting and pointing straight at the viewer. Right: stern smirk, holding up a small ancient clay figurine in one hand.'), seen('220A', '9C'))],
        [('toy_envoy', group('Exactly TWO separate figures, both the same man with curly black hair, tinted sunglasses and thick moustache of the references in a dark suit and tie. Left: sitting on a plain wooden chair, front view, hands clasped, a black briefcase standing beside his feet. Right: standing, slightly turned to the left, raising one finger, sly look.'), seen('53B', '53D')),
         ('toy_court', group('Exactly TWO separate objects. Left: the young defence lawyer with neat black hair and glasses of the first reference, full standing figure in a grey suit, protesting loudly with one open hand raised, looking right. Right: the stern old judge with grey moustache in a black robe of the second reference sitting behind a massive high wooden judge\'s bench, holding a gavel, front view.'), seen('58D', '58E')),
         ('toy_frames', things('Exactly THREE ornate framed oil portraits side by side, same size, each a bust in a carved picture frame. Left: the dignified older man with slicked-back light hair of the reference in a pinstripe suit. Middle: a gentle Japanese woman in her thirties with black hair tied up, in a kimono. Right: a stern bearded old gentleman of the nineteenth century.'), seen('1D')),
         ('toy_case', things('Exactly EIGHT objects, four columns and two rows. Top row: a small ancient Mayan clay figurine of a standing man; a thick square stone tablet carved with exactly three round dots in a row above one horizontal bar; a police report sheet full of tiny illegible scribble lines with an empty signature line; a pair of handcuffs. Bottom row: an old wall telephone with its receiver hanging down on a curly cord; an open bundle envelope with a wax seal showing a small owl crest; a bright goose-neck interrogation desk lamp; a judge\'s gavel.'), [style]),
         ('toy_place', things('Exactly FOUR objects, two columns and two rows. Top left: a plain long wooden table, straight front view. Top right: a plain wooden chair, side view facing right. Bottom left: a street market stall with a striped awning and a counter crowded with clay souvenirs and masks, straight front view. Bottom right: a long glass museum display case on legs with a few ancient pots and figurines, straight front view.'), [style]),
         ('toy_cars', things('Exactly TWO vehicles, one above the other, both in pure side view driving to the right. Top: an old light-coloured police van with barred rear windows. Bottom: an old black and white police patrol car with a roof light. No lettering.'), [style, *seen('16A')]),
         ('toy_crowd1', group('Exactly TWO separate groups side by side. Left: a group of five tourists and market women seen from behind, hats and bags, full figures. Right: a group of three archaeology workers in hats digging with shovels and carrying a basket, full figures.'), [style]),
         ('toy_faces', 'Exactly FOUR separate frontal faces of four different men in one row, like police composite photo cards, all the same size and height, looking straight at the viewer, cut off at the chin and neck, all eyes on one horizontal line, all noses at the same height, all mouths at the same height. (1) thin face, narrow sly eyes, long hooked nose, tight thin lips, straight black hair; (2) round face, sleepy droopy eyes, small button nose, thick pouting lips with a thin moustache, bald; (3) the street vendor of the reference: short curly black hair, large dark-shadowed round eyes, blunt broad nose, wide grin showing all teeth; (4) square face, thick angry brows, broken boxer nose, downturned mouth with a beard. Landscape 3:2 picture, wide green gaps.' + INK, seen('49D'))],
        [('set_museum', 'The hall of an elegant art museum with ancient Mayan exhibits' + ROOM + ' A big carved stone idol at the far left, small framed glyph panels high on the wall, polished tiled floor.', seen('217A')),
         ('set_store', 'A dark museum storeroom at night' + ROOM + ' Tall shelves with clay idols at the left, stacked wooden crates at the right, a half-open door with a narrow line of light in the middle.', seen('216B')),
         ('set_dig', 'A Mayan jungle ruin in bright sunlight, a stepped stone pyramid in the middle, palms and jungle on both sides, bare ground' + ROOM.replace('back wall', 'backdrop'), seen('6A')),
         ('set_market', 'A sunny old Latin American plaza' + ROOM.replace('back wall', 'backdrop') + ' A small white church with a bell tower in the middle, low colonial houses with arches on both sides, bunting lines across the sky.', seen('7A')),
         ('set_hotel', 'A cheap hotel room' + ROOM + ' One closed wooden door in the middle, a small framed picture, a small window with a shutter at the left, simple wallpaper.', [style]),
         ('set_police', 'A bare basement interrogation room of an old police station' + ROOM + ' Cracked plaster wall, one steel door at the far right, a hanging lamp from the ceiling in the middle.', seen('222A')),
         ('set_hall', 'A long bare corridor wall of a police station' + ROOM + ' A plain wall with dado line, a notice board with blank papers at the right, a high window at the left.', seen('223A')),
         ('set_trial', 'A small old provincial courtroom' + ROOM + ' Dark wood panelling, two tall windows high on the wall, a plain flag stand in the corner.', seen('58A'))],
        [('set_castle', 'A huge old fortress prison with watchtowers on a hill above a poor shanty town, seen from a dusty road in daylight' + ROOM.replace('back wall', 'backdrop'), seen('31C')),
         ('toy_d1h', heads('the detective with a big black moustache', 'shouting furiously, mouth wide open', 'uneasy, sweating, eyes sliding aside', 'left'), [made('rig_det1')]),
         ('toy_d2h', heads('the clean-shaven detective with slicked-back hair', 'shouting furiously, mouth wide open', 'laughing scornfully with an open mouth', 'left'), [made('rig_det2')]),
         ('toy_ah', heads('the young woman with blond ponytail and round glasses', 'a warm bright smile, lips slightly parted', 'alarmed, mouth open, brows raised', 'left').replace('same man', 'same woman'), [made('rig_alice')])]]
    prep(['88B', '89C', '89D', '201B', '202A', '244A', '77A', '97A', '95A', '95C', '203B', '245A'])
    far = ROOM.replace('back wall', 'backdrop')
    steps += [  # 4B장
        [('toy_train', things('Exactly TWO railway vehicles, one above the other, pure side view, same length, same scale. Top: an old steam-era freight boxcar with wooden plank sides, a closed sliding door in the middle, a steel ladder at its far right end, wheels. Bottom: an old heavy freight locomotive facing right with a big headlight. No lettering.'), [style, *seen('88B')]),
         ('toy_hide', things('Exactly EIGHT objects, four columns and two rows. Top row: a big heap of straw; a big wooden crate; a large wooden barrel; a lumpy load covered with a canvas tarpaulin tied with rope. Bottom row: a wall poster on paper showing exactly three round dots in a row above one horizontal bar and nothing else; an unfolded paper map with a coast line, a railway line and mountains, no letters; a small passport booklet; a heap of three big stuffed laundry sacks.'), [style]),
         ('toy_field', things('Exactly FOUR objects, two columns and two rows. Top left: a small twin-propeller passenger plane in side view with its door open and steps down. Top right: an old army truck with a canvas cover, side view facing left, headlights on. Bottom left: a weathered stone border marker post. Bottom right: a wide clump of tall reeds and grass.'), [style, *seen('201B')]),
         ('set_hills', 'Dark wooded hills under a big sky with a railway track running horizontally from side to side along the bottom' + far, seen('88B')),
         ('set_shore', 'A flat sea coast with waves and a railway track running horizontally from side to side along the bottom' + far, seen('77A')),
         ('set_swamp', 'A misty swamp with tall reeds, dead trees and puddles' + far, seen('97A')),
         ('set_boxcar', 'The inside of an empty old freight car: wall of vertical wooden planks with narrow gaps, a big sliding door in the middle, plank floor' + ROOM, seen('244A')),
         ('set_airfield', 'A small provincial airfield with a runway, a low hangar on the left and hills on the horizon' + far, seen('201B'))],
        [('set_tunnel', 'A steep grassy hillside with a stone railway tunnel portal in the left half, a railway track running out of it to the right along the bottom' + far, seen('89C')),
         ('set_junction', 'A railway junction with many branching tracks, signal posts and gravel, wires across the sky' + far, seen('89D')),
         ('set_station', 'An abandoned country railway station: old wooden platform roof, a blank sign board, weeds, mountains behind' + far, seen('202A')),
         ('set_border', 'A lonely mountain pass with rocky ground, distant ridges and a far sea horizon with one tiny dark island' + far, seen('95C')),
         ('set_coast', 'A rocky night coast with a small wooden pier, the sea, and a far steep island with a lighthouse on the horizon' + far, seen('203B')),
         ('toy_gabwork', group('Exactly TWO separate full standing figures side by side. Left: the dark-skinned young man with short curly black hair of the first reference in mechanic overalls holding a wrench, seen from the side facing right, shocked face. Right: the cold elegant woman with very long straight black hair and bangs of the second reference in a long dark coat looking at her wristwatch, standing beside nothing.'), [made('rig_gab'), *seen('2B')])]]
    prep(['82B', '83F', '91C', '85B', '107G', '76A', '92E', '65A', '281A', '103D', '69D', '75D', '73B'])
    steps += [  # 4A장
        [('toy_sboss', group('Exactly TWO separate full standing figures of the same man, the plump balding prison governor with round glasses and small moustache of the references, in a three-piece suit. Left: facing left, sly smile, one hand held out rubbing thumb and fingers for money. Right: facing left, holding a telephone receiver at his ear, bowing slightly with a servile smile.'), seen('82B', '83F')),
         ('toy_hug', group('Exactly TWO separate groups. Left: the young man with black wavy hair in a plain grey prison shirt and trousers and the blonde young woman with ponytail and glasses of the first reference in a light jacket and trousers, hugging each other tightly, full figures. Right: a stern uniformed female prison guard with short dark hair and a skirt, full standing figure facing left, one arm pointing left.'), seen('103D', '91C')),
         ('toy_lock', things('Exactly TWO objects side by side, both very big. Left: a heavy square steel lock plate of a prison door with rivets and one large old-fashioned keyhole in the middle, straight front view. Right: a large open right hand seen from the back, fingers together pointing up, with a short grey sleeve cuff at the bottom.'), [style]),
         ('toy_cellbits', things('Exactly EIGHT objects, four columns and two rows. Top row: a bar of soap; a letter sheet with fold marks showing one Maya numeral sign exactly like the second reference; a bowl of soup with rice; a key made of twisted paper. Bottom row: a small folded sheet of tin with saw teeth; a square steel skylight frame with wire mesh; a pair of worn shoes; a bucket with a mop.'), [style, *seen('107G')]),
         ('set_solitary', 'A bare punishment cell: stained concrete wall and one very small barred window high up' + ROOM, seen('69D')),
         ('set_passage', 'A long prison passage at night: the back wall is a continuous row of vertical steel bars with two cross rails, a dark cell block behind, a flat stone floor' + ROOM, seen('85B')),
         ('set_tower', 'A very tall narrow bare concrete room seen straight into the corner where two walls meet, one vertical corner line exactly in the middle, a square skylight with wire mesh at the very top centre' + ROOM.replace('straight-on flat back wall filling the picture, ', ''), seen('76A', '75D')),
         ('set_roof', 'A long tiled prison roof ridge along the bottom under a wide night sky, a watchtower far away' + far, seen('92E'))],
        [('set_plain', 'A lonely old prison fortress on an empty rocky plain with a mountain behind it' + far, seen('65A')),
         ('set_track', 'One straight railway track running away from the viewer to the horizon in the exact middle, flat plain, small wooden shed far on the right, low sun' + far, seen('281A')),
         ('set_visit', 'A plain prison visiting room, bare wall with a dark lower half, one closed door at the right' + ROOM, seen('73B'))]]
    prep(['121B', '247A', '141B', '211A', '249A', '125D', '204A', '204B', '251A', '252A', '256A', '205A', '205B', '255A', '120A', '117A', '138A', '146C', '155D', '161D', '135A', '135C', '206A', '207A', '258A', '212B',
          '124A', '124C', '162A', '295A', '163D', '294A', '147B', '260A', '297A', '207B', '208A', '209A', '210A', '213B', '263A', '264A', '265A', '296A', '266A', '213A', '212A', '153C', '144B'])
    steps += [  # 5~8장
        [('rig_cort', body('the huge fat prison guard captain of the references, bald on top with black curly side hair, thick black eyebrows and moustache, scowling', 'left').replace(GREY, 'a light uniform shirt with short sleeves, shoulder straps and a black tie, dark belt, dark trousers and black shoes'), [*seen('247A', '121B'), style]),
         ('rig_luis', body('the slim young prison guard of the references with curly black hair, honest worried face', 'left').replace(GREY, 'a light uniform shirt with short sleeves, shoulder straps and a black tie, dark belt, dark trousers and black shoes'), [*seen('211A', '125D'), style]),
         ('rig_dad', body('the very thin old prisoner of the references with long white hair and a white beard, gentle tired eyes', 'left').replace(GREY, 'a ragged grey prison shirt with torn short sleeves and ragged grey trousers with worn shoes'), [*seen('204A', '204B'), style]),
         ('rig_priest', dressed('the young man with black wavy hair of the first reference', 'right', "a black priest's cassock top with a white collar and black trousers and black shoes"), [made('rig_isamu'), *seen('124A')]),
         ('rig_officer', dressed('the young man with black wavy hair of the first reference', 'right', 'a light army officer uniform jacket with brass buttons, a belt and a diagonal strap, matching trousers and black boots'), [made('rig_isamu'), *seen('162A')]),
         ('toy_gown', group('Exactly THREE separate full standing figures of the same cold elegant woman with very long straight black hair and bangs in a long black evening gown with a pendant. Left: smiling proudly, one hand raised holding a small wooden gavel. Middle: horrified, mouth open, both hands raised near the face. Right: seen from behind, looking back over her shoulder with hatred, hands behind her back.'), seen('263A', '209A')),
         ('toy_soldiers', group('Exactly THREE separate full standing figures facing left. Left: an army soldier with a moustache, helmet and fatigues pointing a rifle to the left. Middle: the same soldier standing at attention and saluting. Right: a big bodyguard with slicked-back hair in a black suit, arms crossed.'), seen('124C', '295A', '296A')),
         ('toy_piggy', group('Exactly TWO separate groups, both facing right. Left: the young man with black wavy hair in a grey prison shirt carrying the thin old man with long white hair and beard on his back, walking bent forward. Right: the same two lying low, the young man flat on his belly, the old man on his back holding on.'), seen('256A', '205A')),
         ('toy_dadhug', group('Exactly TWO separate groups. Left: the young man with black wavy hair in a grey prison shirt and the thin old man with long white hair and beard in rags, kneeling and hugging each other. Right: the old man, now with short neat white hair and shaved, in a long dark coat with a walking stick, standing, supported by the blonde young woman with ponytail and glasses in a light jacket.'), seen('252A', '264A')),
         ('toy_feast', 'Cut-out paper characters for a 2D animation. Exactly ONE group: four laughing people sitting close together behind one long breakfast table seen from the front: a dark-skinned young man with short curly black hair, an old man with short white hair in a cardigan, the young man with black wavy hair in a white shirt, a blonde young woman with ponytail and glasses; bread, cups and a coffee pot on the table. Landscape 3:2 picture, the group filling it, green margin all around.' + INK, seen('265A')),
         ('toy_freed', group('Exactly TWO separate groups. Left: a cheering crowd of about eight freed prisoners in grey prison clothes, fists raised, some hugging. Right: a row of eight elegant auction guests sitting on chairs seen from behind, wide and low.'), seen('266A', '208A')),
         ('toy_sea', things('Exactly SIX objects, three columns and two rows. Top row: a raft made of three oil drums and planks tied with ropes, side view; a raft made of many small plastic canisters tied in a net, side view; an old harbour cargo ship, side view. Bottom row: a prison patrol motor boat seen straight from the front with a searchlight; a jagged sea rock with foam at its foot; a shark fin cutting the water with foam.'), [style, *seen('207A', '120A')]),
         ('toy_isle', things('Exactly EIGHT objects, four columns and two rows. Top row: a revolver pistol pointing left; a thin bent steel wire; a round wooden toilet bucket with a lid; a small steel viewing hatch frame with three bars and four big rusty bolts at its corners. Bottom row: a clay Maya figurine lying open at its base with a rolled paper sticking out; an old account book with a cloth cover; a folded newspaper; an oil drum standing upright.'), [style, *seen('153C')]),
         ('toy_big', things('Exactly THREE objects side by side. Left: a big heavy riveted steel shutter gate, square, straight front view. Middle: a wide wooden auction speaker podium, front view. Right: a wooden hand cart loaded with a big heap of straw.'), [style, *seen('255A')])],
        [('toy_corth', heads('the huge fat guard captain', 'roaring with rage, mouth wide open', 'a cruel smirk, one eyebrow raised', 'left'), [made('rig_cort')]),
         ('toy_luish', heads('the slim young guard with curly black hair', 'frightened, sweating, mouth slightly open', 'a small relieved smile', 'left'), [made('rig_luis')]),
         ('toy_dadh', heads('the thin old man with long white hair and beard', 'a warm tearful smile', 'coughing in pain, eyes squeezed shut', 'left'), [made('rig_dad')]),
         ('set_pier', 'A prison island harbour: a stone quay, a high prison wall and a watchtower, sea on the left' + far, seen('120A', '161D')),
         ('set_isle', 'A steep dark prison island with a fortress on top far away in a rough sea, seen from the water' + far, seen('117A')),
         ('set_dblock', 'The inside of an isolation cell block: a stone wall with three identical closed solid steel doors with small viewing hatches' + ROOM, seen('138A')),
         ('set_stone', 'A windowless old cell of big rough stone blocks, plank floor' + ROOM, seen('146C', '204A')),
         ('set_oak', 'An underground punishment cell: a wall of thick oak planks with a heavy plank door in the middle with an empty square opening at head height' + ROOM, seen('155D')),
         ('set_laundry', 'A prison laundry: pipes along the wall, a row of big round laundry baskets at the back' + ROOM, seen('161D')),
         ('set_seagate', 'The foot of a high stone prison wall at night with one wide open gateway in the middle through which the dark sea can be seen, a watchtower' + ROOM, seen('205B'))],
        [('set_rocks', 'A rocky island shore at night with a small wooden shed on the right and harbour cranes far away' + far, seen('135A', '135C')),
         ('set_sea', 'A rough night sea with waves up to a low horizon and dark rain clouds, one tiny light far away' + far, seen('206A')),
         ('set_beach', 'A quiet sandy beach at dawn, gentle waves, low sun at the horizon' + far, seen('258A')),
         ('set_village', 'A small southern fishing village: a wooden pier, one moored boat, nets, calm sea and hills' + far, seen('212B')),
         ('set_street', 'A sunny southern village street with plain white houses and tiled roofs, a road barrier far away' + far, seen('294A')),
         ('set_lounge', 'A railway station waiting hall with tall windows and one long empty bench' + ROOM, seen('260A')),
         ('set_cabin', 'A railway compartment seen from the side: one big window with hills outside, curtains, a long bench seat below' + ROOM, seen('297A')),
         ('set_mfront', 'A big classical museum with columns and wide stairs at night, lit from below' + far, seen('207B')),
         ('set_study', 'An elegant dark study: bookshelves, a marble bust, a tall curtained window' + ROOM, seen('210A')),
         ('set_auction', 'An elegant auction hall stage: long pleated curtains, two pedestals with Maya stone reliefs, chandeliers above' + ROOM, seen('208A')),
         ('set_dining', 'A long dim mansion dining room: tall curtained windows, a very long table seen from its end with empty high-back chairs' + ROOM, seen('213B')),
         ('set_kitchen', 'A bright friendly kitchen with a big window, morning sun, potted plants and shelves' + ROOM, seen('265A')),
         ('set_freegate', 'The open gate of an old island fortress in bright sun, two watchtowers, the big iron doors wide open' + far, seen('266A'))]]
    crowd, two = made('toy_crowd1'), ' Every figure is drawn twice as two key poses of a two-frame animation loop: the very same person, clothes and size, only the pose changes.'
    again = lambda what: ('Redraw the attached picture as the SECOND key frame of a two-frame paper puppet animation. Exactly the same people, faces, clothes, sizes, places and picture size as the reference; '
                          f'only this changes: {what} Feet stay on the same spots. Nothing added, nothing removed.' + INK)
    steps += [  # 살아 움직이는 배경: 장소마다 세우는 조각과 군중의 두 번째 동작
        [('life_dig', group('Exactly SIX separate full figures, three columns and two rows.' + two + ' Column 1: a digger in a sun hat with a shovel, side view facing right; top: bent low, shovel pushed into the ground; bottom: straightened up, shovel lifted with earth. '
                            'Column 2: a digger in a sun hat carrying a big wicker basket, side view facing left, walking; top: left leg forward; bottom: right leg forward. Column 3: a digger in a sun hat with a pickaxe, side view facing left; top: pickaxe raised over the shoulder; bottom: pickaxe struck into the ground, back bent.'), [crowd]),
         ('life_town', group('Exactly SIX separate full figures of 1970s southern Mexican townsfolk, all side view facing right and walking, three columns and two rows.' + two + ' Top row: left leg forward; bottom row: right leg forward. Column 1: a woman in a long skirt balancing a basket of fruit on her head. '
                             'Column 2: an old man in a straw hat with a sack over the shoulder. Column 3: a small boy running with a loaf of bread under the arm.'), [crowd]),
         ('life_work', group('Exactly SIX separate full figures, three columns and two rows, side view facing right.' + two + ' Column 1: a prison guard in dark uniform and peaked cap with a rifle on the shoulder, walking patrol, top: left leg forward, bottom: right leg forward. '
                             'Column 2: a prisoner in grey shirt and trousers sweeping the ground with a long broom, top: broom pulled close, bottom: broom pushed far forward. Column 3: a prisoner in grey shirt and trousers trudging with hands behind the back, top: left leg forward, bottom: right leg forward.'), [crowd, made('rig_guard')]),
         ('life_birds', things('Exactly NINE birds, three columns and three rows, side view flying to the right. Columns are three wing positions of the same bird: wings raised high; wings spread level; wings pressed down. Row 1: a white seagull. Row 2: a black crow. Row 3: a macaw parrot with a long tail.'), [crowd]),
         ('life_small', things('Exactly EIGHT small animals, four columns and two rows. Top row: a pigeon standing, facing right; the same pigeon pecking the ground; a running rat facing right with legs stretched; the same rat with legs gathered. '
                               'Bottom row: a flying bat with wings up; the same bat with wings down; a moth with wings open seen from above; the same moth with wings half closed.'), [crowd]),
         ('life_hang', things('Exactly EIGHT hanging objects, four columns and two rows, each hanging straight down from a short cord at its top. Top row: a paper star lantern with tassels; a round paper lantern; a factory lamp with a wide enamel shade and bulb; a wooden shop sign board with a blank face, on two short chains joined at the top. '
                              'Bottom row: a vertical string of three painted clay masks; a vertical string of four small clay dolls; a bird cage with a small bird; a bunch of dried chillies and garlic.'), [made('toy_place'), crowd]),
         ('life_long', things('Exactly FOUR very long horizontal strips stacked in four rows, each strip nearly as wide as the picture. Row 1: a sagging cord with a row of fluttering triangular pennants, all joined to the cord. Row 2: a sagging clothes line with shirts, trousers and a sheet, all joined to the line. '
                              'Row 3: a long low strip of sea waves with curling crests along the top edge and a straight bottom edge. Row 4: another long strip of sea waves with different crests and a straight bottom edge.'), [crowd]),
         ('life_sky', things('Exactly NINE objects, three columns and three rows. Row 1: a small puffy cloud; a long flat cloud; a big heaped cloud. Row 2: a tall palm tree, trunk slightly curved; a second palm tree leaning the other way; a big-leaved jungle bush. '
                             'Row 3: a small sailing boat; a small rowing boat with a fisherman in a straw hat; a round puff of smoke.'), [made('set_dig')])],
        [('toy_men2', again('both men raise their fists higher, lean the other way and open their mouths in a shout.'), [made('toy_men')]),
         ('toy_sit2', again('the seated men shift: some heads turn or tilt to a neighbour, one whispers, one lowers his head on his arms.'), [made('toy_sit')]),
         ('toy_laugh2', again('they rock back with laughter, heads thrown back, pointing arms lower, one slaps his thigh.'), [made('toy_laugh')]),
         ('rig_crowd2', again('the running step: in every figure the OTHER leg is forward and the arms are swapped, mirrored stride.'), [made('rig_crowd')]),
         ('toy_crowd2', again('the tourists on the left look around: heads turned to the other side, one points, bags swing. The diggers on the right change nothing.'), [crowd]),
         ('toy_freed2', again('the freed prisoners wave: raised arms go down and other arms go up, the hugging pair stays; in the row of seated guests a few heads lean to each other and one raises a hand.'), [made('toy_freed')]),
         ('toy_feast2', again('the four people at the table move: one lifts a cup, one leans over to talk, heads turn to each other, still laughing. Table and food stay.'), [made('toy_feast')]),
         ('toy_vendor2', again('left man: pulls the figure closer and tilts his head with a grin. Right man: rubs his hands the other way and bows deeper.'), [made('toy_vendor')]),
         ('toy_court2', again('left man: the arm swings down and the finger points forward. Right man, the judge: the gavel is raised high above the block. The desk stays.'), [made('toy_court')]),
         ('toy_piggy2', again('left pair: the walking step changes, the OTHER leg is forward. Right pair: the crawling arm is pulled in.'), [made('toy_piggy')]),
         ('life_hang2', things('Exactly EIGHT hanging objects, four columns and two rows, each hanging straight down from its top. Top row: a small crystal chandelier with candles on a chain; a leather hand strap of an old train; an iron hook on a chain; a spider on a long thread. '
                               'Bottom row: a bronze church bell in its yoke; a prison shirt on a wire hanger; an old gas lantern with a handle; a small barred ship lamp on a cord.'), [made('toy_place'), crowd]),
         ('toy_stall2', things('Exactly ONE object: the striped-awning market stall of the reference (top right object), the very same stall, same shape, counter, pots and clay figures, but WITHOUT the masks: the space under the awning above the goods is empty plain dark grey shade.'), [made('toy_place')]),
         ('life_masks', things('Exactly FOUR separate hanging folk masks in one row, front view, each on its own short string loop at the top: a sun face, a jaguar, a smiling old man, a young woman with flowers. Same style as the masks of the market stall in the reference.'), [made('toy_place')]),
         *((f'set_{w}2', f'Edit the attached picture: remove {what} completely and complete the plain background behind. Everything else stays exactly the same, same framing and size.' + EDIT, [made(f'set_{w}')]) for w, what in (
             ('dig', 'the palm trees and the bushes on both sides of the pyramid, leaving empty sky and low flat jungle on the horizon'), ('market', 'the two strings of pennants in the sky and the bell in the tower'),
             ('police', 'the hanging ceiling lamp'), ('village', 'the rowing boat'), ('auction', 'both chandeliers')))]]
    steps += [[  # 글에서 말하는 물건: 가운데 크게 보여 주거나 무대에 놓는다
         ('toy_key1', things('Exactly EIGHT objects, four columns and two rows. Top row: a clear plastic bag full of white powder, tied shut, a police evidence tag on it; the SOLE of one bare foot of the clay figurine of the reference seen from below, clay texture, one horizontal bar with three round dots above it carved in the middle; a clear plastic evidence bag holding the small clay figurine of the reference (top left object); a small rectangular cloth name patch with stitched border and the word "HOMER". Bottom row: a torn paper scrap with a simple pencil sketch of a plain half circle sun on the horizon WITHOUT any rays and two parallel railway lines; a pair of heavy iron wrist shackles joined by one thick bolt with a hammered flat head, NO keyholes, no chain; a heavy blacksmith hammer; a half empty liquor bottle with a blank label.'), [made('toy_case')]),
         ('toy_key2', things('Exactly EIGHT objects, four columns and two rows. Top row: two plain coffee mugs standing side by side; a brown leather briefcase with a handle, closed, standing upright; a neatly folded military officer uniform with a peaked cap lying on top; one old iron key with a round tag showing the number "8". Bottom row: a legal contract paper with lines of tiny scribble text, an empty signature line at the bottom and a fountain pen lying across it; a big fish wrapped in newspaper, head and tail sticking out; a fishing net heaped in a pile with a few round floats; a wall calendar sheet with a drawing of a small church on top and the big time "6:00" below.'), [made('toy_case')]),
         ('toy_key3', things('Exactly THREE objects side by side. Left: a worn two-seat hotel sofa, straight front view, rounded arms, seat cushions, standing on four short wooden legs with a clearly OPEN GAP between the seat and the floor, the green showing under the sofa. Middle: an open old travel suitcase with rumpled clothes inside, lid standing up, front view. Right: a clothes rail on a stand with exactly two garments on hangers side by side: a long black catholic priest cassock with white collar, and a military officer uniform jacket with trousers.'), [made('toy_desk')]),
         ('toy_key4', things('Exactly FOUR objects, two columns and two rows. Top left: an old open register book seen from above, two pages of ruled lines with tiny scribbles, one line in the middle framed by a bold hand-drawn box with a big number "8" in it. Top right: a small open account book with ruled columns of scribbled dates and numbers and the same flowing signature "Diana" at the end of every line. Bottom left: a hole broken through a thick stone wall, a thin bony old hand reaching out of the dark hole and firmly holding the hand of a young man. Bottom right: a raised open palm of a man with the sharp imprint of a keyhole pressed into the skin in the middle.'), [made('toy_case')]),
         ('toy_key6', things('Exactly TWO objects side by side. Left: a hole broken through a thick stone wall, a thin bony old hand and BARE forearm reaching out of the dark hole and firmly clasping the hand of a young man; his strong forearm comes in from the lower right in a PLAIN light grey rolled-up shirt sleeve, cut off cleanly and straight across the sleeve. Right: a raised open palm of a man, BARE wrist and forearm, with the sharp imprint of a keyhole pressed into the skin in the middle. Plain fabric without any pattern, no metal cuffs, no jewellery.'), [style]),
         ('toy_key5', things('Exactly ONE object: a big black 1970s luxury sedan car with dark windows, exact side view, front of the car pointing to the right.'), [made('toy_cars')])]]
    for step in steps:
        with ThreadPoolExecutor(8) as pool:
            for (name, *_), ok in zip(step, pool.map(lambda j: paint(WORK / f'{j[0]}.png', *j[1:]), step)):
                print(name, '그렸다' if ok else '못 그렸다', flush=True)


def pieces(name, count, rows=1):
    """초록 바탕에서 큰 조각 count개를 오린다. 윗줄부터, 왼쪽부터 차례로 준다"""
    img = cv2.imread(str(WORK / f'{name}.png')).astype(np.float32)
    b, g, r = img[..., 0], img[..., 1], img[..., 2]
    alpha = 1 - np.clip((g - np.maximum(b, r)) / 200, 0, 1)
    grey = np.where(alpha > .02, np.minimum(np.minimum(b, r), g) / np.maximum(alpha, .3), 0).clip(0, 255)
    n, label, stat, mid = cv2.connectedComponentsWithStats((alpha > .5).astype(np.uint8))
    big = sorted(range(1, n), key=lambda i: -stat[i][4])[:count]
    out = []
    for i in sorted(big, key=lambda i: (int(mid[i][1] * rows / img.shape[0]), mid[i][0])):
        x, y, w, h, _ = stat[i]
        mask = cv2.dilate((label == i).astype(np.uint8), np.ones((5, 5), np.uint8))
        at = np.s_[max(0, y - 3):y + h + 3, max(0, x - 3):x + w + 3]
        out.append(np.dstack([grey[at]] * 3 + [(alpha * mask * 255)[at]]).astype(np.uint8))
    return out


def paper(name, part, scale, edge=11, neck=None):
    """가위로 오린 흰 테두리를 두른다. neck: (가운데, 반너비). 깃이 열린 곳에는 테두리를 두르지 않아 목이 옷깃 속으로 곧장 이어진다"""
    pad = edge + 3
    part = cv2.copyMakeBorder(part, pad, pad, pad, pad, cv2.BORDER_CONSTANT, value=(0, 0, 0, 0))
    a = part[..., 3].astype(np.float32) / 255
    out = cv2.dilate((a > .5).astype(np.uint8), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * edge + 1,) * 2))
    lines, _ = cv2.findContours(out, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
    out = cv2.fillPoly(np.zeros_like(out), [cv2.approxPolyDP(c, 2.2, True) for c in lines], 1)
    if name in OPEN:  # 사이가 뚫린 것은 안쪽도 오려 낸다
        inside = (cv2.fillPoly(np.zeros_like(out), cv2.findContours((a > .5).astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)[0], 1) > 0) & (a < .5)
        out[cv2.erode(inside.astype(np.uint8), np.ones((5, 5), np.uint8)) > 0] = 0
    if neck:
        w = part.shape[1] - 2 * pad; x0, x1 = (int(pad + w * (neck[0] + s * neck[1])) for s in (-1, 1)); y1 = int(pad + w * .3)
        first = np.argmax(a[:y1] > .5, 0)  # 세로줄마다 깃이 시작되는 높이
        for x in range(x0, x1): out[:first[x] + 1, x] = 0
    out = np.maximum(cv2.GaussianBlur(out.astype(np.float32), (0, 0), .9), a)
    ink = part[..., :3].astype(np.float32) * (np.array([253, 250, 243]) / 255)
    rgb = np.array([250, 247, 238]) * (1 - a[..., None]) + ink * a[..., None]
    img = Image.fromarray(np.dstack([rgb, out * 255]).clip(0, 255).astype(np.uint8))
    img.resize((round(img.width * scale), round(img.height * scale)), Image.LANCZOS).save(OUT / f'{name}.webp', quality=80, method=4)
    return name, round(pad * scale, 1)


# 인물마다: 부품 그림, 표정 그림(그림마다 둘), 긴소매 팔이 toy_arms의 몇 번째부터인지
PEOPLE = {'isamu': ('rig_isamu', ['toy_ih', 'toy_ih2']), 'boss': ('rig_boss', ['toy_bh']), 'gab': ('rig_gab', ['toy_gh']),
          'guard': ('rig_guard', [], 2), 'warden': ('rig_warden', ['toy_wh'], 0), 'thug': ('rig_thug', []),
          'killer': ('rig_killer', ['toy_kh']), 'mate': ('rig_mate', ['toy_mh']),
          'det1': ('rig_det1', ['toy_d1h']), 'det2': ('rig_det2', ['toy_d2h']), 'alice': ('rig_alice', ['toy_ah']),
          'cort': ('rig_cort', ['toy_corth']), 'luis': ('rig_luis', ['toy_luish']), 'dad': ('rig_dad', ['toy_dadh'])}
TURNED = ('boss', 'thug')  # 몸통이 얼굴과 반대쪽을 보고 그려져 뒤집어 쓴다. 두목의 몸통은 깃의 원근도 맞지 않아 같은 옷인 부하의 것을 쓴다
# 몸통에서 목이 들어가는 자리: (가로 가운데, 반너비). 몸통 너비에 대한 비율
NECK = {'isamu': (0.555, 0.153), 'boss': (0.47, 0.185), 'thug': (0.47, 0.175), 'gab': (0.44, 0.18), 'guard': (0.42, 0.196), 'warden': (0.5, 0.185), 'killer': (0.55, 0.215), 'mate': (0.445, 0.185), 'det1': (0.45, 0.195),
        'det2': (0.45, 0.188), 'alice': (0.6, 0.158), 'cort': (0.635, 0.18), 'luis': (0.445, 0.163), 'dad': (0.45, 0.196), 'tee': (0.555, 0.153), 'bare': (0.52, 0.22), 'suit': (0.555, 0.153), 'priest': (0.555, 0.153), 'officer': (0.555, 0.153)}
DRESS = {'tee': 'rig_tee', 'bare': 'rig_bare', 'suit': 'rig_suit', 'priest': 'rig_priest', 'officer': 'rig_officer'}  # 이사무가 갈아입는 옷. 머리는 쓰지 않는다
# 한 장짜리 종이: 그림, 줄 수, [이름, 높이]. 이름이 없으면 쓰지 않는다
SINGLE = [('toy_men', 1, [('men', 560)]), ('toy_sit', 1, [('sitL', 400), ('sitR', 400)]), ('toy_laugh', 1, [('laughL', 640), ('laughR', 640)]),
          ('toy_props', 2, [('bread', 150), ('half', 150), ('bowl', 130), ('stool', 260), ('can', 330), ('cigars', 220), ('money', 160), ('iron', 150)]),
          ('toy_bed', 1, [('bunk', 560), ('blanket', 170), ('bars', 700)]), ('toy_desk', 1, [('chair', 560), ('desk', 370)]), ('toy_turn', 1, [('front', 700), ('back', 700)]),
          ('rig_crowd', 2, [(f'run{i}', 600) for i in range(1, 7)]), ('toy_escape', 1, [('leader', 770), ('doctor', 690)]), ('toy_suspects', 1, [('thin', 690), ('big', 700)]),
          ('toy_climb', 1, [('climbB', 420), ('climbA', 404), ('climbL', 404)]), ('toy_ward', 1, [('cot', 330), ('grille', 640)]),
          ('toy_tools', 2, [('tray', 170), ('knife', 200), ('photo', 170), ('keys', 170), ('shirt', 330), ('strip', 60), ('baton', 260), ('lamp', 230)]),
          ('toy_family', 1, [('father', 720), ('diana', 700), ('dianaT', 700)]), ('toy_vendor', 1, [('vendor', 700), ('vendorS', 680)]), ('toy_chief', 1, [('chief', 730), ('chiefD', 730)]),
          ('toy_envoy', 1, [('envoy', 610), ('envoyS', 720)]), ('toy_court', 1, [('lawyer', 710), ('judge', 690)]), ('toy_frames', 1, [('pFather', 520), ('pMother', 520), ('pElder', 520)]),
          ('toy_case', 2, [('clay', 190), ('tablet', 240), ('report', 260), ('cuffs', 150), ('phone', 330), ('sealed', 170), ('lamp1', 240), ('gavel', 160)]),
          ('toy_place', 2, [('table', 300), ('woodchair', 330), ('', 640), ('vitrine', 460)]), ('toy_cars', 2, [('van', 340), ('patrol', 260)]),
          ('toy_crowd1', 1, [('tourists', 620), ('', 600)]), ('toy_faces', 1, [(f'mug{i}', 560) for i in range(1, 5)]),
          ('toy_train', 2, [('boxcar', 400), ('loco', 420)]), ('toy_hide', 2, [('straw', 230), ('crate', 260), ('barrel', 290), ('tarp', 230), ('poster', 260), ('map', 250), ('passport', 150), ('sacks', 280)]),
          ('toy_field', 2, [('plane', 330), ('truck', 380), ('marker', 330), ('reeds', 330)]), ('toy_gabwork', 1, [('gabwork', 700), ('dianaC', 700)]),
          ('toy_sboss', 1, [('sboss', 700), ('sbossT', 700)]), ('toy_hug', 1, [('hug', 690), ('matron', 690)]), ('toy_lock', 1, [('lock', 700), ('palm', 760)]),
          ('toy_cellbits', 2, [('soap', 130), ('letter', 420), ('rice', 170), ('pkey', 200), ('tin', 170), ('mesh', 330), ('shoes', 150), ('bucket', 300)]),
          ('toy_gown', 1, [('dianaG', 700), ('dianaX', 700), ('dianaB', 700)]), ('toy_soldiers', 1, [('soldier', 690), ('soldierS', 700), ('bouncer', 740)]), ('toy_piggy', 1, [('piggy', 620), ('piggyD', 300)]),
          ('toy_dadhug', 1, [('dadhug', 480), ('dadalice', 710)]), ('toy_feast', 1, [('feast', 560)]), ('toy_freed', 1, [('freed', 600), ('guests', 300)]),
          ('toy_sea', 2, [('raft', 200), ('raftS', 180), ('ship', 360), ('chaser', 420), ('rock', 260), ('fin', 160)]),
          ('toy_isle', 2, [('pistol', 130), ('wire', 60), ('pot', 200), ('hatch', 420), ('clayopen', 200), ('ledger', 170), ('news', 170), ('drum', 260)]),
          ('toy_key1', 2, [('coke', 440), ('claysole', 440), ('evidence', 440), ('nametag', 240), ('sketch', 360), ('boltcuff', 260), ('hammer', 260), ('bottle', 260)]),
          ('toy_key2', 2, [('coffee', 110), ('bag', 180), ('uniform', 340), ('key8', 440), ('deed', 460), ('fishnews', 320), ('net', 190), ('calendar', 480)]),
          ('toy_key3', 1, [('sofa', 330), ('trunk', 300), ('rack', 600)]), ('toy_key4', 2, [('register', 440), ('ledgeropen', 440), ('', 0), ('', 0)]), ('toy_key6', 1, [('grip', 460), ('palmkey', 460)]), ('toy_key5', 1, [('blackcar', 250)]),
          # 가운데 크게 보여 줄 때만 쓰는 큰 그림: 이름 뒤에 _l
          ('toy_case', 2, [('clay_l', 480), ('tablet_l', 440), ('report_l', 480), ('', 0), ('', 0), ('sealed_l', 400), ('', 0), ('', 0)]),
          ('toy_tools', 2, [('', 0), ('knife_l', 480), ('photo_l', 440), ('', 0), ('', 0), ('', 0), ('', 0), ('', 0)]),
          ('toy_stall2', 1, [('stall', 570)]), ('toy_big', 1, [('shutter', 620), ('podium', 420), ('cart', 420)])]
OPEN = ('gas', 'cage', 'strap', 'chandelier', 'bars', 'bunk', 'stool', 'cot', 'grille', 'keys', 'table', 'woodchair', 'vitrine', 'phone', 'cuffs', 'boxcar', 'loco', 'plane')
WALLS = {'wall': 'toy_wall', 'office': 'set_office', 'room': 'set_room', 'corridor': 'bg_corridor', 'gate': 'set_gate', 'court': 'set_court', 'ward': 'set_ward', 'slum': 'set_slum', 'museum': 'set_museum', 'store': 'set_store', 'dig': 'set_dig2', 'market': 'set_market2', 'hotel': 'set_hotel', 'police': 'set_police2', 'hall': 'set_hall', 'trial': 'set_trial', 'castle': 'set_castle',
         'hills': 'set_hills', 'shore': 'set_shore', 'swamp': 'set_swamp', 'carin': 'set_boxcar', 'airfield': 'set_airfield', 'tunnel': 'set_tunnel', 'junction': 'set_junction', 'station': 'set_station', 'border': 'set_border', 'coast': 'set_coast', 'solitary': 'set_solitary', 'passage': 'set_passage', 'tower': 'set_tower', 'roof': 'set_roof', 'plain': 'set_plain', 'track': 'set_track', 'visit': 'set_visit', 'pier': 'set_pier', 'isle': 'set_isle', 'dblock': 'set_dblock', 'stone': 'set_stone', 'oak': 'set_oak', 'laundry': 'set_laundry', 'seagate': 'set_seagate', 'rocks': 'set_rocks', 'sea': 'set_sea', 'beach': 'set_beach', 'village': 'set_village2', 'street': 'set_street', 'lounge': 'set_lounge', 'cabin': 'set_cabin', 'mfront': 'set_mfront', 'study': 'set_study', 'auction': 'set_auction2', 'dining': 'set_dining', 'kitchen': 'set_kitchen', 'freegate': 'set_freegate', 'yard': ROOT / 'images/play/wall.webp'}

# 살아 움직이는 배경의 조각: 그림, 줄 수, 모두 몇 개, [이름들(같은 것의 동작 차례), 그림에서 몇 번째, 높이(음수면 너비)]
LIVES = [('life_dig', 2, 6, [(('digA', 'digA_2'), (0, 3), 480), (('digB0', 'digB1'), (1, 4), 560), (('digC', 'digC_2'), (2, 5), 600)]),
         ('life_town', 2, 6, [(('lady0', 'lady1'), (0, 3), 620), (('sack0', 'sack1'), (1, 4), 560), (('boy0', 'boy1'), (2, 5), 460)]),
         ('life_work', 2, 6, [(('sentry0', 'sentry1'), (0, 3), 620), (('sweep0', 'sweep1'), (1, 4), 560), (('inmate0', 'inmate1'), (2, 5), 560)]),
         ('life_birds', 3, 9, [((f'{b}0', f'{b}1', f'{b}2'), (i, i + 1, i + 2), -300) for b, i in (('gull', 0), ('crow', 3), ('macaw', 6))]),
         ('life_small', 2, 8, [(('pigeon0', 'pigeon1'), (0, 1), 200), (('rat0', 'rat1'), (2, 3), -300), (('bat0', 'bat1'), (4, 5), -300), (('moth0', 'moth1'), (6, 7), -200)]),
         ('life_hang', 2, 8, [((n,), (i,), h) for i, n, h in ((0, 'star', 280), (2, 'bulb', 300), (3, 'sign', 240), (4, 'masks', 420), (5, 'dollstring', 420), (7, 'chili', 340))]),
         ('life_hang2', 2, 8, [((n,), (i,), h) for i, n, h in ((0, 'chandelier', 380), (1, 'strap', 260), (2, 'hook', 320), (3, 'spider', 460), (4, 'bell', 220), (6, 'gas', 300), (7, 'lamp2', 260))]),
         ('life_masks', 1, 4, [((f'mask{i}',), (i,), 220) for i in range(4)]),
         ('life_long', 4, 4, [((n,), (i,), -w) for i, (n, w) in enumerate((('pennants', 920), ('clothes', 920), ('wave0', 1060), ('wave1', 1060)))]),
         ('life_sky', 3, 9, [((n,), (i,), h) for i, (n, h) in enumerate((('cloud0', 150), ('cloud1', 100), ('cloud2', 200), ('palm0', 640), ('palm1', 640), ('bush', 260), ('sailboat', 300), ('rowboat', 260), ('puff', 170)))])]
# 두 번째 동작: 첫 그림과 같은 자리의 것을 이름 뒤에 _2를 붙여 넣는다
SECOND = {'toy_men': 'toy_men2', 'toy_sit': 'toy_sit2', 'toy_laugh': 'toy_laugh2', 'rig_crowd': 'rig_crowd2', 'toy_crowd1': 'toy_crowd2', 'toy_freed': 'toy_freed2', 'toy_feast': 'toy_feast2', 'toy_vendor': 'toy_vendor2', 'toy_court': 'toy_court2', 'toy_piggy': 'toy_piggy2'}


def register(first, other):
    """동작이 바뀌어도 몸이 튀지 않게, other를 first와 가장 잘 겹치는 자리로 옮길 거리"""
    m = 60
    flat = lambda p: 255 - ((255 - p[..., :3].mean(2)) * (p[..., 3] / 255) + p[..., 3] * .4).clip(0, 255)
    h, w = max(first.shape[0], other.shape[0]), max(first.shape[1], other.shape[1])
    a, b = np.full((h + 4 * m, w + 4 * m), 255, np.float32), np.full((h + 2 * m, w + 2 * m), 255, np.float32)
    a[2 * m:2 * m + first.shape[0], 2 * m:2 * m + first.shape[1]] = flat(first)
    b[m:m + other.shape[0], m:m + other.shape[1]] = flat(other)
    a, b = (cv2.GaussianBlur(v, (0, 0), 5)[::2, ::2] for v in (a, b))
    x, y = cv2.minMaxLoc(cv2.matchTemplate(a, b, cv2.TM_SQDIFF))[2]
    return x * 2 - m, y * 2 - m


def together(parts, low=False):
    """여러 동작을 같은 크기의 판에 맞춰 얹는다. low: 첫 그림은 그대로 두고 아래 가운데를 맞춘다"""
    at = [(0, 0)] + [register(parts[0], p) for p in parts[1:]]
    if low:  # 발은 늘 바닥에 닿는다
        at = [(x, parts[0].shape[0] - p.shape[0]) for (x, _), p in zip(at, parts)]
    x0, y0 = min(x for x, _ in at), min(y for _, y in at)
    x1, y1 = max(x + p.shape[1] for (x, _), p in zip(at, parts)), max(y + p.shape[0] for (_, y), p in zip(at, parts))
    if low:
        mid = parts[0].shape[1] / 2; r = int(np.ceil(max(mid - x0, x1 - mid))); x0, x1 = int(mid) - r, int(mid) + r
    out = []
    for (x, y), p in zip(at, parts):
        o = np.zeros((y1 - y0, x1 - x0, 4), np.uint8); o[y - y0:y - y0 + p.shape[0], x - x0:x - x0 + p.shape[1]] = p; out.append(o)
    return out


def people():
    """관절 인형의 부품만 다시 오린다"""
    pads = []
    for who, (sheet, faces, *long) in PEOPLE.items():
        parts = pieces(sheet, 6, 2)
        if long:
            arms = pieces('toy_arms', 4)[long[0]:long[0] + 2]
            for i, arm in zip((2, 3), arms):  # 원래 팔의 길이에 맞춘다
                k = parts[i].shape[0] / arm.shape[0]
                parts[i] = cv2.resize(arm, None, fx=k, fy=k, interpolation=cv2.INTER_AREA if k < 1 else cv2.INTER_CUBIC)
        if who == 'boss': parts[1] = pieces('rig_thug', 6, 2)[1]
        if who in TURNED: parts[1] = parts[1][:, ::-1].copy()
        pads += [paper(f'{who}{i}', p, .75, neck=NECK.get(who) if i == 1 else None) for i, p in enumerate(parts)]
        tall = parts[0].shape[0]
        for n, sheet in enumerate(faces):
            pads += [paper(f'{who}0{k}', p, .75 * tall / p.shape[0], round(11 * p.shape[0] / tall)) for k, p in zip('ab' if n == 0 else 'cd', pieces(sheet, 2))]
    for wear, sheet in DRESS.items():
        parts = pieces(sheet, 6, 2)
        if wear == 'bare': parts[1] = parts[1][round(.15 * parts[1].shape[0]):]  # 목은 머리에 붙어 있으니 몸통의 목은 잘라 낸다
        pads += [paper(f'{wear}{i}', p, .75, neck=NECK.get(wear) if i == 1 else None) for i, p in enumerate(parts) if i]
    return pads


def cut():
    OUT.mkdir(exist_ok=True)
    pads = people()
    for sheet, rows, names in SINGLE:
        for (name, tall), p in zip(names, pieces(sheet, len(names), rows)):
            k = tall / p.shape[0]
            if name: pads.append(paper(name, p, k, max(4, round(8 / k))))
        if sheet in SECOND:
            for (name, tall), p, q in zip(names, pieces(sheet, len(names), rows), pieces(SECOND[sheet], len(names), rows)):
                if name:
                    k = tall / p.shape[0]
                    pads.append(paper(f'{name}_2', together([p, q], True)[1], k, max(4, round(8 / k))))
    for sheet, rows, count, groups in LIVES:
        found = pieces(sheet, count, rows)
        if sheet == 'life_hang2':  # 종은 나무틀에서 떼어 낸다
            b = found[4]; b[:int(b.shape[0] * .2)] = 0
            n, label, stat, _ = cv2.connectedComponentsWithStats((b[..., 3] > 128).astype(np.uint8)); i = min(range(1, n), key=lambda i: abs(stat[i][0] + stat[i][2] / 2 - b.shape[1] / 2) - stat[i][4] / 1e3)
            x, y, w, h, _ = stat[i]; b[label != i] = 0; found[4] = b[y:y + h, x:x + w]
        for names, which, tall in groups:
            parts = [found[i] for i in which]
            k = tall / parts[0].shape[0] if tall > 0 else -tall / parts[0].shape[1]
            for name, p in zip(names, together(parts, tall > 0) if len(parts) > 1 else parts):
                pads.append(paper(name, p, k, max(4, round(7 / k))))
    for name, sheet in WALLS.items():
        wall = cv2.imread(str(WORK / f'{sheet}.png' if isinstance(sheet, str) else sheet))
        wall = cv2.cvtColor(wall[:wall.shape[1]], cv2.COLOR_BGR2RGB) * np.array([1, .985, .945])
        Image.fromarray(wall.astype(np.uint8)).resize((1000, 1000), Image.LANCZOS).save(OUT / f'{name}.webp', quality=72, method=4)
        pads.append((name, 0))
    rows = ',\n  '.join(', '.join(f'{n}: {p}' for n, p in pads[i:i + 8]) for i in range(0, len(pads), 8))
    (ROOT / 'books/hell/pads.js').write_text(f'// tools/cuts/puppet.py cut이 쓴다. 부품마다 흰 종이 테두리의 너비\nexport const PAD = {{\n  {rows},\n}};\n')
    print(len(pads), '장')


if __name__ == '__main__':
    {'draw': draw, 'cut': cut, 'people': people}.get(sys.argv[1] if len(sys.argv) > 1 else '', lambda: print(__doc__))()
