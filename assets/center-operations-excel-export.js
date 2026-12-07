import { strFromU8, strToU8, unzipSync, zipSync } from '../assets/source-layout-zip.js';

const MAIN='http://schemas.openxmlformats.org/spreadsheetml/2006/main';
const REL='http://schemas.openxmlformats.org/officeDocument/2006/relationships';
const PKG='http://schemas.openxmlformats.org/package/2006/relationships';
const monthInput=()=>document.querySelector('[aria-label="운영현황 보고 월"]')?.value||'';
const read=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key)||'null')??fallback}catch{return fallback}};
const int=value=>Math.max(0,Number.parseInt(String(value??'').replace(/,/g,''),10)||0);
const clean=value=>String(value??'').trim();
const esc=globalThis.CSS?.escape||((value)=>value.replace(/[^a-zA-Z0-9_-]/g,'\\$&'));
const colNum=letters=>{let n=0;for(const c of letters)n=n*26+c.charCodeAt(0)-64;return n;};
const colLetters=n=>{let s='';for(;n;n=Math.floor((n-1)/26))s=String.fromCharCode(65+(n-1)%26)+s;return s;};
const colOf=ref=>ref.match(/^[A-Z]+/i)?.[0].toUpperCase()||'';
const rowOf=ref=>Number(ref.match(/\d+/)?.[0]||0);
const parseXml=(bytes)=>{const xml=new DOMParser().parseFromString(strFromU8(bytes),'application/xml');if(xml.querySelector('parsererror'))throw new Error('엑셀 원본 양식을 읽지 못했습니다.');return xml;};
const serialize=xml=>strToU8(new XMLSerializer().serializeToString(xml));
const cellText=cell=>[...cell.getElementsByTagNameNS(MAIN,'t')].map(node=>node.textContent||'').join('');

