// Copies the standalone build to ./index.html so the site opens by double-clicking it.
import { copyFileSync } from 'node:fs';
copyFileSync('dist/dev.html', 'index.html');
console.log('Standalone site written to index.html');
