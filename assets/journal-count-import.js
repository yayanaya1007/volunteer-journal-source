// Order follows the value cells to the right of each heading in 활동실적.
const fields = [
  ['상담 인원', ['상담 인원', '명']],
  ['신규 봉사자 등록인원', ['신규 봉사자 등록인원', '명']],
  ['홍보·모집', ['홍보·모집 인원', '명'], ['홍보·모집 건수', '건']],
  ['수요처 발굴·확인', ['수요처 발굴·확인', '건']],
  ['봉사자 연계·배치', ['봉사자 연계·배치 인원', '명'], ['봉사자 연계·배치 건수', '건']],
  ['실적 입력·정리', ['실적 입력·정리', '건']],
  ['프로그램 운영', ['프로그램 운영 횟수', '회'], ['프로그램 운영 인원', '명']],
  ['기타', ['기타', '']],
];
const key = value => value.replace(/[\s·ㆍ・]/g, '');
const columns = new Map(fields.map(([name, ...values]) => [key(name), values]));
const labelPattern = [...columns.keys()].map(name => [...name].join('[\\s·ㆍ・]*')).join('|');
const numeric = /^(\d+(?:,\d{3})*(?:\.\d+)?)\s*(?:명|회|건)?\s*\/?$/;

function readValues(result, definitions, cells) {
  const text = cells.join(' ').trim();
  if (!text) return;
  let parts = cells.length === definitions.length ? cells : text.split(/[/／]/);
  if (definitions.length === 2 && parts.length === 1 && /^\d+\s+\d+$/.test(text)) {
    parts = text.split(/\s+/);
  }
  definitions.forEach(([name, unit], index) => {
    if (!unit) {
      if (text) result[name] = text;
      return;
    }
    // A source can have separate cells, or both quantities inside one cell.
    const source = cells.length === definitions.length && definitions.length > 1
      ? parts[index] : text;
    const marked = source.match(new RegExp('(\\d+(?:,\\d{3})*(?:\\.\\d+)?)\\s*' + unit));
    const position = parts[index]?.trim().match(numeric);
    const value = marked?.[1] ?? (position && !/[명회건]/.test(parts[index]) ? position[1] : undefined);
    if (value !== undefined) result[name] = value.replace(/,/g, '');
  });
}

export function journalCountsFromRows(rows) {
  const counts = {};
  for (const row of rows) {
    for (let i = 0; i < row.length; i++) {
      const definition = columns.get(key(row[i]));
      if (!definition) continue;
      let end = i + 1;
      while (end < row.length && !columns.has(key(row[end]))) end++;
      readValues(counts, definition, row.slice(i + 1, end));
      i = end - 1;
    }
  }
  return counts;
}

export function journalCountsFromText(text) {
  const section = text.match(/활\s*동\s*실\s*적([\s\S]*?)(?=(?:(?:\n\s*5\s*[.)]?|\b5[.)])\s*)?출\s*장\s*내\s*역|특\s*이\s*사\s*항|확\s*인\s*사\s*항|$)/)?.[1] || '';
  const labels = [...section.matchAll(new RegExp(labelPattern, 'g'))];
  const counts = {};
  labels.forEach((label, i) => {
    const value = section.slice(label.index + label[0].length, labels[i + 1]?.index).trim();
    readValues(counts, columns.get(key(label[0])), [value]);
  });
  return counts;
}
