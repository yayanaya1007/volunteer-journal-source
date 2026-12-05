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
    const freedTripHeight = !hasTrip && originalLines * originalSize > defaultHeight
      ? compactEmptyTripRow(tripTable, tripRow) : 0;
    const availableHeight = defaultHeight + freedTripHeight;
    for (let step = 0; step <= 7; step++) {
      const fontSize = Math.round(originalSize * (1 - step * 0.05));
      const spacing = 100 - step * 2;
      const lines = step ? estimateLines(text, (width - 120) / fontSize, emWidth) : originalLines;
      if (fontSize + (lines - 1) * fontSize * spacing / 100 > availableHeight) continue;
      if (step) {
        run.setAttribute('charPrIDRef', variant('charPr', originalId, fontSize,
          style => style.setAttribute('height', String(fontSize))));
        paragraph.setAttribute('paraPrIDRef', variant('paraPr', paragraph.getAttribute('paraPrIDRef'), spacing, style => {
          for (const line of nodes(style, HH, 'lineSpacing')) line.setAttribute('value', String(spacing));
          nodes(style, HH, 'breakSetting')[0].setAttribute('breakLatinWord', 'BREAK_WORD');
        }));
        nodes(paragraph, HP, 'linesegarray').forEach(node => node.remove());
      }
      return;
    }
    const error = new Error(record.date + ' 세부 활동내용이 한 쪽에 담을 수 있는 길이를 넘었어요. 문장이나 빈 줄을 조금 줄인 뒤 다시 내려받아 주세요.');
    error.name = 'JournalPageFitError';
    throw error;
  };
}
