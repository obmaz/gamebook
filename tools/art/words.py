"""그림을 주문하는 글의 틀. 어느 책이든 같은 틀로 주문해야 부품이 오리기 좋게 나온다."""
INK = (' Black-and-white manga ink line art with flat grey screentone, exactly the drawing style and face of the references. '
       'Background is one perfectly flat pure green (#00ff00) with no shadows, no grid lines, no labels, no text.')
EDIT = ' Keep the same framing, perspective, line art and screentones. Complete what was hidden in the same clean ink style. No text, no speech balloons, no colour.'


def body(who, way, clothes):
    """관절 인형의 부품 여섯: 머리, 몸통, 위팔, 아래팔, 허벅지, 종아리. clothes: 옷차림(짧은 소매)"""
    return (f'A cut-out paper puppet parts sheet for a jointed 2D animation of {who}, side view facing {way}, wearing '
            f'{clothes}. Landscape 3:2 picture, exactly SIX separate parts, in a grid of three columns and two rows, one part centred '
            f'in each cell with wide green gaps, nothing touching. Top row: (1) head with hair and a short neck, in profile facing {way}; (2) torso only, from collar '
            'to hips, side view, with NO arms, NO head and NO legs, upright; (3) one upper arm in its short sleeve, bare elbow at the bottom, hanging straight down. '
            'Bottom row: (4) one bare forearm with a clenched fist, hanging straight down, elbow at the top; (5) one trouser thigh, hanging straight down, hip at the '
            f'top and knee at the bottom; (6) one trouser lower leg with a shoe, hanging straight down, toe pointing {way}, knee at the top. All parts drawn at the '
            'same scale as one body, limb ends rounded with a complete black outline.' + INK)


def dressed(who, way, clothes):
    """긴 소매 옷을 입은 인물"""
    return body(who, way, clothes).replace('in its short sleeve, bare elbow at the bottom', 'in its LONG sleeve, sleeve covering the elbow').replace('one bare forearm with a clenched fist', 'one forearm in the same LONG sleeve down to the wrist, bare clenched fist')


def heads(who, left, right, way, kin='man'):
    """같은 머리의 다른 표정 둘. kin: man이나 woman"""
    return (f'A cut-out paper puppet parts sheet: exactly TWO separate heads of the same {kin}, {who}, the very same head as in the first reference (same hair, same '
            f'face, same size, same profile facing {way}, same short neck stump at the bottom), side by side with a wide green gap, landscape 3:2. '
            f'Left head: {left}. Right head: {right}. Only the expression changes.' + INK)


def group(what):
    """한 장짜리 인물이나 무리"""
    return f'Cut-out paper characters for a 2D animation. {what} Landscape 3:2 picture, wide green gaps, nothing touching the picture edge.' + INK


def things(what):
    """소품"""
    return f'A sheet of separate cut-out paper props for a 2D animation, in one clean grid, one object centred per cell, wide green gaps, nothing touching. {what} Complete black outlines, simple shapes.' + INK


# 무대 뒤의 벽. 앞에 어떤 곳인지 적고, 뒤에 무엇이 있는지 적는다
ROOM = (' as a clean background plate for a paper theatre, square picture, eye-level camera, straight-on flat back wall filling the picture, a narrow strip of floor along the '
        'bottom edge. Black-and-white manga ink line art with flat grey screentones like the reference: ruler-straight lines, few objects, calm empty wall space. No people, no text, no lettering, no colour.')
OUTDOORS = ROOM.replace('back wall', 'backdrop')  # 바깥이면 벽 대신 배경막


def plate(style):
    """단추의 재질처럼 글씨를 얹을 빈 물건. style: 이 책의 그림체"""
    return (' Every object is BLANK: no text, no letters, no icons. Perfectly straight-on front view, exactly horizontal, no perspective, no drop shadows. ' + style +
            ' Background is one perfectly flat pure green (#00ff00). Wide green gaps, nothing touching the picture edge.')
