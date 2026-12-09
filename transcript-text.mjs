export function parseTranscriptText(raw){
 const text=String(raw??'').trim();if(!text)throw Error('請先貼上成績文字。');if(text.length>60000)throw Error('文字過長，請只貼單一學期的成績。');
 const tokens=text.split(/[\t\r\n]+/).map(s=>s.trim()).filter(Boolean);
 const isId=s=>/^[A-Za-z][A-Za-z0-9]{3,14}$/.test(s)&&/\d/.test(s);
 const starts=tokens.flatMap((s,i)=>isId(s)?[i]:[]);if(!starts.length)throw Error('找不到課號，請連同「課號、課名、學分、選別、成績」整張表一起複製。');
 const courses=[],ids=new Set();
 for(let row=0;row<starts.length;row++){
  const block=tokens.slice(starts[row],starts[row+1]??tokens.length),courseId=block[0];
  if(ids.has(courseId))throw Error(`課號${courseId}重複，請只貼單一學期的成績。`);ids.add(courseId);
  const selection=block.findIndex(s=>/^(必修|選修|限選|必選修)$/u.test(s));
  const unitsIndex=block.findIndex((s,i)=>i>0&&i<selection&&/^\d+(?:\.\d+)?$/.test(s));
  if(selection<0||unitsIndex<2)throw Error(`${courseId}的課名、學分或選別不完整，請重新複製完整表格。`);
  const credits=Number(block[unitsIndex]);if(credits<0||credits>9||!Number.isInteger(credits*2))throw Error(`${courseId}學分格式不正確，請核對。`);
  const names=block.slice(1,unitsIndex),chinese=names.filter(s=>/[\u3400-\u9fff]/u.test(s));
  const name=(chinese.length?chinese:names.slice(0,1)).join(' ').trim();
  const results=block.slice(selection+1).filter(s=>!/^required\s+subject$|^elective\s+subject$|^required$|^elective$/i.test(s));
  // A score must be one cell. Refuse trailing totals/mixed semesters instead of guessing.
  if(results.length!==1)throw Error(`${courseId}的成績欄不完整或混入其他內容，請只複製課程明細表。`);
  const score=results[0],numeric=/^\d+(?:\.\d+)?$/.test(score)?Number(score):null;
  if(numeric!==null&&numeric>100)throw Error(`${courseId}成績超過100，請核對原表。`);
  const pass=/^(P|PASS|通過|及格)$/i.test(score),fail=/^(F|NP|FAIL|不通過|不及格)$/i.test(score);
  courses.push({courseId,name,credits,score,selection:block[selection],passed:numeric!==null?numeric>=60:pass,needsReview:numeric===null&&!pass&&!fail});
 }
 return {courses};
}
