import { cpSync, copyFileSync, mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const output = fileURLToPath(new URL('../public/pdf-tools/', import.meta.url));
const pdf = dirname(require.resolve('pdfjs-dist/package.json'));
const tesseract = dirname(require.resolve('tesseract.js/package.json'));
const core = dirname(require.resolve('tesseract.js-core/package.json'));
const german = dirname(require.resolve('@tesseract.js-data/deu/package.json'));

mkdirSync(output, { recursive: true });
copyFileSync(join(pdf, 'build/pdf.worker.min.mjs'), join(output, 'pdf.worker.min.mjs'));
copyFileSync(join(tesseract, 'dist/worker.min.js'), join(output, 'ocr.worker.min.js'));
copyFileSync(join(german, '4.0.0_best_int/deu.traineddata.gz'), join(output, 'deu.traineddata.gz'));
for (const variant of ['', 'simd-', 'relaxedsimd-']) {
  const name = 'tesseract-core-' + variant + 'lstm.wasm.js';
  copyFileSync(join(core, name), join(output, name));
}
for (const name of ['cmaps', 'standard_fonts', 'wasm', 'iccs']) {
  cpSync(join(pdf, name), join(output, name), { recursive: true });
}
copyFileSync(join(pdf, 'LICENSE'), join(output, 'LICENSE-PDFJS'));
copyFileSync(join(tesseract, 'LICENSE.md'), join(output, 'LICENSE-TESSERACT-JS'));
copyFileSync(join(core, 'LICENSE'), join(output, 'LICENSE-TESSERACT-CORE'));
