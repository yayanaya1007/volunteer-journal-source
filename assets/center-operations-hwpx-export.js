import {buildOperationsForm} from '../scripts/center-operations-hwpx-export.js?v=20261208-operations-form';

// Compatibility for clients that still load the standalone download module.
const monthInput = () => document.querySelector('input[aria-label="운영현황 보고 월"]')?.value || "";
const text = (value) => String(value ?? "").replace(/\u00a0/g, " ").trim();
const integer = (value) => Math.max(0, Number.parseInt(String(value ?? "").replace(/,/g, ""), 10) || 0);
const centers = ["강경읍", "연무읍", "성동면", "광석면", "노성면", "상월면", "부적면", "연산면", "양촌면", "가야곡면", "은진면", "채운면", "취암동", "부창동"];
function readJson(key, fallback) {
  try {
    const value = JSON.parse(localStorage.getItem(key) || "null");
    return value ?? fallback;
  } catch {
    return fallback;
  }
}
function dataForMonth(month) {
  const rows2 = readJson(`volunteer-journal:operations:${month}`, []);
  const extras = readJson(`volunteer-journal:operations-details:${month}`, {});
  const links = (Array.isArray(extras.linkageRows) ? extras.linkageRows : []).filter(
    (row) => text(row.town) || text(row.recipientCategory) || text(row.recipient) || text(row.recipientAddress) || text(row.providerAddress) || text(row.date) || text(row.participants) || text(row.hours) || text(row.activity) || Array.isArray(row.selectedGroups) && row.selectedGroups.length || text(row.extraGroups)
  );
  const normalizeActivity = (value) => text(value).normalize("NFKC").replace(/[\s·•,，.。()（）\-_/]/g, "");
  const dayKey = (value) => {
    const raw = text(value);
    const iso = raw.match(/^\d{4}-(\d{1,2})-(\d{1,2})$/);
    if (iso) return `${Number(iso[1])}-${Number(iso[2])}`;
    const short = raw.match(/(\d{1,2})\s*[./월-]\s*(\d{1,2})/);
    return short ? `${Number(short[1])}-${Number(short[2])}` : normalizeActivity(raw);
  };
  const hasTownHub = (row) => {
    const town = text(row.town);
    const root = town.replace(/[읍면동]$/, "");
    if (!root || town === "공동") return false;
    const names = [
      ...(Array.isArray(row.selectedGroups) ? row.selectedGroups.map((name) => groupLabel(town, text(name))) : []),
      ...String(row.extraGroups || "").split(/\r?\n/).map((name) => name.replace(/^\s*[•·*-]\s*/, "").trim())
    ];
    return names.some((name) => [root + "거점", root + "거점캠프", town + "거점", town + "거점캠프"].includes(normalizeActivity(name)));
  };
  const usedPrograms = new Set();
  const programs = [];
  for (const link of links.filter(hasTownHub)) {
    const town = text(link.town), activity = text(link.activity);
    if (!activity) continue;
    const source = (Array.isArray(extras.programRows) ? extras.programRows : []).find((row) => {
      if (usedPrograms.has(row.id) || text(row.center) !== town || !activity || normalizeActivity(row.content) !== normalizeActivity(activity)) return false;
      if (text(row.date) && text(link.date) && dayKey(row.date) !== dayKey(link.date)) return false;
      if (text(row.participants) && text(link.participants) && integer(row.participants) !== integer(link.participants)) return false;
      return true;
    });
    if (source) usedPrograms.add(source.id);
    programs.push({
      id: `hub-${text(link.id)}`,
      center: town,
      program: source ? text(source.program) : activity,
      content: activity,
      participants: text(link.participants) || text(source && source.participants),
      date: text(link.date) || text(source && source.date)
    });
  }
  const activeRows = (Array.isArray(rows2) ? rows2 : []).filter(
    (row) => text(row.category) || text(row.activities) || text(row.participants) || text(row.participationCount) || text(row.operatingExpense) || text(row.materialExpense) || text(row.mealExpense) || text(row.otherExpense) || Array.isArray(row.selectedGroups) && row.selectedGroups.length || text(row.extraGroups)
  );
  const townOrder = (town) => {
    const index = centers.indexOf(town);
    return index < 0 ? town === "공동" ? centers.length : centers.length + 1 : index;
  };
  programs.sort((a, b) => townOrder(text(a.center)) - townOrder(text(b.center)));
  links.sort((a, b) => townOrder(text(a.town)) - townOrder(text(b.town)));
  const townCount = new Set([
    ...activeRows.map((row) => text(row.town)),
    ...programs.map((row) => text(row.center)),
    ...links.map((row) => text(row.town))
  ].filter(Boolean)).size;
  const groups = /* @__PURE__ */ new Map();
  for (const row of links) {
    const town = text(row.town) || "공동";
    if (!groups.has(town)) groups.set(town, []);
    groups.get(town).push(row);
  }
  return {
    month,
    extras,
    programs,
    links,
    groups: [...groups.entries()].sort((a, b) => townOrder(a[0]) - townOrder(b[0])),
    townshipCount: townCount || integer(extras.townshipCount),
    campCount: integer(extras.campCount),
    newCampCount: integer(extras.newCampCount),
    programPeople: programs.reduce((sum, row) => sum + integer(row.participants), 0),
    linkagePeople: links.reduce((sum, row) => sum + integer(row.participants), 0)
  };
}
function groupLabel(town, name) {
  if (town === "연무읍" && name === "연무읍 여성의용소방대") return "연무여성 의용소방대";
  if (name === `${town} 거점캠프`) return `${town.replace(/[읍면동]$/, "")}거점`;
  return name.startsWith(`${town} `) ? name.slice(town.length + 1) : name;
}

async function build(mode='combined'){
  return buildOperationsForm(mode, dataForMonth(monthInput()));
}
window.centerOperationsBuildHwpxPreview=build;
window.centerOperationsBuildHwpx=build;
window.centerOperationsDownloadHwpx=async (mode='combined')=>{
  try{
    const month=monthInput();
    const blob=await buildOperationsForm(mode,dataForMonth(month));
    const suffix={camp:'거점캠프운영현황',linkage:'수요공급연계실적',combined:'거점캠프운영현황_수요공급연계실적'}[mode];
    const anchor=document.createElement('a'),url=URL.createObjectURL(blob);
    anchor.href=url;anchor.download=`${month}_논산시_${suffix}.hwpx`;anchor.click();
    setTimeout(()=>URL.revokeObjectURL(url),1500);
  }catch(error){window.alert(error.message);}
};
