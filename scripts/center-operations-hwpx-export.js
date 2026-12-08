import { strFromU8, strToU8, unzipSync, zipSync } from '../assets/source-layout-zip.js';

const HP = 'http://www.hancom.co.kr/hwpml/2011/paragraph';
const text = (value) => String(value ?? '').replace(/\u00a0/g, ' ').trim();
const integer = (value) => Math.max(0, Number.parseInt(String(value ?? '').replace(/,/g, ''), 10) || 0);
function allTables(root) {
  return Array.from(root.getElementsByTagNameNS(HP, 'tbl'));
}
function rows(table) {
  return Array.from(table.children).filter((child) => child.namespaceURI === HP && child.localName === 'tr');
}
function cells(row) {
  return Array.from(row.children).filter((child) => child.namespaceURI === HP && child.localName === 'tc');
}
function rowTexts(row) {
  return cells(row).map((cell) => Array.from(cell.getElementsByTagNameNS(HP, 't')).map((node) => node.textContent || '').join(''));
}
function setCellText(cell, value) {
  for (const paragraph of Array.from(cell.getElementsByTagNameNS(HP, 'p'))) {
    for (const child of Array.from(paragraph.children)) {
      if (child.namespaceURI === HP && child.localName === 'linesegarray') paragraph.removeChild(child);
    }
  }
  let nodes = Array.from(cell.getElementsByTagNameNS(HP, 't'));
  if (!nodes.length) {
    if (String(value ?? '') === '') return;
    const run = cell.getElementsByTagNameNS(HP, 'run').item(0);
    if (!run) throw new Error('원본 서식의 표 셀을 찾지 못했습니다.');
    const node = cell.ownerDocument.createElementNS(HP, 'hp:t');
    run.appendChild(node);
    nodes = [node];
  }
  nodes[0].textContent = String(value ?? '').replace(/\r?\n/g, ' ');
  for (const node of nodes.slice(1)) node.textContent = '';
}
function setRowAddress(row, rowIndex) {
  for (const cell of cells(row)) {
    const address = cell.getElementsByTagNameNS(HP, 'cellAddr').item(0);
    if (address) address.setAttribute('rowAddr', String(rowIndex));
  }
}
function replaceRows(table, nextRows) {
  for (const row of rows(table)) table.removeChild(row);
  for (const row of nextRows) table.appendChild(row);
  table.setAttribute('rowCnt', String(nextRows.length));
}
function setTableCellValues(row, values) {
  const tableCells = cells(row);
  if (tableCells.length !== values.length) throw new Error('원본 서식의 표 열 구성이 예상과 다릅니다.');
  tableCells.forEach((cell, index) => setCellText(cell, values[index]));
}

function programDate(value, month) {
  const raw = text(value);
  let match = raw.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) {
    const short = raw.match(/(?:^|\D)(\d{1,2})\s*[./월-]\s*(\d{1,2})/);
    if (!short) return raw;
    match = [raw, month.slice(0, 4), String(Number(short[1])).padStart(2, '0'), String(Number(short[2])).padStart(2, '0')];
  }
  const year = Number(match[1]), m = Number(match[2]), day = Number(match[3]);
  if (!year || m < 1 || m > 12 || day < 1 || day > 31) return raw;
  const weekday = ['일', '월', '화', '수', '목', '금', '토'][new Date(year, m - 1, day).getDay()];
  return `${m}.${day}.(${weekday})`;
}
function linkageDate(value) {
  const raw = text(value);
  const iso = raw.match(/^\d{4}-(\d{2})-(\d{2})$/);
  return iso ? `${Number(iso[1])}.${Number(iso[2])}.` : raw;
}
function groupLabel(town, name) {
  if (town === '연무읍' && name === '연무읍 여성의용소방대') return '연무여성 의용소방대';
  if (name === `${town} 거점캠프`) return `${town.replace(/[읍면동]$/, '')}거점`;
  return name.startsWith(`${town} `) ? name.slice(town.length + 1) : name;
}
function supplierNames(row) {
  const selected = (Array.isArray(row.selectedGroups) ? row.selectedGroups : []).map((name) => groupLabel(text(row.town), text(name)));
  const extras = String(row.extraGroups || '').split(/\r?\n/).map((name) => name.replace(/^\s*[•·\-*]\s*/, '').trim()).filter(Boolean);
  return [...new Set([...selected, ...extras])].join(', ');
}
function linkagePeopleCell(row) {
  const people = integer(row.participants);
  const hours = text(row.hours).replace(/\s*시간\s*$/, '');
  return `${people}명${hours ? `(${hours}시간)` : ''}`;
}

