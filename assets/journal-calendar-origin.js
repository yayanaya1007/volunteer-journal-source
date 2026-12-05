const choices = [
  { value: 'self', label: '직접 작성한 일지 체크하기', short: '직접 작성' },
  { value: 'received', label: '받은 일지 체크하기', short: '받음' },
];

export function originLabel(value) {
  return choices.find(choice => choice.value === value)?.short || '';
}

export function toggleJournalOrigin(project, date, value) {
  const journalOrigins = { ...project.journalOrigins };
  if (journalOrigins[date] === value) delete journalOrigins[date];
  else journalOrigins[date] = value;
  return { ...project, journalOrigins };
}

export function JournalOriginControls({React, date, value, onToggle, disabled}) {
  const h = React.createElement;
  return h('fieldset', { className: 'journal-origin-controls', disabled },
    h('legend', null, `${Number(date.slice(5, 7))}월 ${Number(date.slice(8))}일 일지 표시`),
    ...choices.map(choice => h('button', {
      key: choice.value, type: 'button', className: 'origin-' + choice.value,
      'aria-pressed': value === choice.value, onClick: () => onToggle(choice.value),
    }, h('span', { 'aria-hidden': true }, value === choice.value ? '✓' : ''), choice.label)),
  );
}
