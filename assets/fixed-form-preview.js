import {unzipSync, zipSync, strFromU8, strToU8} from './source-layout-zip.js';

// A Hangul journal form can store its headings and floating tables at fixed
// positions on each sheet. Paint those positions without flowing the form again.
export function openFixedFormPreview(bytes, HwpDocument, expectedPages, openFallback) {
  if (bytes[0] !== 0x50 || bytes[1] !== 0x4b) return null;
  let doc, fallback;
  try {
    const entries = unzipSync(bytes);
    const sheets = [];
    let tableCount = 0;
    for (let section = 0; ; section++) {
      const name = 'Contents/section' + section + '.xml';
      if (!entries[name]) break;
      const xml = new DOMParser().parseFromString(strFromU8(entries[name]), 'application/xml');
      const topMargin = xml.getElementsByTagNameNS('*', 'pagePr')[0]?.getElementsByTagNameNS('*', 'margin')[0]?.getAttribute('top');
      if (topMargin == null || !Number.isFinite(Number(topMargin))) return null;
      const paragraphs = [...xml.documentElement.children].filter(p => p.localName === 'p');
      let previous = -1;
      for (const [index, paragraph] of paragraphs.entries()) {
        const lines = [...paragraph.children].find(e => e.localName === 'linesegarray');
        if (lines?.children.length !== 1) return null;
        const line = lines.firstElementChild;
        if (!line.hasAttribute('vertpos') || !line.hasAttribute('baseline')) return null;
        const top = Number(line.getAttribute('vertpos'));
        const baseline = Number(line.getAttribute('baseline'));
        if (!Number.isFinite(top) || !Number.isFinite(baseline)) return null;
        if (!index || top < previous || paragraph.getAttribute('pageBreak') === '1') {
          if (index) paragraph.setAttribute('pageBreak', '1');
          sheets.push({section, index, headings: []});
        }
        previous = top;
        let text = '';
        for (const run of [...paragraph.children].filter(e => e.localName === 'run')) {
          for (const part of run.children) {
            if (part.localName === 't') { text += part.textContent; continue; }
            if (part.localName === 'secPr') continue;
            if (part.localName === 'ctrl' && [...part.children].every(e => e.localName === 'colPr' && Number(e.getAttribute('colCount')) === 1)) continue;
            if (part.localName !== 'tbl') return null;
            const pos = [...part.children].find(e => e.localName === 'pos');
            if (pos?.getAttribute('vertRelTo') !== 'PARA' || pos.getAttribute('vertAlign') !== 'TOP' || pos.getAttribute('treatAsChar') !== '0' || part.getAttribute('textWrap') !== 'TOP_AND_BOTTOM') return null;
            // HWPX sometimes serializes a signed offset as an unsigned integer.
            const offset = Number(pos.getAttribute('vertOffset')) | 0;
            pos.setAttribute('vertRelTo', 'PAPER');
            pos.setAttribute('vertOffset', String(Number(topMargin) + top + offset));
            pos.setAttribute('flowWithText', '0');
            part.setAttribute('textWrap', 'IN_FRONT_OF_TEXT');
            tableCount++;
          }
        }
        if (text.trim()) sheets.at(-1).headings.push({text, y: (Number(topMargin) + top + baseline) / 75});
      }
      entries[name] = strToU8(new XMLSerializer().serializeToString(xml));
    }
    if (!tableCount || !sheets.length || expectedPages && expectedPages !== sheets.length) return null;
    doc = new HwpDocument(zipSync(entries, {level: 0}));
    if (doc.pageCount() !== sheets.length || !sheets.every(({section, index}, page) => {
      const start = JSON.parse(doc.getPositionOfPage(page));
      return start.ok && start.sec === section && start.para === index;
    })) {
      doc.free();
      return null;
    }
    return {
      pageCount: () => sheets.length,
      renderPageSvg(page) {
        const svg = new DOMParser().parseFromString(doc.renderPageSvg(page), 'image/svg+xml');
        const body = [...svg.documentElement.children].find(e => e.getAttribute('clip-path')?.startsWith('url(#body-clip'));
        const headings = sheets[page].headings;
        const rows = [];
        for (const element of body?.children || []) {
          if (element.localName !== 'text') break;
          const y = element.getAttribute('y');
          if (!rows.length || Math.abs(Number(y) - Number(rows.at(-1).y)) > 0.1) rows.push({y, elements: []});
          rows.at(-1).elements.push(element);
        }
        const compact = value => value.replace(/\s/g, '');
        if (rows.length !== headings.length || !rows.every(({elements}, i) => compact(elements.map(e => e.textContent).join('')) === compact(headings[i].text))) {
          fallback ||= openFallback();
          return fallback.renderPageSvg(page);
        }
        rows.forEach(({elements}, i) => elements.forEach(e => e.setAttribute('y', String(headings[i].y))));
        return new XMLSerializer().serializeToString(svg);
      },
      free() { doc.free(); fallback?.free(); },
    };
  } catch {
    doc?.free();
    return null;
  }
}
