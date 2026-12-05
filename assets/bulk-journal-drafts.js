import {WholeMinuteTimeInput} from './whole-minute-time-input.js?v=20261104-start0800-v2';
import {activityGroupsForSelection, activityPhraseText} from './activity-word-groups.js?v=20261101-phrase-v1';
// Both journal editors use the same word combinations.

export function activityPlaceOptions(camp = '', town = '') {
  const area = town.trim() || camp.replace(/^논산시\s*/, '').replace(/\s*(?:거점캠프|거점)\s*$/, '').trim();
  return [...(area ? [`${area} 거점캠프`, `${area} 일원`] : []), '자원봉사센터', '시청', '면사무소', '노인회분회', '마을회관'];
}

export function setVillageHallName(value, name) {
  const selected = value.split(',').map(item => item.trim()).filter(Boolean);
  const hallName = `${name.trim()}${name.trim() ? ' ' : ''}마을회관`;
  return selected.map(item => /마을회관$/.test(item) ? hallName : item).join(', ');
}

export function applyCommonActivityPlaces(placesByDate, dates, place) {
  return { ...placesByDate, ...Object.fromEntries(dates.map(date => [date, place.trim()])) };
}

export function ActivityPlaceInput({ React, value, onChange, ...attributes }) {
  const ref = React.useRef(null);
  React.useLayoutEffect(() => {
    if (CSS.supports('field-sizing', 'content')) return;
    const field = ref.current;
    const fit = () => {
      field.style.height = 'auto';
      const border = field.offsetHeight - field.clientHeight;
      field.style.height = (field.scrollHeight + border) + 'px';
    };
    fit();
    let lastWidth = field.clientWidth;
    const observer = new ResizeObserver(() => {
      if (lastWidth === field.clientWidth) return;
      lastWidth = field.clientWidth;
      fit();
    });
    observer.observe(field);
    return () => observer.disconnect();
  }, [value]);
  return React.createElement('textarea', { ...attributes, ref, className: 'journal-place-input', rows: 1, wrap: 'soft', value, onChange });
}

// Keep raw input separate from the normalized value so spaces survive each keystroke.
function ActivityPlacePicker({ React, legend, value, onChange, options, prefix }) {
  const h = React.createElement;
  const parse = text => {
    const values = text.split(',').map(item => item.trim()).filter(Boolean);
    const hall = values.find(item => /마을회관$/.test(item));
    return { fixed: values.filter(item => options.includes(item) && item !== '마을회관'), hallEnabled: Boolean(hall), hallName: hall ? hall.replace(/\s*마을회관$/, '') : '', custom: values.filter(item => !options.includes(item) && !/마을회관$/.test(item)).join(', ') };
  };
  const [draft, setDraft] = React.useState(() => parse(value));
  const emitted = React.useRef(value);
  React.useEffect(() => {
    if (value !== emitted.current) { emitted.current = value; setDraft(parse(value)); }
  }, [value, options.join('|')]);
  const change = next => {
    setDraft(next);
    const parts = [...next.fixed, ...(next.hallEnabled ? [next.hallName.trim() ? `${next.hallName.trim()} 마을회관` : '마을회관'] : []), next.custom.trim()].filter(Boolean);
    emitted.current = parts.join(', ');
    onChange(emitted.current);
  };
  return h('fieldset', { className: 'bulk-place-picker' }, h('legend', null, legend),
    h('div', { className: 'bulk-place-options' }, ...options.map(label => h('label', { key: label }, h('input', { type: 'checkbox', 'aria-label': `${prefix}${label} 활동장소`, checked: label === '마을회관' ? draft.hallEnabled : draft.fixed.includes(label), onChange: event => change(label === '마을회관' ? { ...draft, hallEnabled: event.target.checked } : { ...draft, fixed: event.target.checked ? [...draft.fixed, label] : draft.fixed.filter(item => item !== label) }) }), label))),
    draft.hallEnabled && h('label', { className: 'bulk-field' }, h('span', null, `${prefix}마을회관 이름`), h('div', { style: { display: 'flex', alignItems: 'center', gap: '8px' } }, h(ActivityPlaceInput, { React, 'aria-label': `${prefix}마을회관 앞에 들어갈 마을 이름`, placeholder: '예: 신교리', value: draft.hallName, onChange: event => change({ ...draft, hallName: event.target.value }) }), h('span', { style: { whiteSpace: 'nowrap' } }, '마을회관'))),
    h('label', { className: 'bulk-field' }, h('span', null, `${prefix}다른 장소 직접 입력`), h(ActivityPlaceInput, { React, value: draft.custom, onChange: event => change({ ...draft, custom: event.target.value }) })),
    !prefix && h('p', { className: 'bulk-help' }, '장소를 선택하거나 직접 입력한 뒤 ‘전체 적용하기’를 누르면 현재 선택한 날짜에 적용됩니다.'));
}

export function tripPhotoStatus(record, assets = []) {
  if (!record || !(record.types?.includes('출장') || record.trips?.length)) return '';
  return assets.some(asset => asset.kind === 'photo' && asset.date === record.date && asset.url) ? 'ready' : 'missing';
}

export function makeActivitySentence({ place = '', camp = '', counterpart = '', activityGroup = '', actionResult = '', actionSelections = [], phraseText = activityPhraseText(actionSelections), useCampFallback = true }) {
  const location = place.trim() || (useCampFallback ? camp : '');
  return `${location || useCampFallback ? `${location}에서 ` : ''}${counterpart.trim() ? `${counterpart.trim()}와 ` : ''}${activityGroup ? `${activityGroup}과 함께 ` : ''}${phraseText} 활동을 진행함${actionResult.trim() ? `. ${actionResult.trim()}` : '.'}`;
}

function activityMetadata(label) {
  const types = label === '홍보·모집' ? ['홍보·모집'] : label === '수요처 발굴' ? ['수요처 발굴'] : ['상담', '말벗', '안부 묻기'].includes(label) ? ['거점상담'] : ['월례회의', '거점회의', '회의·협의'].includes(label) ? ['회의·교육'] : ['실적관리', '1365입력', '봉사자관리'].includes(label) ? ['실적관리'] : label === '출장' ? ['출장'] : ['기타'];
  const category = label === '홍보·모집' ? '홍보' : ['상담', '말벗', '안부 묻기'].includes(label) ? '상담' : label === '수요처 발굴' ? '발굴' : types.includes('회의·교육') ? '교육' : types.includes('실적관리') ? '관리' : '기타';
  return { types, category };
}

