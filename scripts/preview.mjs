import {preview} from 'vite';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const server = await preview({
  configFile: path.join(root, 'vite.config.mjs'),
  preview: {host: '127.0.0.1', port: 4173, strictPort: true},
});
server.printUrls();
