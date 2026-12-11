// Presentation helpers only: no network, persistence or student-data mutations.
export function studentProgressMarkup(total,target,categories={}){
 const value=Number.isFinite(Number(total))?Number(total):0,max=Number(target)>0?Number(target):128,percent=Math.max(0,Math.min(100,value/max*100));
 const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const source=Object.entries(categories).map(([name,value])=>`<span data-credit-name="${esc(name)}" data-credit-value="${Number(value)||0}"></span>`).join('');
 return `<div class="gear-progress" data-gear-total="${value}" data-gear-target="${max}"><span hidden>${source}</span><div><strong>${value}</strong><span> / ${max} 學分</span><small>${Math.round(percent)}%</small></div><div class="gear-track"><span style="width:${percent}%"></span></div></div>`;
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
 document.getElementById('gearCurriculumTools')?.classList.toggle('hidden',create);
 if(create)document.getElementById('curriculumSearchEmpty')?.classList.add('hidden');else document.getElementById('curriculumSearchEmpty')?.classList.remove('hidden');
 document.getElementById('curriculumCreatePanel').classList.toggle('hidden',!create);
 for(const [id,active]of [['showCurriculumList',!create],['showCurriculumCreate',create]]){
  const button=document.getElementById(id);button.classList.toggle('active',active);button.setAttribute('aria-pressed',String(active));
 }
}

export function filterAndSortCurricula(rows,search='',sort='year-desc'){
 const terms=String(search).normalize('NFKC').toLocaleLowerCase().trim().split(/\s+/).filter(Boolean);
 const collator=new Intl.Collator('zh-Hant',{numeric:true,sensitivity:'base'});
 return rows.filter(row=>terms.every(term=>String(row.text).normalize('NFKC').toLocaleLowerCase().includes(term))).sort((a,b)=>sort==='year-asc'?a.year-b.year||collator.compare(a.title,b.title):sort==='name'?collator.compare(a.title.replace(/^\d+學年度[｜|]?/,''),b.title.replace(/^\d+學年度[｜|]?/,'')):sort==='status'?collator.compare(a.status,b.status)||b.year-a.year:b.year-a.year||collator.compare(a.title,b.title));
}
export function installCurriculumTools(){
 const list=document.getElementById('curriculumList'),tools=document.getElementById('gearCurriculumTools');if(!list||!tools)return;
 const search=document.getElementById('curriculumSearch'),sort=document.getElementById('curriculumSort'),count=document.getElementById('curriculumResultCount'),empty=document.getElementById('curriculumSearchEmpty');
 const observer=new MutationObserver(refresh);
 function refresh(){
  observer.disconnect();
  try{
   const rows=[...list.children].filter(node=>node.classList.contains('curriculum-row')).map(node=>({node,title:node.querySelector('strong')?.textContent||'',text:node.textContent,year:Number(node.querySelector('strong')?.textContent.match(/^\d+/)?.[0])||0,status:node.querySelector('.status-chip')?.textContent||''}));
   const visible=filterAndSortCurricula(rows,search.value,sort.value),selected=new Set(visible.map(row=>row.node));
   rows.forEach(row=>{row.node.hidden=!selected.has(row.node)});visible.forEach(row=>list.append(row.node));
   count.textContent=`顯示 ${visible.length} / ${rows.length} 份時序表`;
   empty.hidden=!(rows.length&&!visible.length);
  }finally{observer.observe(list,{childList:true})}
 }
 search.addEventListener('input',refresh);sort.addEventListener('change',refresh);
 document.getElementById('clearCurriculumSearch').onclick=()=>{search.value='';sort.value='year-desc';refresh()};refresh();
}