export function monthDates(month) {
  if (!/^20\d{2}-(0[1-9]|1[0-2])$/.test(month || '')) return [];
  const [year, number] = month.split('-').map(Number);
  return Array.from({ length: new Date(Date.UTC(year, number, 0)).getUTCDate() }, (_, index) => `${month}-${String(index + 1).padStart(2, '0')}`);
}

export function hasExistingWork(record) {
  if (!record) return false;
  return Boolean(record.sourceId || record.reviewed || record.declarationsTouched || record.nameConfirmationTouched || record.totalMinutes != null ||
    ['details', 'place', 'start', 'end', 'start2', 'end2', 'notes', 'activityGroup', 'counterpart', 'actionResult'].some(key => String(record[key] || '').trim()) ||
    record.types?.length || record.trips?.length || record.additionalActivityTimes?.length || record.actionSelections?.length ||
    Object.values(record.counts || {}).some(value => value !== '' && value != null));
}

export function draftPlaceForDate(options, date) {
  return String(Object.prototype.hasOwnProperty.call(options.placesByDate || {}, date) ? options.placesByDate[date] ?? '' : options.place || '').trim();
}

export function makeDraftPlan(dates, selected, options = {}) {
  const labels = [...new Set(selected)];
  const common = labels.filter(label => options.commonActivities?.includes(label));
  const actions = labels.filter(label => !common.includes(label));
  const groups = options.autoGroupActivities ? activityGroupsForSelection(actions) : actions.map(label => ({ id: label, label, tokens: [label] }));
  return [...new Set(dates)].sort().map((date, index) => {
    const activity = groups.length ? groups[index % groups.length] : null;
    const actionSelections = [...(activity?.tokens || []), ...common];
    const semanticGroups = options.autoGroupActivities ? activityGroupsForSelection(actionSelections) : [];
    const metadata = semanticGroups[0]?.category ? { category: semanticGroups[0].category } : activity?.category ? { category: activity.category } : labels.length ? activityMetadata(activity?.tokens[0] || common[0]) : { category: '' };
    const types = [...new Set(options.autoGroupActivities ? semanticGroups.flatMap(group => group.types || group.tokens.flatMap(label => activityMetadata(label).types)) : actionSelections.flatMap(label => activityMetadata(label).types))];
    const place = draftPlaceForDate(options, date);
    const draftPhrase = activityGroupsForSelection(actionSelections).map(group => group.label === '대상자' ? '대상자 모집' : group.label).join('·');
    return { date, place, activityId: activity?.id || '', label: options.autoGroupActivities ? draftPhrase : activity?.label === '대상자' ? '대상자 모집' : activity?.label || draftPhrase, ...metadata, types, actionSelections,
      text: labels.length ? makeActivitySentence({ ...options, place, actionSelections, phraseText: draftPhrase }) : (options.actionResult || '').trim() };
  });
}

export function setDraftActivities(item, selected, options = {}) {
  const next = makeDraftPlan([item.date], selected, { ...options, autoGroupActivities: true, commonActivities: selected })[0];
  return { ...next, place: item.place, text: item.textEdited ? item.text : next.text, textEdited: Boolean(item.textEdited) };
}

function validRange(start, end) {
  const parse = value => /^([01]\d|2[0-3]):[0-5]\d$/.test(value || '') ? Number(value.slice(0, 2)) * 60 + Number(value.slice(3)) : NaN;
  return !start && !end || Number.isFinite(parse(start)) && Number.isFinite(parse(end)) && parse(end) > parse(start);
}

export function equalTripTimeNotice(start, end) {
  return start === end && /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(start) ? '출장시간 오입력' : '';
}

export function validateCommonTrip(options) {
  const trip = options.trip;
  if (!trip?.enabled) return;
  if (!Array.isArray(trip.dates) || !trip.dates.length) throw new Error('출장한 날짜를 하나 이상 체크해 주세요.');
  const notice = equalTripTimeNotice(trip.start, trip.end);
  if (notice) throw new Error(notice);
  if (!trip.start || !trip.end || !validRange(trip.start, trip.end)) throw new Error('출장 시작시간과 종료시간을 올바르게 입력해 주세요.');
  if (!trip.place?.trim() || !trip.purpose?.trim()) throw new Error('출장지와 출장목적을 입력해 주세요.');
  if (options.start && options.end && (trip.start < options.start || trip.end > options.end)) throw new Error('출장시간은 공통 활동시간 안에 입력해 주세요.');
}

export function activityTimesForDate(options, date) {
  const value = options.timesByDate?.[date] ?? options;
  return { start: value.start || '', end: value.end || '', start2: value.start2 || '', end2: value.end2 || '', showSecondTime: Boolean(value.showSecondTime || value.start2 || value.end2), additionalActivityTimes: (value.additionalActivityTimes || []).map(range => ({ start: range.start || '', end: range.end || '' })) };
}

function commonTripForDate(options, date) {
  const common = options.trip || {};
  return { enabled: Boolean(common.enabled && common.dates?.includes(date)), start: common.start || '', end: common.end || '', place: common.place || '', purpose: common.purpose || '' };
}

function tripEntryOverrides(value = {}) {
  if (Array.isArray(value.entries) && value.entries.length) return value.entries.map(entry => ({ ...entry }));
  return [Object.fromEntries(['start', 'end', 'place', 'purpose'].filter(key => Object.prototype.hasOwnProperty.call(value, key)).map(key => [key, value[key]]))];
}

export function tripForDate(options, date) {
  const defaults = commonTripForDate(options, date), override = options.tripsByDate?.[date] || {};
  return { ...defaults, ...tripEntryOverrides(override)[0], enabled: override.enabled ?? defaults.enabled };
}

