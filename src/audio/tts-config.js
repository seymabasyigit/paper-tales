// Optional studio-grade TTS. Point `endpoint` at your own server (never put a provider key in this file:
// everything here is public). The server receives POST { text, lang } and answers
//   { audio: "<base64 mp3>", duration: seconds, words: [startSecondsOfEachWhitespaceSeparatedWord] }
// ElevenLabs /with-timestamps, Azure word boundary events and Google timepoints all map onto that shape.
// When it fails or is empty, the app falls back to the bundled narration, then to the device voice.
export const cloudTTS = { endpoint: '', cache: new Map(),
  async speak(text, lang) { const k = lang + text; if (!this.cache.has(k)) this.cache.set(k, fetch(this.endpoint, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ text, lang }) }).then(r => { if (!r.ok) throw Error('tts ' + r.status); return r.json(); }).then(j => ({ url: URL.createObjectURL(new Blob([Uint8Array.from(atob(j.audio), c => c.charCodeAt(0))], { type: 'audio/mpeg' })), duration: j.duration, words: j.words })).catch(e => { this.cache.delete(k); throw e; })); return this.cache.get(k); } };
