import assert from 'node:assert/strict';
import {transition} from './web/vault.mjs';
assert.equal(transition('draft','approve'),'approved');
assert.equal(transition('failed','retry'),'queued');
assert.equal(transition('queued','dispatch'),'sent');
assert.throws(()=>transition('cancelled','retry'));
assert.throws(()=>transition('draft','issue'));

// The records live in IndexedDB. This stands in for the one store vault.mjs uses:
// a read returns a copy, a write counts when the transaction completes.
import test from 'node:test';
import {archive,act,update} from './web/vault.mjs';
let stored;
globalThis.indexedDB={open(){
 const request={};
 queueMicrotask(()=>{
  request.result={close(){},transaction(){
   let next=stored,aborted=false;
   const tx={error:null,abort(){aborted=true},objectStore:()=>({
    get(){
     const op={};
     queueMicrotask(()=>{
      op.result=stored?.map(r=>({...r,events:r.events.map(e=>[...e])}));op.onsuccess();
      queueMicrotask(()=>{if(aborted)tx.onabort();else{stored=next;tx.oncomplete()}});
     });
     return op;
    },
    put(rows){next=rows}
   })};
   return tx;
  }};
  request.onsuccess();
 });
 return request;
}};
const file=(text,name='invoice.txt')=>new File([text],name);
const find=async match=>(await update()).find(match);

test('a document ID with spaces around it continues the revisions of that document',async()=>{
 stored=undefined;
 assert.equal(await archive(file('one'),'INV-1'),1);
 assert.equal(await archive(file('two'),' INV-1 '),2);
 assert.deepEqual((await update()).map(r=>r.number),['INV-1','INV-1']);
});

test('the receipt of a sent output can be confirmed after the archived file was purged',async()=>{
 stored=undefined;
 await archive(file('one'),'INV-2');
 const revision=()=>find(r=>!r.parent),job=()=>find(r=>r.parent);
 await act(await revision(),'Demo','approve');
 await act(await revision(),'Demo','issue','recipient@example.invalid');
 await act({...await job(),file:(await revision()).file},'Demo','dispatch');
 await act(await revision(),'Demo','cancel');
 await update(rows=>{rows.find(r=>!r.parent).until=0});
 await act(await revision(),'Demo','purge');
 assert.equal((await revision()).file,undefined);
 assert.equal((await job()).state,'sent');
 // what the Output page passes for this job: the file of the revision, which is gone
 await act({...await job(),file:(await revision()).file},'Demo','confirm');
 assert.equal((await job()).state,'confirmed');
 assert.match((await job()).receipt,/^[0-9a-f-]{36}$/);
});