export function tripsForDate(options, date) {
  if (!tripForDate(options, date).enabled) return [];
  const { enabled, ...defaults } = commonTripForDate(options, date);
  return tripEntryOverrides(options.tripsByDate?.[date]).map(entry => ({ ...defaults, ...entry }));
}

export function editTripEntry(overrides, date, index, key, value) {
  const previous = overrides[date] || {}, entries = tripEntryOverrides(previous);
  if (index < 0 || index >= entries.length) return overrides;
  entries[index] = { ...entries[index], [key]: value };
  return { ...overrides, [date]: { ...previous, entries } };
}

export function addTripEntry(overrides, date) {
  const previous = overrides[date] || {}, entries = tripEntryOverrides(previous);
  if (entries.length >= 3) return overrides;
  return { ...overrides, [date]: { ...previous, entries: [...entries, {}] } };
}

export function removeTripEntry(overrides, date, index) {
  const previous = overrides[date] || {}, entries = tripEntryOverrides(previous);
  if (entries.length <= 1 || index < 0 || index >= entries.length) return overrides;
  return { ...overrides, [date]: { ...previous, entries: entries.filter((_, number) => number !== index) } };
}

export function applyCommonTripDefaults(overrides, dates) {
  // Defaults remain inherited rather than frozen copies. Preserve every explicit edit,
  // including a deliberately cleared field and edits on temporarily deselected dates.
  return { ...overrides, ...Object.fromEntries(dates.map(date => [date, { ...(overrides[date] || {}) }])) };
}

function activityRanges(times) {
  return [{ start: times.start, end: times.end }, ...(times.showSecondTime ? [{ start: times.start2, end: times.end2 }] : []), ...times.additionalActivityTimes];
}

// Same lunch-bridge containment used by the journal; production passes its existing validator.
function containsTripFallback(times, trip) {
  const minute = value => Number(value.slice(0, 2)) * 60 + Number(value.slice(3));
  const ranges = activityRanges(times).filter(range => range.start && range.end).map(range => ({ start: minute(range.start), end: minute(range.end) }));
  if (ranges.some(range => range.start < 720 && range.end >= 720) && ranges.some(range => range.start <= 780 && range.end > 780)) ranges.push({ start: 720, end: 780 });
  ranges.sort((a, b) => a.start - b.start);
  const merged = [];
  for (const range of ranges) { const last = merged[merged.length - 1]; if (last && range.start <= last.end) last.end = Math.max(last.end, range.end); else merged.push({ ...range }); }
  return merged.some(range => minute(trip.start) >= range.start && minute(trip.end) <= range.end);
}

export function validateDateSchedules(options, dates, containsTrip = containsTripFallback) {
  for (const date of dates) {
    const times = activityTimesForDate(options, date), trip = tripForDate(options, date);
    const ranges = activityRanges(times);
    if (ranges.some(range => !validRange(range.start, range.end))) throw new Error(`${date} 활동시간의 시작과 종료를 올바르게 입력해 주세요.`);
    if (!trip.enabled) continue;
    const trips = tripsForDate(options, date);
    if (trips.length > 3) throw new Error(`${date} 출장은 하루 최대 3건까지 입력할 수 있습니다.`);
    for (const [index, entry] of trips.entries()) {
      const prefix = `${date} 출장 ${index + 1}`;
      const notice = equalTripTimeNotice(entry.start, entry.end);
      if (notice) throw new Error(`${prefix}번 · ${notice}`);
      if (!entry.start || !entry.end || !validRange(entry.start, entry.end)) throw new Error(`${prefix} 시작시간과 종료시간을 올바르게 입력해 주세요.`);
      if (!entry.place?.trim() || !entry.purpose?.trim()) throw new Error(`${prefix} 출장지와 출장목적을 입력해 주세요.`);
      if (ranges.some(range => range.start) && !containsTrip(times, entry)) throw new Error(`${date} 출장시간(${index + 1}번)은 해당 날짜의 활동시간 안에 입력해 주세요.`);
    }
  }
}

export function withDateActivitySelections(plan, activitiesByDate = {}, options = {}) {
  return plan.map(item => Object.prototype.hasOwnProperty.call(activitiesByDate, item.date) ? setDraftActivities(item, activitiesByDate[item.date], options) : item);
}

export function withDateActivityDetails(plan, detailsByDate = {}) {
  return plan.map(item => Object.prototype.hasOwnProperty.call(detailsByDate, item.date) ? { ...item, text: detailsByDate[item.date], textEdited: true } : item);
}

export function bulkDraftMissingMessages(plan, options, containsTrip) {
  if (!plan.length) return ['실제로 활동한 날짜를 선택해 주세요.'];
  const messages = [], label = rows => rows.map(item => `${Number(item.date.slice(5, 7))}월 ${Number(item.date.slice(-2))}일`).join(', ');
  const emptyDetails = plan.filter(item => !item.text.trim());
  if (emptyDetails.length) messages.push(`활동내용을 입력해 주세요: ${label(emptyDetails)}`);
  const emptyTimes = plan.filter(item => { const times = activityTimesForDate(options, item.date); return !activityRanges(times).some(range => range.start || range.end); });
  if (emptyTimes.length) messages.push(`활동시간을 입력해 주세요: ${label(emptyTimes)}`);
  try { validateDateSchedules(options, plan.map(item => item.date), containsTrip); } catch (error) { messages.push(error.message); }
  return messages;
}

