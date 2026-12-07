const key = 'volunteer-journal:operations-camp-snapshots';
const reportKey = month => `volunteer-journal:operations:${month}`;
const detailsKey = month => `volunteer-journal:operations-details:${month}`;
const viewKey = month => `volunteer-journal:operations:view-town:${month}`;
const read = (storageKey, fallback) => { try { const value = JSON.parse(localStorage.getItem(storageKey) || 'null'); return value ?? fallback; } catch { return fallback; } };
const write = (storageKey, value) => localStorage.setItem(storageKey, JSON.stringify(value));
const monthInput = () => document.querySelector('.centers-page [aria-label="운영현황 보고 월"]');
const townOptions = () => Array.from(document.querySelectorAll('.centers-page #center-select option'), option => option.value);
const cleanTown = value => String(value || '').trim();
const timestamp = value => new Date(value).toLocaleString('ko-KR', { year:'numeric', month:'2-digit', day:'2-digit', hour:'2-digit', minute:'2-digit' });

function rowsFor(month, town) {
  const rows = read(reportKey(month), []), extras = read(detailsKey(month), {townshipCount:'',campCount:'',newCampCount:'',programRows:[],linkageRows:[]});
  return {
    rows: rows.filter(row => cleanTown(row.town) === town),
    programs: (extras.programRows || []).filter(row => cleanTown(row.center) === town),
    links: (extras.linkageRows || []).filter(row => cleanTown(row.town) === town),
    summary: { campCount: extras.campCount || '', newCampCount: extras.newCampCount || '' },
  };
}

function setRows(month, town, payload) {
  const rows = read(reportKey(month), []), extras = read(detailsKey(month), {townshipCount:'',campCount:'',newCampCount:'',programRows:[],linkageRows:[]});
  const keepRows = rows.filter(row => cleanTown(row.town) !== town);
  const keepPrograms = (extras.programRows || []).filter(row => cleanTown(row.center) !== town);
  const keepLinks = (extras.linkageRows || []).filter(row => cleanTown(row.town) !== town);
  write(reportKey(month), [...keepRows, ...(payload.rows || [])]);
  write(detailsKey(month), {
    ...extras,
    campCount: payload.summary?.campCount ?? extras.campCount,
    newCampCount: payload.summary?.newCampCount ?? extras.newCampCount,
    programRows: [...keepPrograms, ...(payload.programs || [])],
    linkageRows: [...keepLinks, ...(payload.links || [])],
  });
  const monthsKey = 'volunteer-journal:operations:months';
  const months = read(monthsKey, []);
  if (!months.includes(month)) write(monthsKey, [...months, month].sort((a,b)=>b.localeCompare(a)));
}

