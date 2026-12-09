import {test} from 'node:test';import assert from 'node:assert/strict';import {readFile} from 'node:fs/promises';import vm from 'node:vm';
import {parseTranscriptText} from '../transcript-text.mjs';
const names=['分類通識-倫理思維與現代社會(人文領域)','應用中文(一)','應用英文(一)','程式設計概論','民生產業管理','體育','旅館事業概論','餐旅美學','觀光產業概論','餐旅安全與法規','餐飲廚藝概論'];
const ids=['ACB0AA1','ACB0AI1','ACB0AN1','ACB1AD0','ACBBS0','ACBKO1','HCB130','HCB160','HCB1E0','HCBAI0','HCBAJ0'];
const scores=[66,81,61,88,69,76,87,88,91,80,79];
const sample='課號\nCourse ID\t課名\nCourse Title\t學分\nUnits\t選別\nRequired/Elective\t成績\nScore\n'+names.map((name,i)=>`${ids[i]}\t${name}\nEnglish Course Title\t2\t${i===7||i===8?'選修':'必修'}\nelective subject\t${scores[i]}`).join('\n');
test('user sample yields 11 Chinese course titles, exact scores and 22 source credits',()=>{const data=parseTranscriptText(sample);assert.equal(data.courses.length,11);assert.deepEqual(data.courses.map(x=>x.name),names);assert.deepEqual(data.courses.map(x=>Number(x.score)),scores);assert.equal(data.courses.reduce((n,c)=>n+c.credits,0),22);assert.ok(data.courses.every(c=>c.passed&&!c.needsReview));});
const row=(id,credits,score)=>`${id}\t測試課程(一)\nEnglish\t${credits}\t必修\nrequired subject\t${score}`;
test('0,59 fail; 60/P pass; zero-credit required courses and unknown scores retained for review',()=>{const c=parseTranscriptText([row('ABC001',0,'P'),row('ABC002',2,0),row('ABC003',2,59),row('ABC004',2,60),row('ABC005',.5,'未到')].join('\n')).courses;assert.equal(c[0].credits,0);assert.deepEqual(c.map(x=>x.passed),[true,false,false,true,false]);assert.equal(c[4].needsReview,true)});
test('reject empty, missing score, incomplete rows and mixed totals instead of guessing',()=>{for(const text of ['',row('ABC001',2,''),row('ABC001',2,66)+'\n共修學分\n22',row('ABC001',2,101),row('ABC001',12,80)])assert.throws(()=>parseTranscriptText(text));});
test('existing matching recognizes correct semester, excludes failed credits and keeps general education in manual review',async()=>{
 const src=await readFile(new URL('../curriculum-upgrade-app.js',import.meta.url),'utf8');
 const current={docId:'S',courses:[{id:'A',name:'應用中文(一)',credits:2,term:'1-1',status:'missing'},{id:'B',name:'應用中文(一)',credits:2,term:'2-1',status:'missing'},{id:'C',name:'程式設計概論',credits:2,term:'1-1',status:'missing'}]};
 const context={student:current,currentCurriculum:null,terms:{'1-1':'一年級上學期'},structuredClone,normalizedName:s=>s.replace(/\s/g,''),coreCourseName:s=>s,Math,Date};
 const code=src.slice(src.indexOf('function courseSequenceTokens('),src.indexOf('function currentAcademicYear('));
 const apply=vm.runInNewContext(code+';applyTranscript',context);
 const data=parseTranscriptText('ACB0AI1\t應用中文(一)\nApplied Chinese(I)\t2\t必修\nrequired subject\t81\nACB1AD0\t程式設計概論\nProgramming\t2\t必修\nrequired subject\t59\nACB0AA1\t分類通識-倫理思維與現代社會(人文領域)\nGeneral Education\t2\t必修\nrequired subject\t66');
 const changes=apply(data,'1-1','batch');assert.equal(changes.length,3);assert.equal(current.courses[0].status,'done');assert.equal(current.courses[1].status,'missing');assert.equal(current.courses[2].status,'failed');assert.equal(current.courses[3].status,'unmatched');assert.equal(current.courses.filter(c=>c.status==='done').reduce((n,c)=>n+c.credits,0),2);
});
test('preview never writes; confirmation uses existing undo record and restores local state on a failed save',async()=>{
 const source=await readFile(new URL('../curriculum-upgrade-app.js',import.meta.url),'utf8');const nodes={transcriptTextInput:{value:sample},transcriptTextReview:{},confirmTranscriptTextBtn:{},parseTranscriptTextBtn:{}};
 const active={docId:'S',courses:[{id:'a',status:'missing'}]};let writes=0;
 const context={document:{getElementById:id=>nodes[id]},student:active,transcriptTargetTerm:{value:'1-1',addEventListener(){}},terms:{'1-1':'一年級上學期'},transcriptPasteError:{},parseTranscriptText,escapeHtml:s=>s,confirm:()=>true,structuredClone,applyTranscript:()=>{active.courses[0].status='done';return [{id:'a',before:{id:'a',status:'missing'}}]},db:{},doc:(_db,collection,id)=>({collection,id}),updateDoc:async(ref,patch)=>{writes++;assert.equal(ref.collection,'students');assert.equal(ref.id,'S');assert.equal(patch.lastTranscriptImport.courseCount,11);throw Error('測試拒絕')},normalizedEmail:s=>s,auth:{currentUser:{email:'teacher@test'}},serverTimestamp:()=>null};
 vm.runInNewContext(source.slice(source.indexOf('let transcriptTextDraft='),source.indexOf('let pastedTranscriptImage=')),context);
 nodes.parseTranscriptTextBtn.onclick();assert.equal(writes,0);assert.match(nodes.transcriptTextReview.innerHTML,/餐飲廚藝概論/);assert.equal(nodes.confirmTranscriptTextBtn.disabled,false);await nodes.confirmTranscriptTextBtn.onclick();assert.equal(writes,1);assert.equal(active.courses[0].status,"missing");assert.equal(active.lastTranscriptImport,undefined);assert.match(context.transcriptPasteError.textContent,/尚未完成儲存/);
});

test('repeated general education IDs retain separate titles, scores and pass states',()=>{
 const text='ACB0AA1\t分類通識-倫理思維與現代社會(人文領域)\nGeneral Education\t2\t必修\nrequired subject\t66\nACB0AA1\t分類通識-藝術欣賞(藝術領域)\nGeneral Education\t2\t必修\nrequired subject\t59';
 const courses=parseTranscriptText(text).courses;assert.equal(courses.length,2);assert.equal(courses[0].passed,true);assert.equal(courses[1].passed,false);assert.notEqual(courses[0].name,courses[1].name);assert.equal(courses[0].courseId,courses[1].courseId);
});
test('identical course codes do not collapse distinct courses',()=>{assert.equal(parseTranscriptText(row('ABC001',2,66)+'\n'+row('ABC001',2,80)).courses.length,2)});
