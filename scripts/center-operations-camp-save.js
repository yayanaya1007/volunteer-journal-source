const key = 'volunteer-journal:operations-camp-snapshots';
const reportKey = month => `volunteer-journal:operations:${month}`;
const detailsKey = month => `volunteer-journal:operations-details:${month}`;
const viewKey = month => `volunteer-journal:operations:view-town:${month}`;
const read = (storageKey, fallback) => { try { const value = JSON.parse(localStorage.getItem(storageKey) || 'null'); return value ?? fallback; } catch { return fallback; } };
const write = (storageKey, value) => localStorage.setItem(storageKey, JSON.stringify(value));
const monthInput = () => document.querySelector('[aria-label="운영현황 보고 월"]');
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
  if (document.querySelector('[data-camp-snapshots]')) return;
  const title = document.querySelector('.page-title');
  if (!title) return;
  const bar = document.createElement('section'); bar.dataset.campSnapshots = 'true'; bar.className = 'cop-savebar';
  bar.innerHTML = `<div><strong>읍면동별 운영현황</strong><small>읍면동을 고르면 해당 거점 자료만 보여요. 전체보기에서는 모든 거점을 함께 봅니다.</small></div><label>화면에 볼 거점 <select aria-label="화면에 볼 읍면동"></select></label><label>운영현황 저장자료 <select aria-label="불러올 거점 운영현황 저장자료"></select></label><button type="button" data-save>현재 거점 저장</button><button type="button" data-load>운영현황 불러오기</button><small class="cop-savebar-scope">읍면동 운영현황·프로그램·연계실적만 불러와요. 활동일지는 포함하지 않아요.</small><span role="status" aria-live="polite"></span>`;
  title.insertAdjacentElement('afterend', bar);
  const style=document.createElement('style');style.textContent=`.cop-savebar{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:0 0 14px;padding:11px 13px;border:1px solid #d5deea;border-radius:9px;background:#fff}.cop-savebar>div{display:flex;flex-direction:column;min-width:190px;margin-right:auto}.cop-savebar strong{font-size:14px;color:#29466c}.cop-savebar small{font-size:11px;color:#718097}.cop-savebar label{display:flex;align-items:center;gap:6px;font-size:12px;color:#586984}.cop-savebar select,.cop-savebar button{min-height:34px;padding:6px 9px;border:1px solid #cbd8e9;border-radius:6px;background:#fff;color:#2c456e}.cop-savebar button{cursor:pointer;font-weight:600}.cop-savebar button[data-save]{background:#eaf2ff}.cop-savebar [role=status]{width:100%;font-size:12px;color:#49627e}@media(max-width:700px){.cop-savebar>div{width:100%;margin:0}.cop-savebar label{flex:1;min-width:130px}.cop-savebar label select{min-width:0;max-width:100%;flex:1}.cop-savebar button{flex:1}}`;document.head.append(style);
  const camp=bar.querySelector('[aria-label="화면에 볼 읍면동"]'),saved=bar.querySelector('[aria-label="불러올 거점 운영현황 저장자료"]'),status=bar.querySelector('[role=status]'),saveButton=bar.querySelector('[data-save]'),loadButton=bar.querySelector('[data-load]');
  let townSignature=null;const refreshTowns=()=>{const names=townOptions(),signature=names.join('\u0000');if(signature===townSignature)return;townSignature=signature;const month=monthInput()?.value||'',old=camp.value,remembered=read(viewKey(month),'');camp.innerHTML=`<option value="__all__">전체보기</option>${names.map(name=>`<option value="${name.replaceAll('&','&amp;').replaceAll('"','&quot;')}">${name}</option>`).join('')}`;camp.value=names.includes(old)?old:names.includes(remembered)?remembered:names[0]||'__all__';};
  const refreshSnapshots=()=>{const month=monthInput()?.value||'',town=camp.value,isAll=town==='__all__';saveButton.disabled=loadButton.disabled=isAll;saved.disabled=isAll;const all=read(key,[]).filter(item=>item&&item.month===month&&item.town===town);saved.innerHTML=all.map((item,index)=>`<option value="${item.id}">${timestamp(item.savedAt)}${index===all.length-1?' · 최근':''}</option>`).join('');if(!all.length)saved.innerHTML='<option value="">이 달 저장자료가 없어요</option>';status.textContent=isAll?'전체보기에서는 저장자료를 불러오거나 저장할 읍면동을 먼저 골라 주세요.':'';};
  const applyTownView=()=>{const town=camp.value,isAll=town==='__all__';for(const [table,selector,includeShared] of [['.operations-table','select[aria-label="읍면동"]',false],['.operations-program-table','select[aria-label="프로그램 거점명"]',true],['.operations-linkage-table','select[aria-label="연계실적 읍면"]',false]]){document.querySelectorAll(`${table} tbody tr`).forEach(row=>{const control=row.querySelector(selector);if(!control)return;const value=cleanTown(control.value);row.hidden=!isAll&&value!==town&&!(includeShared&&value==='공동');});}const month=monthInput()?.value||'';if(month&&town!=='__all__')write(viewKey(month),town);};
  let refreshQueued=false;const queueRefresh=()=>{if(refreshQueued)return;refreshQueued=true;requestAnimationFrame(()=>{refreshQueued=false;refreshTowns();applyTownView();refreshSnapshots();});};
  refreshTowns();refreshSnapshots();camp.addEventListener('change',()=>{refreshSnapshots();applyTownView();});monthInput()?.addEventListener('change',()=>{refreshTowns();refreshSnapshots();applyTownView();});
  saveButton.addEventListener('click',()=>{const month=monthInput()?.value||'',town=camp.value;if(!month||!town||town==='__all__'){status.textContent='화면에 볼 거점에서 읍면동을 먼저 골라 주세요.';return;}const item={id:crypto.randomUUID(),month,town,savedAt:new Date().toISOString(),data:rowsFor(month,town)};const all=read(key,[]);write(key,[item,...all]);refreshSnapshots();saved.value=item.id;status.textContent=`${town} 저장자료를 보관했어요.`;});
  loadButton.addEventListener('click',()=>{const month=monthInput()?.value||'',town=camp.value,id=saved.value;if(town==='__all__'){status.textContent='자료를 불러올 읍면동을 먼저 골라 주세요.';return;}const item=read(key,[]).find(value=>value.id===id);if(!item){status.textContent='불러올 저장자료를 선택해 주세요.';return;}const current=rowsFor(month,town);if(current.rows.length||current.programs.length||current.links.length){const backup={id:crypto.randomUUID(),month,town,savedAt:new Date().toISOString(),data:current,automaticBackup:true};write(key,[backup,...read(key,[])]);}setRows(month,town,item.data);status.textContent=`${town} 자료를 불러왔어요. 화면을 새로 고칠게요.`;window.location.reload();});
  const choicesObserver=new MutationObserver(queueRefresh);choicesObserver.observe(document.body,{childList:true,subtree:true});
  let initialAttempts=0;const initialRefresh=setInterval(()=>{refreshTowns();applyTownView();refreshSnapshots();if(townOptions().length||++initialAttempts>40)clearInterval(initialRefresh);},250);
  applyTownView();
}

const observer=new MutationObserver(mount);
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
observer.observe(document.body,{childList:true,subtree:true});
