// Both pages in Chromium: npm ci && node --test page.test.mjs
import {test,before,after} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import {chromium} from 'playwright';

let server,browser,page,errors;
before(async()=>{
 server=http.createServer((q,r)=>{
  const name=q.url.slice(1).replace(/(^|\/)$/,'$1index.html'),file=new URL('web/'+name,import.meta.url);
  if(!/^(?!.*\.\.)[\w./-]+$/.test(name)||!fs.existsSync(file)){r.statusCode=404;r.end();return}
  r.setHeader('content-type',name.endsWith('.mjs')?'text/javascript':'text/html');r.end(fs.readFileSync(file));
 });
 await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
 browser=await chromium.launch();
});
after(async()=>{await browser?.close();server?.close()});
const url=path=>'http://127.0.0.1:'+server.address().port+'/'+path;
const open=async options=>{
 page=await browser.newPage(options);errors=[];
 page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>d.accept());
 await page.goto(url(''));
};
const close=async()=>{assert.deepEqual(errors,[]);await page.close()};
const click=name=>page.getByRole('button',{name,exact:true}).first().click();
const shows=text=>page.getByText(text,{exact:true}).first().waitFor({timeout:5000});
const store=async(number,name,data,notes='')=>{
 await page.locator('details:has(#number)').evaluate(d=>{d.open=true});
 await page.fill('#number',number);await page.fill('#notes',notes);
 await page.setInputFiles('#file',{name,mimeType:'text/plain',buffer:Buffer.from(data)});
 await click('Store');
};

test('a document goes from the archive through the output queue to its receipt',async()=>{
 await open();
 await store('INV-1','invoice.txt','Pump');await shows('1 records');
 await click('Approve');await shows('Queue output');await click('Queue output');
 await page.waitForFunction(()=>document.querySelector('#list small').textContent.startsWith('ISSUED'));
 await page.goto(url('output-manager/'));await shows('1 records');
 // an opened history stays open while the job moves on
 await page.locator('#list summary').click();
 await click('Simulate send');await click('Confirm receipt');
 await page.waitForFunction(()=>document.querySelector('#list small').textContent.startsWith('CONFIRMED'));
 assert.ok(await page.locator('#list details').evaluate(d=>d.open));
 assert.match(await page.innerText('#list pre'),/Simulated receipt: [0-9a-f-]{36}/);
 await close();
});

test('the search finds what the records hold and nothing else',async()=>{
 await open();
 await store('INV-1','invoice.txt','Pump and seal','for "North"');await store('INV-2','other.txt','Motor');await shows('2 records');
 for(const [query,count] of [['pump',1],['MOTOR',1],['inv-',2],['other.txt',1],['for "north"',1],['draft',2],['notes',0],['until',0],['events',0],['hash',0]]){
  await page.fill('#search',query);await shows(count+' records');
 }
 await close();
});

test('the end of the retention is the same in every time zone',async()=>{
 for(const timezoneId of ['America/Los_Angeles','Asia/Tokyo']){
  await open({timezoneId});
  await store('INV-1','invoice.txt','Pump');await shows('1 records');
  const until=await page.evaluate(async()=>(await (await import('./vault.mjs')).update())[0].until);
  assert.ok((await page.innerText('#list')).includes('Retain until '+new Date(until).toISOString().slice(0,16).replace('T',' ')+' UTC'));
  await close();
 }
});

test('a full storage is named',async()=>{
 await open();
 await page.evaluate(()=>{IDBObjectStore.prototype.put=()=>{throw new DOMException('','QuotaExceededError')}});
 await store('INV-1','invoice.txt','Pump');
 await shows('The storage of this browser is full. Download what you need and purge or clear old records.');
 await close();
});

test('both pages fit a phone',async()=>{
 await open({viewport:{width:360,height:740}});
 await store('INV-'+'1'.repeat(60),'x'.repeat(100)+'.txt','Pump');await shows('1 records');
 for(const path of ['','output-manager/']){
  await page.goto(url(path));await page.locator('#status').filter({hasText:'records'}).waitFor();
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),360,path);
 }
 await close();
});
