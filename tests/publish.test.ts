import test from 'node:test';
import assert from 'node:assert/strict';
import {royalty} from '../lib/studio/publish';
test('Amazon US royalty boundaries and deductions',()=>{
 assert.equal(royalty(9.98,3,true)[0].rate,50);
 assert.equal(royalty(9.99,3,true)[0].value,2.99);
 assert.deepEqual(royalty(4.99,1,false).map(r=>r.value),[1.75,3.39]);
 assert.equal(royalty(12.99,1,false).length,2);
 assert.equal(royalty(13,1,false).length,1);
 assert.equal(royalty(.99,3,false).length,0);
 assert.equal(royalty(1.99,10,false).length,0);
});
