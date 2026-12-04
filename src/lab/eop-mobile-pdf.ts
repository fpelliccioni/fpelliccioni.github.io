import { GlobalWorkerOptions, getDocument } from 'pdfjs-dist/legacy/build/pdf.mjs';
import workerUrl from 'pdfjs-dist/legacy/build/pdf.worker.min.mjs?url';
import { officialPdf } from './eop-book';

GlobalWorkerOptions.workerSrc = workerUrl;
const localPreview = ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
const pdfUrl = localPreview ? '/__eop-dev.pdf' : officialPdf;
let documentRequest: ReturnType<typeof getDocument>['promise'] | undefined;

export async function renderPage(canvas: HTMLCanvasElement, number: number, signal: AbortSignal) {
  documentRequest ??= getDocument({ url: pdfUrl }).promise.catch(error => {
    documentRequest = undefined;
    throw error;
  });
  const document = await documentRequest;
  if (signal.aborted) return;
  const page = await document.getPage(number);
  if (signal.aborted) return;
  const viewport = page.getViewport({ scale: 2.5 });
  canvas.width = Math.ceil(viewport.width);
  canvas.height = Math.ceil(viewport.height);
  const render = page.render({ canvas, viewport });
  const cancel = () => render.cancel();
  signal.addEventListener('abort', cancel, { once: true });
  try {
    await render.promise;
    if (!signal.aborted) canvas.dataset.rendered = 'true';
  } finally {
    signal.removeEventListener('abort', cancel);
  }
}
