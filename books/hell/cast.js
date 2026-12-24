// 이 책의 인물: 뼈대, 옷, 머리 자리, 표정. 부품 그림은 tools/cuts/puppet.py가 만든다. 자세는 engine/poses.js에 있다.

/** d: 그림이 보는 쪽(1 오른쪽, -1 왼쪽). k: 몸 크기.
 *  부품마다 [크기, 붙는 점, 다음 관절...]. 점은 부품 크기에 대한 비율이다. torso는 [엉덩이], [목], [어깨] 차례 */
const LEFT = {
  d: -1, k: 1, head: [.70, [.58, .90]], torso: [1, [.5, .92], [.38, .09], [.58, .25]], ua: [.68, [.5, .13], [.49, .90]], fa: [.68, [.58, .07], [.42, .90]],
  th: [.92, [.5, .12], [.63, .92]], sh: [.92, [.67, .07], [.62, .98]],
};
export const RIG = {
  isamu: { d: 1, k: 1, head: [.70, [.42, .90]], torso: [1, [.5, .92], [.60, .10], [.44, .24]], ua: [.68, [.5, .13], [.48, .90]], fa: [.68, [.40, .07], [.62, .90]], th: [.92, [.5, .12], [.42, .92]], sh: [.92, [.38, .07], [.42, .98]] },
  boss: { d: -1, k: 1.07, head: [.70, [.62, .86]], torso: [1.06, [.55, .90], [.48, .10], [.50, .24]], ua: [.72, [.5, .13], [.5, .90]], fa: [.72, [.55, .07], [.45, .90]], th: [.92, [.55, .12], [.32, .92]], sh: [.92, [.68, .07], [.62, .98]] },
  gab: LEFT,
  guard: { ...LEFT, k: 1.02, head: [.74, [.51, .92]], torso: [1, [.5, .92], [.44, .08], [.60, .25]] },
  warden: { ...LEFT, k: 1.03, head: [.74, [.55, .92]], torso: [1.04, [.5, .92], [.44, .08], [.66, .25]], th: [.92, [.5, .12], [.46, .92]] },
  killer: { ...LEFT, k: 1.1 },
  mate: LEFT, det1: LEFT, det2: LEFT, alice: { ...LEFT, k: 0.95, head: [.70, [.47, .74]], torso: [1, [.5, .92], [.59, .07], [.62, .25]] }, // 묶은 머리가 목보다 길게 내려온다
  cort: { ...LEFT, k: 1.08 }, luis: LEFT, dad: { ...LEFT, k: 0.97 },
  thug: { ...LEFT, k: 1.06, head: [.68, [.68, .85]], torso: [1.04, [.55, .92], [.53, .08], [.52, .25]], th: [.92, [.55, .12], [.30, .92]], sh: [.92, [.68, .07], [.62, .98]] },
};
/** 이사무가 갈아입는 옷. 머리와 표정은 그대로 쓰고 몸만 바꾼다 */
export const WEAR = { tee: {}, suit: {}, priest: {}, officer: {} };
/** 한 장짜리 종이 인물의 머리: [가로 자리(가운데가 0, 오른쪽 끝이 .5), 위에서부터의 자리, 머리 길이]. 종이 크기에 대한 비율 */
export const SKULL = {
  father: [0, 0, .15], diana: [0, 0, .15], dianaT: [.05, 0, .15], vendor: [-.2, 0, .16], vendorS: [-.15, .01, .18], chief: [0, 0, .2], chiefD: [0, 0, .2],
  envoy: [-.1, 0, .2], envoyS: [0, 0, .16], lawyer: [0, 0, .16], judge: [.1, 0, .22], leader: [0, .1, .16], doctor: [0, 0, .15], sboss: [0, 0, .15], sbossT: [0, 0, .15], matron: [0, 0, .15], dianaG: [0, 0, .15], dianaX: [0, 0, .15], dianaB: [0, 0, .15], soldier: [.32, 0, .16], soldierS: [-.05, 0, .16], bouncer: [0, 0, .15], dadalice: [.15, 0, .15], thin: [0, 0, .14], big: [0, 0, .15],
};
/** 표정 이름 → 머리 그림 뒤에 붙는 글자 */
export const FACE = {
  isamu: { shout: 'a', hurt: 'b', smile: 'c', startled: 'd' }, boss: { hurt: 'a', dizzy: 'b' },
  gab: { shout: 'a', smile: 'b' }, warden: { smirk: 'a', shout: 'b' }, guard: {}, thug: {},
  killer: { snarl: 'a', hurt: 'b' }, mate: { shout: 'a', smile: 'b' },
  det1: { shout: 'a', uneasy: 'b' }, det2: { shout: 'a', laugh: 'b' }, alice: { smile: 'a', startled: 'b' },
  cort: { shout: 'a', smirk: 'b' }, luis: { uneasy: 'a', smile: 'b' }, dad: { smile: 'a', cough: 'b' },
};
