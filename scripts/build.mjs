import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const read = (path) => readFileSync(resolve(root, path), 'utf8');
// Classic script order retains shared state and standalone HTML behavior.
const modules = [
  '01-state-and-controls.js',
  '02-time-and-script-parsing.js',
  '03-script-rendering.js',
  '04-audio-playback.js',
  '05-file-input.js',
  '06-project-storage.js',
  '07-mode-and-editing.js',
  '08-demo.js',
  '09-player-events.js',
];
const script = modules.map((name) => read('src/js/' + name)).join('');
const html = read('src/head.html') + '<style>' + read('src/styles.css') +
  '</style>' + read('src/app.html') + '    <script>\n' + script +
  '    </script>' + read('src/tail.html');
if (process.argv.includes('--check')) {
  if (read('index.html') !== html) {
    console.error('index.html is stale. Run node scripts/build.mjs.');
    process.exitCode = 1;
  } else console.log('index.html is up to date.');
} else {
  writeFileSync(resolve(root, 'index.html'), html);
  console.log('Generated standalone index.html.');
}
