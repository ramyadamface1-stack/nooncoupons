import {decodeNativeMetadataText} from '../r2-emergency-readonly.js';
import {liveBlogWindowRows} from '../live-blog-window.js';

export function buildMarketSnapshot(snap,now=Date.now(),snippets=new Map()){
 const publicSlugs=new Set(snap.cachedArticleSlugs);
 const rows=new Map();
 const ledger=snap.objects['_ops/ai-v2-publication-ledger-v1.json'];
 for(const {slug,country,publishedAt,indexable,status} of ledger.articles){
  if(!publicSlugs.has(slug)||indexable===false||['draft','scheduled'].includes(status))continue;
  const m=snap.heads['articles/'+slug+'.html'];
  if(!m||m.status!=='published'||m.p!=='ai-v2-native'||m.c!==country||
     m.cp!==(country==='SA'?'NOV170':'NOV188')||!(Number(m.q)>=95)||!(Number(m.w)>=1500))continue;
  const summary=snippets.get(slug)||decodeNativeMetadataText(m.m);
  if(/%(?:25)*(?:d8|d9|c[2-9a-f]|e[0-9a-f])/i.test(summary))continue;
  rows.set(slug,{slug,country,publishedAt,status:'published',indexable:true,
   quality:Number(m.q),wordCount:Number(m.w),title:decodeNativeMetadataText(m.t).slice(0,180),
   metaDescription:summary.slice(0,180)});
 }
 const articles=[...rows.values()].sort((a,b)=>Date.parse(b.publishedAt)-Date.parse(a.publishedAt));
 return ['SA','AE'].flatMap(market=>{
  const batch=articles.filter(a=>a.country===market).slice(0,300);
  return liveBlogWindowRows({version:1,articles:batch},{market,now}).latest.map(a=>rows.get(a.slug));
 });
}

// Reserve only the first page for static articles, leaving all remaining
// entries in chronological order. The input is deduplicated by slug.
export function prioritizeRenderedCards(series,rendered,limit){
 const first=[],rest=[];
 for(const item of series){
  if(first.length<limit&&rendered.has(item.slug))first.push(item);
  else rest.push(item);
 }
 if(first.length<limit)throw Error('NOT_ENOUGH_RENDERED_BLOG_CARDS');
 return first.concat(rest);
}
