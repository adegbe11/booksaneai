import {secret,connect,mergeSections} from '../lib/studio/room';
import {newProject} from '../lib/studio/model';
import assert from 'node:assert/strict';
async function run(){
 const url='http://127.0.0.1:8796';
 const token=secret(),a=await connect(token,url),b=await connect(token,url);
 const p=newProject(true);
 const v=await a.save(p,'new');assert.ok(v);
 assert.equal(await a.load(v),null);
 const copy=await b.load();assert.ok(copy);assert.equal(copy.book.title,p.title);
 const x=structuredClone(p);x.sections[0].title='Author';
 const y=copy.book;y.sections[1].title='Editor';
 const next=await a.save(x,v);assert.ok(next);
 assert.equal(await b.save(y,v),null);
 const merged=mergeSections(p,y,x);assert.ok(merged);
 assert.ok(await b.save(merged,next));
 assert.deepEqual((await a.load())?.book.sections.slice(0,2).map(s=>s.title),['Author','Editor']);
 y.sections[0].title='Conflict';assert.equal(mergeSections(p,y,x),null);
 await assert.rejects((await connect(secret(),url)).load());
 console.log('Room passed: two clients, stale writes, merge, conflict, private access');
}
run().catch(e=>{console.error(e);process.exitCode=1});

