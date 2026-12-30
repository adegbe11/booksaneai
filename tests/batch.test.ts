import {test} from 'node:test';
import assert from 'node:assert/strict';
import JSZip from 'jszip';
import {newProject,textDocument} from '../lib/studio/model';
import {analyzeBook} from '../lib/studio/analysis';
import {batchExport} from '../lib/studio/batch';

test('review flags repeated titles and placeholders without editing the book',()=>{
 const p=newProject(true);
 const [a,b]=p.sections.filter(s=>s.kind==='chapter');
 b.title=a.title;
 a.document=textDocument('[TODO]');
 b.document=textDocument('One two three');
 const before=JSON.stringify(p);
 const {notes,typical}=analyzeBook(p);
 assert.equal(typical,2);
 assert.ok(notes.some(n=>n.message.includes('Repeated heading')));
 assert.ok(notes.some(n=>n.message.includes('placeholder')));
 assert.equal(JSON.stringify(p),before);
});

test('same titles stay separate and a print failure preserves ebooks and later PDFs',async()=>{
 const p=newProject(true);
 p.title='Sample';
 let i=0;
 const result=await batchExport([p,p],async()=>undefined,()=>{},async()=>{
   if(!i++)throw Error('offline');
   return new Blob(['%PDF-1.4\n%%EOF']);
 });
 const zip=await JSZip.loadAsync(await result.blob.arrayBuffer(),{checkCRC32:true});
 assert.equal(result.incomplete,1);
 for(const prefix of ['01-Sample','02-Sample']){
   assert.ok(zip.file(prefix+'/book.epub'));
   assert.ok(zip.file(prefix+'/source.booksane'));
 }
 assert.equal(zip.file('01-Sample/interior.pdf'),null);
 assert.ok(zip.file('02-Sample/interior.pdf'));
 assert.match(await zip.file('Review.txt')!.async('string'),/offline/);
});