function worksheetNames(files){
  const workbook=parseXml(files['xl/workbook.xml']),rels=parseXml(files['xl/_rels/workbook.xml.rels']);
  const relationships=new Map([...rels.getElementsByTagNameNS(PKG,'Relationship')].map(node=>[node.getAttribute('Id'),node.getAttribute('Target')]));
  return [...workbook.getElementsByTagNameNS(MAIN,'sheet')].map(sheet=>{
    const target=relationships.get(sheet.getAttributeNS(REL,'id'))||'';
    const path=target.startsWith('/')?target.slice(1):target.startsWith('xl/')?target:`xl/${target.replace(/^\.\//,'')}`;
    return {name:sheet.getAttribute('name'),path};
  });
}
function rowsOf(xml){const data=xml.getElementsByTagNameNS(MAIN,'sheetData').item(0);return [...data.children].filter(node=>node.localName==='row');}
function getRow(xml,number){return rowsOf(xml).find(row=>Number(row.getAttribute('r'))===number)||null;}
function getCell(row,column){return [...row.children].find(cell=>cell.localName==='c'&&colOf(cell.getAttribute('r')||'')===column)||null;}
function clearContent(cell,keepFormula=false){for(const child of [...cell.children])if(child.localName==='v'||child.localName==='is'||child.localName==='f'&&!keepFormula)cell.removeChild(child);cell.removeAttribute('t');}
function setValue(cell,value,{keepFormula=false}={}){
  clearContent(cell,keepFormula);
  if(typeof value==='number'&&Number.isFinite(value)){const v=cell.ownerDocument.createElementNS(MAIN,'v');v.textContent=String(value);cell.appendChild(v);return;}
  const text=String(value??'');if(!text)return;
  cell.setAttribute('t','inlineStr');const is=cell.ownerDocument.createElementNS(MAIN,'is'),t=cell.ownerDocument.createElementNS(MAIN,'t');t.textContent=text;if(text!==text.trim())t.setAttributeNS('http://www.w3.org/XML/1998/namespace','xml:space','preserve');is.appendChild(t);cell.appendChild(is);
}
function addCell(row,column,templateCell,reference){
  const doc=row.ownerDocument,cell=doc.createElementNS(MAIN,'c');cell.setAttribute('r',reference);
  const style=templateCell?.getAttribute('s');if(style)cell.setAttribute('s',style);
  const target=colNum(column);const before=[...row.children].find(node=>node.localName==='c'&&colNum(colOf(node.getAttribute('r')||''))>target);
  row.insertBefore(cell,before||null);return cell;
}
function writeCell(xml,rowNum,column,value,{styleRow=6,keepFormula=false}={}){
  const row=getRow(xml,rowNum);if(!row)throw new Error(`엑셀 ${rowNum}행 틀을 찾지 못했습니다.`);
  const templateRow=getRow(xml,styleRow);const templateCell=templateRow&&getCell(templateRow,column);
  const cell=getCell(row,column)||addCell(row,column,templateCell,`${column}${rowNum}`);
  setValue(cell,value,{keepFormula});return cell;
}
function clearRows(xml,from,to,keepCell){for(let r=from;r<=to;r++){const row=getRow(xml,r);if(!row)continue;for(const cell of [...row.children].filter(n=>n.localName==='c')){if(keepCell?.(r,colOf(cell.getAttribute('r')||''),cell))continue;clearContent(cell);}}}
function setDimension(xml,rows,columns){const dim=xml.getElementsByTagNameNS(MAIN,'dimension').item(0);if(!dim)return;dim.setAttribute('ref',`A1:${columns}${Math.max(1,rows)}`);}
function ensureRows(xml,lastRow,templateRowNumber){
  const data=xml.getElementsByTagNameNS(MAIN,'sheetData').item(0),current=rowsOf(xml),model=getRow(xml,templateRowNumber)||current.at(-1);if(!data||!model)return;
  const existing=new Set(current.map(row=>Number(row.getAttribute('r'))));
  for(let n=templateRowNumber;n<=lastRow;n++){
    if(existing.has(n))continue;
    const row=model.cloneNode(true);row.setAttribute('r',String(n));
    for(const cell of [...row.children].filter(x=>x.localName==='c')){cell.setAttribute('r',`${colOf(cell.getAttribute('r')||'A1')}${n}`);clearContent(cell);}
    const before=rowsOf(xml).find(item=>Number(item.getAttribute('r'))>n)||null;data.insertBefore(row,before);existing.add(n);
  }
}
function dataFor(month){
  const rows=read(`volunteer-journal:operations:${month}`,[]),extra=read(`volunteer-journal:operations-details:${month}`,{programRows:[],linkageRows:[]});
  const groups=read('volunteer-journal:centers',{}),centers=[...document.querySelectorAll('[aria-label="읍면동"] option')].map(o=>o.value).filter((v,i,a)=>v&&v!=='공동'&&a.indexOf(v)===i);
  const groupList=row=>[...new Set([...(row.selectedGroups||[]),...String(row.extraGroups||row.groupNames||'').split(/[\n,，;；]+/).map(clean).filter(Boolean)])];
  const nameKey=value=>clean(value).toLocaleLowerCase();
  const valueKey=value=>String(value||'').normalize('NFKC').replace(/\s+/g,'').replace(/[·•,，.。()（）:：;；\-_/]/g,'').toLocaleLowerCase();
  const unique=values=>{const found=new Map();for(const value of values){const text=clean(value),key=valueKey(text);if(key&&!found.has(key))found.set(key,text);}return [...found.values()];};
  const mergeNames=(...sources)=>{const found=new Map();for(const value of sources.flat()){const text=clean(value),key=nameKey(text);if(key&&!found.has(key))found.set(key,text);}return [...found.values()];};
  const mergeActivities=(...sources)=>unique(sources.flatMap(source=>String(source||'').split(/\r?\n/).map(clean).filter(Boolean)));
  const hubLabel=(town,name)=>{const root=String(town||'').trim().replace(/[읍면동]$/,'');const label=clean(name);return !!root&&town!=='공동'&&[root+'거점',root+'거점캠프',town+'거점',town+'거점캠프'].some(value=>label===clean(value));};
  const displayGroup=(town,name)=>{const text=clean(name);if(town==='연무읍'&&text==='연무읍 여성의용소방대')return '연무여성 의용소방대';if(text===`${town} 거점캠프`)return town.replace(/[읍면동]$/,'')+'거점';return text.startsWith(`${town} `)?text.slice(town.length+1):text;};
  const townIndex=town=>{const i=centers.indexOf(town);return i<0?centers.length+1:i;};
  const manual=[...rows].filter(r=>r.town||r.category||r.activities||r.participants||r.participationCount||groupList(r).length).sort((a,b)=>townIndex(a.town)-townIndex(b.town));
  const linkageRows=(Array.isArray(extra.linkageRows)?extra.linkageRows:[]).filter(row=>row&&[row.recipientCategory,row.recipient,row.recipientAddress,row.providerAddress,row.date,row.participants,row.hours,row.activity,row.registered,...(Array.isArray(row.selectedGroups)?row.selectedGroups:[]),row.extraGroups].some(value=>String(value||'').trim()));
  const linkagesByTown=new Map();for(const row of linkageRows){const town=clean(row.town);if(!town)continue;const list=linkagesByTown.get(town)||[];list.push(row);linkagesByTown.set(town,list);}
  const townNames=[...new Set([...manual.map(row=>clean(row.town)),...linkagesByTown.keys()].filter(Boolean))].sort((a,b)=>townIndex(a)-townIndex(b));
  const active=townNames.map(town=>{
    const townRows=manual.filter(row=>clean(row.town)===town),base=townRows[0]||{town,category:'',selectedGroups:[],extraGroups:'',participants:'',participationCount:'',activities:'',operatingExpense:'',materialExpense:'',mealExpense:'',otherExpense:''};
    const links=linkagesByTown.get(town)||[],hasLinks=links.length>0;
    const linkNames=unique(links.flatMap(row=>[...(Array.isArray(row.selectedGroups)?row.selectedGroups:[]),...String(row.extraGroups||'').split(/[\n,，;；]+/)].map(name=>displayGroup(town,name))));
    const listedNames=mergeNames(...townRows.map(groupList).map(names=>names.filter(name=>!hubLabel(town,name))),linkNames.filter(name=>!hubLabel(town,name)));
    const eventMap=new Map(),days=new Set();let linkedPeople=0;
    for(const row of links){
      linkedPeople+=int(row.participants);
      const rawDate=clean(row.date),iso=rawDate.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/),short=[...rawDate.matchAll(/(\d{1,2})\s*[./월-]\s*(\d{1,2})/g)].at(-1),day=iso?`${iso[1]}-${Number(iso[2])}-${Number(iso[3])}`:short?`${Number(short[1])}-${Number(short[2])}`:'';
      days.add(day||`untimed:${row.id||eventMap.size}`);
      const activities=String(row.activity||'').split(/\r?\n/).map(clean).filter(Boolean),eventActivity=activities.map(valueKey).filter(Boolean).sort().join('|'),eventKey=day&&eventActivity?`${day}|${eventActivity}`:`row:${row.id||eventMap.size}`;
      const event=eventMap.get(eventKey)||new Set();
      for(const name of [...(Array.isArray(row.selectedGroups)?row.selectedGroups:[]),...String(row.extraGroups||'').split(/[\n,，;；]+/)].map(name=>displayGroup(town,name)).filter(clean))event.add(valueKey(name));
      eventMap.set(eventKey,event);
    }
    const groupCount=hasLinks?[...eventMap.values()].reduce((sum,names)=>sum+names.size,0):mergeNames(...townRows.map(groupList)).length;
    const activities=mergeActivities(...townRows.map(row=>row.activities),...links.map(row=>row.activity));
    return {...base,town,selectedGroups:[],extraGroups:listedNames.join('\n'),groupCount,participants:hasLinks?linkedPeople:townRows.reduce((sum,row)=>sum+int(row.participants),0),participationCount:hasLinks?days.size:townRows.reduce((sum,row)=>sum+int(row.participationCount),0),activities:activities.join('\n'),operatingExpense:townRows.reduce((sum,row)=>sum+int(row.operatingExpense),0),materialExpense:townRows.reduce((sum,row)=>sum+int(row.materialExpense),0),mealExpense:townRows.reduce((sum,row)=>sum+int(row.mealExpense),0),otherExpense:townRows.reduce((sum,row)=>sum+int(row.otherExpense),0)};
  });
  const sum=key=>active.reduce((total,row)=>total+int(row[key]),0);
  const expense=active.reduce((total,row)=>total+['operatingExpense','materialExpense','mealExpense','otherExpense'].reduce((part,key)=>part+int(row[key]),0),0);
  const notes=row=>[['운영비',row.operatingExpense],['재료비',row.materialExpense],['급식비',row.mealExpense],['기타',row.otherExpense]].filter(([,v])=>v).map(([label,v])=>`${label}: ${v}`).join('\n');
  const activityRows=active.flatMap(row=>String(row.activities||'').split(/\n+/).map(clean).filter(Boolean).map(text=>[row.town,text]));
  const roster=centers.flatMap(town=>(Array.isArray(groups[town])?groups[town]:[]).map((name,index)=>[index===0?town:'',name]));
  return {month,centers,active,extra,groups,groupList,sum,expense,notes,activityRows,roster};
}