function mount() {
  const page=document.querySelector('.centers-page');
  if(!page){document.querySelector('[data-camp-snapshots]')?.remove();return;}
  if (page.querySelector('[data-camp-snapshots]')) return;
  const title = page.querySelector('.page-title');
  if (!title) return;
  const bar = document.createElement('section'); bar.dataset.campSnapshots = 'true'; bar.className = 'cop-savebar';
  bar.innerHTML = `<div><strong>거점 운영현황 입력</strong><small>활동월과 거점을 고르고 선택 적용을 눌러 주세요.</small></div><label class="cop-choice">활동월 <input type="month" aria-label="운영현황 활동월"></label><label class="cop-choice">거점 선택 <select aria-label="화면에 볼 읍면동"></select></label><button type="button" data-apply>선택 적용</button><button type="button" data-enter="camp">거점캠프 운영현황 (한글파일)</button><button type="button" data-enter="township">읍면동 운영현황 (엑셀)</button><button type="button" data-enter="linkage">수요공급 연계실적</button><label>저장한 운영현황 <select aria-label="불러올 거점 운영현황 저장자료"></select></label><button type="button" data-save>해당 거점 운영현황 저장</button><button type="button" data-load>저장한 운영현황 불러오기</button><small class="cop-savebar-scope">운영현황 자료만 불러와요. 활동일지는 포함하지 않아요.</small><span role="status" aria-live="polite"></span>`;
  title.insertAdjacentElement('afterend', bar);
  if(!document.querySelector('style[data-cop-savebar]')){const style=document.createElement('style');style.dataset.copSavebar='true';style.textContent=`.cop-savebar{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:0 0 14px;padding:11px 13px;border:1px solid #d5deea;border-radius:9px;background:#fff}.cop-savebar>div{display:flex;flex-direction:column;min-width:190px;margin-right:auto}.cop-savebar strong{font-size:14px;color:#29466c}.cop-savebar small{font-size:11px;color:#718097}.cop-savebar label{display:flex;align-items:center;gap:6px;font-size:12px;color:#586984}.cop-savebar select,.cop-savebar input,.cop-savebar button{min-height:34px;padding:6px 9px;border:1px solid #cbd8e9;border-radius:6px;background:#fff;color:#2c456e}.cop-savebar button{cursor:pointer;font-weight:600}.cop-savebar button[data-save],.cop-savebar button[data-enter]{background:#eaf2ff}.cop-savebar .cop-savebar-scope{width:100%;font-size:11px;color:#718097}.cop-savebar label.cop-choice{flex-direction:column;align-items:stretch;gap:3px;font-size:14px;font-weight:600}.cop-savebar .cop-choice :is(input,select){width:clamp(148px,17vw,210px);height:48px;font-size:17px}.cop-savebar button[data-apply]{min-height:48px;padding:8px 18px;background:#deecfb;border-color:#9ab9db;color:#234d7a;font-size:16px}.cop-savebar button[data-apply][data-confirmed="true"]{background:#234d7a;border-color:#234d7a;color:#fff}.cop-savebar button:disabled{opacity:.55;cursor:default}.cop-savebar [role=status]{width:100%;font-size:12px;color:#49627e}@media(max-width:700px){.cop-savebar>div{width:100%;margin:0}.cop-savebar label{flex:1;min-width:130px}.cop-savebar label select,.cop-savebar label input{min-width:0;max-width:100%;flex:1}.cop-savebar .cop-choice :is(input,select){flex:none;width:100%}.cop-savebar button{flex:1}}`;document.head.append(style);}
  const camp=bar.querySelector('[aria-label="화면에 볼 읍면동"]'),saved=bar.querySelector('[aria-label="불러올 거점 운영현황 저장자료"]'),topMonth=bar.querySelector('[aria-label="운영현황 활동월"]'),status=bar.querySelector('[role=status]'),saveButton=bar.querySelector('[data-save]'),loadButton=bar.querySelector('[data-load]');
  const applyButton=bar.querySelector('[data-apply]');
  const entryButtons=[...bar.querySelectorAll('[data-enter]')];
  const names=townOptions();
  camp.replaceChildren(new Option('전체보기','__all__'),...names.map(name=>new Option(name,name)));
  const rememberedTown=month=>{
    const remembered=read(viewKey(month),'');
    return names.includes(remembered)||remembered==='__all__'?remembered:names[0]||'__all__';
  };
  let appliedMonth=monthInput().value, appliedTown=rememberedTown(appliedMonth);
  let confirmed=false;
  function showAppliedSelection(){
    topMonth.value=appliedMonth;
    camp.value=appliedTown;
    bar.dataset.appliedMonth=appliedMonth;
    bar.dataset.appliedTown=appliedTown;
  }
  function refreshControls(){
    const pending=camp.value!==appliedTown||topMonth.value!==appliedMonth;
    const needsTown=pending||appliedTown==='__all__';
    bar.dataset.pending=String(pending);
    const showConfirmation=confirmed&&!pending;
    applyButton.dataset.confirmed=String(showConfirmation);
    const label=showConfirmation?'적용 완료':'선택 적용';
    if(applyButton.textContent!==label)applyButton.textContent=label;
    saveButton.disabled=loadButton.disabled=saved.disabled=needsTown;
    entryButtons.forEach(button=>{button.disabled=needsTown;});
    const addButton=page.querySelector('.linkage-report .operations-add button');
    if(addButton)addButton.disabled=needsTown;
    applyButton.disabled=!/^20\d{2}-(0[1-9]|1[0-2])$/.test(topMonth.value);
  }
  function refreshSnapshots(){
    const items=read(key,[]).filter(item=>item.month===appliedMonth&&item.town===appliedTown);
    saved.replaceChildren(...items.map(item=>new Option(timestamp(item.savedAt),item.id)));
    if(!items.length)saved.add(new Option('이 달 저장자료가 없어요',''));
  }
  function applyTownView(){
    const showAll=appliedTown==='__all__';
    for(const cell of page.querySelectorAll('[data-linkage-town]')){
      cell.closest('tr').hidden=!showAll&&cell.dataset.linkageTown!==appliedTown;
    }
    for(const field of page.querySelectorAll('.operations-table tbody select[aria-label="읍면동"]')){
      field.closest('tr').hidden=!showAll&&field.value!==appliedTown;
    }
    for(const row of page.querySelectorAll('.operations-program-table tbody tr')){
      const town=row.cells[0]?.textContent.trim();
      row.hidden=!showAll&&town!==appliedTown&&town!=='공동';
    }
  }
  function appliedMessage(){
    return appliedTown==='__all__'?'전체보기예요. 연계실적을 추가하려면 거점을 골라 적용해 주세요.':
      `${appliedMonth.slice(0,4)}년 ${Number(appliedMonth.slice(5))}월 · ${appliedTown} 적용됨`;
  }
  function refresh(){
    const month=monthInput()?.value;
    if(!month)return;
    if(month!==appliedMonth){
      confirmed=false;
      appliedMonth=month;
      appliedTown=rememberedTown(month);
      showAppliedSelection();
      refreshSnapshots();
      status.textContent=appliedMessage();
    }
    applyTownView();
    refreshControls();
  }
  function applySelection(){
    const nextMonth=topMonth.value, nextTown=camp.value, target=monthInput();
    if(!target||applyButton.disabled)return;
    if(target.value!==nextMonth){
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(target,nextMonth);
      target.dispatchEvent(new Event('input',{bubbles:true}));
      target.dispatchEvent(new Event('change',{bubbles:true}));
    }
    confirmed=true;
    appliedMonth=nextMonth;
    appliedTown=nextTown;
    write(viewKey(appliedMonth),appliedTown);
    showAppliedSelection();
    refreshSnapshots();
    refresh();
    status.textContent=appliedMessage();
  }
  for(const field of [camp,topMonth]){
    field.addEventListener('input',updateDraft);
    field.addEventListener('change',updateDraft);
  }
  function updateDraft(){
    if(camp.value!==appliedTown||topMonth.value!==appliedMonth)confirmed=false;
    refreshControls();
    status.textContent=bar.dataset.pending==='true'?'선택 적용을 눌러 주세요.':appliedMessage();
  }
  applyButton.addEventListener('click',applySelection);
  const targets={
    camp:['.operations-report[aria-label="월별 거점캠프 운영현황"]','input[aria-label="거점캠프 수"]'],
    township:['.township-report','tbody tr:not([hidden]) textarea[aria-label$="활동내용"]'],
    linkage:['.linkage-report','tbody tr:not([hidden]) input[aria-label="수요처 구분"]']
  };
  for(const button of entryButtons)button.addEventListener('click',()=>{
    const [section,selector]=targets[button.dataset.enter],target=page.querySelector(section);
    target?.scrollIntoView({behavior:'smooth',block:'start'});
    const first=target?.querySelector(selector)||target?.querySelector('.operations-add button');
    first?.focus({preventScroll:true});
  });
  saveButton.addEventListener('click',()=>{const month=monthInput()?.value||topMonth.value||'',town=camp.value;if(!month||!town||town==='__all__'){status.textContent='거점 선택에서 읍면동을 먼저 골라 주세요.';return;}const item={id:crypto.randomUUID(),month,town,savedAt:new Date().toISOString(),data:rowsFor(month,town)};const all=read(key,[]);write(key,[item,...all]);refreshSnapshots();saved.value=item.id;status.textContent=`${town} 운영현황을 저장했어요.`;});
  loadButton.addEventListener('click',()=>{const month=monthInput()?.value||topMonth.value||'',town=camp.value,id=saved.value;if(town==='__all__'){status.textContent='자료를 불러올 읍면동을 먼저 골라 주세요.';return;}const item=read(key,[]).find(value=>value.id===id&&value.month===month&&value.town===town);if(!item){status.textContent='선택한 거점의 저장자료를 찾지 못했어요.';return;}const current=rowsFor(month,town);if(current.rows.length||current.programs.length||current.links.length){const backup={id:crypto.randomUUID(),month,town,savedAt:new Date().toISOString(),data:current,automaticBackup:true};write(key,[backup,...read(key,[])]);}setRows(month,town,item.data);window.dispatchEvent(new CustomEvent('center-operations-load',{detail:{month,town}}));status.textContent=`${town} 운영현황을 불러왔어요.`;refresh();});
  showAppliedSelection();
  refreshSnapshots();
  refresh();
  status.textContent=appliedMessage();
  page.addEventListener('change',event=>{
    if(!bar.contains(event.target))queueMicrotask(refresh);
  });
  const choicesObserver=new MutationObserver(records=>{
    if(records.some(record=>!bar.contains(record.target)))refresh();
  });
  choicesObserver.observe(page,{childList:true,subtree:true});

}

const observer=new MutationObserver(mount);
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
observer.observe(document.body,{childList:true,subtree:true});
