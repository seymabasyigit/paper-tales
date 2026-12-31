import { defineConfig } from 'vite';
// base './' keeps every URL relative, so the build runs from any GitHub Pages sub-path
export default defineConfig({ base: './', build: { target: 'es2022', chunkSizeWarningLimit: 900, assetsInlineLimit: 0, rollupOptions: { output: { manualChunks: id => id.includes('/three/') ? 'three' : undefined } } }, server: { host: true } });