function populateMain(xml,data){
  const titleRow=getRow(xml,2);if(titleRow)writeCell(xml,2,'A',`${Number(data.month.slice(5))}월 자원봉사 읍면동 운영 현황`,{styleRow:2});
  const formulaRow=getRow(xml,5);if(formulaRow){
    writeCell(xml,5,'B','계',{styleRow:5});writeCell(xml,5,'D',data.active.reduce((s,r)=>s+(r.groupCount??data.groupList(r).length),0),{styleRow:5,keepFormula:true});writeCell(xml,5,'F',data.sum('participants'),{styleRow:5,keepFormula:true});writeCell(xml,5,'G',data.sum('participationCount'),{styleRow:5,keepFormula:true});writeCell(xml,5,'I',`총 사용액: ${data.expense.toLocaleString('ko-KR')}`,{styleRow:5});
  }
  const template=getRow(xml,6);if(!template)throw new Error('엑셀 읍면동 표의 입력 행을 찾지 못했습니다.');
  const last=Math.max(rowsOf(xml).reduce((n,row)=>Math.max(n,Number(row.getAttribute('r'))),0),data.active.length+5);ensureRows(xml,last,6);clearRows(xml,6,last);
  for(const [i,row] of data.active.entries()){
    const rn=i+6,names=data.groupList(row);
    [['A',row.category],['B',i===0?'논산시':''],['C',row.town],['D',row.groupCount??names.length],['E',names.join('\n')],['F',int(row.participants)],['G',int(row.participationCount)],['H',row.activities],['I',data.notes(row)]].forEach(([col,value])=>writeCell(xml,rn,col,value,{styleRow:6}));
  }
  const ws=xml.getElementsByTagNameNS(MAIN,'worksheet').item(0);setDimension(xml,last,'J');return ws;
}
function populateActivities(xml,data){
  const last=Math.max(rowsOf(xml).reduce((n,row)=>Math.max(n,Number(row.getAttribute('r'))),0),data.activityRows.length+1);ensureRows(xml,last,2);clearRows(xml,2,last);
  data.activityRows.forEach(([town,activity],i)=>{const rn=i+2;writeCell(xml,rn,'A',town,{styleRow:2});writeCell(xml,rn,'B',activity,{styleRow:2});});setDimension(xml,last,'B');
}
function populateMatrix(xml,data){
  const header=getRow(xml,1);if(!header)throw new Error('엑셀 참여인원 표의 제목 행을 찾지 못했습니다.');
  const headerValue=col=>{const cell=getCell(header,col);return cell?cellText(cell):'';};
  const left=['B','C','D','E','F','G','H'].map(headerValue),right=['J','K','L','M','N','O','P'].map(headerValue),towns=[...left,...right];
  const record=town=>data.active.find(row=>row.town===town)||{};
  writeCell(xml,2,'A','참여인원→',{styleRow:2});writeCell(xml,3,'A','프로그램\n참여횟수',{styleRow:3});
  for(const [i,col] of ['B','C','D','E','F','G','H','J','K','L','M','N','O','P'].entries()){
    const row=record(towns[i]);writeCell(xml,2,col,int(row.participants),{styleRow:2});writeCell(xml,3,col,int(row.participationCount),{styleRow:3});
  }
  writeCell(xml,2,'Q',data.sum('participants'),{styleRow:2,keepFormula:true});writeCell(xml,3,'Q',data.sum('participationCount'),{styleRow:3,keepFormula:true});
  const groupRows=towns.map(town=>Array.isArray(data.groups[town])?data.groups[town]:[]),max=Math.max(1,...groupRows.map(v=>v.length)),last=Math.max(rowsOf(xml).reduce((n,row)=>Math.max(n,Number(row.getAttribute('r'))),0),max+3);ensureRows(xml,last,4);clearRows(xml,4,last);
  for(let i=0;i<max;i++){
    const rn=i+4;writeCell(xml,rn,'A',i+1,{styleRow:4});writeCell(xml,rn,'I',i+1,{styleRow:4});
    left.forEach((town,j)=>writeCell(xml,rn,colLetters(j+2),groupRows[j]?.[i]||'',{styleRow:4}));
    right.forEach((town,j)=>writeCell(xml,rn,colLetters(j+10),groupRows[j+7]?.[i]||'',{styleRow:4}));
  }
  setDimension(xml,last,'Q');
}
function populateRoster(xml,data){
  const last=Math.max(1+data.roster.length+data.centers.length,rowsOf(xml).reduce((n,row)=>Math.max(n,Number(row.getAttribute('r'))),0));ensureRows(xml,last,2);clearRows(xml,2,last);
  let r=2;for(const town of data.centers){const names=Array.isArray(data.groups[town])?data.groups[town]:[];for(const [i,name] of names.entries()){writeCell(xml,r,'A',i===0?town:'',{styleRow:2});writeCell(xml,r,'B',name,{styleRow:2});r++;}r++;}
  setDimension(xml,last,'B');
}

