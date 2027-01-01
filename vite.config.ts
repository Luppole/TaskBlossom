import react from '@vitejs/plugin-react';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { defineConfig, type Plugin } from 'vite';

/** Writes sw.js with the list of files that the app needs without internet. */
function offline(): Plugin {
  return {
    name: 'offline',
    apply: 'build',
    enforce: 'post',
    generateBundle(_, bundle) {
      // The browser only asks for the letters it needs. The app itself is in English and Hebrew.
      const built = Object.keys(bundle).filter((file) => file !== 'index.html' && !/cyrillic|arabic|-ext-/.test(file));
      const files = ['/', '/icon.svg', '/manifest.webmanifest', ...built.sort().map((file) => `/${file}`)];
      const worker = readFileSync('src/sw.js', 'utf8');
      const version = createHash('sha256').update(worker).update(files.join()).update(readFileSync('index.html')).digest('hex').slice(0, 12);
      this.emitFile({
        type: 'asset',
        fileName: 'sw.js',
        source: worker.replace('${__VERSION__}', version).replace('__FILES__', JSON.stringify(files)),
      });
    },
  };
}

export default defineConfig({ plugins: [react(), offline()] });
