const P = { hs: 'short', hair: '#BC8061', hat: 'leaf', pat: 'leaf', c1: '#A5B99A', c2: '#B18C3E', legs: '#A48D78', boots: '#A4654E' };
const W = { hs: 'long', hair: '#594B40', wear: 'robe', c1: '#DCEBF2', c2: '#E6B9BB', pat: 'dots' };
export default {
  id: 'peter-pan', n: 4, title: 'Peter Pan', author: 'J. M. Barrie',
  blurb: 'Second star to the right, then straight on till morning.',
  cover: { sky: 'night', base: 'water', items: [['fullmoon', 90, 1.7, {}, 330], ['stars', -120, 1, {}, 430], ['island', -110, .85, {}, 10], ['pirateship', 130, .62, {}, 6], ['P', -60, 1.05, { aL: 110, aR: 120 }, 280, 0, -18], ['W', 95, .8, { aL: 100, aR: 110 }, 330, 0, 12]] },
  spineArt: ['pirateship', -4, .36, {}],
  secret: ['star', { c: '#CEC5E3' }, .45], cast: { P: ['person', P], W: ['person', W], J: ['person', { hs: 'short', hair: '#594B40', wear: 'robe', c1: '#A3CBC9', c2: '#FAF7F0', glasses: 1, hat: 'top' }], H: ['person', { hat: 'pirate', hs: 'long', hair: '#35445B', c1: '#B46055', c2: '#FAF7F0', vest: '#A45154', cape: '#A45154', legs: '#35445B', bigboots: '#594B40' }] },
  env: { ground: 'meadow', grass: ['#48634A', '#647F6D', '#91A68A'], density: .9, sky: ['dusk', 'night', 'dawn'], water: '#527F80', fx: ['stars', 'dust', 'fireflies'], ambient: 'sea',
    props: [['island', {}, 1.9, 3], ['pirateship', {}, 1.7, 1], ['palm', {}, 1.8, 7], ['fern', {}, 1.4, 8], ['rocks', {}, 1.5, 6]] },
  back: {
    nursery: ['floor', [['window', 0, 1.75, { c: '#DCEBF2', sky: '#60748E', night: 1 }]]],
    london: ['floor', [['castle', -290, 1.15, { c: '#60748E', roof: '#35445B' }], ['house', 60, 1.2, { wall: '#91AEC9', roof: '#476887', fl: false }], ['house', 310, 1.4, { wall: '#7899AB', roof: '#35445B', fl: false }], ['fullmoon', -40, 1.6, {}, 440]]],
    isle: ['water', [['mountains', 0, 1.15, { c: '#91AEC9' }], ['island', 40, 2, {}, 20], ['palm', -430, 1.4], ['cliff', 420, 1.2]]],
    grove: ['dark', [['jungle', -350, 1.2], ['tree', 330, 1.4, { c: '#91A68A' }], ['cave', 0, 1.2]]],
    ship: ['water', [['waves', 0, 1.15], ['pirateship', 0, 1.8, {}, 10]]] },
  mid: {
    toys: ['floor', [['bed', -350, 1.2, { c: '#A3CBC9' }], ['bed', 360, 1.2, { c: '#E6B9BB' }]]],
    clouds: ['water', [['cloud', -400, 1.7, {}, 10], ['cloud', 400, 1.8, {}, 10], ['cloud', -170, .9, {}, 6]]],
    palms: ['dark', [['fern', -430, 1.9], ['palm', -300, 1.05], ['fern', 420, 2], ['bush', 260, 1.2, { fl: '#E6B9BB' }]]] },
  front: { floor: ['floor', [['books', -470, 1.1], ['books', 480, .9]]], sea: ['water', [['pebbles', 430, 1.2]]], jungle: ['dark', [['fern', -480, .9], ['flowers', 450, .9]]] },
  spreads: [
    { t: 'A shadow at the window', x: 'While the Darling children slept, the window blew softly open. In came a boy dressed in leaves, looking for the shadow he had lost. “Boy, why are you crying?” asked Wendy.', g: 'wood', c: ['nursery', 'toys', [['P', 220, 1.15, { sad: 1 }], ['W', -220, 1.15]], 'floor'], fl: [['star', 330, 520, .6]] },
    { t: 'One happy thought', x: 'Wendy sewed the shadow back on. Peter rose into the air with joy. “A little fairy dust and one lovely thought is enough!” John thought of oceans, Michael of balloons, and their feet left the floor.', g: 'wood', c: ['nursery', 'toys', [['P', -240, 1.1, { aL: 110, aR: 120 }, 90, 0, -10], ['W', 210, 1, { aL: 100, aR: 100 }, 70, 0, 8], ['J', 380, .9, {}, 50]], 'floor'], fl: [['star', 0, 430, .5, { c: '#F3DFA2' }], ['star', 110, 520, .4]], sec: -430 },
    { t: 'Second star to the right', x: 'Over the roofs they flew, over the bridges and the sleeping river. “Second star to the right,” called Peter, “and then straight on till morning!”', g: 'night', c: ['london', 'clouds', [['P', -290, 1, { aL: 110, aR: 130 }, 110, 0, 14], ['W', 200, .95, { aL: 100, aR: 120 }, 90, 0, 10], ['J', 390, .85, { aL: 100, aR: 100 }, 70, 0, 12]], 'sea'], fl: [['star', 330, 550, .9], ['star', 240, 480, .5]] },
    { t: 'The Neverland', x: 'The island appeared with the sunrise. With its lagoons and caves and Lost Boys who never grew up, it seemed to have waited for years. The Neverland knows the children who dream of it.', g: 'sea', c: ['isle', 'palms', [['P', -260, 1.15, { aR: 120 }], ['W', 210, 1.05], ['J', 370, .95]], 'jungle'], fl: [['sun', -300, 500, .7], ['flybird', 200, 540, .7]] },
    { t: 'The house under the ground', x: 'The Lost Boys slid down hollow trees to reach their home. Every night Wendy told a story. The one they loved best was about a mother who always left the window open.', g: 'forest', c: ['grove', 'palms', [['W', -230, 1.15, { hR: ['books', .3] }], ['person', 220, .95, { head: 'bear', c1: '#A48D78' }], ['person', 340, .9, { hs: 'curly', skin: '#A87557', hair: '#594B40', c1: '#E4A297' }], ['person', 450, .85, { hs: 'short', c1: '#A3CBC9', skin: '#D8A884', hair: '#594B40' }]], 'jungle'], fl: [['lantern', 0, 380, .8]], sec: 420 },
    { t: 'Tick tock, tick tock', x: 'Captain Hook feared only one thing: the crocodile that had once swallowed his hand, and then a clock. Whenever the water went “tick tock,” the captain’s knees began to shake.', g: 'sea', c: ['isle', 'palms', [['croc', -290, 1.3], ['H', 280, 1.25, { wow: 1, f: -1 }]], 'sea'], fl: [['clock', -90, 360, .8], ['cloud', 230, 540, .7]] },
    { t: 'The pirate ship', x: 'The pirates carried the children away. Peter landed on the mast and crowed like a rooster. Swords rang. Then “tick tock” rose from the water, and Hook leapt into the sea without looking back.', g: 'sea', c: ['ship', 'clouds', [['P', -260, 1.15, { aR: 130, aL: 60 }, 40], ['H', 240, 1.15, { f: -1, aL: 100 }], ['croc', 440, .6]], 'sea'], fl: [['fullmoon', 360, 480, .7]], sec: -420 },
    { t: 'The window left open', x: 'The window was still open. The children landed in their beds and their mother wept for joy. Peter watched from outside and waved. He never grew up, but every spring he came back for a story.', g: 'wood', c: ['nursery', 'toys', [['person', -300, 1.35, { hs: 'bun', hair: '#594B40', wear: 'dress', c1: '#E6B9BB', c2: '#FAF7F0' }], ['W', -170, 1.05, { f: -1 }], ['P', 260, 1.05, { aR: 140 }, 60]], 'floor'], fl: [['star', 60, 540, .8]] },
  ],
};
