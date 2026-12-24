// 이 책의 소품. 그림은 images/puppet/에 있다.

/** 손에 드는 것. held(그림, 크기, 손에서 아래로 내리는 만큼), straw(코드로 그리는 막대), handset(수화기) */
export const items = ({ held, straw, handset }) => ({
  bread: held('bread', 0.6), half: held('half', 0.6), bowl: held('bowl', 0.6, 20), can: held('can', 0.42, -40), money: held('money', 0.62), cigars: held('cigars', 0.6), iron: held('iron', 0.55),
  tray: held('tray', 0.9), knife: held('knife', 0.6, -30), photo: held('photo', 0.6), baton: held('baton', 0.7, -50), shirt: held('shirt', 0.5, 90),
  passport: held('passport', 0.6), pistol: held('pistol', 0.75), wire: held('wire', 0.8), ledger: held('ledger', 0.55), news: held('news', 0.7), soap: held('soap', 0.6), letter: held('letter', 0.3), rice: held('rice', 0.6, 20), pkey: held('pkey', 0.55), tin: held('tin', 0.6), shoes: held('shoes', 0.7), clay: held('clay', 0.7, -30), report: held('report', 0.55, 20), sealed: held('sealed', 0.7), cuffs: held('cuffs', 0.6, 20), handset,
  hammer: held('hammer', 0.7, -60), bottle: held('bottle', 0.62, 20), bag: held('bag', 0.85, 70), uniform: held('uniform', 0.5), deed: held('deed', 0.32, 20), key8: held('key8', 0.28, 20), coke: held('coke', 0.3, 30), register: held('register', 0.4),
  pen: (c) => straw(c, 0, 14, 0.5, 62, true, 7), stick: (c, d) => straw(c, 0, 250, 0.1 * Math.sign(d.p.way * d.rig.d), 330, false, 12),
  black: (c, d) => straw(c, 0, 20, 0.25 * Math.sign(d.p.way * d.rig.d), 110, true), white: (c, d) => straw(c, 0, 20, 0.25 * Math.sign(d.p.way * d.rig.d), 110, false),
});
/** 품에서 꺼내는 것이 아니라 그 자리에 생기는 것 */
export const worn = ['cuffs', 'handset', 'stick', 'pen', 'wire', 'iron'];
/** 그림 파일 없이 코드로 그리는 종이. 제비 두 가지 */
export const drawn = ({ straw }) => Object.fromEntries([['lotB', true], ['lotW', false]].map(([n, black]) => [n, { w: 90, h: 460, pad: 8, draw: (c) => straw(c, 45, 435, 0, 410, black, 34) }]));
