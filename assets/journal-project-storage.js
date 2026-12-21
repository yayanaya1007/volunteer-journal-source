const PREFIX = 'volunteer-journal:';
const normalizeName = value => String(value || '').normalize('NFKC').trim();

// A requested person must never fall back to somebody else's month.
export function findSavedJournalProjectJson(storage, month, name) {
  const requested = normalizeName(name);
  const keys = Array.from({ length: storage.length }, (_, index) => storage.key(index))
    .filter(key => key?.startsWith(`${PREFIX}${month}|`)).sort();
  const exact = `${PREFIX}${month}|${encodeURIComponent(String(name || '').trim())}`;
  const legacy = `${PREFIX}${month}`;
  const candidates = requested ? [exact, legacy, ...keys] : [...keys.slice(-1), legacy, ...keys];
  for (const key of new Set(candidates)) {
    const raw = storage.getItem(key);
    if (!raw) continue;
    try {
      const project = JSON.parse(raw);
      if (project?.month !== month || !Array.isArray(project.records)) continue;
      if (requested && normalizeName(project.name) !== requested) continue;
      return raw;
    } catch { /* Preserve unreadable entries and continue searching. */ }
  }
  return null;
}

// Keep a daily edit even when the writer leaves before pressing the monthly save button.
// Only the changed fields are applied to an existing day in the saved copy.
export function saveDailyJournalFields(storage, project, record, fields) {
  const key = PREFIX + project.month + '|' + encodeURIComponent(project.name.trim());
  const exact = storage.getItem(key);
  const raw = exact ?? (project.name.trim()
    ? findSavedJournalProjectJson(storage, project.month, project.name)
    : storage.getItem(PREFIX + project.month));
  let saved = raw === null ? null : JSON.parse(raw);
  if (raw !== null && (!saved || !Array.isArray(saved.records))) {
    throw new Error('저장한 일지 내용을 확인해 주세요.');
  }
  if (saved && (saved.month !== project.month || normalizeName(saved.name) !== normalizeName(project.name))) {
    if (exact !== null) throw new Error('저장한 일지의 이름과 월을 확인해 주세요.');
    saved = null;
  }
  const base = saved || project;
  const records = [...base.records];
  const index = records.findIndex(item => item.date === record.date);
  if (index < 0) records.push({...record, ...fields});
  else records[index] = {...records[index], ...fields};
  const assets = [...(base.assets || [])];
  if (saved && index < 0) {
    const ids = new Set(assets.map(asset => asset.id));
    assets.push(...project.assets.filter(asset => !ids.has(asset.id) &&
      (asset.date === record.date || asset.id === record.sourceId)));
  }
  storage.setItem(key, JSON.stringify({
    ...base, lastEditedDate: record.date, records,
    assets: assets.map(asset => ({...asset, url: ''})),
  }));
  return exact === null;
}

export function savedJournalDay(project) {
  const dates = project.records.map(record => record.date).filter(date =>
    typeof date === 'string' && date.startsWith(project.month + '-')).sort();
  const date = dates.includes(project.lastEditedDate) ? project.lastEditedDate : dates[0];
  return date ? Number(date.slice(-2)) : 1;
}
