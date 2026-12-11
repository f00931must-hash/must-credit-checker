// Presentation only. Original action nodes and handlers stay connected.
export function installStudentCardDesign(){
 const list=document.getElementById('studentList'),switcher=document.getElementById('studentCardSwitcher');if(!list||!switcher)return;
 let mode='instrument';const observer=new MutationObserver(enhance);
 function choose(next){mode=next;list.dataset.cardDesign=mode;switcher.querySelectorAll('[data-card-design]').forEach(button=>{const active=button.dataset.cardDesign===mode;button.classList.toggle('active',active);button.setAttribute('aria-pressed',String(active))})}
 switcher.querySelectorAll('[data-card-design]').forEach(button=>button.onclick=()=>choose(button.dataset.cardDesign));choose(mode);
 function enhance(){
  observer.disconnect();
  try{for(const card of list.querySelectorAll(':scope > .student-row')){
   if(card.dataset.cardReady)continue;
   const info=card.querySelector(':scope > div:not(.student-row-actions)'),actions=card.querySelector('.student-row-actions'),progress=card.querySelector('.gear-progress'),title=info?.querySelector('h3');
   if(!title||!actions||!progress)continue;
   const total=Number(progress.dataset.gearTotal)||0,target=Number(progress.dataset.gearTarget)||128,pct=Math.max(0,Math.min(100,total/target*100)),remaining=Math.max(0,target-total);
   const meta=info.querySelector('p')?.textContent||'';
   const instrument=document.createElement('div');instrument.className='live-instrument';
   const head=document.createElement('div');head.className='live-card-heading';const cog=document.createElement('span');cog.className='live-cog';cog.textContent='⚙';cog.setAttribute('aria-hidden','true');head.append(cog,title.cloneNode(true));
   const metadata=document.createElement('p');metadata.className='live-metadata';metadata.textContent=meta;
   const face=document.createElement('div');face.className='live-face';face.innerHTML=`<div class="live-gauge" style="--fill:${pct}%"><div><span>已取得學分</span><strong>${total}</strong><small>/ ${target}</small></div></div><div class="live-reading"><strong>${Math.round(pct)}<small>%</small></strong><span>修課進度</span><p>尚需 <b>${remaining}</b> 學分</p></div>`;
   instrument.append(head,metadata,face);
   const front=document.createElement('button');front.type='button';front.className='live-drawer-front';front.setAttribute('aria-expanded','false');front.setAttribute('aria-label',title.textContent+'，展開學分與操作');
   const frontCog=cog.cloneNode(true),name=document.createElement('span');name.className='live-drawer-person';const nameText=document.createElement('strong');nameText.textContent=title.textContent;const sub=document.createElement('small');sub.textContent=meta;name.append(nameText,sub);
   const amount=document.createElement('span');amount.className='live-drawer-credit';amount.innerHTML=`<strong>${total}</strong><small>/ ${target} 學分</small>`;const handle=document.createElement('span');handle.className='live-handle';handle.setAttribute('aria-hidden','true');front.append(frontCog,name,amount,handle);
   const panel=document.createElement('div');panel.className='live-card-panel';const overflow=document.createElement('div');overflow.className='live-panel-overflow';const inner=document.createElement('div');inner.className='live-panel-inner';
   const categories=document.createElement('div');categories.className='live-category-grid';for(const item of progress.querySelectorAll('[data-credit-name]')){const cell=document.createElement('div'),label=document.createElement('span'),value=document.createElement('strong');label.textContent=item.dataset.creditName;value.textContent=item.dataset.creditValue;cell.append(label,value);categories.append(cell)}
   const note=document.createElement('p');note.className='live-drawer-note';note.textContent=`尚需 ${remaining} 學分 · 已完成 ${Math.round(pct)}%`;
   inner.append(categories,note,actions);overflow.append(inner);panel.append(overflow);
   front.onclick=()=>{const open=!card.classList.contains('live-open');card.classList.toggle('live-open',open);front.setAttribute('aria-expanded',String(open));front.setAttribute('aria-label',title.textContent+(open?'，收回學分與操作':'，展開學分與操作'));panel.inert=mode==='drawer'&&!open};
   info.hidden=true;card.append(instrument,front,panel);card.dataset.cardReady='1';card.classList.add('live-metal-card');
   const selection=card.querySelector('.student-select');if(selection)selection.title='選取'+title.textContent;
  }
  syncInert();
  }finally{observer.observe(list,{childList:true})}
 }
 function syncInert(){for(const card of list.querySelectorAll('.live-metal-card')){card.querySelector('.live-card-panel').inert=mode==='drawer'&&!card.classList.contains('live-open');card.querySelector('.live-drawer-front').inert=mode!=='drawer'}}
 switcher.addEventListener('click',syncInert);enhance();
}
