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

test('a rejected action names its reason and changes nothing',async()=>{
 stored=undefined;
 await archive(file('one'),'INV-3');
 const revision=()=>find(r=>!r.parent);
 const draft=await revision();
 const rejected=async(record,actor,action,message,destination)=>{
  const before=JSON.stringify(stored);
  await assert.rejects(act(record,actor,action,destination),{message});
  assert.equal(JSON.stringify(stored),before);
 };
 await rejected(draft,' ','approve','Enter an actor');
 await rejected({...draft,file:file('other')},'Demo','approve','The file does not match its checksum');
 await rejected(draft,'Demo','issue','Action no longer available','recipient@example.invalid');
 await act(draft,'Demo','approve');
 await rejected(draft,'Demo','approve','Stale record. Refresh first.');
 await rejected(await revision(),'Demo','issue','Enter a simulated destination',' ');
 await rejected(await revision(),'Demo','purge','Cancel first and wait until retention expires');
 await act(await revision(),'Demo','cancel');
 await rejected(await revision(),'Demo','purge','Cancel first and wait until retention expires');
});

test('cancelling a revision cancels its open jobs only, and a destination is stored without spaces',async()=>{
 stored=undefined;
 await archive(file('one'),'INV-4');
 const revision=()=>find(r=>!r.parent),job=to=>find(r=>r.parent&&r.destination===to);
 await act(await revision(),'Demo','approve');
 for(const to of ['a@example.invalid',' b@example.invalid ','c@example.invalid'])await act(await revision(),'Demo','issue',to);
 await act(await job('a@example.invalid'),'Demo','dispatch');
 await act(await job('b@example.invalid'),'Demo','fail');
 await act(await revision(),'Demo','cancel');
 assert.deepEqual(await Promise.all(['a','b','c'].map(async n=>(await job(n+'@example.invalid')).state)),['sent','cancelled','cancelled']);
});

test('a document outside the limits is not stored',async()=>{
 stored=undefined;
 const message=/^Check document, actor and retention/;
 for(const args of [[undefined,'INV-5'],[file(''),'INV-5'],[file('one'),' '],[file('one'),'INV-5',' '],...[0,3651,1.5,NaN].map(days=>[file('one'),'INV-5','Demo','',days])])
  await assert.rejects(archive(...args),{message});
 assert.equal(stored,undefined);
});
