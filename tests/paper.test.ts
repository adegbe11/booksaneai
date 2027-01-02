import test from 'node:test';
import assert from 'node:assert/strict';
import {newProject,readProject} from '../lib/studio/model';
import {paperCss,paperFor} from '../lib/studio/paper';
import {printHtml,ebookHtml} from '../lib/studio/publication';
test('chapter artwork stays print-only and honours settings',()=>{
 const p=newProject(true);
 p.design.theme='high-citadel';
 assert.equal(paperFor(p.design),'mountains');
 assert.match(printHtml(p),/pagedjs_pagebox:has\(\.chapter \.section-head\)/);
 assert.ok(!ebookHtml(p).includes('pagedjs_pagebox'));
 p.design.paperScope='all';
 p.design.paperFrame='corners';
 assert.match(paperCss(p.design),/pagebox::after/);
 p.design.paperArt='none';p.design.paperFrame='none';
 assert.equal(paperCss(p.design),'');
 p.design.paperImage='https://invalid.example';
 assert.throws(()=>readProject(p));
});
