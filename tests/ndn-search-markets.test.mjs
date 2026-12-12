import test from 'node:test';
import assert from 'node:assert/strict';
import router from '../router.js';
import base from '../index.js';
import {HOMEPAGE_COUPONS_BY_MARKET as markets} from '../approved-coupons.js';

async function search(q){
 const response=await router.fetch(new Request('https://noondealsnow.com/search?q='+encodeURIComponent(q)),{},{});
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
