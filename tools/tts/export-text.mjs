import books from '../../src/books/index.js'; import fs from 'node:fs';
fs.writeFileSync('tools/tts/text.json', JSON.stringify(books.map(b => ({ id: b.id, en: b.spreads.map(s => s.x) }))));
