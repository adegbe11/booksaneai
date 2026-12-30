import {test} from 'node:test';
import assert from 'node:assert/strict';
import JSZip from 'jszip';
import {newProject,STORES} from '../lib/studio/model';
import {publishingKit,inspectEdition} from '../lib/studio/kit';
test('publishing kit preserves source and filters retailer links',async()=>{
 const p=newProject(true);
 p.publishing={storeLinks:{amazon:'https://example.org/reviewA',apple:'https://example.org/reviewB'}};
 const kit=await publishingKit(p,new Blob(['%PDF-1.4\n%%EOF']),'Review pending');
 const zip=await JSZip.loadAsync(await kit.arrayBuffer(),{checkCRC32:true});
 assert.deepEqual(JSON.parse(await zip.file('source/book.booksane')!.async('string')),p);
 for(const target of ['universal',...STORES]){
  const epub=await JSZip.loadAsync(await zip.file('ebooks/'+target+'.epub')!.async('arraybuffer'));
  const text=(await Promise.all(epub.file(/\.xhtml$/).map(x=>x.async('string')))).join('');
  assert.equal(text.includes('reviewA'),['universal','amazon'].includes(target));
  assert.equal(text.includes('reviewB'),['universal','apple'].includes(target));
 }
});
test('rejects truncated PDF and incomplete EPUB',async()=>{
 await assert.rejects(publishingKit(newProject(true),new Blob(['%PDF-1.4']),''),/Incomplete PDF/);
 await assert.rejects(inspectEdition(await new JSZip().generateAsync({type:'arraybuffer'})),/Missing EPUB/);
});
test('kit includes the same front cover in every edition and keeps the print wrap separate',async()=>{
 const jpeg=Buffer.from([255,216,255,217]);
 const wrap=new Blob(['%PDF-1.4\nwrap\n%%EOF']);
 const kit=await publishingKit(newProject(true),new Blob(['%PDF-1.4\n%%EOF']),'Review',undefined,{jpeg:jpeg.toString('base64'),wrap});
 const zip=await JSZip.loadAsync(await kit.arrayBuffer(),{checkCRC32:true});
 assert.deepEqual(await zip.file('covers/ebook.jpg')!.async('nodebuffer'),jpeg);
 assert.equal(await zip.file('covers/print-wrap-proof.pdf')!.async('string'),await wrap.text());
 for(const edition of ['universal',...STORES]){
  const epub=await JSZip.loadAsync(await zip.file('ebooks/'+edition+'.epub')!.async('arraybuffer'));
  assert.deepEqual(await epub.file('EPUB/images/cover.jpg')!.async('nodebuffer'),jpeg);
  assert.match(await epub.file('EPUB/package.opf')!.async('string'),/cover-image/);
 }
});
test('browser-only kit keeps ebooks and explains the separate print step',async()=>{
 const kit=await publishingKit(newProject(true),null,'Browser print');
 const zip=await JSZip.loadAsync(await kit.arrayBuffer(),{checkCRC32:true});
 assert.equal(zip.file('print/interior-proof.pdf'),null);
 assert.ok(zip.file('ebooks/universal.epub'));
 assert.match(await zip.file('READ-ME.txt')!.async('string'),/Interior omitted/);
});
