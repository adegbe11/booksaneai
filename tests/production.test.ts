import {test} from 'node:test';
import assert from 'node:assert/strict';
import {newProject,readProject,textDocument} from '../lib/studio/model';
import {structured,parseBook} from '../lib/studio/structured';
import {analyzeBook} from '../lib/studio/analysis';
import {printHtml} from '../lib/studio/publication';
import {TRIM_IDS,trimInches} from '../lib/studio/themes';

test('print engine validates custom layout controls and all trim sizes',()=>{
 const b=newProject(true);
 assert.ok(TRIM_IDS.length>=24);
 for(const trim of TRIM_IDS)assert.ok(trimInches(trim).every(n=>n>0));
 Object.assign(b.design,{outside:.85,opening:1.2,tracking:2,indent:.65,minLines:4,hyphenate:true});
 const html=printHtml(readProject(b));
 for(const rule of ['margin-left:0.85in','padding-top:1.2in','letter-spacing:0.02em','text-indent:0.65em','widows:4','"minLines":4','"hyphenate":true'])assert.ok(html.includes(rule),rule);
 for(const invalid of [{tracking:6},{opening:'0;}'},{outside:-1},{indent:NaN},{minLines:2.5},{hyphenate:'false'}])assert.throws(()=>readProject({...b,design:{...b.design,...invalid}}));
});
test('structured exports escape text and reject unsafe XML declarations',()=>{
 const b=newProject();
 b.title='Black & White "Test"';
 b.sections[0].document=textDocument('A < B & C');
 const {xml,fo}=structured(b);
 for(const s of [xml,fo]){
  assert.ok(s.includes('Black &amp; White &quot;Test&quot;'));
  assert.ok(s.includes('A &lt; B &amp; C'));
 }
 assert.ok(fo.includes('page-width="6in"'));
 assert.throws(()=>parseBook('<!DOCTYPE book><book/>'),/plain book/);
});
test('accessibility review identifies heading jumps, vague links and missing headers',()=>{
 const b=newProject(true);
 b.sections[0].document.content=[{type:'heading',attrs:{level:3}},{type:'table'},{type:'text',text:'Click here',marks:[{type:'link'}]}];
 const notes=analyzeBook(b).notes.map(n=>n.message).join(' ');
 assert.match(notes,/skips a level/);assert.match(notes,/table headers/);assert.match(notes,/descriptive text/);
});
