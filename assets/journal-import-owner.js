// An empty name field must stop at the next table label.
export function readJournalOwnerName(text) {
  const lines = text.split(/\r?\n/);
  const label = /활동가\s*성명/;
  const boundary = /거점\s*캠프명|활동\s*(?:일자|날짜|장소|시간|유형|실적|내용)|총\s*활동시간|세부\s*활동|출장\s*내역|작성일|제출자|검토자|\d+\s*\.\s*(?:기본현황|활동|세부)/;
  for (let index = 0; index < lines.length; index++) {
    const match = lines[index].match(label);
    if (!match) continue;
    let tail = lines[index].slice(match.index + match[0].length).replace(/^\s*[:：-]?\s*/, '');
    if (!tail) {
      let next = index + 1;
      while (next < lines.length && !lines[next].trim()) next++;
      tail = (lines[next] || '').trim();
    }
    const value = tail.split(boundary, 1)[0].trim();
    if (value && !/^(?:[-_.·\s]+|\(?\s*(?:성명|이름|미입력|이름\s*미입력|서명)\s*\)?|20\d{2}\s*[년./-].*)$/.test(value)) return value;
  }
  return '';
}

export function chooseJournalImportOwner(month, filename, names) {
  const saved = [...new Set(names.map(name => name.trim()).filter(Boolean))].sort((a,b) => a.localeCompare(b,'ko'));
  return new Promise(resolve => {
    const dialog = document.createElement('dialog');
    dialog.className = 'journal-import-choice journal-import-owner';
    dialog.setAttribute('aria-label','누구 이름으로 넣을까요?');
    dialog.innerHTML = `<form method="dialog"><h2>누구 이름으로 넣을까요?</h2><p></p>
      <label class="owner-field">기존 일지에 넣을까요?<select aria-label="기존 일지 이름 선택"></select></label>
      <label class="owner-field" hidden>새 활동가 이름<input type="text" autocomplete="off" placeholder="이름 입력"></label>
      <div class="journal-import-choice-actions"><button type="button">취소</button><button class="primary" type="submit" disabled>이 이름으로 넣기</button></div></form>`;
    const form = dialog.querySelector('form'), select = form.querySelector('select'), input = form.querySelector('input');
    const submit = form.querySelector('button[type=submit]');
    form.querySelector('p').textContent = `${month} · ${filename}에서 활동가 이름을 확인할 수 없어요.`;
    select.add(new Option('이름을 선택하세요',''));
    saved.forEach((name,index) => select.add(new Option(name,String(index))));
    select.add(new Option('새 이름 직접 입력','new'));
    if (!saved.length) select.value = 'new';
    const selectedName = () => select.value === 'new' ? input.value.trim() : select.value === '' ? '' : saved[Number(select.value)];
    function update() {
      input.parentElement.hidden = select.value !== 'new';
      submit.disabled = !selectedName();
    }
    select.addEventListener('change',() => {update(); if(select.value === 'new') input.focus();});
    input.addEventListener('input',update);
    // Use a separate result. Escape and cancellation never imply a choice.
    let result = null;
    form.addEventListener('submit',event => {
      event.preventDefault();
      const name = selectedName();
      if (!name) return;
      result = saved.find(value => value.normalize('NFKC') === name.normalize('NFKC')) || name;
      dialog.close();
    });
    form.querySelector('button[type=button]').addEventListener('click',() => dialog.close());
    dialog.addEventListener('close',() => { dialog.remove(); resolve(result); },{once:true});
    update();
    document.body.append(dialog);
    dialog.showModal();
    (saved.length ? select : input).focus();
  });
}
