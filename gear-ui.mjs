// Presentation helpers only: no network, persistence or student-data mutations.
export function studentProgressMarkup(total,target){
 const value=Number.isFinite(Number(total))?Number(total):0,max=Number(target)>0?Number(target):128,percent=Math.max(0,Math.min(100,value/max*100));
 return `<div class="gear-progress"><div><strong>${value}</strong><span> / ${max} 學分</span><small>${Math.round(percent)}%</small></div><div class="gear-track"><span style="width:${percent}%"></span></div></div>`;
}
export function renderGearOverview(rows,visible){
 const counts={gearStudentCount:rows.filter(s=>!s.creditHolding).length,gearDepartmentCount:new Set(rows.filter(s=>!s.creditHolding).map(s=>String(s.department||'').trim()).filter(Boolean)).size,gearVisibleCount:visible.length};
 for(const [id,count]of Object.entries(counts)){const node=document.getElementById(id);if(node)node.textContent=String(count)}
}
export function updateGearNavigation(view,allowed){
 for(const [id,active]of [['gearStudentsNav',['teacherView','detailView'].includes(view)],['gearCurriculumNav',view==='curriculumDialog']]){const button=document.getElementById(id);if(button){button.disabled=!allowed;button.classList.toggle('active',active)}}
}

export function setCurriculumPanel(mode){
 const create=mode==='create';
 document.getElementById('curriculumList').classList.toggle('hidden',create);
 document.getElementById('curriculumCreatePanel').classList.toggle('hidden',!create);
 for(const [id,active]of [['showCurriculumList',!create],['showCurriculumCreate',create]]){
  const button=document.getElementById(id);button.classList.toggle('active',active);button.setAttribute('aria-pressed',String(active));
 }
}
