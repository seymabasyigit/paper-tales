import './ui/style.css'; import { start } from './app.js'; import { startFlat } from './ui/flat.js';
const root = document.getElementById('paper-tales'); const gl = (() => { try { return !!document.createElement('canvas').getContext('webgl2'); } catch { return false; } })();
if (!gl || new URLSearchParams(location.search).has('flat')) startFlat(root); else start(root).catch(e => { console.error(e); root.innerHTML = ''; startFlat(root); });
