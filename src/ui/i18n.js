const D = {
  hero: 'Every book opens a little world.', sub: 'Pick a story, turn the pages and let your imagination wander.',
  settings: 'Settings', stamps: 'My Stamps', album: 'My Storybook Collection',
  read: 'Read to Me', self: 'Read by Myself', cont: 'Continue Reading', contAt: (n, t) => `Continue Reading: page ${n}`, back: 'Back to Library', 
  bookmark: 'Bookmark', unbookmark: 'Remove bookmark', sound: 'Sound', full: 'Fullscreen', unfull: 'Exit fullscreen', prev: 'Previous page', next: 'Next page', play: 'Play', pause: 'Pause', replay: 'Replay page', auto: 'Auto page turn', speed: 'Narration speed', narr: 'Narration', amb: 'Ambient sound', sfx: 'Pages and touches', voice: 'Narrator', v1: 'Recorded voice', v2: 'Device voice', motion: 'Motion', m1: 'Match system', m2: 'Reduced', m3: 'Full',
  pageOf: (a, b) => `Page ${a} of ${b}`, 
  end: 'The End', endt: 'This story’s stamp is yours.', again: 'Read Again', other: 'Discover Another Story', see: 'Open the stamp album',
  done: 'Finished', close: 'Close', locked: 'Not earned yet', got: (n) => `You have ${n} of 12 stamps.`, albumHint: 'Read a story to the end and its stamp goes in the album.',
  reset: 'Clear reading data', sure: 'All progress, bookmarks and stamps will be deleted. Are you sure?', yes: 'Yes, delete', no: 'Cancel', found: (n) => `You found a surprise! ${n} of 3`, marked: (n) => `Page ${n} bookmarked`, unmarked: 'Bookmark removed', toMark: (n) => `Go to bookmark: page ${n}`, hint: 'Drag, scroll or use the arrow keys to turn the page', demo: (t) => `Original demo story: “${t}”. The published text needs a licence.`, retold: 'An original retelling of the classic', loadErr: 'Some pages of this book did not load. Check your connection and try again.', retry: 'Try again', noVoice: 'No narration is available in this language. You can still read the text.', progress: (a, b) => `${a} of ${b} pages read`, begin: 'Open the book', logo: 'Paper Tales home', flat: 'Your device cannot show the 3D scene. You can still read and listen with illustrated pages.', more: 'Sound and reading settings',
};
export const T = (k, ...a) => typeof D[k] === 'function' ? D[k](...a) : D[k] ?? k;
