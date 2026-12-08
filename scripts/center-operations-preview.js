import initHwp, { HwpDocument } from '../assets/rhwp-VciUJEJo.js';
import { strFromU8, unzipSync } from '../assets/source-layout-zip.js';

const monthValue = () => document.querySelector('[aria-label="운영현황 보고 월"]')?.value || '';
const load = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key) || 'null') ?? fallback; } catch { return fallback; } };
const esc = (value) => String(value ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const num = value => Math.max(0, Number.parseInt(String(value ?? ''), 10) || 0);
const money = value => num(value).toLocaleString('ko-KR');
const colName = index => { let name = ''; for (let n = index + 1; n; n = Math.floor((n - 1) / 26)) name = String.fromCharCode(65 + ((n - 1) % 26)) + name; return name; };
const centers = () => Array.from(document.querySelectorAll('.centers-page #center-select option'), option => option.value);
const rowGroups = row => [...new Set([...(row.selectedGroups || []), ...String(row.extraGroups || row.groupNames || '').split(/[\n,，;；]+/).map(x => x.trim()).filter(Boolean)])];
const reportRows = month => load(`volunteer-journal:operations:${month}`, []).filter(Boolean);
const extras = month => load(`volunteer-journal:operations-details:${month}`, { programRows: [], linkageRows: [] });
const expenseText = row => [['운영비',row.operatingExpense],['재료비',row.materialExpense],['급식비',row.mealExpense],['기타',row.otherExpense]].filter(([,v])=>v).map(([k,v])=>`${k}: ${v}`).join('\n');
const safeGroups = (town, settings) => Array.isArray(settings[town]) ? settings[town] : [];

function workbookSheets(month) {
  const rows = reportRows(month), ext = extras(month), townNames = centers();
  const sorted = [...rows].filter(r => r.town || r.category || rowGroups(r).length || r.activities).sort((a,b)=>townNames.indexOf(a.town)-townNames.indexOf(b.town));
  const groupsByTown = load('volunteer-journal:centers', {});
  const programs = (ext.programRows || []).filter(r => r.program || r.content || r.participants || r.date);
  const activities = sorted.flatMap(r => String(r.activities || '').split(/[\n]+/).map(s=>s.trim()).filter(Boolean).map(text=>[r.town,text]));
  const matrixTowns = townNames.slice(0, 15);
  const groupArrays = matrixTowns.map(town => {
    const row = sorted.find(r => r.town === town);
    const fromSettings = safeGroups(town, groupsByTown);
    const names = row ? rowGroups(row) : [];
    return [...new Set([...fromSettings, ...names])];
  });
  const maxGroups = Math.max(0,...groupArrays.map(x=>x.length));
  const peopleByTown = new Map(sorted.map(r=>[r.town,num(r.participants)]));
  const countByTown = new Map(sorted.map(r=>[r.town,num(r.participationCount)]));
  const left = matrixTowns.slice(0,7), right = matrixTowns.slice(7,14);
  const namesFor = town => groupArrays[matrixTowns.indexOf(town)] || [];
  const maxRows = Math.max(maxGroups,1);
  const matrix = [
    ['순번↓',...left,'순번',...right,'합계'],
    ['참여인원→',...left.map(t=>money(peopleByTown.get(t))),'',...right.map(t=>money(peopleByTown.get(t))),money(sorted.reduce((s,r)=>s+num(r.participants),0))],
    ['프로그램\n참여횟수',...left.map(t=>money(countByTown.get(t))),'',...right.map(t=>money(countByTown.get(t))),money(sorted.reduce((s,r)=>s+num(r.participationCount),0))],
  ];
  for(let i=0;i<maxRows;i++) matrix.push([String(i+1),...left.map(t=>namesFor(t)[i]||''),String(i+1),...right.map(t=>namesFor(t)[i]||''),'']);
  const detail = [
    [`${Number(month.slice(5))}월 자원봉사 읍면동 운영 현황`,'','','','','','','','',''],
    ['','','','','','','','(단위 : 개, 명, 천원)','',''],
    [],
    ['구분','시군명','읍면동','참여\n봉사단수','봉사단명','참여\n인원','참여\n횟수','활동내용','비  고'],
    ['', '계','',String(sorted.reduce((s,r)=>s+rowGroups(r).length,0)),'',String(sorted.reduce((s,r)=>s+num(r.participants),0)),String(sorted.reduce((s,r)=>s+num(r.participationCount),0)),'',`총 사용액: ${money(sorted.reduce((s,r)=>s+num(r.operatingExpense)+num(r.materialExpense)+num(r.mealExpense)+num(r.otherExpense),0))}`],
    ...sorted.map((r,i)=>[r.category,i===0?'논산시':'',r.town,String(rowGroups(r).length),rowGroups(r).join('\n'),r.participants,r.participationCount,r.activities,expenseText(r)]),
  ];
  const activitySheet = [['','봉사내용'], ...activities];
  const matrixSheet = matrix;
  const roster = [['읍면동','단체명'],...matrixTowns.flatMap(t=>safeGroups(t,groupsByTown).map((name,i)=>[i===0?t:'',name]))];
  return [
    {name:`${Number(month.slice(5))}월`,rows:detail,widths:[96,82,92,86,190,78,78,250,150]},
    {name:'봉사내용',rows:activitySheet,widths:[120,440]},
    {name:'참여인원 및 참여횟수',rows:matrixSheet,widths:[112,...Array(7).fill(118),90,...Array(7).fill(118),98]},
    {name:'단체',rows:roster,widths:[150,260]},
  ];
}

function renderSheet(host, sheet) {
  const rows = sheet.rows;
  const table = document.createElement('table'); table.className = 'cop-sheet';
  const colgroup = document.createElement('colgroup');
  colgroup.innerHTML = `<col class="cop-row-index"><col style="width:${sheet.widths[0]}px">` + sheet.widths.slice(1).map(w=>`<col style="width:${w}px">`).join('');
  table.append(colgroup);
  const body = document.createElement('tbody');
  rows.forEach((values,index)=>{
    const tr=document.createElement('tr'); const rn=document.createElement('th');rn.className='cop-row-num';rn.textContent=String(index+1);tr.append(rn);
    values.forEach((value,col)=>{const td=document.createElement('td');td.textContent=String(value??'');if(index===0||index===3&&sheet.name==='11월'||sheet.name==='참여인원 및 참여횟수'&&index<3)td.classList.add('cop-header');if(index===0&&sheet.name==='11월')td.classList.add('cop-title');if(sheet.name==='11월'&&index===4)td.classList.add('cop-total');if(col===0&&sheet.name==='봉사내용')td.classList.add('cop-label');if(col===0&&sheet.name==='단체')td.classList.add('cop-label');tr.append(td);});
    while(tr.children.length<sheet.widths.length+1){const td=document.createElement('td');tr.append(td);}
    body.append(tr);
  });
  table.append(body);host.replaceChildren(table);
}

function excelColor(node,fallback=''){
  const color=node?.querySelector('fgColor, color');if(!color)return fallback;
  const rgb=color.getAttribute('rgb');if(rgb)return '#'+rgb.slice(-6);
  return fallback;
}
function excelStyles(files){
  const ns='http://schemas.openxmlformats.org/spreadsheetml/2006/main',xml=new DOMParser().parseFromString(strFromU8(files['xl/styles.xml']||new Uint8Array()),'application/xml');
  const fonts=[...xml.getElementsByTagNameNS(ns,'font')].map(font=>({bold:!!font.getElementsByTagNameNS(ns,'b').length,italic:!!font.getElementsByTagNameNS(ns,'i').length,size:font.getElementsByTagNameNS(ns,'sz').item(0)?.getAttribute('val'),name:font.getElementsByTagNameNS(ns,'name').item(0)?.getAttribute('val'),color:excelColor(font)}));
  const fills=[...xml.getElementsByTagNameNS(ns,'fill')].map(fill=>excelColor(fill));
  const borders=[...xml.getElementsByTagNameNS(ns,'border')].map(border=>{const sides={};for(const side of ['left','right','top','bottom']){const node=border.getElementsByTagNameNS(ns,side).item(0);if(node&&node.getAttribute('style'))sides[side]=`1px solid ${excelColor(node,'#64748b')}`;}return sides;});
  const xfs=[...xml.getElementsByTagNameNS(ns,'cellXfs')][0];return [...(xfs?.children||[])].map(xf=>{const align=xf.getElementsByTagNameNS(ns,'alignment').item(0);return {font:fonts[Number(xf.getAttribute('fontId')||0)]||{},fill:fills[Number(xf.getAttribute('fillId')||0)]||'',border:borders[Number(xf.getAttribute('borderId')||0)]||{},align:align?{horizontal:align.getAttribute('horizontal'),vertical:align.getAttribute('vertical'),wrap:align.getAttribute('wrapText')==='1'}:{}};});
}
function parseExcelBlob(blob){
  const MAIN='http://schemas.openxmlformats.org/spreadsheetml/2006/main',REL='http://schemas.openxmlformats.org/officeDocument/2006/relationships',PKG='http://schemas.openxmlformats.org/package/2006/relationships';
  const files=unzipSync(new Uint8Array(blob));const parse=name=>{const xml=new DOMParser().parseFromString(strFromU8(files[name]),'application/xml');if(xml.querySelector('parsererror'))throw new Error('엑셀 미리보기 시트를 읽지 못했습니다.');return xml;};
  const book=parse('xl/workbook.xml'),rels=parse('xl/_rels/workbook.xml.rels'),relations=new Map([...rels.getElementsByTagNameNS(PKG,'Relationship')].map(r=>[r.getAttribute('Id'),r.getAttribute('Target')]));
  const shared=files['xl/sharedStrings.xml']?parse('xl/sharedStrings.xml'):null,strings=shared?[...shared.getElementsByTagNameNS(MAIN,'si')].map(si=>[...si.getElementsByTagNameNS(MAIN,'t')].map(t=>t.textContent||'').join('')):[],styles=excelStyles(files);
  return [...book.getElementsByTagNameNS(MAIN,'sheet')].map(sheet=>{
    const target=relations.get(sheet.getAttributeNS(REL,'id'))||'',path=target.startsWith('/')?target.slice(1):target.startsWith('xl/')?target:`xl/${target.replace(/^\.\//,'')}`,xml=parse(path),cells=new Map();let maxRow=0,maxCol=0;
    for(const row of [...xml.getElementsByTagNameNS(MAIN,'sheetData')][0]?.children||[]){const r=Number(row.getAttribute('r'));maxRow=Math.max(maxRow,r);for(const cell of [...row.children].filter(x=>x.localName==='c')){const ref=cell.getAttribute('r')||'',col=ref.match(/^[A-Z]+/i)?.[0].toUpperCase()||'A',ci=col.split('').reduce((n,ch)=>n*26+ch.charCodeAt(0)-64,0),ri=Number(ref.match(/\d+/)?.[0]||r),type=cell.getAttribute('t'),v=cell.getElementsByTagNameNS(MAIN,'v').item(0)?.textContent||'',value=type==='inlineStr'?[...cell.getElementsByTagNameNS(MAIN,'t')].map(t=>t.textContent||'').join(''):type==='s'?strings[Number(v)]||'':v;cells.set(`${ri}:${ci}`,{value,style:styles[Number(cell.getAttribute('s')||0)]||{}});maxCol=Math.max(maxCol,ci);}}
    const merges=[...xml.getElementsByTagNameNS(MAIN,'mergeCell')].map(node=>node.getAttribute('ref')).filter(Boolean),rowHeights=new Map([...xml.getElementsByTagNameNS(MAIN,'row')].map(row=>[Number(row.getAttribute('r')),Number(row.getAttribute('ht')||0)])),colWidths=[];
    for(const col of [...xml.getElementsByTagNameNS(MAIN,'col')])for(let n=Number(col.getAttribute('min'));n<=Number(col.getAttribute('max'));n++)colWidths[n]=Number(col.getAttribute('width')||10);
    return {name:sheet.getAttribute('name'),cells,maxRow,maxCol,merges,rowHeights,colWidths};
  });
}
function renderWorkbookSheet(host,sheet){
  const table=document.createElement('table');table.className='cop-sheet';const cg=document.createElement('colgroup'),index=document.createElement('col');index.className='cop-row-index';cg.append(index);
  for(let col=1;col<=sheet.maxCol;col++){const node=document.createElement('col');node.style.width=`${Math.max(58,Math.min(380,(sheet.colWidths[col]||10)*7+5))}px`;cg.append(node);}table.append(cg);
  const thead=document.createElement('thead'),hr=document.createElement('tr'),blank=document.createElement('th');blank.className='cop-col-head cop-row-num';hr.append(blank);for(let col=1;col<=sheet.maxCol;col++){const th=document.createElement('th');th.className='cop-col-head';th.textContent=colName(col-1);hr.append(th);}thead.append(hr);table.append(thead);
  const merges=new Map(),covered=new Set();for(const ref of sheet.merges){const match=ref.match(/^([A-Z]+)(\d+):([A-Z]+)(\d+)$/);if(!match)continue;const [,c1,r1,c2,r2]=match,ci=c1.split('').reduce((n,ch)=>n*26+ch.charCodeAt(0)-64,0),cj=c2.split('').reduce((n,ch)=>n*26+ch.charCodeAt(0)-64,0),ri=Number(r1),rj=Number(r2);merges.set(`${ri}:${ci}`,{rows:rj-ri+1,cols:cj-ci+1});for(let r=ri;r<=rj;r++)for(let c=ci;c<=cj;c++)if(r!==ri||c!==ci)covered.add(`${r}:${c}`);}
  const body=document.createElement('tbody');for(let r=1;r<=sheet.maxRow;r++){const tr=document.createElement('tr');const ht=sheet.rowHeights.get(r);if(ht)tr.style.height=`${Math.max(22,ht*1.33)}px`;const th=document.createElement('th');th.className='cop-row-num';th.textContent=String(r);tr.append(th);for(let c=1;c<=sheet.maxCol;c++){if(covered.has(`${r}:${c}`))continue;const td=document.createElement('td'),item=sheet.cells.get(`${r}:${c}`),merge=merges.get(`${r}:${c}`),style=item?.style||{};if(merge){if(merge.cols>1)td.colSpan=merge.cols;if(merge.rows>1)td.rowSpan=merge.rows;}td.textContent=item?.value||'';const font=style.font||{};if(font.bold)td.style.fontWeight='700';if(font.italic)td.style.fontStyle='italic';if(font.size)td.style.fontSize=`${Math.max(9,Number(font.size)*0.9)}px`;if(font.name)td.style.fontFamily=`'${font.name}',Arial,sans-serif`;if(font.color)td.style.color=font.color;if(style.fill)td.style.backgroundColor=style.fill;for(const [side,border] of Object.entries(style.border||{}))td.style[`border${side[0].toUpperCase()+side.slice(1)}`]=border;if(style.align?.horizontal)td.style.textAlign=style.align.horizontal==='center'?'center':style.align.horizontal==='right'?'right':'left';if(style.align?.vertical)td.style.verticalAlign=style.align.vertical==='center'?'middle':style.align.vertical;if(style.align?.wrap)td.style.whiteSpace='pre-wrap';tr.append(td);}body.append(tr);}table.append(body);host.replaceChildren(table);
}

function addStyle(){if(document.getElementById('center-operations-preview-style'))return;const s=document.createElement('style');s.id='center-operations-preview-style';s.textContent=`
.cop-backdrop[hidden]{display:none}.cop-backdrop{position:fixed;inset:0;z-index:99999;background:#101828a8;display:flex;align-items:center;justify-content:center;padding:16px;font:14px/1.45 Arial,'Malgun Gothic',sans-serif;color:#1f2937}.cop-dialog{width:min(1240px,96vw);height:min(900px,94vh);background:#f8fafc;border-radius:10px;box-shadow:0 20px 70px #0005;display:flex;flex-direction:column;overflow:hidden}.cop-top{display:flex;align-items:center;gap:12px;padding:12px 16px;background:white;border-bottom:1px solid #d7dee8}.cop-top strong{font-size:16px}.cop-top small{color:#667085}.cop-close{margin-left:auto;border:0;background:white;font-size:22px;cursor:pointer}.cop-tabs{display:flex;gap:6px;padding:9px 14px;background:#f2f4f7;border-bottom:1px solid #d7dee8}.cop-tabs button,.cop-sheets button{border:1px solid #c7d0dd;border-radius:5px;background:#fff;padding:7px 12px;cursor:pointer}.cop-tabs button.active,.cop-sheets button.active{background:#dceafe;border-color:#6792d1;color:#173e74;font-weight:700}.cop-body{flex:1;min-height:0;overflow:auto;padding:12px;background:#e7ebf0}.cop-view{display:none}.cop-view.active{display:block}.cop-paper{width:min(100%,850px);margin:0 auto 15px;padding:24px;background:white;box-shadow:0 1px 8px #0002}.cop-paper img{display:block;width:100%;height:auto}.cop-pages{display:flex;justify-content:center;align-items:center;gap:14px;margin:7px}.cop-pages button{padding:5px 12px}.cop-xlsx{background:white;border:1px solid #cbd5e1;overflow:auto;max-height:100%;box-shadow:0 1px 6px #0002}.cop-toolbar{height:31px;padding:6px 11px;color:#526175;background:#f5f7fa;border-bottom:1px solid #dce2e9;font-size:12px}.cop-grid{overflow:auto;max-height:calc(min(900px,94vh) - 175px)}.cop-sheet{border-collapse:collapse;table-layout:fixed;background:white;font:12px Arial,'Malgun Gothic',sans-serif}.cop-sheet td{height:24px;min-width:42px;padding:3px 7px;border:1px solid #d9dee6;white-space:pre-wrap;overflow-wrap:anywhere;vertical-align:middle}.cop-sheet .cop-row-index{width:40px;min-width:40px}.cop-sheet .cop-row-num{position:sticky;left:0;z-index:1;width:40px;background:#f2f4f7;border:1px solid #ccd3de;text-align:center;color:#667085;font-weight:400}.cop-sheet .cop-header{background:#e8eef7;font-weight:700;text-align:center}.cop-sheet .cop-title{font-size:17px;text-align:center;height:36px}.cop-sheet .cop-total{background:#f4f7fb;font-weight:700}.cop-sheet .cop-label{background:#f6f8fb;font-weight:700}.cop-sheets{display:flex;gap:3px;padding:7px 9px;background:#f2f4f7;border-top:1px solid #ccd3de;overflow:auto}.cop-sheets button{border-radius:4px 4px 0 0;white-space:nowrap;padding:5px 10px}.cop-error{background:white;border:1px solid #e5b4b4;color:#913333;padding:20px;text-align:center}.cop-footer{padding:9px 14px;background:white;border-top:1px solid #d7dee8;display:flex;justify-content:flex-end}.cop-footer button{padding:7px 13px}`;document.head.append(s);}

function mount() {
  let session = 0, current = 1, pageCount = 0, doc = null, imageUrl = '';
  const shell=document.createElement('div');shell.className='cop-backdrop';shell.hidden=true;
  shell.innerHTML=`<div class="cop-dialog" role="dialog" aria-modal="true" aria-label="거점 운영현황 파일 미리보기"><header class="cop-top"><strong>운영현황 파일 미리보기</strong><small>내려받는 한글·엑셀 파일 모양으로 보여드려요.</small><button class="cop-close" aria-label="미리보기 닫기">×</button></header><nav class="cop-tabs"><button data-kind="hwp" class="active">한글 파일</button><button data-kind="excel">엑셀 파일</button></nav><div class="cop-body"><div class="cop-view active" data-view="hwp"><div class="cop-pages"><button data-page="prev">이전 쪽</button><span>한글 파일을 준비하고 있어요.</span><button data-page="next">다음 쪽</button></div><div class="cop-hwp-pages"></div></div><div class="cop-view" data-view="excel"><div class="cop-xlsx"><div class="cop-toolbar">보기 전용 · 셀 내용은 거점 운영현황 입력값을 사용해요.</div><div class="cop-grid"></div><nav class="cop-sheets"></nav></div></div></div><footer class="cop-footer"><button>닫기</button></footer></div>`;
  document.body.append(shell);
  const close=()=>{session++;shell.hidden=true;if(imageUrl)URL.revokeObjectURL(imageUrl);imageUrl='';doc?.free?.();doc=null;};
  shell.querySelector('.cop-close').addEventListener('click',close);shell.querySelector('.cop-footer button').addEventListener('click',close);
  shell.addEventListener('click',e=>{if(e.target===shell)close();});
  const showPage=()=>{const host=shell.querySelector('.cop-hwp-pages');host.replaceChildren();if(imageUrl)URL.revokeObjectURL(imageUrl);const svg=doc.renderPageSvg(current-1);imageUrl=URL.createObjectURL(new Blob([svg],{type:'image/svg+xml'}));const paper=document.createElement('div');paper.className='cop-paper';const img=document.createElement('img');img.alt=`한글 운영현황 ${current}쪽`;img.src=imageUrl;paper.append(img);host.append(paper);shell.querySelector('.cop-pages span').textContent=`${current} / ${pageCount}쪽`};
  shell.querySelector('[data-page="prev"]').addEventListener('click',()=>{if(current>1){current--;showPage();}});shell.querySelector('[data-page="next"]').addEventListener('click',()=>{if(current<pageCount){current++;showPage();}});
  const tabs=shell.querySelector('.cop-tabs');tabs.addEventListener('click',e=>{const b=e.target.closest('button[data-kind]');if(!b)return;tabs.querySelectorAll('button').forEach(x=>x.classList.toggle('active',x===b));shell.querySelectorAll('.cop-view').forEach(v=>v.classList.toggle('active',v.dataset.view===b.dataset.kind));});
  const grid=shell.querySelector('.cop-grid'),sheetTabs=shell.querySelector('.cop-sheets');let sheets=[];
  function chooseSheet(i){const s=sheets[i];if(!s)return;renderWorkbookSheet(grid,s);sheetTabs.querySelectorAll('button').forEach((b,n)=>b.classList.toggle('active',n===i));shell.querySelector('.cop-toolbar').textContent=`${monthValue()} · ${s.name} · 보기 전용`}
  async function refreshSheets(){const make=window.centerOperationsBuildExcelPreview;if(typeof make!=='function')throw new Error('엑셀 파일 만들기 기능을 불러오지 못했습니다.');const id=session;const blob=await make();const bytes=await blob.arrayBuffer();if(id!==session)return;sheets=parseExcelBlob(new Uint8Array(bytes));sheetTabs.replaceChildren();sheets.forEach((s,i)=>{const b=document.createElement('button');b.textContent=s.name;b.addEventListener('click',()=>chooseSheet(i));sheetTabs.append(b);});chooseSheet(0)}
  async function open(mode,title){
    close();
    const id=session;
    shell.hidden=false;
    shell.querySelector('.cop-top strong').textContent=title;
    shell.querySelector('.cop-dialog').setAttribute('aria-label',title);
    tabs.querySelector('[data-kind="hwp"]').click();
    const host=shell.querySelector('.cop-hwp-pages');
    host.textContent='한글 파일을 준비하고 있어요.';
    shell.querySelector('.cop-pages span').textContent='';
    current=1;
    pageCount=0;
    grid.replaceChildren();
    sheetTabs.replaceChildren();
    refreshSheets().catch(error=>{if(id===session)grid.textContent=error.message;});
    try{
      const make=window.centerOperationsBuildHwpxPreview;
      if(!make)throw new Error('한글 미리보기를 불러오지 못했어요.');
      const bytes=new Uint8Array(await (await make(mode)).arrayBuffer());
      await initHwp();
      if(id!==session)return;
      doc=new HwpDocument(bytes);
      pageCount=doc.pageCount();
      if(!pageCount)throw new Error('한글 파일 쪽 수를 확인하지 못했어요.');
      showPage();
    }catch(error){if(id===session)host.textContent=error.message;}
  }
  addStyle();
  window.openOperationsPreview=open;
}

if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
