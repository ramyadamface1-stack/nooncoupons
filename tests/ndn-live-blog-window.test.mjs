import test from 'node:test';
import assert from 'node:assert/strict';
import {liveBlogWindowRows,liveBlogResponse,LIVE_BLOG_ROUTES} from '../live-blog-window.js';
import {publicRouteKind,publicEdgeCacheEligible,publicEdgeTtlSeconds} from '../r2-public-cache-policy.js';
const NOW=Date.parse('2026-11-22T20:00:00.000Z');
const article=(slug,country,publishedAt,extra={})=>({
 slug,country,publishedAt,status:'published',indexable:true,quality:98,wordCount:1670,
 title:country==='AE'?'Ninja air fryer: basket fit and parts | Noon UAE NOV188':'نينجا قلاية هوائية: فحص السلة وقطع الغيار | نون السعودية',
 metaDescription:'Compare the selected product, model, seller, returns, delivery and actual checkout cost before ordering.',
 coupon:country==='AE'?'NOV188':'NOV170',...extra
});
function storage(data){
 let gets=0;return {
  get gets(){return gets},
  CONTENT_FINAL:{
   async get(key){gets++;assert.equal(key,'blog/latest-live-v1.json');return data===null?null:{json:async()=>data}},
   async list(){throw Error('NO_FULL_R2_SCAN_ALLOWED')},
   async put(){throw Error('NO_R2_WRITES_ALLOWED')},
   async head(){throw Error('NO_ARTICLE_HEAD_REQUESTS_ALLOWED')}
  }
 };
}
const rows=[
 article('uae-buyer-ninja-air-fryer-safe-checklist-nov188','AE','2026-11-22T19:56:00Z'),
 article('saudi-buyer-ninja-air-fryer-safe-checklist-nov170','SA','2026-11-22T19:54:00Z'),
 article('uae-buyer-ninja-air-fryer-safe-checklist-nov188','AE','2026-11-22T19:50:00Z',{title:'duplicate'}),
 article('saudi-buyer-hidden-draft-checklist-nov170','SA','2026-11-22T19:52:00Z',{status:'draft'}),
 article('uae-buyer-ineligible-wordcount-check-nov188','AE','2026-11-22T19:53:00Z',{wordCount:900}),
 article('uae-buyer-future-dated-checklist-nov188','AE','2026-11-23T19:00:00Z'),
 article('uae-buyer-noindex-hidden-checklist-nov188','AE','2026-11-22T19:55:00Z',{indexable:false})
];
const journal={version:1,updatedAt:'2026-11-22T19:57:00Z',articles:rows};
test('one bounded, quality-gated journal feeds the newest 15, not an archive scan or invented count',()=>{
 const win=liveBlogWindowRows(journal,{now:NOW});
 assert.equal(win.latest.length,2);
 assert.equal(win.journalEligible,2);
 assert.equal(win.observedLastHour,2);
 assert.deepEqual(win.latest.map(x=>x.country),['AE','SA']);
 assert.equal(win.latest[0].code,'NOV188');
 assert.equal(win.latest[1].code,'NOV170');
 assert.ok(win.latest.every(x=>x.href.startsWith('/articles/')));
 assert.throws(()=>liveBlogWindowRows({version:1,articles:new Array(451)}),/JOURNAL_INVALID/);
 assert.throws(()=>liveBlogWindowRows(journal,{limit:100}),/OPTIONS_INVALID/);
});
test('all three live pages are self-canonical with single R2 GET and country-specific coupon links',async()=>{
 for(const [path,market] of Object.entries(LIVE_BLOG_ROUTES)){
  const env=storage(journal);
  const res=await liveBlogResponse(new Request('https://noondealsnow.com'+path),env,{now:NOW});
  assert.equal(res.status,200,path);
  assert.equal(env.gets,1,'only one bounded journal GET '+path);
  const body=await res.text();
  assert.match(body,/<meta name="robots" content="index,follow,max-image-preview:large">/);
  assert.ok(body.includes('<link rel="canonical" href="https://noondealsnow.com'+path+'">'));
  assert.ok(body.includes('data')===false||!body.includes('api-secret'));
  assert.match(body,/<script type="application\/ld\+json">/);
  assert.match(body,/\/articles\//);
  assert.ok(body.includes(market==='AE'?'lang="en-AE" dir="ltr"':'lang="ar-SA" dir="rtl"'));
  assert.ok(body.includes(market==='AE'?'NOV188':'NOV170'));
  if(market==='SA')assert.doesNotMatch(body,/data-coupon="NOV188"/);
  if(market==='AE')assert.doesNotMatch(body,/data-coupon="NOV170"/);
 }
});
test('live JSON view returns redacted public rows only and ignores query-based caching',async()=>{
 const env=storage(journal),url='https://noondealsnow.com/blog/latest/uae?format=json';
 const req=new Request(url),res=await liveBlogResponse(req,env,{now:NOW});
 const payload=await res.json();
 assert.equal(res.status,200);
 assert.equal(env.gets,1);
 assert.equal(payload.ok,true);
 assert.equal(payload.source,'approved-public-r2-journal');
 assert.equal(payload.market,'AE');
 assert.equal(payload.observedLastHour,1);
 assert.equal(payload.articles.length,1);
 assert.equal(payload.articles[0].country,'AE');
 assert.equal(payload.articles[0].code,'NOV188');
 assert.equal(res.headers.get('x-robots-tag'),'noindex');
 assert.equal(publicEdgeCacheEligible(req),false,'query JSON must not become HTML cache');
 assert.doesNotMatch(JSON.stringify(payload),/keyRef|credentials|apiKey|authorization/i);
});
test('malformed source and missing storage fail visibly rather than showing zero published',async()=>{
 for(const source of [null,{version:9,articles:[]},{version:1,articles:[]}]){
  const env=storage(source);
  const res=await liveBlogResponse(new Request('https://noondealsnow.com/blog/latest'),env,{now:NOW});
  assert.equal(res.status,503);
  assert.equal(res.headers.get('x-robots-tag'),'noindex,nofollow');
  assert.equal(res.headers.get('cache-control'),'no-store');
 }
 assert.equal((await liveBlogResponse(new Request('https://noondealsnow.com/blog/latest'),{}, {now:NOW})).status,503);
 assert.equal(await liveBlogResponse(new Request('https://noondealsnow.com/blog'),storage(journal),{now:NOW}),null);
});
test('untrusted journal strings are escaped in HTML and images retain one valid entity',async()=>{
 const a=article('uae-buyer-safe-html-escaping-noon-nov188','AE','2026-11-22T19:56:00Z',{
  title:'Ninja air fryer <img src=x onerror=alert(1)>',
  metaDescription:'Check <b>exact</b> seller details and the official cart before a purchase.'});
 const res=await liveBlogResponse(new Request('https://noondealsnow.com/blog/latest/uae'),
  storage({version:1,articles:[a]}),{now:NOW});
 const body=await res.text();
 assert.equal(res.status,200);
 assert.doesNotMatch(body,/<img src=x onerror=/);
 assert.match(body,/&lt;img src=x onerror=alert\(1\)&gt;/);
 assert.match(body,/\.svg\?v=12&amp;country=AE&amp;coupon=NOV188/);
 assert.doesNotMatch(body,/&amp;amp;/);
});
test('live pages are explicit 45-second-cacheable public routes; original blog stays static-first',()=>{
 for(const path of Object.keys(LIVE_BLOG_ROUTES)){
  assert.equal(publicRouteKind(path),'page');
  assert.equal(publicEdgeTtlSeconds(path),45);
  assert.equal(publicEdgeCacheEligible(new Request('https://noondealsnow.com'+path)),true);
 }
 assert.equal(publicEdgeTtlSeconds('/blog'),30);
 assert.equal(publicEdgeCacheEligible(new Request('https://noondealsnow.com/blog?page=2')),false);
 assert.equal(publicRouteKind('/api/admin'),null);
});

test('a missing country uses verified build rows without counting them as live',async()=>{
 const {buildMarketSnapshot}=await import('../scripts/market-snapshot.mjs');
 const a=rows[1],key='articles/'+a.slug+'.html';
 const meta={p:'ai-v2-native',status:'published',c:'SA',cp:'NOV170',t:encodeURIComponent(a.title),
  m:encodeURIComponent(a.metaDescription),q:'99',w:'1800',privateField:'excluded'};
 const snap={cachedArticleSlugs:[a.slug],heads:{[key]:meta},
  objects:{'_ops/ai-v2-publication-ledger-v1.json':{articles:[a]}}};
 const snapshot=buildMarketSnapshot(snap,NOW);
 assert.equal(snapshot.length,1);
 const damaged={...snap,heads:{[key]:{...meta,m:'%D8%AF'.repeat(20)+'%D8%'}}};
 assert.deepEqual(buildMarketSnapshot(damaged,NOW),[]);
 assert.equal(buildMarketSnapshot(damaged,NOW,new Map([[a.slug,a.metaDescription]])).length,1);
 assert.ok(!JSON.stringify(snapshot).includes('excluded'));
 for(const bad of [{cp:'NOV188'},{status:'draft'},{q:94},{w:undefined},{c:'AE'}]){
  assert.deepEqual(buildMarketSnapshot({...snap,heads:{[key]:{...meta,...bad}}},NOW),[]);
 }
 const url='https://noondealsnow.com/blog/latest/saudi';
 const env=storage({...journal,articles:[rows[0]]});
 const res=await liveBlogResponse(new Request(url),env,{now:NOW,snapshot});
 assert.equal(res.status,200);
 assert.equal(env.gets,1);
 assert.equal(res.headers.get('x-live-blog-source'),'verified-r2-build-snapshot');
 const html=await res.text();
 assert.match(html,/من أرشيف المقالات المنشورة/);
 assert.ok(html.includes(a.slug)&&!html.includes(rows[0].slug));
 const data=await (await liveBlogResponse(new Request(url+'?format=json'),env,{now:NOW,snapshot})).json();
 assert.equal(data.observedLastHour,null);
 assert.equal(data.source,'verified-r2-build-snapshot');
 const live=await liveBlogResponse(new Request(url),storage(journal),{now:NOW,snapshot});
 assert.equal(live.headers.get('x-live-blog-source'),'approved-public-r2-journal');
 for(const articles of [[],[rows[0],{...a,indexable:false}]]){
  const blocked=await liveBlogResponse(new Request(url),storage({...journal,articles}),{now:NOW,snapshot});
  assert.equal(blocked.status,503);
 }
});

test('newer dynamic articles do not displace static first-page cards or disappear from pagination',async()=>{
 const {prioritizeRenderedCards}=await import('../scripts/market-snapshot.mjs');
 const entries=['dynamic','one','two','three','older'].map(slug=>({slug}));
 const cached=new Set(['one','two','three']);
 const result=prioritizeRenderedCards(entries,cached,2);
 assert.deepEqual(result.map(a=>a.slug),['one','two','dynamic','three','older']);
 assert.equal(entries[0].slug,'dynamic');
 assert.throws(()=>prioritizeRenderedCards(entries,cached,4),/NOT_ENOUGH_RENDERED/);
});

test('single-card country journals have exact counts, local time, archive and shopping links',async()=>{
 for(const [country,count,zone] of [['saudi','عدد المقالات المعروضة: 1','بتوقيت الرياض'],['uae','Guides shown: 1','Dubai time']]){
  const res=await liveBlogResponse(new Request('https://noondealsnow.com/blog/latest/'+country),storage(journal),{now:NOW});
  const html=await res.text();
  assert.ok(html.includes(count)&&html.includes(zone));
  assert.ok(html.includes('href="/blog/'+country+'"'));
  assert.ok(html.includes('href="/'+country+'/golden-keywords"'));
  assert.ok(html.includes('"numberOfItems":1'));
 }
});
test('unscored or malformed rows cannot enter the quality-approved journal',()=>{
 for(const patch of [{quality:undefined},{quality:'invalid'},{wordCount:'NaN'},{wordCount:undefined}]){
  assert.equal(liveBlogWindowRows({version:1,articles:[{...rows[0],...patch}]},{now:NOW}).latest.length,0);
 }
});