function updateTitle(root, month) {
  const title = Array.from(root.children).find((child) => child.namespaceURI === HP && child.localName === 'p');
  const nodes = title ? Array.from(title.getElementsByTagNameNS(HP, 't')) : [];
  if (nodes.length < 3) throw new Error('원본 서식의 제목을 찾지 못했습니다.');
  nodes[0].textContent = `${month.slice(0, 4)}년`;
  nodes[1].textContent = ` ${Number(month.slice(5))}월 `;
}

function updateSummary(table, data) {
  const tableRows = rows(table);
  if (tableRows.length < 2 || cells(tableRows[1]).length !== 5) throw new Error('원본 서식의 총괄표를 찾지 못했습니다.');
  setTableCellValues(tableRows[1], [
    data.townshipCount,
    data.campCount,
    data.newCampCount,
    `${data.programs.length}건 / ${data.programPeople.toLocaleString('ko-KR')}명`,
    `${data.links.length}건 / ${data.linkagePeople.toLocaleString('ko-KR')}명`,
  ]);
}

function updatePrograms(table, data) {
  const sourceRows = rows(table);
  if (sourceRows.length < 3) throw new Error('원본 서식의 프로그램 표를 찾지 못했습니다.');
  const header = sourceRows[0].cloneNode(true);
  const rowPrototype = sourceRows[1];
  const totalPrototype = sourceRows[sourceRows.length - 1];
  const nextRows = [header];
  for (const [index, item] of data.programs.entries()) {
    const row = rowPrototype.cloneNode(true);
    setTableCellValues(row, [text(item.center), text(item.program), text(item.content), integer(item.participants), programDate(item.date, data.month)]);
    setRowAddress(row, index + 1);
    nextRows.push(row);
  }
  const total = totalPrototype.cloneNode(true);
  const totalCells = cells(total);
  if (totalCells.length !== 2) throw new Error('원본 서식의 프로그램 합계 줄을 찾지 못했습니다.');
  setTableCellValues(total, ['합   계', `${data.programs.length}건  /  ${data.programPeople.toLocaleString('ko-KR')}명`]);
  setRowAddress(total, nextRows.length);
  nextRows.push(total);
  replaceRows(table, nextRows);
}


function populateLinkages(table, links, data, isLast) {
  // This prototype has matching column spans in its header, body and total.
  const [header, subheader, prototype, total] = rows(table);
  const result = [header, subheader];
  for (const link of links) {
    const row = prototype.cloneNode(true);
    const rowCells = cells(row);
    const size = cell => cell.getElementsByTagNameNS(HP, 'cellSz')[0];
    size(rowCells[0]).setAttribute('height', size(rowCells[1]).getAttribute('height'));
    setTableCellValues(row, [link.town, link.recipientCategory, link.recipient, link.recipientAddress,
      supplierNames(link), link.providerAddress, linkageDate(link.date), linkagePeopleCell(link),
      link.activity, link.registered]);
    setRowAddress(row, result.length);
    result.push(row);
  }
  if (isLast) {
    setTableCellValues(total, ['합계', `${data.links.length}건 / ${data.linkagePeople.toLocaleString('ko-KR')}명`, '']);
    setRowAddress(total, result.length);
    result.push(total);
  }
  replaceRows(table, result);
  table.setAttribute('pageBreak', 'CELL');
  const rowHeight = row => Math.max(...cells(row).filter(cell =>
    cell.getElementsByTagNameNS(HP,'cellSpan')[0].getAttribute('rowSpan') === '1'
  ).map(cell => Number(cell.getElementsByTagNameNS(HP,'cellSz')[0].getAttribute('height'))));
  const size = table.getElementsByTagNameNS(HP,'sz')[0];
  size.setAttribute('height', String(result.reduce((height,row) => height + rowHeight(row),0)));
}

