export function preparePastedCurriculum(raw,curriculum={}){
 let text=String(raw??'').replace(/\r\n?/g,'\n').trim();
 if(text.length<30)throw Error('請貼上完整的課程表文字（至少30字）。');
 if(text.length>60000)throw Error('文字超過60000字，請只貼適用學制的中文課程表。');
 if(/四技/.test(curriculum.program||'')){
  const next=text.search(/^.*學年度課程規劃表[^\n]*(?:碩士|博士)/m);
  if(next>=0)text=text.slice(0,next).trim();
  const english=text.search(/^MUST Curriculum Planning/im);if(english>=0)text=text.slice(0,english).trim();
 }
 if(text.length<30)throw Error('找不到適用四技的中文課程內容，請只複製四技課程表。');
 return {text};
}
export function buildPastedCurriculumPayload(text,curriculum,pages=[]){
 if(pages.length>6)throw Error("PDF＋文字一次最多6個原始頁面，請只勾選適用學制的中文頁面。");
 const context=`適用：${curriculum.admissionYear||''}學年度 ${curriculum.department||''} ${curriculum.program||''}。以下是複製文字，沒有PDF座標，不能以文字順序推斷跨欄學期；不確定學期、類別或學分請標待核對。只處理上述學制，排除其他學制、英文重複表。\n`;
 const chunks=[];for(let i=0;i<text.length;i+=10000)chunks.push(text.slice(i,i+10000));
 const referenceText=chunks.map((part,i)=>({page:0,text:`貼上文字段落${i+1}（非PDF頁碼）：${context}${part}`,items:[]}));
 if(pages.length)referenceText.push(...pages.slice(0,6).map(p=>({page:p.pageNo,text:p.text||"",items:p.textItems||[]})));
 let images=pages.slice(0,6).map(p=>({mimeType:p.mimeType,data:p.data}));
 let imageContext=pages.slice(0,6).map(p=>({page:p.pageNo,region:'原始PDF完整頁面，文字僅輔助校正，依原表座標判定學期'}));
 if(!images.length){
  images=chunks.map(part=>{
   const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');canvas.width=1400;
   ctx.font='22px sans-serif';const lines=[];
   for(const line of part.split('\n')){let current='';for(const ch of line){if(ctx.measureText(current+ch).width>1320){lines.push(current);current=''}current+=ch}lines.push(current)}
   if(lines.length>350)throw Error('文字換行過多，請移除空行或分次貼上。');canvas.height=Math.max(120,(lines.length+3)*30);ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.fillStyle='#000';ctx.font='22px sans-serif';
   ctx.fillText('複製文字：無原表欄位座標，學期需人工核對',30,30);lines.forEach((line,i)=>ctx.fillText(line,30,(i+2)*30));
   return {mimeType:'image/png',data:canvas.toDataURL('image/png').split(',')[1]};
  });
  imageContext=images.map((_,i)=>({page:i+1,region:'複製文字畫面，非原始PDF版面，禁止依此位置推測原表學期'}));
 }
 return {images,imageContext,referenceText};
}
