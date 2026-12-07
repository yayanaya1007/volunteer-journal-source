const key = 'volunteer-journal:operations-camp-snapshots';
const reportKey = month => `volunteer-journal:operations:${month}`;
const detailsKey = month => `volunteer-journal:operations-details:${month}`;
const viewKey = month => `volunteer-journal:operations:view-town:${month}`;
const read = (storageKey, fallback) => { try { const value = JSON.parse(localStorage.getItem(storageKey) || 'null'); return value ?? fallback; } catch { return fallback; } };
const write = (storageKey, value) => localStorage.setItem(storageKey, JSON.stringify(value));
const monthInput = () => document.querySelector('.centers-page [aria-label="운영현황 보고 월"]');
const townOptions = () => [...new Set([...document.querySelectorAll('.operations-table tbody tr select[aria-label="읍면동"]')].map(select => select.value).filter(value => value && value !== '공동'))];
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
  bar.innerHTML = `<div><strong>거점 운영현황 입력</strong><small>활동월과 거점을 고른 뒤 입력할 자료 종류를 선택하세요.</small></div><label>활동월 <input type="month" aria-label="운영현황 활동월"></label><label>거점 선택 <select aria-label="화면에 볼 읍면동"></select></label><button type="button" data-enter="camp">거점캠프 운영현황 (한글파일)</button><button type="button" data-enter="township">읍면동 운영현황 (엑셀)</button><button type="button" data-enter="linkage">수요공급 연계실적</button><label>저장한 운영현황 <select aria-label="불러올 거점 운영현황 저장자료"></select></label><button type="button" data-save>해당 거점 운영현황 저장</button><button type="button" data-load>저장한 운영현황 불러오기</button><small class="cop-savebar-scope">운영현황 자료만 불러와요. 활동일지는 포함하지 않아요.</small><span role="status" aria-live="polite"></span>`;
  title.insertAdjacentElement('afterend', bar);
  if(!document.querySelector('style[data-cop-savebar]')){const style=document.createElement('style');style.dataset.copSavebar='true';style.textContent=`.cop-savebar{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:0 0 14px;padding:11px 13px;border:1px solid #d5deea;border-radius:9px;background:#fff}.cop-savebar>div{display:flex;flex-direction:column;min-width:190px;margin-right:auto}.cop-savebar strong{font-size:14px;color:#29466c}.cop-savebar small{font-size:11px;color:#718097}.cop-savebar label{display:flex;align-items:center;gap:6px;font-size:12px;color:#586984}.cop-savebar select,.cop-savebar input,.cop-savebar button{min-height:34px;padding:6px 9px;border:1px solid #cbd8e9;border-radius:6px;background:#fff;color:#2c456e}.cop-savebar button{cursor:pointer;font-weight:600}.cop-savebar button[data-save],.cop-savebar button[data-enter]{background:#eaf2ff}.cop-savebar .cop-savebar-scope{width:100%;font-size:11px;color:#718097}.cop-savebar [role=status]{width:100%;font-size:12px;color:#49627e}@media(max-width:700px){.cop-savebar>div{width:100%;margin:0}.cop-savebar label{flex:1;min-width:130px}.cop-savebar label select,.cop-savebar label input{min-width:0;max-width:100%;flex:1}.cop-savebar button{flex:1}}`;document.head.append(style);}
  const camp=bar.querySelector('[aria-label="화면에 볼 읍면동"]'),saved=bar.querySelector('[aria-label="불러올 거점 운영현황 저장자료"]'),topMonth=bar.querySelector('[aria-label="운영현황 활동월"]'),status=bar.querySelector('[role=status]'),saveButton=bar.querySelector('[data-save]'),loadButton=bar.querySelector('[data-load]');
  let townSignature=null;const refreshTowns=()=>{const names=townOptions(),signature=names.join('\u0000');if(signature===townSignature)return;townSignature=signature;const month=monthInput()?.value||'',old=camp.value,remembered=read(viewKey(month),'');camp.innerHTML=`<option value="__all__">전체보기</option>${names.map(name=>`<option value="${name.replaceAll('&','&amp;').replaceAll('"','&quot;')}">${name}</option>`).join('')}`;camp.value=names.includes(old)?old:names.includes(remembered)?remembered:names[0]||'__all__';};
  const syncTopMonth=()=>{const current=monthInput()?.value||'';if(current&&topMonth.value!==current)topMonth.value=current;};
  const refreshSnapshots=()=>{const month=monthInput()?.value||topMonth.value||'',town=camp.value,isAll=town==='__all__';saveButton.disabled=loadButton.disabled=isAll;saved.disabled=isAll;const all=read(key,[]).filter(item=>item&&item.month===month&&item.town===town);saved.innerHTML=all.map((item,index)=>`<option value="${item.id}">${timestamp(item.savedAt)}${index===all.length-1?' · 최근':''}</option>`).join('');if(!all.length)saved.innerHTML='<option value="">이 달 저장자료가 없어요</option>';status.textContent=isAll?'전체보기에서는 저장하거나 불러올 거점을 먼저 골라 주세요.':'';};
  const applyTownView=()=>{const town=camp.value,isAll=town==='__all__';for(const [table,selector,includeShared] of [['.operations-table','select[aria-label="읍면동"]',false],['.operations-program-table','select[aria-label="프로그램 거점명"]',true],['.operations-linkage-table','select[aria-label="연계실적 읍면"]',false]]){document.querySelectorAll(`${table} tbody tr`).forEach(row=>{const control=row.querySelector(selector);if(!control)return;const value=cleanTown(control.value);row.hidden=!isAll&&value!==town&&!(includeShared&&value==='공동');});}const month=monthInput()?.value||topMonth.value||'';if(month&&town!=='__all__')write(viewKey(month),town);};
  const enterSelectedSection=(kind)=>{if(camp.value==='__all__'){status.textContent='입력할 읍면동을 먼저 골라 주세요.';return;}applyTownView();const targets={camp:{section:'.operations-report[aria-label="월별 거점캠프 운영현황"]',focus:'input[aria-label="거점캠프 수"]'},township:{section:'.township-report',focus:'tbody tr:not(.operations-total-row):not([hidden]) textarea[aria-label$="활동내용"]'},linkage:{section:'.linkage-report',focus:'tbody tr:not([hidden]) select[aria-label="연계실적 읍면"]'}};const target=document.querySelector(targets[kind]?.section);if(!target)return;target.scrollIntoView({behavior:'smooth',block:'start'});const first=target.querySelector(targets[kind].focus)||target.querySelector('.operations-add button');first?.focus({preventScroll:true});};
  let refreshQueued=false;const queueRefresh=()=>{if(refreshQueued)return;refreshQueued=true;requestAnimationFrame(()=>{refreshQueued=false;syncTopMonth();refreshTowns();applyTownView();refreshSnapshots();});};
  refreshTowns();syncTopMonth();refreshSnapshots();camp.addEventListener('change',()=>{refreshSnapshots();applyTownView();});monthInput()?.addEventListener('change',()=>{syncTopMonth();refreshTowns();refreshSnapshots();applyTownView();});
  topMonth.addEventListener('change',()=>{const target=monthInput();if(target){const setter=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value')?.set;if(setter)setter.call(target,topMonth.value);else target.value=topMonth.value;target.dispatchEvent(new Event('input',{bubbles:true}));target.dispatchEvent(new Event('change',{bubbles:true}));}requestAnimationFrame(()=>{syncTopMonth();refreshTowns();refreshSnapshots();applyTownView();});});
  bar.querySelectorAll('[data-enter]').forEach(button=>button.addEventListener('click',()=>enterSelectedSection(button.dataset.enter)));
  saveButton.addEventListener('click',()=>{const month=monthInput()?.value||topMonth.value||'',town=camp.value;if(!month||!town||town==='__all__'){status.textContent='거점 선택에서 읍면동을 먼저 골라 주세요.';return;}const item={id:crypto.randomUUID(),month,town,savedAt:new Date().toISOString(),data:rowsFor(month,town)};const all=read(key,[]);write(key,[item,...all]);refreshSnapshots();saved.value=item.id;status.textContent=`${town} 운영현황을 저장했어요.`;});
  loadButton.addEventListener('click',()=>{const month=monthInput()?.value||topMonth.value||'',town=camp.value,id=saved.value;if(town==='__all__'){status.textContent='자료를 불러올 읍면동을 먼저 골라 주세요.';return;}const item=read(key,[]).find(value=>value.id===id&&value.month===month&&value.town===town);if(!item){status.textContent='선택한 거점의 저장자료를 찾지 못했어요.';return;}const current=rowsFor(month,town);if(current.rows.length||current.programs.length||current.links.length){const backup={id:crypto.randomUUID(),month,town,savedAt:new Date().toISOString(),data:current,automaticBackup:true};write(key,[backup,...read(key,[])]);}setRows(month,town,item.data);window.dispatchEvent(new CustomEvent('center-operations-load',{detail:{month,town}}));status.textContent=`${town} 운영현황을 불러왔어요.`;queueRefresh();});
  const choicesObserver=new MutationObserver(queueRefresh);choicesObserver.observe(document.body,{childList:true,subtree:true});
  let initialAttempts=0;const initialRefresh=setInterval(()=>{syncTopMonth();refreshTowns();applyTownView();refreshSnapshots();if(townOptions().length||++initialAttempts>40)clearInterval(initialRefresh);},250);
  applyTownView();
}

const observer=new MutationObserver(mount);
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
observer.observe(document.body,{childList:true,subtree:true});
