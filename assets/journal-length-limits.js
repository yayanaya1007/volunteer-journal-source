// Text length limits that keep one day's journal on a single page of the Hangul form, and a
// rule-based shortener that runs entirely in the browser (nothing is sent anywhere).
//
// Limits come from the form's cell sizes at 10pt: activity details 28633×5200 HWPUNIT
// (~29 characters × 4 lines), trip place 12470×6534 (~12 × 4), trip purpose (~12 × 5) and
// notes (~49 × 2). All trips of a day share one cell, so trip text is counted together.
export const TEXT_LIMITS = { details: 110, notes: 90, tripPlace: 40, tripPurpose: 55 };

// On a day without trips (and so without a trip photo) long activity details may borrow height
// from the empty trip row: the details row grows and the trip row shrinks by the same amount, so
// the page keeps its height. At most 6534 → 2679 HWPUNIT (3855, about 3 more lines).
export const EMPTY_TRIP_ROW_HEIGHT = 2679;
export const TRIP_ROW_HEIGHT = 6534;
export const ROOMY_DETAILS_LIMIT = 190;

export const hasRoomForDetails = (record, hasDayPhoto = false) => !record?.trips?.length && !hasDayPhoto;

// About 29 characters fit on one 10pt line of the details cell, 4 lines fit normally, and each
// extra line needs 1000 HWPUNIT (10pt at 100% line spacing).
const DETAIL_CHARS_PER_LINE = 29;
const DETAIL_BASE_LINES = 4;
const DETAIL_LINE_HEIGHT = 1000;

// How much taller the details row must be for this day's text. Zero normally, so the form keeps
// its usual heights; only long details on a day without trips borrow height from the empty trip
// row, exactly as much as is needed and never more than that row can give.
export function detailsExtraHeight(record, hasDayPhoto = false) {
  if (!hasRoomForDetails(record, hasDayPhoto)) return 0;
  const length = textLength(record?.details);
  if (length <= TEXT_LIMITS.details) return 0;
  const lines = Math.ceil(length / DETAIL_CHARS_PER_LINE);
  const extra = Math.max(1, lines - DETAIL_BASE_LINES) * DETAIL_LINE_HEIGHT + 200;
  return Math.min(TRIP_ROW_HEIGHT - EMPTY_TRIP_ROW_HEIGHT, extra);
}

export function textLimit(key, record, hasDayPhoto = false) {
  return key === 'details' && hasRoomForDetails(record, hasDayPhoto) ? ROOMY_DETAILS_LIMIT : TEXT_LIMITS[key];
}

const LABELS = {
  details: '활동내용이',
  notes: '특이사항이',
  tripPlace: '출장지가',
  tripPurpose: '출장목적이',
};

export const textLength = value => [...String(value || '').replace(/\s+/g, ' ').trim()].length;

const tripText = (record, field) => (record?.trips || []).map(trip => String(trip[field] || '').trim()).filter(Boolean).join('\n');

export function limitedText(record, key) {
  if (key === 'tripPlace') return tripText(record, 'place');
  if (key === 'tripPurpose') return tripText(record, 'purpose');
  return record?.[key] || '';
}

export function lengthNotice(key, length, limit = TEXT_LIMITS[key]) {
  return `${LABELS[key]} 너무 깁니다(${length}자 / 최대 ${limit}자). ‘중요한 내용으로 줄이기’를 누르거나 직접 줄여 주세요.`;
}

// hasDayPhoto defaults to true so that, when unknown, the smaller (safe) limit applies.
export function lengthNotices(record, hasDayPhoto = true) {
  const notices = [];
  for (const key of Object.keys(TEXT_LIMITS)) {
    const length = textLength(limitedText(record, key));
    const limit = textLimit(key, record, hasDayPhoto);
    if (length > limit) notices.push(lengthNotice(key, length, limit));
  }
  return notices;
}

