import {update,act,archive,digest} from './vault.mjs';
const $=id=>document.getElementById(id),output=location.pathname.includes('output-manager');
const status=text=>$('status').textContent=text;
const run=fn=>async()=>{try{await fn()}catch(e){status(e.message)}};
function save(name,blob){
 const a=document.createElement('a');a.download=name;a.href=URL.createObjectURL(blob);a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000);
}
const actions={draft:['approve'],approved:['issue','cancel'],issued:['issue','cancel'],cancelled:['purge'],queued:['dispatch','fail','cancel'],failed:['retry','cancel'],sent:['confirm']};
const names={approve:'Approve',issue:'Queue output',cancel:'Cancel',purge:'Purge after retention',dispatch:'Simulate send',fail:'Simulate failure',retry:'Retry',confirm:'Confirm receipt'};
// What the list shows: the window getting the focus back draws it only when that changed.
let drawn;
async function show(quiet){
 const rows=await update(),query=$('search').value.toLowerCase();
 const now=JSON.stringify([rows,query,$('state').value]);
 if(quiet===true&&now===drawn)return;
 drawn=now;
 // the opened histories and the button in use stay as they are
 const card=document.activeElement?.closest('#list article'),used=card&&document.activeElement.textContent;
 const opened=new Set(Array.from(document.querySelectorAll('#list details[open]'),d=>d.closest('article').dataset.id));
 $('list').replaceChildren();
 for(const row of rows){
  if(!!row.parent!==output||($('state').value&&row.state!==$('state').value))continue;
  const parent=output?rows.find(r=>r.id===row.parent):row;
  const {file,body,...metadata}=parent;
  // what the record holds, not the names of its fields and its internal IDs
  if(![file?.name,body,...[parent,row].flatMap(r=>[r.number,r.notes,r.state,r.hash,r.destination,r.receipt,...r.events.flat()])].join(' ').toLowerCase().includes(query))continue;
  const card=document.createElement('article');card.dataset.id=row.id;
  function add(tag,text){const el=document.createElement(tag);el.textContent=text;card.append(el);return el}
  add('small',row.state.toUpperCase()+' · '+row.events.at(-1)[0]);
  add('h2',row.number+' · Revision '+row.rev);
  add('p',(file?.name||'Removed')+' · '+(output?'To '+row.destination:'Retain until '+new Date(row.until).toISOString().slice(0,16).replace('T',' ')+' UTC'));
  if(output)add('pre','Subject: '+row.number+'\nPlease find the document attached.\nAttempts: '+row.events.filter(e=>['dispatch','fail'].includes(e[2])).length+(row.receipt?'\nSimulated receipt: '+row.receipt:''));
  else if(row.notes)add('p',row.notes);
  const detail=add('details','');detail.open=opened.has(row.id);detail.append(add('summary','History and checksum'),add('pre',row.hash+'\n'+row.events.map(e=>e.join(' · ')).join('\n')));
  function button(label,fn){add('button',label).onclick=run(fn)}
  if(file)button('Download',async()=>{if(await digest(file)!==row.hash)throw Error('Checksum mismatch');save(file.name,file)});
  button('Export audit',()=>save('audit.json',new Blob([JSON.stringify({revision:metadata,jobs:rows.filter(r=>r.parent===parent.id)},null,2)])));
  for(const action of actions[row.state]||[]){
   if(output&&action==='purge')continue;
   button(names[action],async()=>{
    if(['cancel','purge'].includes(action)&&!confirm(names[action]+' '+row.number+'?'))return;
    await act({...row,file},$('actor').value,action,$('destination')?.value);
    await show();
   });
  }
  $('list').append(card);
 }
 if(card){
  const next=Array.from($('list').children).find(a=>a.dataset.id===card.dataset.id);
  if(next)(Array.from(next.querySelectorAll('button,summary')).find(b=>b.textContent===used)||next.querySelector('button,summary')).focus();
 }
 status($('list').childElementCount+' records');
}
$('refresh').onclick=$('state').onchange=$('search').oninput=run(show);
if(!output)$('store').onclick=run(async()=>{
 const file=$('file').files[0];
 await archive(file,$('number').value,$('actor').value,$('notes').value,Number($('days').value));await show();
});
window.addEventListener('focus',run(()=>show(true)));run(show)();
