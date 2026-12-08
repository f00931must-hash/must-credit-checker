import {test} from 'node:test';import assert from 'node:assert/strict';import {readFile} from 'node:fs/promises';import vm from 'node:vm';
import {preparePastedCurriculum,buildPastedCurriculumPayload} from '../curriculum-paste.mjs';
const curriculum={docId:'c',program:'日間部四技',admissionYear:'115',department:'機械工程系',targets:{},totalCredits:128};
const under='115學年度課程規劃表 機械工程系 日間部四技\n第一學年 上學期 下學期\n機械製造 2 2\n校外實習 9 9';
test('mixed sample keeps undergraduate Chinese and excludes graduate and duplicate English tables',()=>{
 const mixed=under+'\n115學年度課程規劃表 機械工程系 日間部碩士班\n論文 3 3\nMUST Curriculum Planning for Undergraduate Students\nEnglish';
 assert.equal(preparePastedCurriculum(mixed,curriculum).text,under);
 assert.throws(()=>preparePastedCurriculum('碩士',curriculum));assert.throws(()=>preparePastedCurriculum('a'.repeat(60001),curriculum));
 assert.equal(preparePastedCurriculum(under+'\nMUST Curriculum Planning\nEnglish',curriculum).text,under);
});
test('original pages are preferred and pasted text has no invented coordinates',()=>{
 const pages=[{pageNo:2,mimeType:'image/jpeg',data:'original-image'}],before=JSON.stringify(pages);
 const payload=buildPastedCurriculumPayload(under,curriculum,pages);
 assert.deepEqual(payload.images,[{mimeType:'image/jpeg',data:'original-image'}]);assert.deepEqual(payload.referenceText[0].items,[]);assert.match(payload.referenceText[0].text,/機械工程系/);assert.equal(JSON.stringify(pages),before);
});
test('text-only request uses legible canvas and explicitly identifies lost layout',()=>{
 globalThis.document={createElement:()=>({getContext:()=>({measureText:t=>({width:t.length*22}),fillRect(){},fillText(){}}),toDataURL:()=>'data:image/png;base64,synthetic'})};
 try{const p=buildPastedCurriculumPayload(under,curriculum);assert.equal(p.images[0].data,'synthetic');assert.match(p.imageContext[0].region,/非原始PDF版面/)}finally{delete globalThis.document}
});
test('text-only actual handler fills review draft without PDF or database writes',async()=>{
 const source=await readFile(new URL('../curriculum-upgrade-app.js',import.meta.url),'utf8');let refreshed=0;
 const context={editingCurriculum:structuredClone(curriculum),localCurriculumPdfs:new Map(),sourceLoad:async()=>null,curriculumPdfPages:new Map(),courseEditorError:{},aiParseBtn:{},courseEditorDialog:{open:true},courseImportText:{value:'old'},AI_WORKER_URL:'mock',AbortSignal,console,targets:{},inspectCourses:c=>c.map(x=>({...x,issues:[]})),cleanCourseName:s=>s,refreshCurriculumReview:()=>refreshed++,buildPastedCurriculumPayload:()=>({images:[{data:'text'}],referenceText:[{text:under}]}),fetch:async(_url,req)=>{assert.match(req.body,/referenceText/);return {ok:true,json:async()=>({success:true,curriculum:{totalCredits:128,courses:[{term:'1-1',category:'專業必修',name:'機械製造',credits:2}]}})}}};
 const fn=vm.runInNewContext(source.slice(source.indexOf('async function parseCurriculumWithAI('),source.indexOf('document.getElementById("pasteCurriculumBtn")'))+';parseCurriculumWithAI',context);
 await fn(under);assert.equal(context.courseImportText.value,'待核對｜專業必修｜機械製造｜2');assert.equal(refreshed,1);assert.match(context.courseEditorError.textContent,/手動指定/);assert.equal(context.aiParseBtn.disabled,false);
});
