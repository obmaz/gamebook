"""종이 인형 부품을 만드는 도구. 저장소 맨 위에서 부른다. puppet.html(종이 인형극)의 그림이 여기서 나온다.

  python3 tools/cuts/puppet.py draw   부품 그림을 초록 바탕에 그린다 (codex 명령이 있어야 한다. 있는 그림은 다시 그리지 않는다)
  python3 tools/cuts/puppet.py cut    부품을 오려 흰 종이 테두리를 두르고 images/puppet/에 넣는다. 테두리 너비는 js/paper-pads.js에 적는다

작업 파일은 .cuts/에 생긴다.
부품 번호: 0 머리, 1 몸통, 2 위팔, 3 아래팔, 4 허벅지, 5 종아리. 머리 뒤의 a~d는 뒤집어 바꾸는 표정이다.
관절 자리는 js/paper-parts.js의 RIG에 부품 크기에 대한 비율로 적는다.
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


def paper(name, part, scale, edge=11):
    """가위로 오린 흰 테두리를 두른다"""
    pad = edge + 3
    part = cv2.copyMakeBorder(part, pad, pad, pad, pad, cv2.BORDER_CONSTANT, value=(0, 0, 0, 0))
    a = part[..., 3].astype(np.float32) / 255
    out = cv2.dilate((a > .5).astype(np.uint8), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * edge + 1,) * 2))
    lines, _ = cv2.findContours(out, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
    out = cv2.fillPoly(np.zeros_like(out), [cv2.approxPolyDP(c, 2.2, True) for c in lines], 1)
    if name in OPEN:  # 사이가 뚫린 것은 안쪽도 오려 낸다
        inside = (cv2.fillPoly(np.zeros_like(out), cv2.findContours((a > .5).astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)[0], 1) > 0) & (a < .5)
        out[cv2.erode(inside.astype(np.uint8), np.ones((5, 5), np.uint8)) > 0] = 0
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
DRESS = {'tee': 'rig_tee', 'suit': 'rig_suit', 'priest': 'rig_priest', 'officer': 'rig_officer'}  # 이사무가 갈아입는 옷. 머리는 쓰지 않는다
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
          ('toy_place', 2, [('table', 300), ('woodchair', 330), ('stall', 640), ('vitrine', 460)]), ('toy_cars', 2, [('van', 340), ('patrol', 260)]),
          ('toy_crowd1', 1, [('tourists', 620), ('diggers', 600)]), ('toy_faces', 1, [(f'mug{i}', 560) for i in range(1, 5)]),
          ('toy_train', 2, [('boxcar', 400), ('loco', 420)]), ('toy_hide', 2, [('straw', 230), ('crate', 260), ('barrel', 290), ('tarp', 230), ('poster', 260), ('map', 250), ('passport', 150), ('sacks', 280)]),
          ('toy_field', 2, [('plane', 330), ('truck', 380), ('marker', 330), ('reeds', 330)]), ('toy_gabwork', 1, [('gabwork', 700), ('dianaC', 700)]),
          ('toy_sboss', 1, [('sboss', 700), ('sbossT', 700)]), ('toy_hug', 1, [('hug', 690), ('matron', 690)]), ('toy_lock', 1, [('lock', 700), ('palm', 760)]),
          ('toy_cellbits', 2, [('soap', 130), ('letter', 420), ('rice', 170), ('pkey', 200), ('tin', 170), ('mesh', 330), ('shoes', 150), ('bucket', 300)]),
          ('toy_gown', 1, [('dianaG', 700), ('dianaX', 700), ('dianaB', 700)]), ('toy_soldiers', 1, [('soldier', 690), ('soldierS', 700), ('bouncer', 740)]), ('toy_piggy', 1, [('piggy', 620), ('piggyD', 300)]),
          ('toy_dadhug', 1, [('dadhug', 480), ('dadalice', 710)]), ('toy_feast', 1, [('feast', 560)]), ('toy_freed', 1, [('freed', 600), ('guests', 300)]),
          ('toy_sea', 2, [('raft', 200), ('raftS', 180), ('ship', 360), ('chaser', 420), ('rock', 260), ('fin', 160)]),
          ('toy_isle', 2, [('pistol', 130), ('wire', 60), ('pot', 200), ('hatch', 420), ('clayopen', 200), ('ledger', 170), ('news', 170), ('drum', 260)]),
          ('toy_big', 1, [('shutter', 620), ('podium', 420), ('cart', 420)])]
OPEN = ('bars', 'bunk', 'stool', 'cot', 'grille', 'keys', 'table', 'woodchair', 'vitrine', 'phone', 'cuffs', 'boxcar', 'loco', 'plane')
WALLS = {'wall': 'toy_wall', 'office': 'set_office', 'room': 'set_room', 'corridor': 'bg_corridor', 'gate': 'set_gate', 'court': 'set_court', 'ward': 'set_ward', 'slum': 'set_slum', 'museum': 'set_museum', 'store': 'set_store', 'dig': 'set_dig', 'market': 'set_market', 'hotel': 'set_hotel', 'police': 'set_police', 'hall': 'set_hall', 'trial': 'set_trial', 'castle': 'set_castle',
         'hills': 'set_hills', 'shore': 'set_shore', 'swamp': 'set_swamp', 'carin': 'set_boxcar', 'airfield': 'set_airfield', 'tunnel': 'set_tunnel', 'junction': 'set_junction', 'station': 'set_station', 'border': 'set_border', 'coast': 'set_coast', 'solitary': 'set_solitary', 'passage': 'set_passage', 'tower': 'set_tower', 'roof': 'set_roof', 'plain': 'set_plain', 'track': 'set_track', 'visit': 'set_visit', 'pier': 'set_pier', 'isle': 'set_isle', 'dblock': 'set_dblock', 'stone': 'set_stone', 'oak': 'set_oak', 'laundry': 'set_laundry', 'seagate': 'set_seagate', 'rocks': 'set_rocks', 'sea': 'set_sea', 'beach': 'set_beach', 'village': 'set_village', 'street': 'set_street', 'lounge': 'set_lounge', 'cabin': 'set_cabin', 'mfront': 'set_mfront', 'study': 'set_study', 'auction': 'set_auction', 'dining': 'set_dining', 'kitchen': 'set_kitchen', 'freegate': 'set_freegate', 'yard': ROOT / 'images/play/wall.webp'}


def cut():
    OUT.mkdir(exist_ok=True)
    pads = []
    for who, (sheet, faces, *long) in PEOPLE.items():
        parts = pieces(sheet, 6, 2)
        if long:
            arms = pieces('toy_arms', 4)[long[0]:long[0] + 2]
            for i, arm in zip((2, 3), arms):  # 원래 팔의 길이에 맞춘다
                k = parts[i].shape[0] / arm.shape[0]
                parts[i] = cv2.resize(arm, None, fx=k, fy=k, interpolation=cv2.INTER_AREA if k < 1 else cv2.INTER_CUBIC)
        pads += [paper(f'{who}{i}', p, .75) for i, p in enumerate(parts)]
        tall = parts[0].shape[0]
        for n, sheet in enumerate(faces):
            pads += [paper(f'{who}0{k}', p, .75 * tall / p.shape[0], round(11 * p.shape[0] / tall)) for k, p in zip('ab' if n == 0 else 'cd', pieces(sheet, 2))]
    for wear, sheet in DRESS.items():
        pads += [paper(f'{wear}{i}', p, .75) for i, p in enumerate(pieces(sheet, 6, 2)) if i]
    for sheet, rows, names in SINGLE:
        for (name, tall), p in zip(names, pieces(sheet, len(names), rows)):
            k = tall / p.shape[0]
            pads.append(paper(name, p, k, max(4, round(8 / k))))
    for name, sheet in WALLS.items():
        wall = cv2.imread(str(WORK / f'{sheet}.png' if isinstance(sheet, str) else sheet))
        wall = cv2.cvtColor(wall[:wall.shape[1]], cv2.COLOR_BGR2RGB) * np.array([1, .985, .945])
        Image.fromarray(wall.astype(np.uint8)).resize((1000, 1000), Image.LANCZOS).save(OUT / f'{name}.webp', quality=72, method=4)
        pads.append((name, 0))
    rows = ',\n  '.join(', '.join(f'{n}: {p}' for n, p in pads[i:i + 8]) for i in range(0, len(pads), 8))
    (ROOT / 'js/paper-pads.js').write_text(f'// tools/cuts/puppet.py cut이 쓴다. 부품마다 흰 종이 테두리의 너비\nexport const PAD = {{\n  {rows},\n}};\n')
    print(len(pads), '장')


if __name__ == '__main__':
    {'draw': draw, 'cut': cut}.get(sys.argv[1] if len(sys.argv) > 1 else '', lambda: print(__doc__))()