export function buildBulkDrafts(project, plan, options, createRecord, calculateMinutes, batchId, containsTrip) {
  if (!project.month || !project.name?.trim() || !project.camp?.trim()) throw new Error('활동월·활동가 이름·거점을 먼저 선택해 주세요.');
  validateDateSchedules(options, plan.map(item => item.date), containsTrip);
  if (options.trip?.enabled && !Object.keys(options.tripsByDate || {}).length && !options.trip.dates?.length) throw new Error('출장한 날짜를 하나 이상 체크해 주세요.');
  const validDates = new Set(monthDates(project.month));
  if (options.trip?.enabled && options.trip.dates.some(date => !plan.some(item => item.date === date))) throw new Error('출장 날짜는 선택한 활동 날짜 안에서 골라 주세요.');
  const seen = new Set(), history = [], skipped = [];
  const records = [...project.records];
  for (const item of plan) {
    if (!validDates.has(item.date) || seen.has(item.date)) throw new Error('선택한 활동월의 날짜를 확인해 주세요.');
    seen.add(item.date);
    const index = records.findIndex(record => record.date === item.date), before = index < 0 ? null : records[index];
    if (hasExistingWork(before)) { skipped.push(item.date); continue; }
    if (item.actionSelections.length && !item.text.trim()) throw new Error(`${item.date} 활동내용을 입력해 주세요.`);
    const times = activityTimesForDate(options, item.date), trip = tripForDate(options, item.date);
    const record = { ...createRecord(item.date, project.name, project.camp), ...times, place: item.place ?? draftPlaceForDate(options, item.date),
      types: item.types.filter(type => type !== '출장'), detailCategory: item.category, details: item.text.trim(), typeOther: item.types.includes('기타') ? item.label : '', actionSelections: [...item.actionSelections], counterpart: options.counterpart || '', activityGroup: options.activityGroup || '', actionResult: options.actionResult || '',
      reviewed: false, bulkDraftBatchId: batchId, warnings: ['여러 날짜 일지 초안입니다. 해당 날짜에 실제로 진행한 활동인지 확인하고, 활동시간·장소·실적을 확인해 주세요.'] };
    if (trip.enabled) {
      record.types = [...new Set([...record.types, '출장'])];
      record.trips = tripsForDate(options, item.date).map((entry, index) => ({ id: `${batchId}-${item.date}-trip${index ? `-${index + 1}` : ''}`, start: entry.start, end: entry.end, place: entry.place.trim(), purpose: entry.purpose.trim() }));
    }
    record.totalMinutes = activityRanges(times).some(range => range.start) ? calculateMinutes(record) : null;
    if (index < 0) records.push(record); else records[index] = record;
    history.push({ date: item.date, before: before ? JSON.parse(JSON.stringify(before)) : null, after: JSON.parse(JSON.stringify(record)) });
  }
  return { project: { ...project, records: records.sort((a, b) => a.date.localeCompare(b.date)) }, history, skipped, created: history.length };
}

export function undoBulkDrafts(project, history) {
  let restored = 0, kept = 0;
  const records = [...project.records];
  for (const item of history) {
    const index = records.findIndex(record => record.date === item.date);
    if (index < 0 || JSON.stringify(records[index]) !== JSON.stringify(item.after)) { kept++; continue; }
    if (item.before) records[index] = item.before; else records.splice(index, 1);
    restored++;
  }
  return { project: { ...project, records }, restored, kept };
}