export async function buildCenterOperationsExcel(){
  const month=monthInput();if(!/^20\d{2}-(0[1-9]|1[0-2])$/.test(month))throw new Error('먼저 운영현황 보고 월을 선택해 주세요.');
  const response=await fetch(new URL('../assets/center-operations-excel-template.xlsx',import.meta.url));if(!response.ok)throw new Error('엑셀 원본 서식 파일을 불러오지 못했습니다.');
  const files=unzipSync(new Uint8Array(await response.arrayBuffer()));const data=dataFor(month),sheets=worksheetNames(files);
  const update=(name,fn)=>{const sheet=sheets.find(s=>s.name===name);if(!sheet||!files[sheet.path])throw new Error(`엑셀 원본의 ${name} 시트를 찾지 못했습니다.`);const xml=parseXml(files[sheet.path]);fn(xml);files[sheet.path]=serialize(xml);};
  update('11월',xml=>populateMain(xml,data));update('봉사내용',xml=>populateActivities(xml,data));update('참여인원 및 참여횟수',xml=>populateMatrix(xml,data));update('단체',xml=>populateRoster(xml,data));
  const book=parseXml(files['xl/workbook.xml']);const monthlySheet=[...book.getElementsByTagNameNS(MAIN,'sheet')].find(s=>s.getAttribute('name')==='11월');if(monthlySheet)monthlySheet.setAttribute('name',`${Number(month.slice(5))}월`);
  const names=book.getElementsByTagNameNS(MAIN,'definedName');for(const item of names){const text=item.textContent||'';if(text.includes('!$A$1:$I$90'))item.textContent=text.replace('11월',''+Number(month.slice(5))+'월').replace('$I$90','$I$'+Math.max(6,data.active.length+5));}
  files['xl/workbook.xml']=serialize(book);
  const archive=zipSync(Object.fromEntries(Object.entries(files).map(([name,bytes])=>[name,[bytes,{level:6}]])));
  return new Blob([archive],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'});
}

async function download(){const blob=await buildCenterOperationsExcel(),month=monthInput(),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=`${month}_자원봉사_읍면동_운영현황.xlsx`;a.click();setTimeout(()=>URL.revokeObjectURL(url),1500);}
window.centerOperationsBuildExcelPreview=buildCenterOperationsExcel;
document.addEventListener('click',event=>{const origin=event.target,button=origin instanceof Element?origin.closest('button'):null;if(!button||!button.textContent.trim().includes('읍면동운영현황 엑셀저장'))return;event.preventDefault();event.stopPropagation();event.stopImmediatePropagation();download().catch(error=>{console.error('엑셀 운영현황 내보내기 오류:',error);window.alert(error instanceof Error?error.message:'엑셀 파일을 만들지 못했습니다.');});},true);
