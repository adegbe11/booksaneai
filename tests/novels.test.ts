import {test} from 'node:test';
import assert from 'node:assert/strict';
import {PDFDocument,PDFName} from 'pdf-lib';
import {cleanInterior} from '../lib/server/clean-interior';
import {importPlainText} from '../lib/studio/import';
import {autofix} from '../lib/studio/autofix';
import {printHtml} from '../lib/studio/publication';
test('novel headings preserve Roman numerals and separate chapter subtitles',()=>{
 const source='CHAPTER II.\nThe Pool of Tears\n\nAlice walked away.\n\nCHAPTER III.\n\nShe came back.';
 const {project}=autofix(importPlainText(source,'Alice.txt'));
 assert.deepEqual(project.sections.map(s=>s.title),['The Pool of Tears','Chapter III.']);
 assert.doesNotMatch(printHtml(project),/class="section-label">[^<]*<\/div><h1>Chapter III\./);
});
test('print interior removes interactive annotations and metadata while preserving trim',async()=>{
 const pdf=await PDFDocument.create(); const page=pdf.addPage([432,648]);
 page.drawText('A printed page');pdf.setTitle('Editorial metadata');
 page.node.set(PDFName.of('Annots'),pdf.context.obj([]));
 const proof=await PDFDocument.load(await cleanInterior(await pdf.save()),{updateMetadata:false});
 assert.equal(proof.getTitle(),undefined);
 assert.equal(proof.getPage(0).node.Annots(),undefined);
 assert.deepEqual(proof.getPage(0).getSize(),{width:432,height:648});
});
