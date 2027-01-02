import test from 'node:test';
import assert from 'node:assert/strict';
import {newProject,readProject} from '../lib/studio/model';
import {fitMargins} from '../lib/studio/proof';
import {defaultCover,wrapGeometry} from '../lib/studio/cover';
import {printHtml} from '../lib/studio/publication';

test('print margins only increase and stabilize after the measured page count changes',()=>{
 const book=newProject();
 book.design.gutter=.5;
 assert.equal(fitMargins(book,300),book);
 const thick=fitMargins(book,301);
 assert.equal(thick.design.gutter,.625);
 assert.equal(fitMargins(thick,501).design.gutter,.75);
 const longest=fitMargins(thick,701);
 assert.equal(longest.design.gutter,.875);
 assert.equal(fitMargins(longest,740),longest);
 assert.equal(book.design.gutter,.5);
});

test('wrap labels and footer persist independently of listing metadata',()=>{
 const book=newProject();
 book.author='Author';
 book.cover={...defaultCover(),wrapText:'First edition',wrapName:'Illustrator',wrapInk:'gold',wrapPanel:'back',spineName:'A.'};
 book.design.footerText='Reading copy';
 const copy=readProject(JSON.parse(JSON.stringify(book)));
 assert.equal(copy.cover?.wrapName,'Illustrator');
 assert.equal(copy.author,'Author');
 assert.ok(printHtml(copy).includes('Reading copy'));
 assert.equal(wrapGeometry('6x9',91).pages,92);
 assert.throws(()=>readProject({...book,cover:{...book.cover,wrapArt:'https://example.com/image.jpg'}}));
});
