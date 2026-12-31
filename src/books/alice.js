const A = { hs: 'bob', hair: '#A4654E', wear: 'dress', c1: '#CEC5E3', c2: '#F3DFA2', pat: 'flower', sock: '#FAF7F0', boots: '#8875AC' };
export default {
  id: 'alice', n: 3, title: 'Alice in Wonderland', author: 'Lewis Carroll',
  blurb: 'A rabbit in a waistcoat, an endless tea and a dream to wake from.',
  cover: { sky: 'lavender', base: 'grass', items: [['mushroom', -170, 1.5, { c: '#E6B9BB' }], ['mushroom', 185, 1.1, { c: '#A3CBC9' }], ['A', -10, 1.35], ['person', 130, .75, { head: 'rabbit', vest: '#A96B73', c1: '#FAF7F0', legs: '#91AEC9', hR: ['clock', .28, 30] }], ['butterfly', 90, .8, { c: '#F3DFA2' }, 420], ['cards', -160, .5]] },
  spineArt: ['mushroom', 0, .52, { c: '#E4A297' }],
  secret: ['key', {}, .5], cast: { A: ['person', A], R: ['person', { head: 'rabbit', vest: '#A96B73', c1: '#FAF7F0', legs: '#91AEC9', hR: ['clock', .28, 30], tail: 'puff' }] },
  env: { ground: 'meadow', grass: ['#758B65', '#B8C8A9', '#91A68A'], density: 1, sky: ['day', 'lavender', 'gold'], fx: ['petals', 'motes'], ambient: 'meadow',
    props: [['mushroom', { c: '#E4A297' }, 2.6, 5], ['mushroom', { c: '#CEC5E3' }, 1.9, 6], ['lupin', {}, 1.7, 7], ['flowers', { cs: ['#E6B9BB', '#CEC5E3', '#F3DFA2'] }, 2, 6], ['roundtree', { fl: '#E6B9BB' }, 1.8, 5]] },
  back: {
    bank: ['grass', [['hills', 0, 1.15], ['tree', -330, 1.5], ['roundtree', 380, 1.4, { fl: '#E6B9BB' }]]],
    burrow: ['floor', [['window', 0, 1.7, { c: '#DDB09A', sky: '#CEC5E3' }], ['clock', -420, 2.2], ['books', 320, 2, {}, 0]]],
    shrooms: ['grass', [['hills', 0, 1.15, { c: '#CEC5E3' }], ['mushroom', -340, 2.3, { c: '#E4A297' }], ['mushroom', 330, 2.6, { c: '#CEC5E3' }], ['mushroom', 90, 1.4, { c: '#F3DFA2' }]]],
    court: ['grass', [['hills', 0, 1.15], ['castle', 0, 1.6, { c: '#E6B9BB', roof: '#A96B73' }], ['roundtree', -410, 1.5, { fl: '#E4A297' }], ['roundtree', 410, 1.5, { fl: '#E4A297' }]]] },
  mid: {
    flowers: ['grass', [['lupin', -430, 1.7], ['flowers', -250, 1.3], ['fern', 420, 1.4], ['lupin', 260, 1.3]]],
    caps: ['grass', [['mushroom', -440, 1.4, { c: '#A3CBC9' }], ['fern', -250, 1.2], ['mushroom', 430, 1.6, { c: '#E6B9BB' }]]],
    roses: ['grass', [['bush', -400, 1.9, { fl: '#E4A297' }], ['bush', 400, 1.9, { fl: '#FAF7F0' }]]] },
  front: { meadow: ['grass', [['flowers', -460, 1.1], ['ladybug', 440, 1]]], shroom: ['grass', [['mushroom', -480, .7, { c: '#F3DFA2' }], ['flowers', 440, 1]]] },
  spreads: [
    { t: 'A rabbit with a watch', x: 'Alice was sitting on the bank beside her sister, growing sleepy and bored. All at once a white rabbit in a waistcoat ran past. He pulled out a watch and cried, “Oh dear, I am late!”', g: 'meadow', c: ['bank', 'flowers', [['A', -260, 1.2], ['R', 250, 1.05]], 'meadow'], fl: [['sun', 110, 520, .7], ['butterfly', -60, 420, .7, { c: '#F3DFA2' }]] },
    { t: 'Down, and down again', x: 'Alice jumped into the burrow after him. She fell, and fell, and fell, so slowly that there was time to look at the books on the shelves and read the labels on the jars.', g: 'tile', c: ['burrow', 'caps', [['A', 240, 1.15, { aL: 120, aR: 130, wow: 1 }], ['books', -300, 1.4], ['clock', -420, 1]], 'shroom'], fl: [['cards', -120, 420, .6], ['key', 120, 500, .9]], sec: -420 },
    { t: 'A bite that makes you grow', x: 'At the bottom was a very small door. Alice took one sip and shrank. She took one bite and touched the ceiling. “Today,” she thought, “I cannot tell what size I shall be next.”', g: 'tile', c: ['burrow', 'caps', [['A', -250, 1.55], ['table', 270, .8], ['A', 440, .5]], 'shroom'], fl: [['key', 60, 470, .9]] },
    { t: 'The caterpillar’s question', x: 'On a great mushroom sat a blue caterpillar. “Who are you?” it asked, slowly. Alice sighed. “I knew this morning, but I think I have changed several times since then.”', g: 'meadow', c: ['shrooms', 'caps', [['mushroom', -270, 1.2, { c: '#F1C5A9' }], ['snake', -262, .62, { c: '#91AEC9' }, 262], ['A', 250, 1.1, { f: -1 }]], 'shroom'], fl: [['butterfly', 60, 480, .8, { c: '#CEC5E3' }]] },
    { t: 'The cat with the smile', x: 'A cat was grinning on a branch. “Which way should I go?” asked Alice. “That depends on where you want to arrive,” said the cat. Then it faded slowly away, until only its smile was left.', g: 'path', c: ['bank', 'flowers', [['beast', -270, 1.15, { c: '#E6B9BB', stripes: '#A96B73', ear: 'tri', r: 38, sn: 6, L: 120 }], ['A', 250, 1.15, { f: -1 }], ['signpost', 400, .9]], 'meadow'], fl: [['moon', 170, 480, .8]], sec: 430 },
    { t: 'The tea that never ends', x: 'At the Hatter’s table it was always six o’clock, and so it was always time for tea. “Take some more tea,” they said. “I have had none yet,” said Alice, “so how can I take more?”', g: 'meadow', c: ['shrooms', 'flowers', [['person', -420, 1.1, { hat: 'top', hatc: '#8875AC', c1: '#A3CBC9', vest: '#BC8061', hs: 'curly', hair: '#BC8061' }], ['table', -215, 1.05], ['A', 200, 1.1, { f: -1 }], ['person', 390, .9, { head: 'mouse', c1: '#F1C5A9', sleep: 1 }]], 'shroom'], fl: [['cloud', 0, 500, .7]] },
    { t: 'The Queen of Hearts', x: 'In the garden, playing cards were painting the white roses red. The Queen was shouting at everyone. Suddenly Alice understood. “Why, you are nothing but a pack of cards!”', g: 'path', c: ['court', 'roses', [['cards', -290, 1.25], ['person', 220, 1.2, { hat: 'crown', wear: 'dress', c1: '#B46055', c2: '#FAF7F0', pat: 'dots', hs: 'bun', hair: '#594B40', sad: 1 }], ['A', 400, 1, { f: -1 }]], 'meadow'], fl: [['cloud', -320, 540, .7]], sec: -420 },
    { t: 'Back on the bank', x: 'The cards flew up and turned into leaves. Alice opened her eyes; her sister was brushing them from her hair. “I have had such a curious dream,” she said. Her sister smiled. “Then tell me.”', g: 'meadow', c: ['bank', 'flowers', [['A', -240, 1.15], ['person', -400, 1.25, { hs: 'long', hair: '#A4654E', wear: 'dress', c1: '#F1C5A9', c2: '#FAF7F0', hR: ['books', .35] }], ['R', 330, .8]], 'meadow'], fl: [['sun', 200, 500, .7], ['butterfly', -20, 430, .8, { c: '#E6B9BB' }]] },
  ],
};