export function BulkJournalDraftButton({ React, project, onApply, onUndo, activityOptions, initialRecord, disabled, town = '', containsTrip }) {
  activityOptions = activityOptions.filter(label => !['거점운영','프로그램운영'].includes(label));
  const h = React.createElement;
  const [open, setOpen] = React.useState(false), [dates, setDates] = React.useState([]), [activities, setActivities] = React.useState([]), [commonActivities, setCommonActivities] = React.useState([]);
  const [counterpart, setCounterpart] = React.useState(''), [activityGroup, setActivityGroup] = React.useState(''), [actionResult, setActionResult] = React.useState(''), [place, setPlace] = React.useState(''), [start, setStart] = React.useState('08:00'), [end, setEnd] = React.useState('');
  const [plan, setPlan] = React.useState(null), [message, setMessage] = React.useState(''), [history, setHistory] = React.useState([]);
  const [tripDates, setTripDates] = React.useState([]);
  const [datePlacesEnabled, setDatePlacesEnabled] = React.useState(false), [placesByDate, setPlacesByDate] = React.useState({});
  const [tripEnabled, setTripEnabled] = React.useState(false), [tripStart, setTripStart] = React.useState('11:00'), [tripEnd, setTripEnd] = React.useState(''), [tripPlace, setTripPlace] = React.useState(''), [tripPurpose, setTripPurpose] = React.useState('');
  const [start2, setStart2] = React.useState(''), [end2, setEnd2] = React.useState(''), [showSecondTime, setShowSecondTime] = React.useState(false);
  const [timesByDate, setTimesByDate] = React.useState({}), [tripsByDate, setTripsByDate] = React.useState({});
  const [detailsByDate, setDetailsByDate] = React.useState({});
  const [activitiesByDate, setActivitiesByDate] = React.useState({});
  const dialog = React.useRef(null), builderStarted = React.useRef(false);
  const openBuilder = () => { setMessage(''); setPlan(null); if (!builderStarted.current) { setActivitiesByDate({}); setDetailsByDate({}); setTripEnabled(false); setTripDates([]); setTimesByDate({}); setTripsByDate({}); setDatePlacesEnabled(false); setPlacesByDate({}); setActivities([]); setCommonActivities([]); setPlace(''); setCounterpart(initialRecord?.counterpart || ''); setActivityGroup(initialRecord?.activityGroup || ''); setActionResult(initialRecord?.actionResult || ''); builderStarted.current = true; } setOpen(true); };
  React.useEffect(() => { const handler = () => openBuilder(); window.addEventListener('volunteer-journal:bulk-open', handler); return () => window.removeEventListener('volunteer-journal:bulk-open', handler); }, [initialRecord, project.month, project.name, project.camp]);
  const allDates = monthDates(project.month), identity = `${project.month}|${project.name}|${project.camp}`;
  React.useEffect(() => { setDates([]); setActivitiesByDate({}); setDetailsByDate({}); setPlan(null); setHistory([]); setMessage(''); setDatePlacesEnabled(false); setPlacesByDate({}); setTimesByDate({}); setTripsByDate({}); builderStarted.current = false; }, [identity]);
  React.useEffect(() => { setTripDates(old => old.filter(date => dates.includes(date))); setPlacesByDate(old => Object.fromEntries(Object.entries(old).filter(([date]) => dates.includes(date)))); setTimesByDate(old => Object.fromEntries(Object.entries(old).filter(([date]) => dates.includes(date)))); }, [dates]);
  React.useEffect(() => { if (open && dialog.current && !dialog.current.open) dialog.current.showModal(); }, [open]);
  const occupied = date => hasExistingWork(project.records.find(record => record.date === date));
  const resetPlan = action => { action(); setPlan(null); setMessage(''); };
  const eligible = allDates.filter(date => !occupied(date));
  const toggle = date => resetPlan(() => setDates(old => old.includes(date) ? old.filter(item => item !== date) : [...old, date].sort()));
  const placeOptions = activityPlaceOptions(project.camp, town);
  const activePlacesByDate = placesByDate;
  const sentenceOptions = { autoGroupActivities: true, place: '', placesByDate: activePlacesByDate, camp: project.camp, useCampFallback: false, counterpart, activityGroup, actionResult, commonActivities };
  const distributedActivities = activityGroupsForSelection(activities.filter(label => !commonActivities.includes(label))); 
  const trip = { enabled: tripEnabled, dates: tripDates.filter(date => dates.includes(date)), start: tripStart, end: tripEnd, place: tripPlace, purpose: tripPurpose };
  const scheduleOptions = { start, end, start2, end2, showSecondTime, timesByDate, trip, tripsByDate };
  const selectedTripDates = dates.filter(date => tripForDate(scheduleOptions, date).enabled);
  const inputDrafts = withDateActivityDetails(withDateActivitySelections(makeDraftPlan(dates, activities, sentenceOptions), activitiesByDate, sentenceOptions), detailsByDate);
  const missingMessages = bulkDraftMissingMessages(plan || inputDrafts, scheduleOptions, containsTrip);
  const makePlan = () => { try { if (!dates.length) throw new Error('실제로 활동한 날짜를 선택해 주세요.'); validateDateSchedules(scheduleOptions, dates, containsTrip); setPlan(inputDrafts); setMessage(''); } catch (error) { setMessage(error.message); } };
  const apply = () => { try {
    const result = onApply(plan, { place: '', placesByDate: activePlacesByDate, ...scheduleOptions, counterpart, activityGroup, actionResult });
    setHistory(result.history); setPlan(null); setActivitiesByDate({}); setDetailsByDate({}); setDates([]); setOpen(false);
    setMessage(`${result.created}일의 초안을 넣었습니다.${result.skipped.length ? ` 기존 기록이 있는 ${result.skipped.length}일은 보존했습니다.` : ''} 내용을 확인한 뒤 작업 저장을 눌러 주세요.`);
  } catch (error) { setMessage(error.message); } };
  const restore = () => { const result = onUndo(history); setHistory([]); setMessage(`${result.restored}일의 초안을 되돌렸습니다.${result.kept ? ` 이후 수정한 ${result.kept}일은 보존했습니다.` : ''}`); };
  const field = (label, type, value, setter, notice = '') => h('label', { className: 'bulk-field' },
    h('span', null, label),
    h(type === 'time' ? WholeMinuteTimeInput : type === 'textarea' ? 'textarea' : 'input', {
      ...(type === 'time' ? { React } : {}), ...(type === 'textarea' ? { rows: 3 } : { type }),
      'aria-invalid': notice ? true : undefined, value, onChange: event => resetPlan(() => setter(event.target.value))
    }),
    notice && h('span', { className: 'bulk-error', role: 'status' }, notice));
  const placePicker = (legend, value, setter, prefix) => h(ActivityPlacePicker, { React, legend, value, options: placeOptions, prefix, onChange: next => resetPlan(() => setter(next)) });
  return h('div', { className: 'bulk-journal-launch' },
    h('button', { type: 'button', className: 'bulk-launch-button', disabled: disabled || !project.month || !project.name?.trim() || !project.camp?.trim(), onClick: openBuilder }, '여러 날짜 일지 만들기'),
    history.length > 0 && h('button', { type: 'button', className: 'bulk-undo-button', onClick: restore }, '방금 만든 초안 되돌리기'),
    message && !open && h('p', { role: 'status', className: 'bulk-result' }, message),
    open && h('dialog', { ref: dialog, className: 'bulk-journal-dialog', 'aria-labelledby': 'bulk-journal-title', onCancel: () => setOpen(false), onClose: () => setOpen(false) },
      h('div', { className: 'bulk-dialog-head' }, h('div', null, h('h2', { id: 'bulk-journal-title' }, '여러 날짜 일지 만들기'), h('p', null, `${project.month} · ${project.name} · ${project.camp}`)), h('button', { type: 'button', 'aria-label': '일괄 일지 닫기', onClick: () => setOpen(false) }, '×')),
      (message || missingMessages.length > 0) && h('div', { className: 'bulk-input-guidance', role: 'status', 'aria-live': 'polite' }, h('strong', null, '입력 확인'), ...[...new Set([...(message ? [message] : []), ...missingMessages])].map(text => h('p', { key: text }, text))),
      h('p', { className: 'bulk-intro' }, '기존 문장 만들기의 활동 목록을 그대로 사용합니다. 실제 활동 날짜와 활동을 선택하면 날짜별로 나눠 문장을 넣습니다. 이미 작성했거나 원본을 올린 날짜는 보존합니다.'),
      !plan ? h(React.Fragment, null,
        h('h3', null, '1. 활동한 날짜 선택'),
        h('div', { className: 'bulk-date-tools' }, h('button', { type: 'button', onClick: () => resetPlan(() => setDates(eligible.filter(date => ![0, 6].includes(new Date(`${date}T12:00:00Z`).getUTCDay())))) }, '빈 평일 선택'), h('button', { type: 'button', onClick: () => resetPlan(() => setDates(eligible)) }, '빈 날짜 전체 선택'), h('button', { type: 'button', onClick: () => resetPlan(() => setDates([])) }, '선택 해제'), h('span', null, `${dates.length}일 선택`)),
        h('div', { className: 'bulk-calendar', 'aria-label': '일괄 작성 날짜 선택' },
          ...['일', '월', '화', '수', '목', '금', '토'].map(day => h('span', { key: `weekday-${day}`, className: 'bulk-weekday' }, day)),
          ...Array.from({ length: new Date(`${project.month}-01T12:00:00Z`).getUTCDay() }, (_, index) => h('span', { key: `empty-${index}` })),
          ...allDates.map(date => h('button', { type: 'button', key: date, disabled: occupied(date), 'aria-label': `${Number(date.slice(-2))}일${occupied(date) ? ' 기존 기록 보존' : ''}`, 'aria-pressed': dates.includes(date), onClick: () => toggle(date) }, Number(date.slice(-2)), occupied(date) && h('small', null, '작성됨')))),
        h('h3', null, '2. 활동장소와 공통 정보 (선택)'),
        placePicker('공통장소 · 선택 후 전체 적용', place, setPlace, ''),
        h('button', { type: 'button', className: 'bulk-schedule-reset', disabled: !dates.length || !place.trim(), onClick: () => resetPlan(() => { setPlacesByDate(old => applyCommonActivityPlaces(old, dates, place)); setDatePlacesEnabled(true); }) }, '전체 적용하기'),
        h('label', { className: 'bulk-trip-toggle' }, h('input', { type: 'checkbox', checked: datePlacesEnabled, onChange: event => resetPlan(() => setDatePlacesEnabled(event.target.checked)) }), '날짜별 활동장소 확인·입력'),
        datePlacesEnabled && h('div', { className: 'bulk-date-places' },
          h('p', { className: 'bulk-help' }, '날짜마다 장소를 고르거나 직접 입력하세요. 공통장소는 ‘전체 적용하기’를 눌렀을 때만 적용됩니다.'),
          dates.length ? dates.map(date => {
            const label = `${Number(date.slice(5, 7))}월 ${Number(date.slice(-2))}일`;
            const value = draftPlaceForDate(sentenceOptions, date);
            const changePlace = next => setPlacesByDate(old => ({ ...old, [date]: next }));
            return h('section', { key: date, className: 'bulk-date-place-row', 'aria-label': `${label} 활동장소 설정` },
              h('div', { className: 'bulk-date-place-heading' }, h('strong', null, label)),
              placePicker(`${label} 방문 장소`, value, changePlace, `${label} `));
          }) : h('p', { className: 'bulk-help' }, '먼저 위에서 활동 날짜를 선택해 주세요.')),
        h('div', { className: 'bulk-common' }, field('함께한 사람', 'text', counterpart, setCounterpart), field('활동 단체', 'text', activityGroup, setActivityGroup), field('결과·추가 내용', 'text', actionResult, setActionResult), field('공통 시작시간', 'time', start, setStart), field('공통 종료시간', 'time', end, setEnd)),
        h('div', { className: 'bulk-trip-toggle' }, h('input', { type: 'checkbox', 'aria-label': '공통 활동시간 두 구간 입력', checked: showSecondTime, onChange: event => resetPlan(() => { setShowSecondTime(event.target.checked); if (!event.target.checked) { setStart2(''); setEnd2(''); } }) }), '공통 활동시간 두 구간 입력'),
        showSecondTime && h('div', { className: 'bulk-schedule-fields' }, field('공통 추가 시작시간', 'time', start2, setStart2), field('공통 추가 종료시간', 'time', end2, setEnd2)),
        h('div', { className: 'bulk-date-tools' }, h('button', { type: 'button', disabled: !dates.length, onClick: () => resetPlan(() => setTimesByDate({})) }, '선택한 날짜에 공통 활동시간 적용')),
        h('p', { className: 'bulk-help' }, '시간을 비우면 각 날짜에서 입력할 수 있습니다. 인원·실적·사진은 임의로 채우지 않으며, 초안은 확인 완료로 처리하지 않습니다.'),
        h('h3', null, '3. 출장 날짜와 내역 (선택)'),
        h('div', { className: 'bulk-trip-toggle' }, h('input', { type: 'checkbox', 'aria-label': '출장한 날짜를 골라 출장내역 넣기', checked: tripEnabled, onChange: event => resetPlan(() => setTripEnabled(event.target.checked)) }), '출장한 날짜를 골라 출장내역 넣기'),
        tripEnabled && h('fieldset', { className: 'bulk-trip-dates' },
          h('legend', null, '출장한 날짜만 체크'),
          h('p', { className: 'bulk-help' }, '위에서 선택한 활동 날짜 중 실제로 출장한 날만 체크하세요. 체크하지 않은 날에는 출장내역을 넣지 않습니다.'),
          dates.length ? h('div', { className: 'bulk-trip-date-list' }, ...dates.map(date => h('div', { key: date, className: 'bulk-trip-date-choice' }, h('input', { type: 'checkbox', 'aria-label': `${Number(date.slice(5, 7))}월 ${Number(date.slice(-2))}일 출장`, checked: tripForDate(scheduleOptions, date).enabled, onChange: event => { const checked = event.target.checked; resetPlan(() => { setTripDates(old => checked ? [...new Set([...old, date])].sort() : old.filter(item => item !== date)); setTripsByDate(old => ({ ...old, [date]: { ...(old[date] || {}), enabled: checked } })); }); } }), `${Number(date.slice(5, 7))}월 ${Number(date.slice(-2))}일`))) : h('p', { className: 'bulk-help' }, '먼저 위에서 활동 날짜를 선택해 주세요.'),
          h('div', { className: 'bulk-date-tools' }, h('button', { type: 'button', disabled: !dates.length, onClick: () => resetPlan(() => { setTripDates([...dates]); setTripsByDate(old => ({ ...old, ...Object.fromEntries(dates.map(date => [date, { ...(old[date] || {}), enabled: true }])) })); }) }, '출장 날짜 전체 체크'), h('button', { type: 'button', onClick: () => resetPlan(() => { setTripDates([]); setTripsByDate(old => ({ ...old, ...Object.fromEntries(dates.map(date => [date, { ...(old[date] || {}), enabled: false }])) })); }) }, '출장 날짜 체크 해제'))),
        tripEnabled && h('div', { className: 'bulk-common bulk-trip-fields' }, field('출장 시작시간', 'time', tripStart, setTripStart), field('출장 종료시간', 'time', tripEnd, setTripEnd, equalTripTimeNotice(tripStart, tripEnd)), field('출장지 / 수요처', 'textarea', tripPlace, setTripPlace), field('출장목적', 'textarea', tripPurpose, setTripPurpose)),
        tripEnabled && h('p', { className: 'bulk-help' }, '공통 출장시간은 아래 날짜별 출장시간의 기본값입니다. 날짜별로 직접 고친 값은 공통값을 바꾸거나 적용해도 유지합니다. 출장시간은 총 활동시간에 중복해서 더하지 않습니다.'),
        tripEnabled && h('div', { className: 'bulk-date-tools' }, h('button', { type: 'button', disabled: !selectedTripDates.length, onClick: () => resetPlan(() => setTripsByDate(old => applyCommonTripDefaults(old, selectedTripDates))) }, '출장 체크한 날짜에 공통 출장내역 적용')),
        h('h3', null, '4. 날짜별 활동시간과 출장'),
        h('p', { className: 'bulk-help' }, '공통 값을 먼저 넣고 다른 날짜만 수정하세요. 한 날짜를 바꿔도 다른 날짜는 유지됩니다. 점심시간 12~13시 제외, 하루 최대 8시간이며 출장시간을 별도로 더하지 않습니다.'),
        h('div', { className: 'bulk-date-schedules' }, ...dates.map(date => {
          const label = `${Number(date.slice(5, 7))}월 ${Number(date.slice(-2))}일`, times = activityTimesForDate(scheduleOptions, date), dayTrip = tripForDate(scheduleOptions, date);
          const changeTime = (key, value) => setTimesByDate(old => ({ ...old, [date]: { ...times, [key]: value } }));
          const changeTrip = (key, value) => setTripsByDate(old => ({ ...old, [date]: { ...(old[date] || {}), [key]: value } }));
          const dayTrips = tripsForDate(scheduleOptions, date);
          return h('section', { key: date, className: 'bulk-date-schedule', 'aria-label': `${label} 시간 및 출장 설정` },
            h('strong', null, label),
            h('div', { className: 'bulk-schedule-fields' }, field(`${label} 활동 시작시간`, 'time', times.start, value => changeTime('start', value)), field(`${label} 활동 종료시간`, 'time', times.end, value => changeTime('end', value))),
            h('div', { className: 'bulk-trip-toggle' }, h('input', { type: 'checkbox', 'aria-label': `${label} 활동시간 두 구간`, checked: times.showSecondTime, onChange: event => resetPlan(() => setTimesByDate(old => ({ ...old, [date]: { ...times, showSecondTime: event.target.checked, ...(!event.target.checked ? { start2: '', end2: '' } : {}) } }))) }), '활동시간 두 구간'),
            times.showSecondTime && h('div', { className: 'bulk-schedule-fields' }, field(`${label} 추가 활동 시작시간`, 'time', times.start2, value => changeTime('start2', value)), field(`${label} 추가 활동 종료시간`, 'time', times.end2, value => changeTime('end2', value))),
            h('div', { className: 'bulk-trip-toggle' }, h('input', { type: 'checkbox', 'aria-label': `${label} 출장 여부`, checked: dayTrip.enabled, onChange: event => resetPlan(() => changeTrip('enabled', event.target.checked)) }), '이 날짜 출장'),
            dayTrip.enabled && h('div', { className: 'bulk-day-trip-list' }, ...dayTrips.map((entry, index) => {
              const prefix = index ? `${label} 출장 ${index + 1}` : `${label} 출장`;
              return h('fieldset', { key: index, className: 'bulk-day-trip-entry' }, h('legend', null, `출장 ${index + 1}`),
                h('div', { className: 'bulk-schedule-fields' }, ...[['start', '시작시간', 'time'], ['end', '종료시간', 'time'], ['place', '출장지', 'textarea'], ['purpose', '출장목적', 'textarea']].map(([key, title, type]) => field(`${prefix} ${title === '출장지' ? '방문 장소' : title === '출장목적' ? '목적' : title}`, type, entry[key], value => setTripsByDate(old => editTripEntry(old, date, index, key, value)), key === 'end' ? equalTripTimeNotice(entry.start, entry.end) : ''))),
                dayTrips.length > 1 && h('button', { type: 'button', className: 'bulk-schedule-reset', 'aria-label': `${label} 출장 ${index + 1} 삭제`, onClick: () => resetPlan(() => setTripsByDate(old => removeTripEntry(old, date, index))) }, '삭제'));
            }), h('button', { type: 'button', className: 'bulk-schedule-reset', disabled: dayTrips.length >= 3, 'aria-label': `${label} 출장 추가`, onClick: () => resetPlan(() => setTripsByDate(old => addTripEntry(old, date))) }, '출장 추가')),

            (timesByDate[date] || tripsByDate[date]) && h('button', { type: 'button', className: 'bulk-schedule-reset', onClick: () => resetPlan(() => { setTimesByDate(old => { const next = { ...old }; delete next[date]; return next; }); setTripsByDate(old => { const next = { ...old }; delete next[date]; return next; }); }) }, `${label} 공통값으로 되돌리기`));
        })),
        h('details', { className: 'bulk-common-activity-picker' },
          h('summary', null, '5. 기존 목록에서 활동 선택 (선택사항)'),
          h('p', { className: 'bulk-help' }, '목록을 선택하지 않아도 일지를 만들 수 있습니다. 이어지는 단어는 하나의 활동으로 묶고, 묶인 활동을 날짜별로 골고루 넣습니다. 모든 날짜에 넣을 단어만 옆의 ‘공통’을 체크하세요.'),
          h('div', { className: 'bulk-activities' }, ...activityOptions.map(label => h('div', { key: label, className: 'bulk-activity-choice' },
            h(label === '출장' ? 'div' : 'label', { className: label === '출장' ? 'bulk-trip-checkbox-label' : undefined }, h('input', { type: 'checkbox', 'aria-label': `${label} 활동 선택`, checked: activities.includes(label), onChange: event => { const checked = event.target.checked; resetPlan(() => { setActivities(old => checked ? [...old, label] : old.filter(item => item !== label)); if (!checked) setCommonActivities(old => old.filter(item => item !== label)); }); } }), label),
            h(label === '출장' ? 'div' : 'label', { className: 'bulk-activity-common' + (label === '출장' ? ' bulk-trip-checkbox-label' : '') }, h('input', { type: 'checkbox', 'aria-label': `${label} 공통으로 넣기`, checked: commonActivities.includes(label), onChange: event => { const checked = event.target.checked; resetPlan(() => { setCommonActivities(old => checked ? [...old, label] : old.filter(item => item !== label)); if (checked) setActivities(old => old.includes(label) ? old : [...old, label]); }); } }), '공통')))),
          activities.length > 0 && h('div', { className: 'bulk-group-summary', role: 'status' }, h('strong', null, '자동으로 묶은 활동'), h('p', null, distributedActivities.length ? distributedActivities.map(group => group.label).join(' / ') : '공통 항목만 선택했습니다.'), commonActivities.length > 0 && h('small', null, `공통: ${activityPhraseText(commonActivities)}`))),
        h('h3', null, '6. 날짜별 활동내용'),
        h('p', { className: 'bulk-help' }, '날짜마다 활동내용을 직접 입력할 수 있습니다. 선택한 활동으로 만든 문장도 여기에서 고칠 수 있습니다.'),
        h('div', { className: 'bulk-date-details' }, ...inputDrafts.map(item => h('section', { className: 'bulk-date-detail-row', key: item.date }, h('strong', null, `${Number(item.date.slice(5, 7))}월 ${Number(item.date.slice(-2))}일`),
          h('details', { className: 'bulk-day-activity-picker bulk-input-activity-picker', style: { margin: '8px 0' } }, h('summary', { style: { cursor: 'pointer' } }, '기존 목록에서 활동 선택 (선택사항)'), h('div', { className: 'bulk-activities' }, ...activityOptions.map(label =>
            h(label === '출장' ? 'div' : 'label', { key: label, className: label === '출장' ? 'bulk-trip-checkbox-label' : undefined }, h('input', { type: 'checkbox', 'aria-label': `${item.date} 입력 ${label} 활동 선택`, checked: item.actionSelections.includes(label), onChange: event => { const checked = event.target.checked; resetPlan(() => setActivitiesByDate(old => ({ ...old, [item.date]: checked ? [...item.actionSelections, label] : item.actionSelections.filter(value => value !== label) }))); } }), label)))),
          field(`${item.date} 활동내용 입력`, 'textarea', item.text, value => setDetailsByDate(old => ({ ...old, [item.date]: value })))))),
        h('div', { className: 'bulk-dialog-actions' }, h('button', { type: 'button', className: 'bulk-primary', onClick: makePlan }, '날짜별 초안 미리보기'))
      ) : h(React.Fragment, null,
        h('h3', null, `${plan.length}일 초안 미리보기`), commonActivities.length > 0 && h('p', { className: 'bulk-help' }, `모든 날짜에 공통으로 넣는 항목: ${commonActivities.join(' · ')}`), h('p', { className: 'bulk-help' }, '날짜마다 활동을 선택하거나 내용을 직접 입력하세요. 활동 선택은 필수가 아닙니다. 직접 입력한 내용은 활동을 바꿔도 유지됩니다.'),
        h('div', { className: 'bulk-plan-list' }, ...plan.map((item, index) => { const times = activityTimesForDate(scheduleOptions, item.date), dayTrip = tripForDate(scheduleOptions, item.date); return h('article', { key: item.date, className: 'bulk-plan-row' },
          h('div', { className: 'bulk-plan-heading' }, h('strong', null, item.date)),
          h('details', { className: 'bulk-day-activity-picker' }, h('summary', null, '활동 선택 (선택사항)'), h('div', { className: 'bulk-activities' }, ...activityOptions.map(label =>
            h(label === '출장' ? 'div' : 'label', { key: label, className: label === '출장' ? 'bulk-trip-checkbox-label' : undefined }, h('input', { type: 'checkbox', 'aria-label': `${item.date} ${label} 활동 선택`, checked: item.actionSelections.includes(label), onChange: event => { const checked = event.target.checked; setActivitiesByDate(old => ({ ...old, [item.date]: checked ? [...item.actionSelections, label] : item.actionSelections.filter(value => value !== label) })); setPlan(old => old.map((row, number) => number === index ? setDraftActivities(row, checked ? [...row.actionSelections, label] : row.actionSelections.filter(value => value !== label), sentenceOptions) : row)); } }), label)))),
          h('textarea', { 'aria-label': `${item.date} 활동내용 초안`, placeholder: '활동을 선택하거나 이 날짜의 내용을 직접 입력하세요. 선택은 필수가 아닙니다.', value: item.text, onChange: event => { const value = event.target.value; setDetailsByDate(old => ({ ...old, [item.date]: value })); setPlan(old => old.map((row, number) => number === index ? { ...row, text: value, textEdited: true } : row)); } }),
          h('small', null, [item.place || '장소 미입력', activityRanges(times).filter(range => range.start && range.end).map(range => `${range.start} ~ ${range.end}`).join(' / ') || '시간 미입력', dayTrip.enabled ? tripsForDate(scheduleOptions, item.date).map((entry, number) => `출장 ${number + 1}: ${entry.start} ~ ${entry.end} · ${entry.place}`).join(' / ') : '출장내역 없음'].join(' · ')),
          dayTrip.enabled && h('p', { className: 'trip-photo-notice ' + tripPhotoStatus({ date: item.date, types: ['출장'] }, project.assets), role: 'status' }, tripPhotoStatus({ date: item.date, types: ['출장'] }, project.assets) === 'ready' ? '출장사진 등록됨' : '출장사진 필요 · 일지를 넣은 뒤 해당 날짜의 원본 일지 아래 출장 사진 칸에 붙여넣어 주세요.')); })),
        selectedTripDates.length > 0 && h('p', { className: 'bulk-trip-summary' }, `출장 ${selectedTripDates.length}일 (${selectedTripDates.map(date => `${Number(date.slice(-2))}일`).join(', ')}). 각 날짜의 출장시간과 장소를 확인해 주세요.`),
        h('div', { className: 'bulk-dialog-actions' }, h('button', { type: 'button', onClick: () => setPlan(null) }, '선택 수정'), h('button', { type: 'button', className: 'bulk-primary', onClick: apply }, `${plan.length}일 초안 넣기`))
      ), message && h('p', { role: 'alert', className: 'bulk-error' }, message)));
}
