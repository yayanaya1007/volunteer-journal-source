import {unzipSync, zipSync, strFromU8, strToU8} from './source-layout-zip.js';

// Monthly journals repeat a complete form at each explicit date boundary.
// Isolate that form before pagination so a split table cannot paint its last
// row over another day's title. All edits below are to the preview copy.
function openDatedForms(entries, HwpDocument, expectedPages) {
  if (!entries['Contents/section0.xml'] || entries['Contents/section1.xml'] || !entries['Contents/content.hpf']) return null;
  const parser = new DOMParser();
  const xml = parser.parseFromString(strFromU8(entries['Contents/section0.xml']), 'application/xml');
  const root = xml.documentElement;
  const days = [];
  for (const p of root.children) {
    if (p.localName !== 'p') return null;
    if (!days.length || p.getAttribute('pageBreak') === '1') {
      if (!/거점캠프활동일지/.test(p.textContent.replace(/\s/g, ''))) return null;
      days.push([]);
    }
    days.at(-1).push(p);
  }
  if (days.length < 2 || (expectedPages && expectedPages !== days.length)) return null;
  if (!days.every(day => {
    const text = day.map(p => p.textContent).join('').replace(/\s/g, '');
    return /활동일자.*4[.]활동실적.*5[.]출장내역.*작성일/s.test(text);
  })) return null;
  const first = days[0][0];
  const setup = [...first.children].flatMap(run => [...run.children]).filter(el => el.localName === 'secPr' ||
    (el.localName === 'ctrl' && [...el.children].every(c => c.localName === 'colPr')));
  if (xml.getElementsByTagNameNS('*', 'secPr').length !== 1 || !setup.some(el => el.localName === 'secPr')) return null;
  const manifest = parser.parseFromString(strFromU8(entries['Contents/content.hpf']), 'application/xml');
  const images = [...manifest.getElementsByTagNameNS('*', 'item')].filter(item => /^BinData\//i.test(item.getAttribute('href')));
  const headerRefs = new Set();
  function collectImages(node, refs) {
    for (const el of node.querySelectorAll('[binaryItemIDRef]')) refs.add(el.getAttribute('binaryItemIDRef'));
  }
  if (entries['Contents/header.xml']) collectImages(parser.parseFromString(strFromU8(entries['Contents/header.xml']), 'application/xml'), headerRefs);
  const serializer = new XMLSerializer();
  function renderDay(page) {
    const day = days[page];
    const sheet = root.cloneNode(false);
    const refs = new Set(headerRefs);
    for (const p of day) {
      const copy = p.cloneNode(true);
      collectImages(copy, refs);
      for (const table of copy.getElementsByTagNameNS('*', 'tbl')) table.setAttribute('pageBreak', 'NONE');
      sheet.appendChild(copy);
    }
    const title = sheet.firstElementChild;
    title.setAttribute('pageBreak', '0');
    if (page) {
      const run = [...title.children].find(el => el.localName === 'run');
      run.prepend(...setup.map(el => el.cloneNode(true)));
    }
    const parts = {...entries};
    const unused = new Set(images.filter(item => !refs.has(item.getAttribute('id'))).map(item => item.getAttribute('href')));
    for (const href of unused) delete parts[href];
    const index = manifest.cloneNode(true);
    for (const item of [...index.getElementsByTagNameNS('*', 'item')]) {
      if (unused.has(item.getAttribute('href'))) item.remove();
    }
    parts['Contents/content.hpf'] = strToU8(serializer.serializeToString(index));
    parts['Contents/section0.xml'] = strToU8(serializer.serializeToString(sheet));
    const bytes = zipSync(parts, {level: 0});
    let native;
    const openSingle = () => native ||= new HwpDocument(bytes);
    const fixed = title.getElementsByTagNameNS('*', 'linesegarray').length
      ? openFixedFormPreview(bytes, HwpDocument, 1, () => ({renderPageSvg: () => fitSingleSheet(openSingle()), free() {}}))
      : null;
    try {
      const drawing = fixed ? fixed.renderPageSvg(0) : fitSingleSheet(openSingle());
      const results = [...sheet.getElementsByTagNameNS('*', 'tbl')].find(table =>
        table.textContent.replace(/\s/g, '').includes('상담인원') && table.textContent.includes('기타'));
      const labels = [...results?.children || []].filter(el => el.localName === 'tr')
        .map(row => [...row.children].find(el => el.localName === 'tc')?.textContent.replace(/\s/g, '')).filter(Boolean);
      if (!labels.length || hasResultRows(drawing, labels)) return drawing;
      // Hangul can retain a line position from a preceding sheet inside a
      // cell. Reflow this day only when a source row is missing or displaced.
      for (const lines of [...sheet.getElementsByTagNameNS('*', 'linesegarray')]) lines.remove();
      parts['Contents/section0.xml'] = strToU8(serializer.serializeToString(sheet));
      const reflowed = new HwpDocument(zipSync(parts, {level: 0}));
      try {
        const repaired = fitSingleSheet(reflowed);
        if (hasResultRows(repaired, labels)) return repaired;
        throw new Error('활동실적 표의 위치를 확인할 수 없어요.');
      } finally { reflowed.free(); }
    } finally { fixed?.free(); native?.free(); }
  }
  return {
    pageCount: () => days.length,
    renderPageSvg(page) {
      try { return renderDay(page); }
      catch { throw new Error('이 날짜의 원본을 표시할 수 없어요. 크게 보기에서 원본 파일을 확인해 주세요.'); }
    },
    free() {}, // Each temporary renderer is released in renderDay.
  };
}

function hasResultRows(drawing, labels) {
  const svg = new DOMParser().parseFromString(drawing, 'image/svg+xml');
  const lines = new Map();
  for (const text of svg.getElementsByTagNameNS('*', 'text')) {
    const y = Math.round(Number(text.getAttribute('y')) * 10);
    if (!lines.has(y)) lines.set(y, []);
    lines.get(y).push(text);
  }
  const rows = [...lines].sort(([a], [b]) => a - b).map(([, parts]) =>
    parts.sort((a,b) => Number(a.getAttribute('x')) - Number(b.getAttribute('x')))
      .map(part => part.textContent).join('').replace(/\s/g, ''));
  const first = rows.findIndex(line => line.includes('4.활동실적'));
  const end = rows.findIndex(line => line.includes('5.출장내역'));
  const body = rows.slice(first + 1, end).join('');
  return first >= 0 && end > first && labels.every(label => body.includes(label));
}

function fitSingleSheet(doc) {
  if (doc.pageCount() === 1) return doc.renderPageSvg(0);
  const original = JSON.parse(doc.getPageDef(0));
  // A renderer without Hancom's saved line positions may need more layout
  // height. Fit the whole drawing uniformly inside the original paper size.
  for (const factor of [1.04, 1.08, 1.16, 1.32, 1.64, 2]) {
    doc.setPageDef(0, JSON.stringify({...original, height: Math.ceil(original.height * factor)}));
    if (doc.pageCount() !== 1) continue;
    const svg = new DOMParser().parseFromString(doc.renderPageSvg(0), 'image/svg+xml').documentElement;
    const width = Number(svg.getAttribute('viewBox').split(/\s+/)[2]);
    const height = width * original.height / original.width;
    svg.setAttribute('width', String(width));
    svg.setAttribute('height', String(height));
    svg.setAttribute('preserveAspectRatio', 'xMidYMin meet');
    return new XMLSerializer().serializeToString(svg);
  }
  throw new Error('이 날짜의 원본을 한 쪽에 표시할 수 없어요.');
}

// A Hangul journal form can store its headings and floating tables at fixed
// positions on each sheet. Paint those positions without flowing the form again.
export function openFixedFormPreview(bytes, HwpDocument, expectedPages, openFallback) {
  if (bytes[0] !== 0x50 || bytes[1] !== 0x4b) return null;
  let doc, fallback;
  try {
    const entries = unzipSync(bytes);
    if (expectedPages !== 1) {
      const dated = openDatedForms(entries, HwpDocument, expectedPages);
      if (dated) return dated;
    }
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
