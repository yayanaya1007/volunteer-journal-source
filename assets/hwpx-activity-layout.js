const HP = 'http://www.hancom.co.kr/hwpml/2011/paragraph';
const HH = 'http://www.hancom.co.kr/hwpml/2011/head';
const nodes = (parent, ns, tag) => Array.from(parent.getElementsByTagNameNS(ns, tag));
const first = (parent, tag) => parent.getElementsByTagNameNS(HP, tag)[0];
const size = (node, key) => Number(node.getAttribute(key));

// HWP units (100 per point). The freed space is a budget, not a minimum activity row height.
function compactEmptyTripRow(tripTable, tripRow) {
  const oldHeight = size(first(tripRow, 'cellSz'), 'height');
  const compactHeight = size(first(first(tripTable, 'tr'), 'cellSz'), 'height');
  const saved = oldHeight - compactHeight;
  if (saved <= 0) return 0;
  for (const element of [first(tripTable, 'sz'), ...nodes(tripRow, HP, 'cellSz')]) {
    element.setAttribute('height', String(size(element, 'height') - saved));
  }
  return saved;
}

function estimateLines(text, width, measure) {
  let lines = 0;
  for (const paragraph of text.split(/\r\n?|\n/)) {
    lines++;
    let used = 0;
    for (const character of paragraph) {
      const advance = measure(character);
      if (used && used + advance > width) {
        lines++;
        used = 0;
      }
      used += advance;
    }
  }
  return lines;
}

export function createActivityLayout(header) {
  const styles = new Map();
  const widths = new Map();
  const context = document.createElement('canvas').getContext('2d');
  if (context) context.font = '100px "Malgun Gothic", sans-serif';
  function emWidth(character) {
    if (character === '\t') return 4;
    if (!widths.has(character)) {
      const measured = context ? context.measureText(character).width / 100 : 1;
      widths.set(character, Math.max(measured, character.codePointAt(0) > 255 ? 1 : 0.35));
    }
    return widths.get(character);
  }
  function variant(tag, originalId, value, configure) {
    const key = [tag, originalId, value].join('/');
    if (styles.has(key)) return styles.get(key);
    const entries = nodes(header, HH, tag);
    const original = entries.find(node => node.getAttribute('id') === originalId);
    const copy = original.cloneNode(true);
    const id = String(Math.max(...entries.map(node => size(node, 'id'))) + 1);
    copy.setAttribute('id', id);
    configure(copy);
    original.parentElement.appendChild(copy);
    original.parentElement.setAttribute('itemCnt', String(entries.length + 1));
    styles.set(key, id);
    return id;
  }
  function tightenBlankLines(detailTable) {
    // The exporter clones one day's section before filling its tables. Adjust only
    // empty top-level paragraphs, which set the gaps between the printed sections.
    const day = detailTable.parentElement.parentElement.parentElement;
    let savedHeight = 0;
    for (const paragraph of day.children) {
      if (paragraph.localName !== 'p') continue;
      const runs = Array.from(paragraph.children).filter(node => node.localName === 'run');
      if (!runs.length || runs.some(run => run.childElementCount)) continue;
      let oldHeight = 0, newHeight = 0;
      for (const run of runs) {
        const id = run.getAttribute('charPrIDRef');
        const style = nodes(header, HH, 'charPr').find(node => node.getAttribute('id') === id);
        if (!style) continue;
        const height = size(style, 'height');
        const reduced = Math.min(height, 400);
        oldHeight = Math.max(oldHeight, height);
        newHeight = Math.max(newHeight, reduced);
        if (reduced < height) run.setAttribute('charPrIDRef', variant('charPr', id, reduced,
          copy => copy.setAttribute('height', String(reduced))));
      }
      savedHeight += oldHeight - newHeight;
    }
    return savedHeight;
  }
  return function fitActivity(record, detailTable, tripTable, tripRow, details, hasTripPhoto = false) {
    const detailRow = nodes(detailTable, HP, 'tr')[1];
    const hasTrip = hasTripPhoto || record.types?.includes('출장') || record.trips?.some(trip =>
      [trip.start, trip.end, trip.place, trip.purpose].some(value => String(value ?? '').trim()));
    const cell = nodes(detailRow, HP, 'tc')[2];
    const dimensions = first(cell, 'cellSz');
    const margin = first(cell, 'cellMargin');
    const width = size(dimensions, 'width') - size(margin, 'left') - size(margin, 'right');
    const height = size(dimensions, 'height') - size(margin, 'top') - size(margin, 'bottom');
    const run = nodes(cell, HP, 't').find(node => node.textContent === '{{details}}').parentElement;
    const paragraph = run.parentElement;
    const text = String(details ?? '');
    const originalId = run.getAttribute('charPrIDRef');
    const original = nodes(header, HH, 'charPr').find(node => node.getAttribute('id') === originalId);
    const originalSize = size(original, 'height');
    // Keep the template minimum for every day. Wrapped text makes the row grow naturally.
    const defaultHeight = height + 1550;
    const originalLines = estimateLines(text, (width - 120) / originalSize, emWidth);
    // Only use space from an empty trip row when normal-size text needs it.
    if (originalLines <= 3 && originalLines * originalSize <= defaultHeight) return;
    const crowded = originalSize * (1 + (originalLines - 1) * 1.12) > defaultHeight;
    const gapSavings = crowded ? tightenBlankLines(detailTable) : 0;
    const freedTripHeight = !hasTrip && crowded ? compactEmptyTripRow(tripTable, tripRow) : 0;
    const availableHeight = defaultHeight + freedTripHeight;
    const sizes = [originalSize, ...[900, 800].filter(points => points < originalSize)];
    for (const fontSize of sizes) {
      const lines = fontSize === originalSize ? originalLines : estimateLines(text, (width - 120) / fontSize, emWidth);
      // At the smallest size, use the extra space released between sections.
      const budget = availableHeight + (fontSize === 800 ? gapSavings : 0);
      const tightDay = fontSize === 800 && fontSize * (1 + (lines - 1) * 1.12) > availableHeight;
      const spacing = Math.min(tightDay ? 116 : 130, Math.floor((budget - fontSize) * 100 / (fontSize * Math.max(1, lines - 1))));
      if (spacing < 112) continue;
      if (tightDay) {
        for (const padding of nodes(detailRow, HP, 'cellMargin')) {
          for (const side of ['top', 'bottom']) padding.setAttribute(side, String(Math.min(300, size(padding, side))));
        }
      }
      if (fontSize !== originalSize) run.setAttribute('charPrIDRef', variant('charPr', originalId, fontSize,
        style => style.setAttribute('height', String(fontSize))));
      paragraph.setAttribute('paraPrIDRef', variant('paraPr', paragraph.getAttribute('paraPrIDRef'), spacing, style => {
        for (const line of nodes(style, HH, 'lineSpacing')) line.setAttribute('value', String(spacing));
        nodes(style, HH, 'breakSetting')[0].setAttribute('breakLatinWord', 'BREAK_WORD');
      }));
      nodes(paragraph, HP, 'linesegarray').forEach(node => node.remove());
      return;
    }
    const error = new Error(record.date + ' 세부 활동내용이 한 쪽에 담을 수 있는 길이를 넘었어요. 문장이나 빈 줄을 조금 줄인 뒤 다시 내려받아 주세요.');
    error.name = 'JournalPageFitError';
    throw error;
  };
}