// Common long endings and phrases in volunteer journals and their short forms.
const RULES = [
  [/하였습니다|했습니다|하였음|했음|하였다|했다|합니다/g, '함'],
  [/되었습니다|됐습니다|되었음|됐음|되었다|됩니다/g, '됨'],
  [/있었습니다|있었음|있었다/g, '있었음'],
  [/있습니다|있음\.?/g, '있음'],
  [/입니다/g, '임'],
  [/([었았였])습니다/g, '$1음'],
  [/하였으며|했으며|하였고|했고/g, '하고'],
  [/하였는데|했는데/g, '했는데'],
  [/하여서|하여/g, '해'],
  [/에 대하여|에 대해서/g, '에 대해'],
  [/을 위하여|를 위하여|을 위해서|를 위해서/g, ' 위해'],
  [/(주민|어르신|봉사자|대상자|참여자)분들/g, '$1'],
  [/(주민|어르신|봉사자|대상자|참여자)들/g, '$1'],
  [/(^|[\s.,])(그리고|또한|그래서|그런데|이어서|아울러)\s+/g, '$1'],
  [/\s*등등/g, ' 등'],
  [/\s+(을|를|이|가|은|는|에|에서|으로|로|와|과)(?=\s|[.,]|$)/g, '$1'],
];

export function shortenJournalText(text) {
  let result = String(text || '');
  for (const [pattern, replacement] of RULES) result = result.replace(pattern, replacement);
  result = result
    .replace(/[ \t]+/g, ' ')
    .replace(/\s+([.,])/g, '$1')
    .replace(/([.,])(?=\S)/g, '$1 ')
    .replace(/함\.\s*함/g, '함')
    .split('\n').map(line => line.trim()).join('\n');
  // Drop sentences repeated word for word.
  const seen = new Set();
  result = result.split(/(?<=[.。])\s+/).filter(sentence => {
    const key = sentence.replace(/\s+/g, '');
    if (!key || seen.has(key)) return false;
    seen.add(key);
    return true;
  }).join(' ');
  return result.trim();
}

// Words that mark what a volunteer actually did; sentences with them (or with numbers) are kept
// first when the text has to be cut down.
const KEY_WORDS = /상담|방문|모집|홍보|연계|배치|발굴|교육|회의|협의|정리|입력|등록|전달|배부|지원|안부|프로그램|운영|점검|조사|청소|정화|봉사|출근부|일지|실적|확인|안내|접수|배달|나눔|\d/g;

// Shorten the wording first; if it is still over the limit, keep the most informative sentences
// (in their original order) that fit. Runs locally; the caller shows the result before applying.
export function summarizeToLimit(text, limit) {
  const shortened = shortenJournalText(text);
  if (textLength(shortened) <= limit) return shortened;
  const units = shortened.split(/(?<=[.。])\s+|\n+|,\s+/).map(part => part.trim()).filter(Boolean);
  const scored = units.map((unit, index) => ({
    unit, index,
    score: (unit.match(KEY_WORDS) || []).length * 10 + (index === 0 ? 6 : 0) - textLength(unit) / 12,
  }));
  const picked = [];
  let total = 0;
  for (const item of [...scored].sort((a, b) => b.score - a.score)) {
    const add = textLength(item.unit) + (picked.length ? 1 : 0);
    if (total + add <= limit) { picked.push(item); total += add; }
  }
  if (!picked.length) {
    // One very long sentence: cut it at the last space that fits.
    const chars = [...shortened.replace(/\s+/g, ' ')].slice(0, limit - 1).join('');
    return (chars.includes(' ') ? chars.slice(0, chars.lastIndexOf(' ')) : chars) + '…';
  }
  return picked.sort((a, b) => a.index - b.index).map(item => item.unit).join(' ');
}

// Counter shown under a limited field, with a shortening button once the text is too long.
export function TextLengthCounter({ React, length, limit, label = '', text, onShorten }) {
  const over = length > limit;
  // Once the rules have nothing left to shorten, say so instead of offering a button that does nothing.
  const canShorten = true;
  return React.createElement('div', { className: 'text-length-counter' + (over ? ' over' : '') },
    React.createElement('span', null, `${label}${length} / ${limit}자${over ? ' · 한 쪽을 넘을 수 있어요' : ''}`),
    over && onShorten && canShorten ? React.createElement('button', { type: 'button', onClick: onShorten }, '중요한 내용으로 줄이기') : null,
    over && !canShorten ? React.createElement('span', { className: 'text-length-manual' }, '더 줄일 수 없어요. 직접 줄여 주세요.') : null);
}
