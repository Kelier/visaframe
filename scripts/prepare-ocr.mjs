import { copyFile, mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const PROJECT_ROOT = new URL('../', import.meta.url);
const OUTPUT = new URL('public/ocr/', PROJECT_ROOT);
const FILES = {
  'worker.min.js': 'tesseract.js/dist/worker.min.js',
  'worker.min.js.LICENSE.txt': 'tesseract.js/dist/worker.min.js.LICENSE.txt',
  'tesseract-core-lstm.wasm.js': 'tesseract.js-core/tesseract-core-lstm.wasm.js',
  'chi_sim.traineddata.gz': '@tesseract.js-data/chi_sim/4.0.0_best_int/chi_sim.traineddata.gz',
  'eng.traineddata.gz': '@tesseract.js-data/eng/4.0.0_best_int/eng.traineddata.gz',
  'LICENSE-tesseract.txt': 'tesseract.js/LICENSE.md',
  'LICENSE-core-and-tessdata.txt': 'tesseract.js-core/LICENSE',
  'LICENSE-pdf-lib.txt': 'pdf-lib/LICENSE.md',
  'LICENSE-regenerator.txt': 'regenerator-runtime/LICENSE',
  'LICENSE-zlib.txt': 'zlibjs/LICENSE',
};

/** 从锁定版本的软件包复制静态资源，开发服务器和发布版本使用相同路径。 */
async function prepareOcr() {
  await mkdir(OUTPUT, { recursive: true });
  for (const [name, path] of Object.entries(FILES)) {
    await copyFile(new URL('node_modules/' + path, PROJECT_ROOT), new URL(name, OUTPUT));
  }
  const notices = [
    'Tesseract.js & Tesseract.js-Core: Apache-2.0',
    'https://github.com/naptha/tesseract.js',
    'https://github.com/naptha/tesseract.js-core',
    'Original LSTM models: Google, Tesseract OCR Project, Apache-2.0.',
    'https://github.com/tesseract-ocr/tessdata_best',
    'Quantized language data: naptha/tessdata, Apache-2.0.',
    'npm package metadata for @tesseract.js-data/chi_sim and @tesseract.js-data/eng lists MIT.',
    'PDF export: pdf-lib by Andrew Dillon, MIT (see LICENSE-pdf-lib.txt).',
    'https://github.com/naptha/tessdata',
    'Bundled worker dependencies: see worker.min.js.LICENSE.txt.',
  ];
  await writeFile(new URL('NOTICE.txt', OUTPUT), notices.join('\n') + '\n');
  console.info('本地中英文 OCR 资源已就绪', fileURLToPath(OUTPUT));
}

await prepareOcr();
