import type { PDFDocumentProxy } from 'pdfjs-dist';
import type { Worker } from 'tesseract.js';

export const MAX_PAGES_PER_DRAFT = 20;
const assets = '/pdf-tools/';

export interface StudyPage {
  number: number;
  text: string;
  ocr: boolean;
}

export async function openPdf(blob: Blob, signal: AbortSignal) {
  const [{ getDocument, GlobalWorkerOptions }, data] = await Promise.all([
    import('pdfjs-dist'),
    blob.arrayBuffer(),
  ]);
  signal.throwIfAborted();
  const base = new URL(assets, window.location.origin).href;
  GlobalWorkerOptions.workerSrc = base + 'pdf.worker.min.mjs';
  const task = getDocument({
    data: new Uint8Array(data),
    cMapUrl: base + 'cmaps/',
    standardFontDataUrl: base + 'standard_fonts/',
    wasmUrl: base + 'wasm/',
    iccUrl: base + 'iccs/',
    maxImageSize: 20_000_000,
  });
  const cancel = () => { void task.destroy().catch(() => {}); };
  signal.addEventListener('abort', cancel, { once: true });
  try {
    const document = await task.promise;
    return { document, destroy: () => task.destroy() };
  } catch (error) {
    await task.destroy().catch(() => {});
    signal.throwIfAborted();
    if (error instanceof Error && error.name === 'PasswordException') {
      throw new Error('PDF có mật khẩu. Hãy dùng bản đã mở khóa để tạo bài học.');
    }
    throw new Error('Không mở được PDF. Hãy thử lại với một bản PDF đọc được.');
  } finally {
    signal.removeEventListener('abort', cancel);
  }
}

function cleanText(text: string) {
  return text
    .normalize('NFKC')
    .replace(/\u00ad/g, '')
    .replace(/\r\n?/g, '\n')
    .replace(/(\p{L})-\s*\n\s*(\p{Ll})/gu, '$1$2')
    .replace(/[^\S\n]+/g, ' ')
    .replace(/\n[ \t]+/g, '\n')
    .trim();
}

function hasText(text: string) {
  const words = text.match(/[\p{L}]{2,}/gu) ?? [];
  return words.length >= 3 && words.join('').length >= 12;
}

function withAbort<T>(task: Promise<T>, signal: AbortSignal): Promise<T> {
  return new Promise((resolve, reject) => {
    const abort = () => reject(signal.reason);
    if (signal.aborted) abort();
    else signal.addEventListener('abort', abort, { once: true });
    task.then(resolve, reject).finally(() => signal.removeEventListener('abort', abort));
  });
}

export async function readPdfPages(
  pdf: PDFDocumentProxy,
  start: number,
  end: number,
  signal: AbortSignal,
  onPage: (page: number, ocr: boolean) => void,
): Promise<StudyPage[]> {
  if (!Number.isInteger(start) || !Number.isInteger(end) || start < 1 || end > pdf.numPages || end < start || end - start >= MAX_PAGES_PER_DRAFT) {
    throw new Error('Hãy chọn khoảng trang hợp lệ, tối đa ' + MAX_PAGES_PER_DRAFT + ' trang mỗi lần.');
  }
  let worker: Worker | undefined;
  const pages: StudyPage[] = [];
  try {
    for (let number = start; number <= end; number++) {
      signal.throwIfAborted();
      onPage(number, false);
      const page = await pdf.getPage(number);
      try {
        const content = await page.getTextContent();
        let raw = '';
        let previous: { y: number; right: number; height: number } | undefined;
        for (const item of content.items) {
          if (!('str' in item)) continue;
          const [, , , , x, y] = item.transform;
          if (previous && !raw.endsWith('\n')) {
            const height = Math.max(item.height, previous.height, 5);
            if (Math.abs(y - previous.y) > height * .55 || x < previous.right - height) raw += '\n';
            else if (x - previous.right > height * .13 && !raw.endsWith(' ')) raw += ' ';
          }
          raw += item.str + (item.hasEOL ? '\n' : '');
          previous = { y, right: x + item.width, height: item.height };
        }
        let text = cleanText(raw);
        const ocr = !hasText(text);
        if (ocr) {
          onPage(number, true);
          signal.throwIfAborted();
          if (!worker) {
            const { createWorker } = await import('tesseract.js');
            const base = new URL(assets, window.location.origin).href;
            worker = await createWorker('deu', 1, {
              workerPath: base + 'ocr.worker.min.js',
              corePath: base,
              langPath: base,
              workerBlobURL: false,
            });
          }
          signal.throwIfAborted();
          const natural = page.getViewport({ scale: 1 });
          const scale = Math.min(2.4, Math.max(.2, 2100 / Math.max(natural.width, natural.height)));
          const viewport = page.getViewport({ scale });
          const canvas = document.createElement('canvas');
          canvas.width = Math.ceil(viewport.width);
          canvas.height = Math.ceil(viewport.height);
          const render = page.render({ canvas, viewport });
          const cancelRender = () => render.cancel();
          signal.addEventListener('abort', cancelRender, { once: true });
          try {
            await render.promise;
            signal.throwIfAborted();
            const result = await withAbort(worker.recognize(canvas), signal);
            const recognized = cleanText(result.data.text);
            if (recognized.length > text.length) text = recognized;
          } finally {
            signal.removeEventListener('abort', cancelRender);
            canvas.width = 0;
            canvas.height = 0;
          }
        }
        pages.push({ number, text: text.slice(0, 24_000), ocr });
      } finally {
        page.cleanup();
      }
    }
    return pages;
  } finally {
    await worker?.terminate();
  }
}
