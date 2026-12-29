export function transition(state,action){
 const next={
  draft:{approve:'approved'},approved:{issue:'issued',cancel:'cancelled'},issued:{issue:'issued',cancel:'cancelled'},
  queued:{dispatch:'sent',fail:'failed',cancel:'cancelled'},failed:{retry:'queued',cancel:'cancelled'},sent:{confirm:'confirmed'}
 }[state]?.[action];
 if(!next)throw Error('Action no longer available');
 return next;
}
export async function digest(file){
 return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await file.arrayBuffer())),n=>n.toString(16).padStart(2,'0')).join('');
}
// The browser names a full storage in its own words, or not at all.
const reason=error=>error?.name==='QuotaExceededError'?Error('The storage of this browser is full. Download what you need and purge or clear old records.'):error;
export function update(fn){
 return new Promise((resolve,fail)=>{
  const reject=error=>fail(reason(error));
  const req=indexedDB.open('adoc.vault.1',1);
  req.onupgradeneeded=()=>req.result.createObjectStore('records');
  req.onerror=()=>reject(req.error);
  req.onsuccess=()=>{
   const db=req.result,tx=db.transaction('records','readwrite'),store=tx.objectStore('records'),op=store.get('all');
   let result;
   op.onsuccess=()=>{
    try{
     const rows=op.result||[];result=fn?fn(rows):rows;
     if(fn)store.put(rows,'all');
    }catch(error){tx.abort();reject(error)}
   };
   tx.oncomplete=()=>{db.close();resolve(result)};
   tx.onabort=()=>{db.close();reject(tx.error)};
  };
 });
}
export async function archive(file,number,actor='Studio',notes='',days=30){
 if(!file?.size||file.size>65000000||!number.trim()||!actor.trim()||!Number.isInteger(days)||days<1||days>3650)throw Error('Check document, actor and retention (1–3650 days, 65 MB maximum)');
 // The ID is the key of the revision chain: "INV-1 " is the document INV-1.
 number=number.trim();
 const hash=await digest(file);
 const body=/\.(txt|csv|json|xml|md)$/i.test(file.name)&&file.size<200000?await file.text():'';
 return update(rows=>{
  const rev=1+rows.filter(r=>!r.parent&&r.number===number).length;
  rows.unshift({id:crypto.randomUUID(),file,hash,rev,number,notes,body,state:'draft',until:Date.now()+days*86400000,events:[[new Date().toISOString(),actor,'store']]});
  return rev;
 });
}
export async function act(record,actor,action,destination){
 // A job of a purged revision has no file left to check; its receipt can still be confirmed.
 if(!actor.trim())throw Error('Enter an actor');
 if(record.file&&await digest(record.file)!==record.hash)throw Error('The file does not match its checksum');
 return update(rows=>{
  const item=rows.find(r=>r.id===record.id);
  if(!item||item.hash!==record.hash||item.state!==record.state||item.events.length!==record.events.length)throw Error('Stale record. Refresh first.');
  const event=[new Date().toISOString(),actor,action];
  if(action==='purge'){
   if(item.state!=='cancelled'||item.parent||Date.now()<item.until)throw Error('Cancel first and wait until retention expires');
   delete item.file;delete item.body;item.state='purged';
  }else item.state=transition(item.state,action);
  item.events.push(event);
  if(action==='issue'){
   destination=destination?.trim();
   if(!destination)throw Error('Enter a simulated destination');
   rows.unshift({id:crypto.randomUUID(),parent:item.id,number:item.number,rev:item.rev,hash:item.hash,destination,state:'queued',events:[event]});
  }
  if(action==='cancel'&&!item.parent)for(const job of rows.filter(j=>j.parent===item.id&&['queued','failed'].includes(j.state))){
   job.state='cancelled';job.events.push(event);
  }
  if(action==='confirm')item.receipt=crypto.randomUUID();
 });
}