export async function buildOperationsForm(mode, data) {
  const {month} = data;
  if (!['camp','linkage','combined'].includes(mode)) throw new Error('내려받을 운영현황 종류를 확인해 주세요.');
  if (!data.links.length && !data.programs.length) throw new Error(`${month}에 내려받을 운영실적이 없어요. 활동월과 저장한 운영현황을 확인해 주세요.`);
  const response = await fetch(new URL('../assets/center-operations-template.hwpx', import.meta.url));
  if (!response.ok) throw new Error('운영현황 원본 양식을 불러오지 못했어요. 다시 시도해 주세요.');
  const files = unzipSync(new Uint8Array(await response.arrayBuffer()));
  const xml = new DOMParser().parseFromString(strFromU8(files['Contents/section0.xml']), 'application/xml');
  const root = xml.documentElement;
  const tables = allTables(root);
  if (tables.length !== 4) throw new Error('운영현황 원본 양식의 표를 확인할 수 없어요.');
  const [summary, programs, firstLink, lastLink] = tables;
  const parentParagraph = table => Array.from(root.children).find(p => p.contains(table));
  const linkHeading = parentParagraph(firstLink).previousElementSibling;
  const finalParagraph = parentParagraph(lastLink);
  if (mode !== 'linkage') {
    updateTitle(root, month);
    updateSummary(summary, data);
    updatePrograms(programs, data);
    programs.setAttribute('pageBreak', 'CELL');
  }
  if (mode === 'camp') {
    for (let p=linkHeading; p;) {
      const next=p.nextElementSibling; p.remove(); p=next;
    }
  } else {
    if (mode === 'linkage') {
      const pageSetup = root.getElementsByTagNameNS(HP, 'secPr')[0];
      linkHeading.getElementsByTagNameNS(HP, 'run')[0].prepend(pageSetup);
      linkHeading.setAttribute('pageBreak','0');
      while(root.firstElementChild !== linkHeading) root.firstElementChild.remove();
    }
    parentParagraph(firstLink).remove();
    finalParagraph.setAttribute('pageBreak','0');
    while(finalParagraph.nextElementSibling) finalParagraph.nextElementSibling.remove();
    // Separate table anchors let Hancom lay out long monthly lists across pages.
    const prototype = finalParagraph.cloneNode(true);
    const capacity = 8;
    const pages = Math.max(1, Math.ceil(data.links.length / capacity));
    for (let index=0; index<pages; index++) {
      const paragraph = index ? prototype.cloneNode(true) : finalParagraph;
      const table = allTables(paragraph)[0];
      if (index) {
        paragraph.setAttribute('pageBreak','1');
        table.setAttribute('id',String(Number(lastLink.getAttribute('id'))+index));
        root.appendChild(paragraph);
      }
      populateLinkages(table, data.links.slice(index*capacity,(index+1)*capacity),data,index===pages-1);
    }
  }
  // Let Hancom paginate the actual rows, rather than using cached template positions.
  for (const lines of Array.from(root.getElementsByTagNameNS(HP,'linesegarray'))) lines.remove();
  files['Contents/section0.xml'] = strToU8(new XMLSerializer().serializeToString(xml));
  files['Preview/PrvText.txt'] = strToU8(Array.from(root.children, p =>
    Array.from(p.getElementsByTagNameNS(HP,'t'), t => t.textContent).join(' ')).join('\r\n'));
  const entries = Object.fromEntries(Object.entries(files).map(([name, bytes]) =>
    [name, [bytes, {level: name === 'mimetype' ? 0 : 6}]]));
  return new Blob([zipSync(entries)], {type:'application/haansofthwpx'});
}
