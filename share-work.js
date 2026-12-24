(() => {
  'use strict';
  const PREFIX = 'volunteer-journal:';
  const DB_NAME = 'volunteer-journal-files';
  const DB_STORE = 'files';
  const FORMAT = 'volunteer-journal-work';

  const encoder = new TextEncoder();
  const decoder = new TextDecoder();
  const crcTable = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let value = n;
    for (let bit = 0; bit < 8; bit++) value = value & 1 ? 0xedb88320 ^ (value >>> 1) : value >>> 1;
    crcTable[n] = value >>> 0;
  }
  function crc32(bytes) {
    let value = 0xffffffff;
    for (const byte of bytes) value = crcTable[(value ^ byte) & 0xff] ^ (value >>> 8);
    return (value ^ 0xffffffff) >>> 0;
  }
  function u16(view, offset, value) { view.setUint16(offset, value, true); }
  function u32(view, offset, value) { view.setUint32(offset, value, true); }

  function makeZip(entries) {
    const local = [], central = [];
    let offset = 0;
    for (const [name, bytes] of entries) {
      const filename = encoder.encode(name), crc = crc32(bytes), localHeader = new Uint8Array(30 + filename.length), localView = new DataView(localHeader.buffer);
      u32(localView, 0, 0x04034b50); u16(localView, 4, 20); u16(localView, 6, 0x0800); u16(localView, 8, 0); u32(localView, 14, crc); u32(localView, 18, bytes.length); u32(localView, 22, bytes.length); u16(localView, 26, filename.length); localHeader.set(filename, 30);
      local.push(localHeader, bytes);
      const centralHeader = new Uint8Array(46 + filename.length), centralView = new DataView(centralHeader.buffer);
      u32(centralView, 0, 0x02014b50); u16(centralView, 4, 20); u16(centralView, 6, 20); u16(centralView, 8, 0x0800); u16(centralView, 10, 0); u32(centralView, 16, crc); u32(centralView, 20, bytes.length); u32(centralView, 24, bytes.length); u16(centralView, 28, filename.length); u32(centralView, 42, offset); centralHeader.set(filename, 46);
      central.push(centralHeader); offset += localHeader.length + bytes.length;
    }
    const centralSize = central.reduce((sum, entry) => sum + entry.length, 0), end = new Uint8Array(22), endView = new DataView(end.buffer);
    u32(endView, 0, 0x06054b50); u16(endView, 8, entries.length); u16(endView, 10, entries.length); u32(endView, 12, centralSize); u32(endView, 16, offset);
    return new Blob([...local, ...central, end], { type: 'application/zip' });
  }

  async function readZip(file) {
    const bytes = new Uint8Array(await file.arrayBuffer()), view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    let end = -1;
    for (let i = bytes.length - 22; i >= Math.max(0, bytes.length - 65557); i--) if (view.getUint32(i, true) === 0x06054b50) { end = i; break; }
    if (end < 0) throw new Error('공유 파일의 압축 형식을 확인해 주세요.');
    const count = view.getUint16(end + 10, true); let cursor = view.getUint32(end + 16, true); const result = new Map();
    for (let i = 0; i < count; i++) {
      if (view.getUint32(cursor, true) !== 0x02014b50) throw new Error('공유 파일 목록을 읽지 못했습니다.');
      const method = view.getUint16(cursor + 10, true), crc = view.getUint32(cursor + 16, true), size = view.getUint32(cursor + 24, true), nameLength = view.getUint16(cursor + 28, true), extraLength = view.getUint16(cursor + 30, true), commentLength = view.getUint16(cursor + 32, true), localOffset = view.getUint32(cursor + 42, true);
      if (method !== 0 || size > 300 * 1024 * 1024) throw new Error('지원하지 않는 압축 방식이거나 파일이 너무 큽니다. 활동일지 앱에서 만든 공유 파일을 선택해 주세요.');
      const name = decoder.decode(bytes.subarray(cursor + 46, cursor + 46 + nameLength));
      if (view.getUint32(localOffset, true) !== 0x04034b50) throw new Error('공유 파일 내부 자료를 읽지 못했습니다.');
      const localNameLength = view.getUint16(localOffset + 26, true), localExtraLength = view.getUint16(localOffset + 28, true), start = localOffset + 30 + localNameLength + localExtraLength;
      const data = bytes.slice(start, start + size);
      if (crc32(data) !== crc) throw new Error('파일이 손상되었거나 전송 중 일부가 누락됐습니다.');
      result.set(name, data); cursor += 46 + nameLength + extraLength + commentLength;
    }
    return result;
  }

  function openDb() {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, 1);
      request.onupgradeneeded = () => { if (!request.result.objectStoreNames.contains(DB_STORE)) request.result.createObjectStore(DB_STORE); };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error || new Error('사진 저장 공간을 열지 못했습니다.'));
    });
  }
  async function getAsset(id) {
    const db = await openDb();
    return new Promise((resolve, reject) => { const tx = db.transaction(DB_STORE, 'readonly'), request = tx.objectStore(DB_STORE).get(id); request.onsuccess = () => resolve(request.result || null); request.onerror = () => reject(request.error); tx.oncomplete = () => db.close(); });
  }
  async function writeImportAssets(files, remove = false) {
    if (!files.size) return;
    const db = await openDb();
    try {
      await new Promise((resolve, reject) => {
        const tx = db.transaction(DB_STORE, 'readwrite'), store = tx.objectStore(DB_STORE);
        tx.oncomplete = resolve;
        tx.onabort = () => reject(tx.error || new Error('첨부 파일을 저장하지 못했어요.'));
        for (const [id, blob] of files) {
          if (remove) store.delete(id);
          else store.add(blob, id);
        }
      });
    } finally { db.close(); }
  }
  function savedProjects() {
    const items = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i); if (!key || !key.startsWith(PREFIX)) continue;
      try { const project = JSON.parse(localStorage.getItem(key)); if (project && /^20\d{2}-\d{2}$/.test(project.month) && Array.isArray(project.records) && Array.isArray(project.assets)) items.push({ key, project }); } catch {}
    }
    return items.sort((a, b) => b.project.month.localeCompare(a.project.month) || (a.project.name || '').localeCompare(b.project.name || '', 'ko'));
  }
  function operationsFor(month) {
    return {
      rows: localStorage.getItem(`${PREFIX}operations:${month}`),
      details: localStorage.getItem(`${PREFIX}operations-details:${month}`),
      groups: localStorage.getItem(`${PREFIX}centers`)
    };
  }
  function setStatus(message, isError = false) {
    const status = document.querySelector('#share-work-status'); if (!status) return;
    status.textContent = message; status.dataset.error = isError ? 'true' : 'false';
  }
  function makeFilename(project) {
    const safeName = (project.name || '이름미입력').replace(/[\\/:*?"<>|\s]+/g, '_');
    return `${project.month}_${safeName}_작업공유.vjournal`;
  }
  async function buildProjectArchive(project) {
    const storedProject = { ...project, assets: project.assets.map(({ url, ...asset }) => ({ ...asset })) };
    const manifest = { format: FORMAT, version: 1, createdAt: new Date().toISOString(), project: storedProject, operations: operationsFor(project.month) };
    const entries = [['work.json', encoder.encode(JSON.stringify(manifest))]];
    for (const asset of project.assets) {
      const blob = await getAsset(asset.id); if (!blob) throw new Error(`첨부 파일을 찾을 수 없습니다: ${asset.name}`);
      const file = `assets/${asset.id}`; const metadata = storedProject.assets.find(item => item.id === asset.id); metadata.file = file; entries.push([file, new Uint8Array(await blob.arrayBuffer())]);
    }
    return makeZip(entries);
  }
  async function exportProject(project) {
    const zip = await buildProjectArchive(project);
    const output = new Blob([zip], { type: 'application/octet-stream' });
    const url = URL.createObjectURL(output), anchor = document.createElement('a');
    anchor.href = url; anchor.download = makeFilename(project); anchor.style.display = 'none';
    document.body.append(anchor); anchor.click(); anchor.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
    setStatus('공유 파일을 다운로드했습니다. 다운로드한 파일을 카카오톡·이메일·USB 등으로 전달한 뒤, 다른 컴퓨터에서 “받은 작업 파일 가져오기”를 눌러 불러오세요.');
  }
  function validateManifest(manifest) {
    if (!manifest || manifest.format !== FORMAT || manifest.version !== 1 || !manifest.project || !/^20\d{2}-(0[1-9]|1[0-2])$/.test(manifest.project.month) || !Array.isArray(manifest.project.records) || !Array.isArray(manifest.project.assets)) throw new Error('활동일지 앱에서 만든 작업 공유 파일이 아닙니다.');
  }
  // Android file sharing accepts plain text. Encode the actual backup in bounded chunks.
  const textHeader = 'VOLUNTEER-JOURNAL/1\n';
  const chunkSize = 48 * 1024;
  async function mobileBackup(archive, filename) {
    const parts = [textHeader];
    for (let offset = 0; offset < archive.size; offset += chunkSize) {
      const bytes = new Uint8Array(await archive.slice(offset, offset + chunkSize).arrayBuffer());
      parts.push(btoa(String.fromCharCode(...bytes)), '\n');
    }
    return new File(parts, filename + '.txt', { type: 'text/plain' });
  }
  // Android Chrome only shares known file types. A PDF is allowed and KakaoTalk sends it as a file,
  // so the work archive travels as an attachment inside a small valid PDF.
  const PDF_MARK = '%VJOURNAL ';
  function pdfBackup(archive, filename) {
    const name = filename.replace(/\.vjournal$/i, '') + '.pdf';
    const pad = n => String(n).padStart(10, '0');
    const text = 'BT /F1 16 Tf 60 780 Td (Volunteer journal work file) Tj 0 -28 Td /F1 11 Tf (Open this PDF with the journal app: share > import received work file.) Tj ET';
    const head = '%PDF-1.4\n' + PDF_MARK + pad(0) + ' ' + pad(0) + '\n';
    const objects = [
      '<</Type/Catalog/Pages 2 0 R/Names<</EmbeddedFiles<</Names[(work.vjournal) 6 0 R]>>>>>>',
      '<</Type/Pages/Kids[3 0 R]/Count 1>>',
      '<</Type/Page/Parent 2 0 R/MediaBox[0 0 595 842]/Resources<</Font<</F1 4 0 R>>>>/Contents 5 0 R>>',
      '<</Type/Font/Subtype/Type1/BaseFont/Helvetica>>',
      `<</Length ${text.length}>>stream\n${text}\nendstream`,
      '<</Type/Filespec/F(work.vjournal)/EF<</F 7 0 R>>>>'
    ];
    let size = head.length; const offsets = [], parts = [];
    objects.forEach((body, index) => { const chunk = `${index + 1} 0 obj\n${body}\nendobj\n`; offsets.push(size); parts.push(chunk); size += chunk.length; });
    const embedHead = `7 0 obj\n<</Type/EmbeddedFile/Subtype/application#2Fzip/Length ${archive.size}>>stream\n`;
    offsets.push(size);
    const dataStart = size + embedHead.length;
    size = dataStart + archive.size;
    const embedTail = '\nendstream\nendobj\n';
    size += embedTail.length;
    const xref = 'xref\n0 8\n0000000000 65535 f \n' + offsets.map(offset => pad(offset) + ' 00000 n \n').join('') + `trailer\n<</Size 8/Root 1 0 R>>\nstartxref\n${size}\n%%EOF\n`;
    const header = '%PDF-1.4\n' + PDF_MARK + pad(dataStart) + ' ' + pad(archive.size) + '\n';
    return new File([header, ...parts, embedHead, archive, embedTail, xref], name, { type: 'application/pdf' });
  }
  async function unwrapPdf(file) {
    const start = await file.slice(0, 64).text();
    const match = /^%PDF-1\.4\n%VJOURNAL (\d{10}) (\d{10})\n/.exec(start);
    if (!match) { if (start.startsWith('%PDF')) throw new Error('활동일지 앱에서 만든 작업 PDF가 아닙니다.'); return file; }
    return file.slice(Number(match[1]), Number(match[1]) + Number(match[2]));
  }
  async function androidAttachment(archive, filename) {
    const pdf = pdfBackup(archive, filename);
    if (canSendFile(pdf)) return pdf;
    const text = await mobileBackup(archive, filename);
    return canSendFile(text) ? text : pdf;
  }
  async function unwrapBackup(file) {
    file = await unwrapPdf(file);
    if (await file.slice(0, textHeader.length).text() !== textHeader) return file;
    const parts = [];
    const lineSize = chunkSize / 3 * 4 + 1;
    for (let offset = textHeader.length; offset < file.size; offset += lineSize) {
      const line = await file.slice(offset, offset + lineSize).text();
      parts.push(Uint8Array.from(atob(line.trim()), character => character.charCodeAt(0)));
    }
    return new Blob(parts);
  }
  function datedAttachment(asset) {
    return asset.kind === 'photo' || asset.kind === 'source-signature';
  }

  function checkUnsavedJournal() {
    const save = [...document.querySelectorAll('.primary-actions button')].find(button => button.textContent.trim() === '작업 저장');
    if (save) throw new Error('작성 중인 일지가 있어요. 이 창을 닫고 ‘작업 저장’을 누른 다음 가져와 주세요.');
  }

  function importDates(project) {
    const dates = new Set();
    const lastDay = new Date(Number(project.month.slice(0, 4)), Number(project.month.slice(5)), 0).getDate();
    function valid(date) {
      return typeof date === 'string' && date.startsWith(project.month + '-') &&
        /^\d{4}-\d{2}-(0[1-9]|[12]\d|3[01])$/.test(date) && Number(date.slice(8)) <= lastDay;
    }
    for (const record of project.records) {
      if (!valid(record?.date) || dates.has(record.date)) throw new Error('작업 파일의 활동일자가 겹치거나 올바르지 않아요.');
      dates.add(record.date);
    }
    for (const [date, mark] of Object.entries(project.journalOrigins || {})) {
      if (valid(date) && (mark === "self" || mark === "received")) dates.add(date);
    }
    for (const asset of project.assets) {
      if (datedAttachment(asset) && valid(asset.date)) dates.add(asset.date);
    }
    return dates;
  }

  function chooseImportItems({heading, caption, description, items, unit, selectLabel, initialAll = false}) {
    const dialog = document.createElement('dialog');
    dialog.className = 'work-import-picker';
    dialog.setAttribute('aria-labelledby', 'work-import-heading');
    dialog.innerHTML = `<form method="dialog"><header><h2 id="work-import-heading"></h2><strong></strong><p></p></header>
      <div class="work-import-select"><button type="button" data-select></button></div>
      <div class="work-import-days"></div><footer><button type="button" data-cancel>취소</button>
      <button type="submit"></button></footer></form>`;
    dialog.querySelector('h2').textContent = heading;
    dialog.querySelector('strong').textContent = caption;
    dialog.querySelector('p').textContent = description;
    const list = dialog.querySelector('.work-import-days'), all = dialog.querySelector('[data-select]');
    const apply = dialog.querySelector('[type=submit]');
    const boxes = items.map(({label, note}) => {
      const row = document.createElement('label'), check = document.createElement('input');
      check.type = 'checkbox';
      check.checked = initialAll;
      row.append(check, label);
      if (note) {
        const badge = document.createElement('small');
        badge.textContent = note;
        row.append(badge);
      }
      list.append(row);
      return check;
    });
    function update() {
      const n = boxes.filter(box => box.checked).length;
      all.textContent = n === boxes.length ? selectLabel + ' 해제' : selectLabel;
      all.disabled = !boxes.length;
      apply.disabled = !n;
      apply.textContent = n ? `선택한 ${n}${unit} 가져오기` : (unit === '일' ? '선택한 날짜만 가져오기' : '선택한 파일 가져오기');
    }
    all.onclick = () => {
      const checked = boxes.some(box => !box.checked);
      for (const box of boxes) box.checked = checked;
      update();
    };
    list.onchange = update;
    update();
    dialog.querySelector('[data-cancel]').onclick = () => dialog.close();
    dialog.querySelector('form').onsubmit = event => {
      event.preventDefault();
      if (!apply.disabled) dialog.close('apply');
    };
    dialog.onkeydown = event => { if (event.key === 'Escape') event.stopPropagation(); };
    document.body.append(dialog);
    return new Promise(resolve => {
      dialog.onclose = () => {
        dialog.remove();
        resolve(dialog.returnValue === 'apply' ? items.filter((_, index) => boxes[index].checked).map(item => item.value) : null);
      };
      dialog.showModal();
    });
  }

  async function chooseImportDates(project, existingDates, dates, filename) {
    const values = await chooseImportItems({
      heading: '가져올 날짜 선택', caption: `${project.month} · ${project.name || '이름 미입력'} · ${filename}`,
      description: '기존 날짜는 덮어쓰고 새 날짜는 추가해요. 고르지 않은 날의 일지와 사진, 이달 전체 서명과 운영현황은 그대로 남아요.',
      items: [...dates].sort().map(date => ({value: date, label: `${Number(date.slice(5, 7))}월 ${Number(date.slice(8))}일`, note: existingDates.has(date) ? '기존 날짜' : '새 날짜'})),
      unit: '일', selectLabel: '날짜 전체 선택'
    });
    return values && new Set(values);
  }

  async function isFolderWorkFile(file) {
    if (/\.vjournal$/i.test(file.name)) return true;
    if (!/\.(pdf|txt|zip)$/i.test(file.name)) return false;
    const bytes = new Uint8Array(await file.slice(0, 64).arrayBuffer());
    const prefix = decoder.decode(bytes);
    if (prefix.startsWith('%PDF-1.4\n' + PDF_MARK) || prefix.startsWith(textHeader)) return true;
    // The app stores work.json as the first uncompressed ZIP entry.
    return bytes[0] === 0x50 && bytes[1] === 0x4b && bytes[2] === 3 && bytes[3] === 4 &&
      bytes[26] === 9 && bytes[27] === 0 && decoder.decode(bytes.subarray(30, 39)) === 'work.json';
  }

  async function importProject(file, batch = false) {
    checkUnsavedJournal();
    const entries = await readZip(await unwrapBackup(file)), raw = entries.get('work.json'); if (!raw) throw new Error('작업 정보가 들어 있지 않습니다.');
    const manifest = JSON.parse(decoder.decode(raw)); validateManifest(manifest);
    let project = manifest.project;
    let name = (project.name || '').trim();
    if (!name) {
      const {chooseJournalImportOwner} = await import('./assets/journal-import-owner.js');
      const names = savedProjects().filter(item => item.project.month === project.month).map(item => item.project.name || '');
      name = await chooseJournalImportOwner(project.month, file.name, names);
      if (!name) return false;
      checkUnsavedJournal();
      project = {...project, name, records:project.records.map(record =>
        record.name?.trim() ? record : {...record,name})};
    }
    const key = `${PREFIX}${project.month}|${encodeURIComponent(name)}`;
    const projects = savedProjects();
    const matchesOwner = item => item.project.month === project.month && (item.project.name || '').trim() === name;
    const target = projects.find(item => item.key === key && matchesOwner(item)) || projects.find(matchesOwner);
    const storageKey = target?.key || key, original = localStorage.getItem(storageKey);
    if (original !== null && !target) throw new Error('기존 일지를 확인할 수 없어 가져오기를 멈췄어요.');
    const dates = importDates(project);
    if (target && !dates.size) throw new Error('이 작업 파일에는 가져올 날짜가 없어요.');
    let selected = null;
    if (target) {
      const existingDates = new Set([...target.project.records.map(r => r.date), ...target.project.assets.filter(datedAttachment).map(a => a.date), ...Object.keys(target.project.journalOrigins || {})]);
      selected = batch && [...dates].every(date => !existingDates.has(date)) ? dates :
        await chooseImportDates(project, existingDates, dates, file.name);
    }
    if (target && !selected) return false;
    const records = project.records.filter(record => !selected || selected.has(record.date));
    const attachments = project.assets.filter(asset => !selected || datedAttachment(asset) && selected.has(asset.date));
    const dependencies = new Set([...records, ...attachments].map(item => item.sourceId).filter(Boolean));
    if (selected) attachments.push(...project.assets.filter(asset => asset.kind === 'source' && dependencies.has(asset.id)));
    const files = new Map(), idMap = new Map(), imported = [];
    const common = selected && project.assets.find(asset => asset.kind === 'signature');
    const signatureDates = common ? records.filter(record => !record.signatureDeleted && !common.excludedDates?.includes(record.date) &&
      (common.applyToAllDates || !attachments.some(asset => asset.kind === 'source-signature' && asset.date === record.date))).map(record => record.date) : [];
    if (signatureDates.length) attachments.push(common);
    for (const asset of attachments) {
      if (!asset || typeof asset.id !== 'string' || !asset.id || idMap.has(asset.id)) throw new Error('첨부 파일 정보가 올바르지 않습니다.');
      const filePath = typeof asset.file === 'string' && asset.file.startsWith('assets/') ? asset.file : `assets/${asset.id}`;
      const data = entries.get(filePath) || entries.get(`assets/${asset.id}`); if (!data) throw new Error(`공유 파일에 첨부 자료가 없습니다: ${asset.name || asset.id}`);
      const blob = new Blob([data], {type: asset.type || 'application/octet-stream'});
      if (selected && asset.kind === 'source') {
        const prior = target.project.assets.find(item => item.kind === 'source' && (item.id === asset.id || item.importedSourceId === asset.id));
        const previous = prior && await getAsset(prior.id);
        if (previous && previous.size === data.length && new Uint8Array(await previous.arrayBuffer()).every((b, i) => b === data[i])) {
          idMap.set(asset.id, prior.id);
          continue;
        }
      }
      const newId = crypto.randomUUID();
      idMap.set(asset.id, newId);
      const metadata = {...asset, id: newId, url: ''};
      delete metadata.file;
      if (asset.kind === 'source') metadata.importedSourceId = asset.id;
      if (asset === common) {
        for (const date of signatureDates) {
          const id = crypto.randomUUID();
          imported.unshift({...metadata, id, date, kind: 'source-signature', applyToAllDates: false});
          files.set(id, blob);
        }
      } else {
        imported.push(metadata);
        files.set(newId, blob);
      }
    }
    function linkSource(item) {
      if (!item.sourceId) return item;
      return {...item, sourceId: idMap.get(item.sourceId) || ''};
    }
    const mergedRecords = records.map(linkSource), mergedAssets = imported.map(linkSource);
    let result = {...project, records: mergedRecords, assets: mergedAssets};
    if (selected) {
      const existing = target.project;
      const recordDates = new Set(records.map(record => record.date));
      const kindsOnDate = new Set(mergedAssets.map(asset => asset.date + '/' + asset.kind));
      const journalOrigins = { ...existing.journalOrigins };
      for (const date of selected) {
        const mark = project.journalOrigins?.[date];
        if (mark === "self" || mark === "received") journalOrigins[date] = mark;
      }
      result = {...existing, journalOrigins,
        records: [...existing.records.filter(record => !recordDates.has(record.date)), ...mergedRecords].sort((a, b) => a.date.localeCompare(b.date)),
        assets: [...existing.assets.filter(asset => !(datedAttachment(asset) && selected.has(asset.date) &&
          (recordDates.has(asset.date) || kindsOnDate.has(asset.date + '/' + asset.kind)))), ...mergedAssets]};
    }
    await writeImportAssets(files);
    try {
      checkUnsavedJournal();
      if (localStorage.getItem(storageKey) !== original || (key !== storageKey && localStorage.getItem(key) !== null)) throw new Error('날짜를 고르는 동안 기존 일지가 바뀌었어요. 작업 파일을 다시 선택해 주세요.');
      localStorage.setItem(storageKey, JSON.stringify(result));
    } catch (error) {
      await writeImportAssets(files, true);
      throw error;
    }
    if (selected) return {month: result.month, name: result.name || '', importedDays: selected.size};
    const operations = manifest.operations || {};
    for (const [field, storageKey] of [['rows', `${PREFIX}operations:${project.month}`], ['details', `${PREFIX}operations-details:${project.month}`], ['groups', `${PREFIX}centers`]]) {
      if (batch && localStorage.getItem(storageKey) !== null) continue;
      if (operations[field] != null) localStorage.setItem(storageKey, operations[field]);
      else if (!batch) localStorage.removeItem(storageKey);
    }
    const monthKey = `${PREFIX}operations:months`;
    try { const months = JSON.parse(localStorage.getItem(monthKey) || '[]'); if (Array.isArray(months) && !months.includes(project.month)) localStorage.setItem(monthKey, JSON.stringify([...months, project.month].sort((a, b) => b.localeCompare(a)))); } catch { localStorage.setItem(monthKey, JSON.stringify([project.month])); }
    return { month: project.month, name: project.name || "" };
  }

  function canSendFile(file) {
    if (typeof navigator.share !== 'function') return false;
    // Some Android browsers implement share without the optional capability probe.
    return typeof navigator.canShare !== 'function' || navigator.canShare({ files: [file] });
  }

  function downloadFile(file) {
    const url = URL.createObjectURL(file);
    const link = document.createElement('a');
    link.href = url;
    link.download = file.name;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
  }

  function chromeFileShareUrl() {
    const page = new URL('./android-share.html', location.href);
    return 'intent://' + page.host + page.pathname +
      '#Intent;scheme=' + page.protocol.slice(0, -1) + ';package=com.android.chrome;end';
  }

  // This page works across browser storage boundaries using the local file the user picks.
  function installFileReceiver() {
    const input = document.querySelector('#downloaded-journal');
    if (!input) return false;
    if (/Android/i.test(navigator.userAgent)) input.removeAttribute('accept');
    const send = document.querySelector('#send-downloaded-journal');
    const keep = document.querySelector('#keep-downloaded-journal');
    const status = document.querySelector('#downloaded-status');
    let prepared = null;
    input.onchange = async () => {
      const file = input.files[0];
      prepared = null;
      keep.hidden = true;
      send.disabled = true;
      status.textContent = '';
      if (!file) return;
      try {
        const archive = await unwrapBackup(file);
        const entries = await readZip(archive);
        const raw = entries.get('work.json');
        if (!raw) throw Error('활동일지 작업 파일을 선택해 주세요.');
        const manifest = JSON.parse(decoder.decode(raw));
        validateManifest(manifest);
        const original = new File([archive], makeFilename(manifest.project), { type: 'application/octet-stream' });
        // Prefer a supported text attachment in Chrome, including for older binary downloads.
        const attachment = await androidAttachment(original, original.name);
        if (input.files[0] !== file) return;
        keep.hidden = false;
        if (!canSendFile(attachment)) throw Error('이 브라우저는 파일 공유를 지원하지 않아요. 휴대폰의 내 파일에서 다운로드한 파일을 길게 누르고 공유를 선택해 주세요.');
        prepared = attachment;
        send.disabled = false;
        status.textContent = attachment.name;
      } catch (error) {
        if (input.files[0] === file) status.textContent = error.message || '파일을 읽지 못했어요.';
      }
    };
    keep.onclick = async () => {
      const source = input.files[0];
      if (!source) return;
      keep.disabled = true;
      input.disabled = true;
      try {
        if (await importProject(source)) location.replace('./index.html?launch=journal');
      } catch (error) {
        status.textContent = error.message || '작업 파일을 가져오지 못했어요.';
      } finally {
        input.disabled = false;
        keep.disabled = false;
      }
    };
    send.onclick = async () => {
      if (!prepared) return;
      send.disabled = true;
      try {
        await navigator.share({ files: [prepared] });
        status.textContent = '공유 창을 닫았어요.';
      } catch (error) {
        status.textContent = error.name === 'AbortError' ? '공유가 취소됐어요.' : `휴대폰에서 파일 공유를 허용하지 않았어요(${prepared.size > 50 * 1024 * 1024 ? '파일이 50MB를 넘음' : error.name}). 내 파일 → 다운로드에서 파일을 길게 누르고 공유를 선택해 주세요.`;
      } finally { send.disabled = !prepared; }
    };
    return true;
  }

  function install() {
    if (document.querySelector('#share-work-tools')) return;
    const header = document.querySelector('.topbar'), privateLabel = header?.querySelector('.private-label'); if (!header || !privateLabel) return;
    if (!document.querySelector('#share-work-style')) {
      const style = document.createElement('style'); style.id = 'share-work-style'; style.textContent = `.share-work-tools{display:flex;align-items:center}.share-work-button,.share-work-primary,.share-work-secondary{border:1px solid #cbd5e1;border-radius:8px;background:#fff;color:#172033;padding:9px 13px;font:600 13px inherit;cursor:pointer}.share-work-button:hover,.share-work-secondary:hover{background:#f1f5f9}.share-work-backdrop[hidden]{display:none}.share-work-backdrop{position:fixed;z-index:10000;inset:0;background:#10182899;display:grid;place-items:center;padding:18px}.share-work-card{position:relative;box-sizing:border-box;width:min(560px,100%);max-height:90vh;overflow:auto;border-radius:16px;background:#fff;padding:28px;box-shadow:0 20px 70px #0003;color:#172033;font:14px/1.55 system-ui,sans-serif}.share-work-card h2{font-size:22px;margin:4px 0 10px}.share-work-card>p{color:#475569}.share-work-close{position:absolute;right:14px;top:10px;border:0;background:transparent;font-size:28px;color:#64748b;cursor:pointer}.share-work-label{display:grid;gap:8px;margin:20px 0 14px;font-weight:600}.share-work-label select{min-width:0;padding:10px;border:1px solid #cbd5e1;border-radius:8px;background:#fff}.share-work-actions{display:flex;flex-wrap:wrap;gap:10px}.share-work-primary{background:#1d4ed8;border-color:#1d4ed8;color:#fff}.share-work-primary:disabled{opacity:.6}.share-work-primary[hidden]{display:none}.share-work-secondary{display:inline-flex;align-items:center}.share-work-card #share-work-status{min-height:22px;margin:16px 0 0;color:#166534}.share-work-card #share-work-status[data-error=true]{color:#b91c1c}@media(max-width:760px){.topbar{flex-wrap:wrap}.share-work-tools{order:3;width:100%}.share-work-button{width:100%}.share-work-card{padding:24px 18px}.share-work-actions{display:grid}.share-work-primary,.share-work-secondary{justify-content:center;min-height:42px}}`; document.head.append(style);
    }
    const tools = document.createElement('div'); tools.id = 'share-work-tools'; tools.className = 'share-work-tools';
    const open = document.createElement('button'); open.type = 'button'; open.className = 'share-work-button'; open.textContent = '작업 공유·가져오기'; open.setAttribute('aria-haspopup', 'dialog');
    tools.append(open); header.insertBefore(tools, privateLabel);
    const modal = document.createElement('section'); modal.id = 'share-work-dialog'; modal.className = 'share-work-backdrop'; modal.hidden = true; modal.setAttribute('role', 'dialog'); modal.setAttribute('aria-modal', 'true'); modal.setAttribute('aria-labelledby', 'share-work-title');
    modal.innerHTML = `<div class="share-work-card"><button type="button" class="share-work-close" aria-label="닫기">×</button><p class="eyebrow">작업 파일 공유</p><h2 id="share-work-title">사진과 운영현황까지 한 파일로</h2><p>저장한 월별 활동일지, 원본 PDF·한글파일, 날짜별 사진과 서명, 해당 월의 거점운영현황을 묶습니다. 받은 사람은 이 파일을 불러와 계속 편집한 다음 한글파일·엑셀·PDF로 저장할 수 있습니다.</p><div class="share-work-pickers"><label class="share-work-label">월 선택<select id="share-work-month"></select></label><label class="share-work-label">이름 선택<select id="share-work-project"></select></label></div><div class="share-work-actions"><button type="button" id="share-work-kakao" class="share-work-primary">카카오톡으로 보내기</button><button type="button" id="share-work-export" class="share-work-primary">파일 다운로드</button><label for="share-work-file" class="share-work-secondary">받은 작업 파일 가져오기</label><input id="share-work-file" type="file" multiple accept=".vjournal,.pdf,.zip,.txt,text/plain,application/pdf,application/zip" hidden><button type="button" class="share-work-secondary" id="share-work-folder-button">폴더에서 파일 전체 선택</button><input id="share-work-folder" type="file" webkitdirectory multiple hidden><button type="button" id="share-work-apply" class="share-work-primary" hidden>확인</button></div><p id="share-work-status" role="status" aria-live="polite"></p></div>`;
    document.body.append(modal);
    const monthSelect = modal.querySelector('#share-work-month');
    const select = modal.querySelector('#share-work-project');
    const shareButton = modal.querySelector('#share-work-kakao');
    const downloadButton = modal.querySelector('#share-work-export');
    const android = /Android/i.test(navigator.userAgent);
    // Android maps accept extensions to MIME types; unknown ".vjournal" files would be greyed out.
    if (android) modal.querySelector('#share-work-file').removeAttribute('accept');
    if (android) downloadButton.textContent = '파일 다운로드 후 카카오톡 공유';
    const chromeLink = document.createElement('a');
    chromeLink.className = 'share-work-secondary';
    chromeLink.textContent = 'Chrome에서 다운로드한 파일 공유';
    chromeLink.href = chromeFileShareUrl();
    chromeLink.style.display = 'none';
    downloadButton.after(chromeLink);
    let needsChrome = false;
    function offerChrome() {
      needsChrome = true;
      chromeLink.style.display = '';
      shareButton.hidden = true;
      downloadButton.textContent = '작업 파일 저장';
      setStatus('이 화면에서는 파일을 직접 보낼 수 없어요. 이미 저장했다면 Chrome에서 다운로드한 파일 공유를 눌러 주세요.');
    }
    let preparedShare = null;
    let generation = 0;
    function resetShare() {
      generation++;
      needsChrome = false;
      chromeLink.style.display = 'none';
      shareButton.hidden = false;
      if (android) downloadButton.textContent = '파일 다운로드 후 카카오톡 공유';
      preparedShare = null;
      downloadButton.disabled = true;
      shareButton.textContent = '카카오톡으로 보내기';
      shareButton.disabled = true;
    }
    async function prepareShare() {
      resetShare();
      const current = generation;
      const key = select.value;
      const saved = key && localStorage.getItem(key);
      if (!saved) { setStatus(''); return; }
      if (!android) downloadButton.disabled = false;
      shareButton.textContent = '파일 준비 중';
      setStatus('');
      try {
        const project = JSON.parse(saved);
        const archive = await buildProjectArchive(project);
        const filename = makeFilename(project);
        const file = android
          ? await androidAttachment(archive, filename)
          : new File([archive], filename, { type: 'application/octet-stream' });
        if (current !== generation) return;
        preparedShare = file;
        if (android && !canSendFile(file)) offerChrome();
        if (android) downloadButton.disabled = false;
        shareButton.disabled = false;
      } catch (error) {
        if (current === generation) setStatus(error.message || '파일을 준비하지 못했어요.', true);
      } finally {
        if (current === generation) shareButton.textContent = '카카오톡으로 보내기';
      }
    }
    select.addEventListener('change', prepareShare);
    async function sharePreparedFile() {
      const file = preparedShare;
      if (!file) return;
      if (!canSendFile(file)) {
        if (android) { offerChrome(); return; }
        setStatus('이 화면에서는 파일 공유를 열 수 없어요.', true);
        return;
      }
      shareButton.disabled = true;
      if (android) downloadButton.disabled = true;
      try {
        await navigator.share({ files: [file] });
        if (file === preparedShare) setStatus('받는 분은 받은 작업 파일 가져오기에서 이 파일을 선택해 주세요.');
      } catch (error) {
        if (file === preparedShare && android && error.name !== 'AbortError') { offerChrome(); return; }
        if (file === preparedShare) setStatus(error.name === 'AbortError' ? '공유가 취소됐어요.' : '휴대폰에서 파일 공유를 열지 못했어요.', error.name !== 'AbortError');
      } finally {
        if (file === preparedShare) {
          shareButton.disabled = false;
          if (android) downloadButton.disabled = false;
        }
      }
    }
    shareButton.addEventListener('click', sharePreparedFile);
    const applyImported = modal.querySelector('#share-work-apply');
    function fillNames(items, selectedKey = '') {
      const month = monthSelect.value;
      select.replaceChildren(new Option(month ? '이름을 선택하세요' : '먼저 월을 선택하세요',''));
      const people = items.filter(item => item.project.month === month);
      for (const {key,project} of people) {
        select.add(new Option(`${project.name || '활동가 이름 미입력'} · 사진·파일 ${project.assets.length}개`,key));
      }
      if (people.some(item => item.key === selectedKey)) select.value = selectedKey;
      select.disabled = !people.length;
    }
    function refresh() {
      const month = monthSelect.value, key = select.value, items = savedProjects();
      const months = [...new Set(items.map(item => item.project.month))];
      monthSelect.replaceChildren(new Option(months.length ? '월을 선택하세요' : '저장한 작업이 없습니다',''));
      for (const value of months) monthSelect.add(new Option(value,value));
      if (months.includes(month)) monthSelect.value = month;
      monthSelect.disabled = !months.length;
      fillNames(items,key);
    }
    monthSelect.addEventListener('change',() => { fillNames(savedProjects()); prepareShare(); });
    let importing = false;
    const close = () => { if (!importing) { modal.hidden = true; resetShare(); } };
    open.addEventListener('click', () => { refresh(); modal.hidden = false; prepareShare(); modal.querySelector('.share-work-close').focus(); });
    modal.querySelector('.share-work-close').addEventListener('click', close);
    applyImported.addEventListener('click', () => { applyImported.hidden = true; close(); });
    modal.addEventListener('click', event => { if (event.target === modal) close(); });
    window.addEventListener('keydown', event => { if (event.key === 'Escape' && !modal.hidden) close(); });
    downloadButton.addEventListener('click', async () => {
      if (android) {
        const file = preparedShare;
        if (!file) return;
        downloadFile(file);
        if (needsChrome) setStatus('다운로드한 파일을 Chrome에서 선택해 주세요.');
        else await sharePreparedFile();
        return;
      }
      const item = savedProjects().find(entry => entry.key === select.value); if (!item) { setStatus('먼저 월별 작업의 저장 버튼을 눌러 주세요.', true); return; }
      const button = modal.querySelector('#share-work-export'); button.disabled = true;
      try { await exportProject(item.project); } catch (error) { setStatus(error.message || '공유 파일을 만들지 못했습니다.', true); } finally { button.disabled = !select.value; }
    });
    const fileInput = modal.querySelector('#share-work-file'), folderInput = modal.querySelector('#share-work-folder');
    const folderButton = modal.querySelector('#share-work-folder-button');
    if ('webkitdirectory' in folderInput) folderButton.onclick = () => folderInput.click();
    else folderButton.remove();
    async function receiveFiles(event) {
      const input = event.currentTarget, folder = input === folderInput;
      let files = Array.from(input.files);
      if (!files.length || importing) return;
      importing = true;
      fileInput.disabled = folderInput.disabled = folderButton.disabled = true;
      applyImported.hidden = true;
      try {
        checkUnsavedJournal();
        if (folder) {
          const matches = [];
          for (const file of files) if (await isFolderWorkFile(file)) matches.push(file);
          files = matches;
          if (!files.length) throw new Error('이 폴더에 활동일지 작업 파일이 없어요.');
        }
        const batch = folder || files.length > 1;
        if (batch) {
          files = await chooseImportItems({
            heading: '가져올 파일 선택', caption: `작업 파일 ${files.length}개`,
            description: '가져올 작업 파일을 고르세요. 기존 날짜와 겹치면 덮어쓸 날짜를 따로 선택할 수 있어요.',
            items: files.map(file => ({value: file, label: file.webkitRelativePath || file.name})),
            unit: '개', selectLabel: '파일 전체 선택', initialAll: folder
          });
          if (!files) return;
        }
        const errors = [];
        let lastImported = null, importedCount = 0, skipped = 0;
        for (const file of files) {
          try {
            setStatus(`가져오는 중 · ${file.name}`);
            const imported = await importProject(file, batch);
            if (imported) { lastImported = imported; importedCount++; }
            else skipped++;
          } catch (error) {
            errors.push(file.name + ' · ' + (error.message || '파일을 가져오지 못했어요.'));
          }
        }
        if (lastImported) {
          applyImported.hidden = false;
          window.dispatchEvent(new CustomEvent('volunteer-journal:imported', {detail: lastImported}));
          refresh();
          prepareShare();
        }
        const result = batch ? `파일 ${importedCount}개 가져옴${skipped ? ' · ' + skipped + '개 건너뜀' : ''}` :
          lastImported?.importedDays ? `선택한 ${lastImported.importedDays}일을 가져왔어요.` : lastImported ? '작업과 사진을 가져왔습니다.' : '';
        setStatus([result, ...errors].filter(Boolean).join(' / '), !!errors.length);
      } catch (error) { setStatus(error.message || '공유 파일을 가져오지 못했습니다.', true); }
      finally {
        input.value = '';
        importing = false;
        fileInput.disabled = folderInput.disabled = folderButton.disabled = false;
      }
    }
    fileInput.addEventListener('change', receiveFiles);
    folderInput.addEventListener('change', receiveFiles);
  }
  if (installFileReceiver()) return;
  const observer = new MutationObserver(install);
  if (document.documentElement) observer.observe(document.documentElement, { childList: true, subtree: true });
  install();
})();
