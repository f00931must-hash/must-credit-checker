import {test} from 'node:test';import assert from 'node:assert/strict';import {readFile} from 'node:fs/promises';import vm from 'node:vm';
import {preparePastedCurriculum} from '../curriculum-paste.mjs';
const source=await readFile(new URL('../curriculum-upgrade-app.js',import.meta.url),'utf8');
const createCode=source.slice(source.indexOf('saveCurriculumBtn.onclick='),source.indexOf('\n',source.indexOf('saveCurriculumBtn.onclick=')));
function fixture(mode,text){
 const nodes={newCurriculumText:{value:text},curriculumPasteText:{},curriculumPastePanel:{classList:{remove(){}}},newCurriculumPdfPanel:{classList:{toggle(){}}},newCurriculumTextPanel:{classList:{toggle(){}}}};
 const writes=[],parsed=[],pdfs=[];const context={console,document:{querySelector:()=>({value:mode}),getElementById:id=>nodes[id]},saveCurriculumBtn:{},curriculumError:{textContent:""},courseEditorError:{},curriculumYear:{value:'115'},curriculumDepartment:{value:'機械工程系'},curriculumProgram:{value:'日間部四技'},curriculumPdfInput:{files:mode!=='text'?[{type:'application/pdf',name:'原表.pdf'}]:[]},curricula:[],workspaceOwnerEmail:()=> 'teacher@test',normalizedEmail:s=>s,auth:{currentUser:{email:'teacher@test'}},preparePastedCurriculum,db:{},doc:(_db,collection,id)=>({collection,id}),setDoc:async(ref,data)=>writes.push({ref,data}),serverTimestamp:()=> 'stamp',localCurriculumPdfs:new Map(),sourceStore:async()=>{},curriculumForm:{reset(){}},loadCurricula:async()=>{},renderCurricula(){},fillCurriculumSelect(){},openCourseEditor(){},parseCurriculumWithAI:async t=>parsed.push(t),prepareCurriculumPages:async(...args)=>pdfs.push(args),syncNewCurriculumSource(){}};
 for(const [id,value] of Object.entries({totalCreditsInput:128,schoolRequiredInput:30,collegeRequiredInput:18,majorRequiredInput:50,majorElectiveInput:30}))context[id]={value:String(value)};
 vm.runInNewContext(createCode,context);return {context,nodes,writes,parsed,pdfs};
}
test('new text curriculum needs no PDF and creates only one pending curriculum before recognition',async()=>{
 const text='115學年度機械工程系日間部四技課程規劃表\n第一學年 上學期 下學期 機械製造 2 2';const f=fixture('text',text);
 await f.context.saveCurriculumBtn.onclick({preventDefault(){}});
 assert.equal(f.writes.length,1);assert.equal(f.writes[0].ref.collection,'curricula');assert.equal(f.writes[0].data.status,'pending');assert.equal(f.writes[0].data.sourceFileName,'貼上PDF文字');assert.equal(f.writes[0].data.courses.length,0);assert.deepEqual(f.parsed,[text]);assert.equal(f.pdfs.length,0);
});
test('empty pasted text cannot create a document',async()=>{const f=fixture('text','');await f.context.saveCurriculumBtn.onclick({preventDefault(){}});assert.equal(f.writes.length,0);assert.match(f.context.curriculumError.textContent,/貼上完整/)});
test('original PDF create path still prepares PDF and does not invoke pasted text recognition',async()=>{const f=fixture('pdf','');await f.context.saveCurriculumBtn.onclick({preventDefault(){}});assert.equal(f.writes.length,1);assert.equal(f.writes[0].data.sourceFileName,'原表.pdf');assert.equal(f.pdfs.length,1);assert.equal(f.parsed.length,0)});
test('source switch updates required and disabled inputs in both directions',()=>{
 const f=fixture('text','');const code=source.slice(source.indexOf('function syncNewCurriculumSource('),source.indexOf('document.querySelectorAll(\'[name="curriculumSourceMode"]\')'));
 const sync=vm.runInNewContext(code+';syncNewCurriculumSource',f.context);sync();assert.equal(f.context.curriculumPdfInput.required,false);assert.equal(f.context.curriculumPdfInput.disabled,true);assert.equal(f.nodes.newCurriculumText.required,true);
 f.context.document.querySelector=()=>({value:'pdf'});sync();assert.equal(f.context.curriculumPdfInput.required,true);assert.equal(f.nodes.newCurriculumText.disabled,true);
});

test('combined creation keeps PDF and text drafts but waits for page selection before AI',async()=>{
 const text='115學年度機械工程系日間部四技課程規劃表\n第一學年 上學期 下學期 機械製造 2 2';const f=fixture('combined',text);
 await f.context.saveCurriculumBtn.onclick({preventDefault(){}});assert.equal(f.writes.length,1);assert.equal(f.pdfs.length,1);assert.equal(f.parsed.length,0);assert.equal(f.nodes.curriculumPasteText.value,text);assert.match(f.context.curriculumError.textContent,/^$/);
});
