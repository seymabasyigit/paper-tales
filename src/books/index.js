// Add a book: create src/books/<id>.js, add it here, add its colours to design/palette.json,
// then run `npm run art` and `npm run narration`.
import b1 from './kara-balik.js'; import b2 from './kucuk-prens.js'; import b3 from './alice.js'; import b4 from './peter-pan.js';
import b5 from './pinokyo.js'; import b6 from './oz.js'; import b7 from './kirmizi.js'; import b8 from './hansel.js';
import b9 from './cizmeli-kedi.js'; import b10 from './ordek.js'; import b11 from './karlar.js'; import b12 from './orman.js';
// body: [page block thickness, overall scale] — small differences make the shelf look collected, not stamped
const body = { 'kara-balik': [.37, 1], 'kucuk-prens': [.33, .955], alice: [.43, 1.03], 'peter-pan': [.36, .98], pinokyo: [.4, .94], oz: [.35, 1.02], kirmizi: [.34, .96], hansel: [.41, 1.01], 'cizmeli-kedi': [.36, .945], ordek: [.33, .985], karlar: [.42, 1.035], orman: [.38, .97] };
const list = [b1, b2, b3, b4, b5, b6, b7, b8, b9, b10, b11, b12]; for (const b of list) b.body = body[b.id] || [.36, 1];
export default list;
