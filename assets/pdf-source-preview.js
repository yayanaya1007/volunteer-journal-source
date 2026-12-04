// Keep one open PDF per source. Each date gets its own canvas, so a previous
// page finishing late cannot paint over the newly selected day.
export function PdfSourcePreview({React, url, pageNumber, loadPdf}) {
  const container = React.useRef(null);
  const loading = React.useRef(null);
  React.useEffect(() => {
    let closed = false, task;
    loading.current = loadPdf().then(pdfjs => {
      if (closed) return null;
      task = pdfjs.getDocument({url});
      return task.promise;
    });
    return () => {
      closed = true;
      task?.destroy().catch(() => {});
    };
  }, [url, loadPdf]);

  React.useEffect(() => {
    const host = container.current;
    let closed = false, rendering;
    async function draw() {
      const doc = await loading.current;
      if (closed || !doc) return;
      if (!Number.isInteger(pageNumber) || pageNumber < 1 || pageNumber > doc.numPages) {
        host.textContent = '선택한 원본 쪽이 없어요. 원본 페이지 번호를 확인해 주세요.';
        return;
      }
      const page = await doc.getPage(pageNumber);
      if (closed) return;
      const natural = page.getViewport({scale: 1});
      const viewport = page.getViewport({scale: Math.min(2, 2000 / Math.max(natural.width, natural.height))});
      const canvas = document.createElement('canvas');
      canvas.width = Math.ceil(viewport.width);
      canvas.height = Math.ceil(viewport.height);
      canvas.setAttribute('role', 'img');
      canvas.setAttribute('aria-label', `원본 PDF 문서 ${pageNumber}쪽`);
      rendering = page.render({canvas, viewport});
      await rendering.promise;
      if (!closed) host.replaceChildren(canvas);
    }
    draw().catch(() => {
      if (closed) return;
      // Retain the browser's PDF viewer when PDF.js is unavailable offline.
      const frame = document.createElement('iframe');
      frame.title = `원본 PDF 문서 ${pageNumber}쪽 (기본 뷰어)`;
      frame.src = url + '#page=' + pageNumber + '&view=Fit&toolbar=0';
      host.replaceChildren(frame);
    });
    return () => { closed = true; rendering?.cancel(); };
  }, [url, pageNumber, loadPdf]);
  return React.createElement('div', {key: url + '#' + pageNumber, className: 'pdf-source-preview', ref: container}, '원본 PDF 쪽을 여는 중입니다.');
}
