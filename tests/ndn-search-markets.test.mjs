import test from 'node:test';
import assert from 'node:assert/strict';
import router from '../site.js';
import base from '../index.js';
import {HOMEPAGE_COUPONS_BY_MARKET as markets} from '../approved-coupons.js';

async function search(q,page=1){
 const response=await router.fetch(new Request('https://noondealsnow.com/search?q='+encodeURIComponent(q)+"&page="+page),{},{});
 assert.match(response.headers.get('x-robots-tag'),/noindex/);
 assert.match(response.headers.get('cache-control'),/no-store/);
 const html=await response.text();
 assert.match(html,/name="robots" content="noindex,follow"/);
 return html.split('<main>')[1].split('</main>')[0];
}
test('homepage exposes GET search', async()=>{
 const res=await base.fetch(new Request('https://noondealsnow.com/'),{},{});
 assert.match(await res.text(),/action="\/search" method="get" role="search"/);
});
test('market results only link to assigned codes',async()=>{
 for(const [market,name] of [['SA','السعودية'],['AE','الإمارات']]){
  const body=await search(name);
  const links=[...body.matchAll(/href="\/coupon\/(nov\d+)"/g)].map(m=>m[1].toUpperCase());
  assert.deepEqual(links.sort(),[...markets[market]].sort());
 }
});
test('Arabic digits, categories and empty input',async()=>{
 assert.match(await search('nov ١٨٨'),/الإمارات NOV188/);
 assert.match(await search('laptops uae'),/href="\/uae\/category\/laptops"/);
 assert.doesNotMatch(await search(''),/لا توجد نتيجة/);
 assert.match(await search('one & two'),/one &amp; two/);
});

test('country names, phone synonyms, brands and copy controls',async()=>{
 for(const q of ['الجوالات','الهواتف','موبايل']){
  for(const market of ['saudi','uae'])assert.ok((await search(q)).includes('/'+market+'/category/mobiles'));
 }
 assert.match(await search('آيفون الإمارات'),/href="\/uae\/brand\/apple"/);
 assert.doesNotMatch(await search('آيفون الإمارات'),/href="\/saudi\/brand\/apple"/);
 assert.match(await search('noon uae promo code'),/data-copy="NOV188" data-market="AE"/);
 assert.match(await search('كود خصم نون السعودية'),/data-copy="NOV170" data-market="SA"/);
});
test('pagination preserves the query and lets visitors reach the last results',async()=>{
 const first=await search('السعودية'),last=await search('السعودية',99);
 assert.ok(first.includes(encodeURIComponent('السعودية')+'&amp;page=2'));
 assert.match(last,/rel="prev"/);
 assert.doesNotMatch(last,/rel="next"/);
 assert.match(last,/class="resultCard"/);
});

test('directories keep both markets available before browser filtering',async()=>{
 const {brandDirectoryResponse}=await import('../brand-directory-schema.js');
 for(const [kind,total] of [['brands',30],['categories',42],['coupons',10]]){
  const request=new Request('https://noondealsnow.com/'+kind);
  const response=kind==='brands'?brandDirectoryResponse(request):await base.fetch(request,{},{});
  const html=await response.text();
  assert.ok(html.includes('data-directory="'+kind+'"'),kind);
  assert.ok(html.includes('data-reset')&&html.includes('role="status"'));
  if(kind==='coupons')assert.equal((html.match(/<article class="coupon"/g)||[]).length,total);
  else{
   assert.equal((html.match(/data-dir-item="/g)||[]).length,total);
   for(const region of ['saudi','uae']){
    const prefix='href="/'+region+'/'+(kind==='brands'?'brand':'category')+'/';
    assert.equal(html.split(prefix).length-1,total);
   }
  }
 }
});

test('each market guide and all its coupon details keep their country and currency',async()=>{
 for(const [market,slug] of [['SA','saudi'],['AE','uae']]){
  const get=async path=>(await base.fetch(new Request('https://noondealsnow.com'+path),{},{})).text();
  const html=await get('/guide/'+slug+'-noon-saving-guide');
  assert.deepEqual([...html.matchAll(/data-copy="(NOV\d+)"/g)].map(x=>x[1]),markets[market]);
  for(const code of markets[market]){
   const path='/coupon/'+code.toLowerCase();
   const detail=await get(path);
   assert.ok(!detail.includes('href="'+path+'" style="color:#1558c0'));
   assert.ok(detail.includes('href="/shopping-world#compare-'+market.toLowerCase()+'"'));
   assert.ok(detail.includes('href="/guide/coupon-not-working"'));
  }
 }
});
test('coupon help makes FAQ answers visible and links to the comparison tool',async()=>{
 for(const path of ['/guide/how-to-use-noon-coupon','/guide/coupon-not-working','/faq']){
  const res=await router.fetch(new Request('https://noondealsnow.com'+path),{},{});
  const html=await res.text();
  assert.ok(html.includes('href="/shopping-world#compare"'));
  assert.ok(html.includes('<details><summary>'));
  assert.doesNotMatch(html,/البنية جاهزة لمصر/);
 }
});
