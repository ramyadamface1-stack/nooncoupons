import app from './final-platform.js';
export {ControlPlane} from './platform.js';
export {GeneratorControl} from './admin-runtime.js';
import {renderAdmin} from './admin-page.js';
import {renderSystem1} from './system1-control-center.js';
import {secureLogin} from './secure-admin-auth.js';
import {handleAdminApi,getGeneratorConfig,getGeneratorStatus,updateGeneratorStatus,generatorLock,generatorUnlock,isAdmin,bulkTick,chooseAdaptiveBulkBatch,getAiV2Control} from './admin-runtime.js';
import {readState,pickTopic,pickRescueTopic,publishGenerated} from './generator-core-v2.js';
import {generateWithWorkersAI,workersAiBudget,isWorkersAiFreeQuotaError} from './workers-ai-generator.js';
import {BULK_ENGINE_INFO,BULK_RUNTIME_LIMITS,CAMPAIGN_CALENDAR_INFO} from './bulk-generator.js';
import {APPROVED_COUPON_CODES,HOMEPAGE_COUPONS_BY_MARKET,normalizeApprovedCoupon,replaceUnapprovedCouponTokens,normalizeMarketCoupon,replaceWrongMarketCouponTokens} from './approved-coupons.js';
import {ensureRuntimeArticleQuality,normalizeRuntimeTitle,normalizeRuntimeMeta,RUNTIME_ARTICLE_QUALITY_INFO} from './article-quality-runtime.js';
import {runEnglishScheduledTick} from './english-canary.js';
import {getPublicationSlotStatus} from './publication-rate-limit.js';
import {readAiV2PublicationLedger,combineGenerationFreshness,aiV2PublicationWindows} from './ai-v2-publication-ledger.js';
import {readRecentPublicManifest} from './r2-public-manifest.js';
import {awaitPublicationWindow} from './cron-publication-window.js';
import {COUPON_REGISTRY_INFO} from './coupon-registry.js';
import {BLOG_PREMIUM_CSS,blogPremiumHero,blogCardCategory} from './blog-premium-ui.js';
import {getCampaignWindow} from './campaign-calendar.js';

const VERSION='generator-5.0-quality-first';
const PLATFORM_VERSION='platform-1.6-quality-first';
const STATIC_SITEMAPS=['pages','guides','coupons','coupons-saudi','coupons-uae'];
const AUDIT_DISCOVERY_CURRENT_KEY='maintenance/article-discovery-v1/current.json';
const STATIC_PAGE_PATHS=['/','/coupons','/blog','/blog/saudi','/blog/uae','/saudi','/uae','/saudi/categories','/uae/categories','/saudi/shopping-guide','/uae/shopping-guide','/about','/contact','/privacy','/editorial-policy','/coupon-verification','/authors/editorial-team','/disclaimer','/terms','/research','/glossary','/countries'];
const STATIC_GUIDE_PATHS=['/guide/how-to-use-noon-coupon','/guide/coupon-not-working','/guide/saudi-noon-saving-guide','/guide/uae-noon-saving-guide','/guide/first-order-guide','/guide/payment-methods-and-coupons','/guide/coupon-vs-offer','/guide/smart-cart-checklist','/guide/noon-yellow-friday','/guide/noon-refund-credit','/guide/philips-lumea-warranty-safety'];
const STATIC_MARKET_MONEY_PATHS={
  'coupons-saudi':['/saudi-arabia/noon-coupon-code',...HOMEPAGE_COUPONS_BY_MARKET.SA.map(code=>'/coupon/'+code.toLowerCase())],
  'coupons-uae':['/uae/noon-coupon-code',...HOMEPAGE_COUPONS_BY_MARKET.AE.map(code=>'/coupon/'+code.toLowerCase())]
};
const now=()=>new Date().toISOString();
export function coherentArticleDates(rawPublished,rawModified,rawUploaded,clock=now()){
  const normalized=value=>{const ms=Date.parse(String(value||''));return Number.isFinite(ms)?new Date(ms).toISOString():null};
  const published=normalized(rawPublished)||normalized(rawUploaded)||normalized(clock);
  // An R2 object upload may be a migration, not an editorial update. Only
  // explicit update metadata may change the displayed dateModified.
  const attemptedUpdate=normalized(rawModified)||published;
  const current=normalized(clock)||now();
  // Imported edits can predate publication or lie in the future. Neither is
  // evidence that a reader-visible article has actually been revised.
  const valid=Date.parse(attemptedUpdate)>=Date.parse(published)&&Date.parse(attemptedUpdate)<=Date.parse(current);
  const modified=valid?attemptedUpdate:published;
  return {published,modified};
}
// Generic updatedAt/modifiedAt can reflect an R2 copy, metadata sync or
// scheduling operation. Only explicit editorial metadata can make a publicly
// displayed article look newly modified to readers or search crawlers.
export function verifiedBulkArticleDates(meta={},uploaded=null,clock=now()){
  return coherentArticleDates(
    meta.at||meta.publishedAt||meta.datePublished||meta.createdAt,
    meta.editorialUpdatedAt||meta.substantiveUpdatedAt,
    uploaded,clock
  );
}
const cairoArticleTime=iso=>new Intl.DateTimeFormat('ar-EG',{timeZone:'Africa/Cairo',day:'numeric',month:'long',year:'numeric',hour:'numeric',minute:'2-digit',hour12:true}).format(new Date(iso));
const json=(x,s=200)=>new Response(JSON.stringify(x,null,2),{status:s,headers:{'content-type':'application/json; charset=utf-8','cache-control':'no-store'}});
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const dec=s=>{try{return decodeURIComponent(String(s||''))}catch{return String(s||'')}};
const xml=s=>new Response(s,{headers:{'content-type':'application/xml; charset=utf-8','cache-control':'public,max-age=300,s-maxage=300'}});
function sitemapEligible(a){
  if(!a?.slug||a.status!=='published'||a.indexable===false||a.superseded===true||a.orphan===true||a.duplicateIntent===true)return false;
  const quality=Number(a.quality),floor=Number(a.qualityFloor);
  if(!Number.isFinite(quality)||quality<95)return false;
  if(a.qualityFloor!=null&&(!Number.isFinite(floor)||floor<88))return false;
  if(a.wordCount!=null&&Number(a.wordCount)<1500)return false;
  if(Array.isArray(a.p0)&&a.p0.length)return false;
  if(a.indexation&&a.indexation.indexable===false)return false;
  return true;
}
async function r2json(env,key,fallback){try{const o=env.CONTENT_FINAL?await env.CONTENT_FINAL.get(key):null;return o?await o.json():fallback}catch{return fallback}}

function normalizeArticleHeadingDensity(html,maxH2=12){
  const source=String(html||''),matches=[...source.matchAll(/<h2([^>]*)>([\s\S]*?)<\/h2>/gi)];
  if(matches.length<=maxH2)return {html:source,before:matches.length,after:matches.length,changed:false};
  const keep=new Set(),important=/الأسئلة الشائعة|الخلاصة|القرار النهائي|منهجية|المصدر|مصفوفة|قبل الدفع|استخدام الكود|اختبر|لم يعمل الكود|السعر النهائي/i;
  for(let i=0;i<Math.min(5,matches.length);i++)keep.add(i);
  for(let i=0;i<matches.length&&keep.size<maxH2-2;i++){
    const text=String(matches[i][2]||'').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim();
    if(important.test(text))keep.add(i);
  }
  keep.add(Math.max(0,matches.length-2));keep.add(matches.length-1);
  if(keep.size<maxH2){
    const remaining=Array.from({length:matches.length},(_,i)=>i).filter(i=>!keep.has(i));
    const needed=maxH2-keep.size,step=Math.max(1,remaining.length/Math.max(1,needed));
    for(let k=0;k<needed&&remaining.length;k++)keep.add(remaining[Math.min(remaining.length-1,Math.floor(k*step))]);
  }
  let idx=0;
  const out=source.replace(/<h2([^>]*)>([\s\S]*?)<\/h2>/gi,(whole,attrs,inner)=>{
    const current=idx++;
    return keep.has(current)?whole:`<h3${attrs} class="demoted-h2">${inner}</h3>`;
  });
  return {html:out,before:matches.length,after:keep.size,changed:true};
}

function decorateArticleBody(html){
  const items=[];let n=0;
  const body=String(html||'').replace(/<h2([^>]*)>([\s\S]*?)<\/h2>/gi,(whole,attrs,inner)=>{
    const text=String(inner).replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim();
    if(!text)return whole;
    const existing=String(attrs||'').match(/\bid=(["'])([^"']+)\1/i);
    const id=existing?.[2]||('section-'+(++n));
    items.push({id,text});
    return existing?whole:`<h2${attrs} id="${id}">${inner}</h2>`;
  });
  const toc=items.length>1?`<nav class="article-toc" aria-label="محتويات المقال"><strong>محتويات المقال</strong><ol>${items.map(x=>`<li><a href="#${esc(x.id)}">${esc(x.text)}</a></li>`).join('')}</ol></nav>`:'';
  return {body,toc};
}

function articleCss(){return `<style id="article-responsive-v9">
:root{color-scheme:light}*{box-sizing:border-box}body{margin:0;font-family:Tahoma,Arial,sans-serif;background:#f8fafc;color:#111827}.site-head{background:rgba(255,255,255,.97);color:#111827;border-bottom:1px solid #e7e9ee;position:sticky;top:0;z-index:30;backdrop-filter:blur(12px)}.head-in{width:min(1120px,94%);margin:auto;min-height:70px;display:flex;gap:18px;align-items:center;justify-content:space-between;flex-wrap:wrap}.brand{font-weight:900;font-size:20px;display:flex;align-items:center;gap:9px}.article-logo{width:38px;height:38px;border-radius:11px 11px 11px 4px;background:#111827;color:#ffe34f;display:grid;place-items:center;font-weight:900}.article-markets{display:flex;gap:4px;padding:4px;background:#f4f4f5;border-radius:10px}.article-markets a{margin:0!important;padding:5px 7px;border-radius:7px}.article-markets a:hover{background:#fff}.site-head a{color:#111827;text-decoration:none;margin-inline-end:14px}.crumbs{width:min(940px,94%);margin:20px auto 0;font-size:14px;color:#64748b}.crumbs a{color:#5b21b6}.wrap{width:min(940px,94%);margin:18px auto 48px;background:#fff;border:1px solid #e5e7eb;border-radius:24px;padding:clamp(18px,4vw,42px);line-height:2;box-shadow:0 16px 42px rgba(15,23,42,.06)}.hero,.article-visual{box-sizing:border-box;width:100%;max-width:840px;margin:30px auto;padding:0;min-width:0;overflow:visible}.hero{max-width:100%;margin:-8px auto 26px}.hero img,.article-visual img,.wrap figure img{box-sizing:border-box;display:block;width:100%!important;max-width:100%!important;min-width:0;height:auto!important;aspect-ratio:auto!important;object-fit:contain!important;object-position:center center;background:#fffdf0;border-radius:18px;border:1px solid #e5e7eb;margin:0 auto}.hero figcaption,.article-visual figcaption{font-size:13px;color:#64748b;text-align:center;padding:9px 8px;overflow-wrap:anywhere}.article-public-meta{display:flex;gap:8px;flex-wrap:wrap;margin:10px 0 20px}.article-public-meta span{font-size:12px;padding:6px 9px;background:#f8fafc;border:1px solid #e5e7eb;border-radius:999px;color:#475569}.demoted-h2{font-size:19px!important;line-height:1.65;margin-top:28px!important;color:#344054}.wrap h1{font-size:clamp(28px,5vw,42px);line-height:1.45;margin-top:8px}.wrap h2{font-size:clamp(22px,3vw,29px);line-height:1.55;margin-top:42px}.wrap h3{font-size:19px;line-height:1.6}.wrap p,.wrap li{font-size:17px}.direct-answer{background:#fffbea;border-right:5px solid #FEEE00;padding:18px;border-radius:14px}.article-toc{background:#fffbea;border:1px solid #f0dc73;padding:16px 18px;border-radius:14px;margin:20px 0}.article-toc strong{display:block;margin-bottom:8px}.article-toc ol{margin:0;padding-right:20px;columns:2;gap:28px}.article-toc li{break-inside:avoid;margin:5px 0}.article-toc a{text-decoration:none;color:#344054;font-size:14px}@media(max-width:680px){.article-toc ol{columns:1}}.wrap a{color:#5b21b6}.wrap table{width:100%;border-collapse:collapse;display:table;margin:18px 0}.wrap td,.wrap th{border:1px solid #dbe3ec;padding:10px;text-align:right}.wrap th{background:#f8fafc}.article-visual{margin:34px auto;width:100%;max-width:840px}.coupon-actions{display:flex;gap:10px;align-items:center;flex-wrap:wrap;padding:14px;background:#f8fafc;border-radius:14px}.coupon-actions button,.coupon-actions a{border:0;border-radius:11px;padding:12px 15px;font-weight:800;text-decoration:none}.coupon-actions button{background:#111827;color:#fff;cursor:pointer}.coupon-actions a{background:#FEEE00;color:#111}.copy-feedback{min-height:1.3em;color:#087a3e;font-weight:700}.faq details{border:1px solid #e5e7eb;border-radius:13px;padding:10px 14px;margin:10px 0}.faq summary{cursor:pointer}.faq summary h3{display:inline}.methodology,.sources{background:#f8fafc;border:1px solid #e5e7eb;padding:16px;border-radius:14px}.eyebrow{font-size:13px!important;color:#64748b;font-weight:800}.article-byline{margin:16px 0 24px;padding:14px 16px;border:1px solid #e5e7eb;border-radius:14px;background:#f8fafc;color:#475569;line-height:1.8}.article-byline a{color:#344054;font-weight:800}.coupon-summary{margin:18px 0 22px;background:#fffbea;border:1px solid #f0dc73;border-radius:16px;padding:17px}.coupon-summary>strong{display:block;font-size:20px;margin-bottom:10px}.coupon-summary dl{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin:0}.coupon-summary div{background:#fff;border:1px solid #f2e7a8;border-radius:12px;padding:10px}.coupon-summary dt{font-size:12px;color:#667085}.coupon-summary dd{margin:4px 0 0;font-weight:900}.coupon-summary small{display:block;color:#667085;margin-top:10px;line-height:1.7}.official-sources,.share-bar{margin:18px 0;padding:16px 18px;border:1px solid #e5e7eb;border-radius:16px;background:#f8fafc}.official-sources strong,.share-bar strong{display:block;margin-bottom:9px}.official-sources .source-links,.share-bar .share-links{display:flex;gap:9px;flex-wrap:wrap}.official-sources a,.share-bar a,.share-bar button{display:inline-flex;align-items:center;gap:6px;padding:9px 12px;border:1px solid #dbe3ec;border-radius:999px;background:#fff;color:#334155;text-decoration:none;font:800 13px Tahoma,Arial,sans-serif;cursor:pointer}.share-bar button{appearance:none}@media(max-width:680px){.coupon-summary dl{grid-template-columns:1fr 1fr}}.mobile-buybar{display:none}.article-footer{background:#111827;color:#e5e7eb;padding:30px 0}.article-footer .af-in{width:min(940px,94%);margin:auto;display:grid;grid-template-columns:2fr 1fr 1fr;gap:22px}.article-footer p{color:#cbd5e1;line-height:1.8}.article-footer a{color:#e5e7eb;text-decoration:none;display:block;margin:7px 0}.article-visual img[loading="lazy"]{content-visibility:auto}@media(max-width:680px){body{padding-bottom:74px}.mobile-buybar{position:fixed;display:grid;grid-template-columns:1fr 1fr;gap:8px;left:8px;right:8px;bottom:max(8px,env(safe-area-inset-bottom));z-index:60;padding:8px;background:rgba(255,255,255,.97);border:1px solid #e5e7eb;border-radius:14px;box-shadow:0 12px 32px rgba(15,23,42,.18);backdrop-filter:blur(10px)}.mobile-buybar button,.mobile-buybar a{min-height:46px;border:0;border-radius:10px;padding:10px 12px;font-weight:900;text-align:center;text-decoration:none;font-family:inherit}.mobile-buybar button{background:#111827;color:#fff}.mobile-buybar a{display:grid;place-items:center;background:#FEEE00;color:#111}.mobile-buybar .copy-feedback{grid-column:1/-1;font-size:11px;min-height:0;text-align:center}.wrap{width:calc(100% - 16px);max-width:calc(100% - 16px);padding:14px;border-radius:16px;overflow-x:clip}.wrap p,.wrap li{font-size:16px}.wrap table{display:block;overflow-x:auto}.head-in{padding:12px 3%}.head-in nav{display:none}.hero,.article-visual{width:100%;max-width:100%;margin:20px auto}.hero img,.article-visual img,.wrap figure img{width:100%!important;max-width:100%!important;height:auto!important;object-fit:contain!important;border-radius:12px}.article-footer .af-in{grid-template-columns:1fr}}
</style>`}
function copyJs(){return `<script>document.addEventListener('click',async e=>{const native=e.target.closest('[data-share="native"]');if(native){try{if(navigator.share)await navigator.share({title:document.title,url:location.href});else{await navigator.clipboard.writeText(location.href);const old=native.textContent;native.textContent='✓ تم نسخ الرابط';setTimeout(()=>native.textContent=old,1600)}}catch{}return}const b=e.target.closest('[data-copy-code]');if(!b)return;const code=b.dataset.copyCode||'';const box=b.parentElement?.querySelector('.copy-feedback');try{await navigator.clipboard.writeText(code);if(box)box.textContent='تم نسخ '+code+' بنجاح';const old=b.textContent;b.textContent='✓ تم النسخ';setTimeout(()=>{b.textContent=old;if(box)box.textContent=''},1800)}catch{if(box)box.textContent='الكود: '+code}});</script>`}


async function bulkArticlePage(u,env){
  if(!env.CONTENT_FINAL)return null;
  const slug=decodeURIComponent(u.pathname.split('/').filter(Boolean).pop()||'');
  if(!slug)return null;
  const o=await env.CONTENT_FINAL.get('articles/'+slug+'.html');
  if(!o)return null;
  const md=o.customMetadata||{};
  if(md.status&&md.status!=='published')return null;
  const country=(md.c||md.country)==='AE'?'AE':'SA',fallbackCoupon=country==='AE'?'NOV188':'NOV170';
  const rawTitle=dec(md.t||md.title)||slug,rawMeta=dec(md.m||md.metaDescription||''),coupon=normalizeMarketCoupon(md.cp||md.coupon,country),keyword=dec(md.kw||md.primaryKeyword)||rawTitle,quality=Number(md.q||md.quality||0),qualityFloor=Number(md.qf||md.qualityFloor||0),checks=Number(md.qc||md.qualityChecks||0),origin=env.SITE_ORIGIN||u.origin,market=country==='SA'?'السعودية':'الإمارات',title=normalizeRuntimeTitle(rawTitle,{keyword,market});
  const rawText=await o.text(),couponSafeRaw=replaceWrongMarketCouponTokens(rawText,country),safeRawBase=couponSafeRaw.replace(/(\/assets\/coupon-svg\/[^"'\s<>]+\/[1-5]\.svg\?)v=\d+/g,(m,prefix)=>prefix+'v=12'),runtimeQuality=ensureRuntimeArticleQuality(safeRawBase,{slug,coupon,country,keyword,title}),safeRaw=runtimeQuality.html,plainMeta=safeRaw.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim(),meta=normalizeRuntimeMeta(rawMeta,{keyword,market,coupon,plain:plainMeta}),headingDensity=normalizeArticleHeadingDensity(safeRaw,12),decorated=decorateArticleBody(headingDensity.html),body=decorated.body,canonical=origin+'/articles/'+encodeURI(slug),lang=country==='SA'?'ar-SA':'ar-AE',marketPath=country==='SA'?'/saudi':'/uae',officialStore=country==='SA'?'https://www.noon.com/saudi-ar/':'https://www.noon.com/uae-ar/',{published,modified}=verifiedBulkArticleDates(md,o.uploaded);
  const imgPath=`/assets/coupon-svg/${encodeURIComponent(slug)}/1.svg?v=12&coupon=${encodeURIComponent(coupon)}&country=${country}`,featured=origin+imgPath;
  const images=[1,2,3,4,5].map(v=>origin+`/assets/coupon-svg/${encodeURIComponent(slug)}/${v}.svg?v=12&coupon=${encodeURIComponent(coupon)}&country=${country}`);
  const graph={'@context':'https://schema.org','@graph':[
    {'@type':'Organization','@id':origin+'/#organization',name:'كوبونات نون',url:origin},
    {'@type':'Organization','@id':origin+'/authors/editorial-team#team',name:'فريق تحرير كوبونات نون',url:origin+'/authors/editorial-team',parentOrganization:{'@id':origin+'/#organization'}},
    {'@type':'WebSite','@id':origin+'/#website',url:origin,name:'كوبونات نون',inLanguage:'ar'},
    {'@type':'ImageObject','@id':featured+'#image',url:featured,contentUrl:featured,width:1600,height:1000,caption:keyword,inLanguage:'en'},
    {'@type':'BreadcrumbList','@id':canonical+'#breadcrumb',itemListElement:[{'@type':'ListItem',position:1,name:'الرئيسية',item:origin+'/'},{'@type':'ListItem',position:2,name:market,item:origin+marketPath},{'@type':'ListItem',position:3,name:title,item:canonical}]},
    {'@type':'WebPage','@id':canonical+'#webpage',url:canonical,name:title,description:meta,inLanguage:lang,isPartOf:{'@id':origin+'/#website'},breadcrumb:{'@id':canonical+'#breadcrumb'},primaryImageOfPage:{'@id':featured+'#image'}},
    {'@type':'Article','@id':canonical+'#article',headline:title,description:meta,inLanguage:lang,mainEntityOfPage:{'@id':canonical+'#webpage'},datePublished:published,dateModified:modified,author:{'@id':origin+'/authors/editorial-team#team'},publisher:{'@id':origin+'/#organization'},image:images,about:[{'@type':'Thing',name:'Noon'},{'@type':'Thing',name:keyword},{'@type':'Thing',name:'Noon coupon code '+coupon,identifier:coupon},{'@type':'Place',name:market}]}
  ]};
  const schema=JSON.stringify(graph).replace(/</g,'\\u003c');
  const qualityBits=`<div class="article-public-meta"><span>معلومات الكوبون والسوق</span><span>${esc(coupon)}</span><span>نون ${market}</span></div>`;
  const byline=`<aside class="article-byline" aria-label="معلومات التحرير"><strong><a href="/authors/editorial-team">فريق تحرير كوبونات نون</a></strong><span> · نُشر <time datetime="${esc(published)}">${esc(cairoArticleTime(published))} بتوقيت القاهرة</time>${modified!==published?` · آخر تعديل مسجل <time datetime="${esc(modified)}">${esc(cairoArticleTime(modified))} بتوقيت القاهرة</time>`:''}</span><br><small>محتوى مستقل وفق <a href="/editorial-policy">السياسة التحريرية</a> و<a href="/coupon-verification">منهجية التحقق من الكوبونات</a>.</small></aside>`;
  const couponSummary=`<aside class="coupon-summary" aria-label="خلاصة الكوبون"><strong>خلاصة الكوبون</strong><dl><div><dt>الكود</dt><dd>${esc(coupon)}</dd></div><div><dt>السوق</dt><dd>نون ${market}</dd></div><div><dt>الخصم</dt><dd>تحقق داخل السلة</dd></div><div><dt>${modified===published?'تاريخ النشر':'آخر تعديل مسجل'}</dt><dd><time datetime="${esc(modified)}">${esc(cairoArticleTime(modified))}</time></dd></div></dl><div class="coupon-actions"><button type="button" data-copy-code="${esc(coupon)}" data-market="${country}" data-placement="article_summary">نسخ الكود ${esc(coupon)}</button><a href="${officialStore}" target="_blank" rel="noopener external sponsored" data-shop-click="${esc(coupon)}" data-market="${country}" data-placement="article_summary">فتح نون</a><span class="copy-feedback" aria-live="polite"></span></div><small>ظهور الكود هنا يعني أنه ضمن قائمة الأكواد المعتمدة للموقع للتجربة. لا نثبت نسبة خصم أو تاريخ انتهاء أو أهلية مضمونة بدون دليل موثوق.</small></aside>`;
  const shareText=encodeURIComponent(title),shareUrl=encodeURIComponent(canonical);
  const shareBar=`<aside class="share-bar" aria-label="مشاركة المقال"><strong>شارك الدليل</strong><div class="share-links"><a data-share="whatsapp" href="https://wa.me/?text=${shareText}%20${shareUrl}" target="_blank" rel="noopener noreferrer">WhatsApp</a><a data-share="x" href="https://twitter.com/intent/tweet?text=${shareText}&url=${shareUrl}" target="_blank" rel="noopener noreferrer">X</a><a data-share="facebook" href="https://www.facebook.com/sharer/sharer.php?u=${shareUrl}" target="_blank" rel="noopener noreferrer">Facebook</a><button type="button" data-share="native">مشاركة</button></div></aside>`;
  const officialSources=`<aside class="official-sources" aria-label="مصادر نون الرسمية"><strong>مصادر خارجية رسمية للتحقق</strong><div class="source-links"><a href="${officialStore}" target="_blank" rel="noopener external">نون ${market} الرسمي</a><a href="https://help.noon.com/portal/ar/home" target="_blank" rel="noopener external">مركز مساعدة نون</a></div><small>راجع المتجر والسلة ومركز المساعدة للشروط الحالية؛ لا ننقل نسبة خصم أو صلاحية غير موثقة.</small></aside>`;
  const mobileCta=`<aside class="mobile-buybar" aria-label="إجراء سريع للكوبون"><button type="button" data-copy-code="${esc(coupon)}" data-market="${country}" data-placement="mobile_sticky">نسخ ${esc(coupon)}</button><a href="${officialStore}" target="_blank" rel="noopener external sponsored" data-shop-click="${esc(coupon)}" data-market="${country}" data-placement="mobile_sticky">فتح نون</a><span class="copy-feedback" aria-live="polite"></span></aside>`;
  const altSubject=String(keyword).replace(/(?:كود|خصم|كوبون|نون|السعودية|الإمارات|قبل الدفع|وقت الشراء|مقارنة السعر)/g,' ').replace(/\s+/g,' ').trim().split(' ').slice(0,6).join(' ')||'اختيار المنتج';
  const heroAlt=`رسم إرشادي لمراجعة ${altSubject} على نون ${market} والتحقق من الكود ${coupon} قبل الدفع`;
  const h=`<!doctype html><html lang="${lang}" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)}</title><meta name="description" content="${esc(meta)}"><meta name="robots" content="index,follow,max-image-preview:large"><link rel="canonical" href="${esc(canonical)}"><meta property="og:type" content="article"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(meta)}"><meta property="og:url" content="${esc(canonical)}"><meta property="og:image" content="${esc(featured)}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="760"><meta property="og:locale" content="${country==='SA'?'ar_SA':'ar_AE'}"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${esc(title)}"><meta name="twitter:description" content="${esc(meta)}"><meta name="twitter:image" content="${esc(featured)}"><link rel="preload" as="image" href="${esc(imgPath)}" type="image/svg+xml"><script type="application/ld+json" data-schema="article">${schema}</script>${articleCss()}</head><body><header class="site-head"><div class="head-in"><a class="brand" href="/"><span class="article-logo">ك</span><span>كوبونات نون</span></a><div class="article-markets" aria-label="اختيار السوق"><a href="/saudi" aria-label="السعودية">🇸🇦</a><a href="/uae" aria-label="الإمارات">🇦🇪</a></div><nav aria-label="التنقل الرئيسي"><a href="/">الرئيسية</a><a href="/coupons">الكوبونات</a><a href="/blog">المدونة</a><a href="${marketPath}">${market}</a></nav></div></header><nav class="crumbs" aria-label="مسار الصفحة"><a href="/">الرئيسية</a> ← <a href="${marketPath}">${market}</a> ← <span aria-current="page">${esc(title)}</span></nav><main class="wrap"><figure class="hero"><img src="${imgPath}" alt="${esc(heroAlt)}" title="${esc(title)}" width="1200" height="760" loading="eager" fetchpriority="high" decoding="async"><figcaption>${esc(keyword)} · ${esc(coupon)} · نون ${market}</figcaption></figure>${byline}${couponSummary}${shareBar}${officialSources}${decorated.toc}${qualityBits}${body}</main>${mobileCta}<footer class="article-footer"><div class="af-in"><div><strong>كوبونات نون</strong><p>موقع مستقل لتنظيم أكواد نون وأدلة التسوق في السعودية والإمارات. نتيجة السلة هي المرجع النهائي للأهلية والخصم.</p></div><div><strong>استكشف</strong><a href="/coupons">الكوبونات</a><a href="/blog">المقالات</a><a href="/blog/archive">أرشيف الأدلة</a><a href="${marketPath}/categories">الأقسام</a></div><div><strong>الثقة</strong><a href="/coupon-verification">منهجية التحقق</a><a href="/editorial-policy">السياسة التحريرية</a><a href="/authors/editorial-team">فريق التحرير</a><a href="/research">البيانات والمنهجية</a><a href="/glossary">قاموس المصطلحات</a></div></div></footer>${copyJs()}</body></html>`;
  const imageHtml=h.replace('property="og:image:width" content="1200"','property="og:image:width" content="1600"').replace('property="og:image:height" content="760"','property="og:image:height" content="1000"').replace('width="1200" height="760" loading="eager"','width="1600" height="1000" loading="eager"');
  return new Response(imageHtml,{headers:{'content-type':'text/html; charset=utf-8','cache-control':'public,max-age=0,s-maxage=600','x-content-type-options':'nosniff','x-article-heading-density':headingDensity.before+'->'+headingDensity.after,'x-article-visual-layout':'responsive-v12','x-runtime-article-quality':String(RUNTIME_ARTICLE_QUALITY_INFO.version)+':'+runtimeQuality.added.join(','),'x-r2-article-metadata':'v1','x-article-country':country,'x-article-published-at':published,'x-article-modified-at':modified}});
}

function archiveSlugLabel(slug){
  return dec(String(slug||'')).replace(/[-_]+/g,' ').replace(/\s+/g,' ').trim();
}
async function auditBlogArchivePage(req,env){
  const discovery=await r2json(env,AUDIT_DISCOVERY_CURRENT_KEY,null);
  if(!discovery?.complete||Number(discovery?.version)!==1||!discovery?.runId||Number(discovery?.shards||0)<1){
    return new Response(null,{status:302,headers:{location:'/blog','cache-control':'no-store'}});
  }
  const u=new URL(req.url),origin=env.SITE_ORIGIN||u.origin,totalPages=Math.max(1,Number(discovery.shards||0));
  const rawPage=u.searchParams.get('page'),requested=Math.max(1,Number.parseInt(rawPage||'1',10)||1),page=Math.min(requested,totalPages),index=page-1;
  if(rawPage==='1')return new Response(null,{status:301,headers:{location:'/blog/archive','cache-control':'public,max-age=3600'}});
  if(requested>totalPages)return new Response(null,{status:302,headers:{location:totalPages===1?'/blog/archive':'/blog/archive?page='+totalPages,'cache-control':'no-store'}});
  const shard=await r2json(env,`maintenance/article-discovery-v1/${discovery.runId}/${index}.json`,null);
  if(!shard||String(shard.runId)!==String(discovery.runId)||String(shard.sourceAuditRunId)!==String(discovery.sourceAuditRunId)){
    return new Response('Archive shard unavailable',{status:503,headers:{'content-type':'text/plain; charset=utf-8','cache-control':'no-store','x-robots-tag':'noindex,nofollow'}});
  }
  const rows=(shard.articles||[]).filter(a=>a?.slug),canonical=page===1?`${origin}/blog/archive`:`${origin}/blog/archive?page=${page}`;
  const prev=page>1?(page===2?'/blog/archive':'/blog/archive?page='+(page-1)):'',next=page<totalPages?'/blog/archive?page='+(page+1):'';
  const list=rows.map((a,i)=>{
    const label=archiveSlugLabel(a.slug),market=a.country==='AE'?'الإمارات':'السعودية';
    const date=a.lastmod?new Intl.DateTimeFormat('ar-EG',{day:'numeric',month:'short',year:'numeric',timeZone:'Africa/Cairo'}).format(new Date(a.lastmod)):'';
    return `<li><a href="/articles/${encodeURI(a.slug)}">${esc(label)}</a><span>${market}${date?' · '+esc(date):''}${a.ownerResolved?' · صفحة مرجعية':''}</span></li>`;
  }).join('');
  const schema=JSON.stringify({'@context':'https://schema.org','@type':'ItemList',name:'أرشيف أدلة نون — صفحة '+page,numberOfItems:rows.length,itemListElement:rows.map((a,i)=>({'@type':'ListItem',position:i+1,url:origin+'/articles/'+encodeURI(a.slug),name:archiveSlugLabel(a.slug) }))}).replace(/</g,'\\u003c');
  const pageLinks=[1,page-1,page,page+1,totalPages].filter(n=>n>=1&&n<=totalPages).filter((n,i,a)=>a.indexOf(n)===i).sort((a,b)=>a-b).map(n=>`<a ${n===page?'aria-current="page" class="current"':''} href="${n===1?'/blog/archive':'/blog/archive?page='+n}">${n}</a>`).join('');
  const html=`<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>أرشيف أدلة نون المؤهلة | صفحة ${page}</title><meta name="description" content="فهرس داخلي للأدلة العربية التي اجتازت فحص الجودة والاكتشاف في Noon Deals Now."><meta name="robots" content="index,follow,max-image-preview:large"><link rel="canonical" href="${esc(canonical)}">${prev?`<link rel="prev" href="${prev}">`:''}${next?`<link rel="next" href="${next}">`:''}<script type="application/ld+json">${schema}</script><style>*{box-sizing:border-box}body{margin:0;background:#f8fafc;color:#111827;font-family:Tahoma,Arial}.w{width:min(1080px,94%);margin:auto}header{background:#111827;color:#fff;padding:22px 0}header a{color:#fff;text-decoration:none;font-weight:900}.hero{padding:34px 0 20px}.hero p{color:#667085;line-height:1.9}.meta{font-size:13px;color:#667085}.list{list-style:none;padding:0;margin:20px 0 30px;display:grid;grid-template-columns:1fr 1fr;gap:10px}.list li{background:#fff;border:1px solid #e5e7eb;border-radius:14px;padding:13px}.list a{display:block;color:#111827;text-decoration:none;font-weight:900;line-height:1.7}.list span{display:block;color:#667085;font-size:12px;margin-top:6px}.pager{display:flex;gap:8px;justify-content:center;padding:0 0 40px;flex-wrap:wrap}.pager a{padding:9px 12px;border:1px solid #dbe3ec;border-radius:9px;background:#fff;color:#334155;text-decoration:none;font-weight:900}.pager a.current{background:#111827;color:#fff}@media(max-width:680px){.list{grid-template-columns:1fr}}</style></head><body><header><div class="w"><a href="/blog">← المدونة</a></div></header><main class="w"><section class="hero"><h1>أرشيف أدلة نون المؤهلة</h1><p>هذا الفهرس يربط داخليًا الأدلة العربية التي اجتازت فحص المحتوى والجودة وعدم التعارض قبل إضافتها إلى طبقة الاكتشاف.</p><div class="meta">صفحة ${page} من ${totalPages} · ${rows.length} رابط في هذه الصفحة · المصدر: Full Corpus Audit</div></section><ol class="list">${list}</ol><nav class="pager" aria-label="صفحات الأرشيف">${pageLinks}</nav></main></body></html>`;
  return new Response(html,{headers:{'content-type':'text/html; charset=utf-8','cache-control':'public,max-age=60,s-maxage=600','x-audit-archive':'v1','x-audit-run-id':String(discovery.sourceAuditRunId||'')}});
}

// Small, read-only view over the existing AI V2 publication ledger.
// Never changes article slugs, existing published indexes, or publication counters.
const safeTitle=s=>String(s||'').replace(/[-_]+/g,' ').replace(/\s+/g,' ').trim();
const decodeMeta=s=>{try{return decodeURIComponent(String(s||''))}catch{return String(s||'')}};
export function mergeNativeBlogRows(ledgerRead,legacy=[],bulk=[],market=''){
 const native=ledgerRead?.ok&&Array.isArray(ledgerRead.ledger?.articles)?ledgerRead.ledger.articles:[];
 const seen=new Set(),rows=[];
 for(const a of [
  ...native.map(x=>({slug:x.slug,country:x.country,publishedAt:x.publishedAt,status:'published',indexable:true,aiV2Native:true})),
  ...(Array.isArray(legacy)?legacy:[]),...(Array.isArray(bulk)?bulk:[])
 ]){
  if(!a?.slug||seen.has(a.slug)||a.status==='draft'||a.status==='scheduled'||a.indexable===false||
      (market&&a.country!==market))continue;
  seen.add(a.slug);rows.push(a);
 }
 rows.sort((a,b)=>String(b.publishedAt||b.updatedAt||b.createdAt||'').localeCompare(String(a.publishedAt||a.updatedAt||a.createdAt||'')));
 return rows;
}
export async function enrichNativeBlogCards(rows,storage){
 return Promise.all(rows.map(async a=>{
  if(!a.aiV2Native)return a;
  let meta={};
  try{const object=await storage?.head('articles/'+a.slug+'.html');meta=object?.customMetadata||{}}catch{}
  const market=a.country==='AE'?'الإمارات':'السعودية';
  return {...a,title:decodeMeta(meta.t)||safeTitle(a.slug),
   metaDescription:decodeMeta(meta.m)||'دليل شراء واستخدام كود نون '+market+' قبل إتمام الدفع.',
   coupon:normalizeMarketCoupon(meta.cp,a.country),
   primaryKeyword:decodeMeta(meta.t)||safeTitle(a.slug)};
 }));
}

async function bulkBlogPage(req,env,ctx){
  // Rendering the public blog must NEVER dispatch /api/state: its full DO
  // article state exceeds Worker Free CPU on cold mobile visitors (1102).
  // The complete historical archive keeps its own separate index/URLs.
  const [latest,nativeRead]=await Promise.all([
    readRecentPublicManifest(env),
    readAiV2PublicationLedger(env)
  ]);
  if(!(latest.articles||[]).length&&!(nativeRead.ok&&nativeRead.count>0))return null;
  const u=new URL(req.url),marketFilter=u.pathname==='/blog/saudi'?'SA':u.pathname==='/blog/uae'?'AE':'';
  const blogBase=marketFilter==='SA'?'/blog/saudi':marketFilter==='AE'?'/blog/uae':'/blog';
  const uaeBlog=marketFilter==='AE';
  const all=mergeNativeBlogRows(nativeRead,[],latest.articles||[],marketFilter);
  const perPage=15,totalPages=Math.max(1,Math.ceil(all.length/perPage)),rawPage=u.searchParams.get('page'),requested=Math.max(1,Number.parseInt(rawPage||'1',10)||1),page=Math.min(requested,totalPages);
  if(rawPage==='1')return new Response(null,{status:301,headers:{location:blogBase,'cache-control':'public,max-age=3600'}});
  if(requested>totalPages)return new Response(null,{status:302,headers:{location:totalPages===1?blogBase:blogBase+'?page='+totalPages,'cache-control':'no-store'}});
  const offset=(page-1)*perPage,rows=await enrichNativeBlogCards(all.slice(offset,offset+perPage),env.CONTENT_FINAL);
  const cards=rows.map((a,idx)=>{const country=a.country==='AE'?'AE':'SA',market=uaeBlog?'UAE':country==='SA'?'السعودية':'الإمارات',img=`/assets/coupon-svg/${encodeURIComponent(a.slug)}/1.svg?v=12&coupon=${encodeURIComponent(a.coupon||(country==='AE'?'NOV188':'NOV170'))}&country=${country}`,date=a.publishedAt||a.createdAt||a.updatedAt||'',validDate=date&&Number.isFinite(Date.parse(date))?new Date(date):null,dateText=validDate?new Intl.DateTimeFormat(uaeBlog?'en-GB':'ar-EG',{day:'numeric',month:'short',year:'numeric',hour:'numeric',minute:'2-digit',hour12:true,timeZone:'Africa/Cairo'}).format(validDate):'',dateHtml=validDate?`<time datetime="${esc(validDate.toISOString())}" title="${uaeBlog?'Published at Cairo time':'تاريخ ووقت النشر بتوقيت القاهرة'}">${uaeBlog?'Published ':'نُشر '}${esc(dateText)}${uaeBlog?' (Cairo time)':' بتوقيت القاهرة'}</time>`:'';return `<article class="card${idx===0&&page===1?' leadCard':''}"><a class="thumb" href="/articles/${encodeURI(a.slug)}"><img src="${img}" alt="${esc(a.primaryKeyword||a.title)}" title="${esc(a.title||a.primaryKeyword||'')}" width="1600" height="1000" loading="${idx<3?'eager':'lazy'}" fetchpriority="${idx===0?'high':'auto'}" decoding="async"></a><div class="cardBody"><div class="cardMeta"><span class="tag">${market}</span><span class="cardTopic">${esc(blogCardCategory(a.title,a.slug,uaeBlog?'AE':'SA'))}</span>${dateHtml}</div><h2><a href="/articles/${encodeURI(a.slug)}">${esc(a.title)}</a></h2><p>${esc((a.metaDescription||'').slice(0,180))}</p><div class="cardFoot"><a class="cardAuthor" href="/authors/editorial-team">${uaeBlog?'Noon Deals Now Editorial':'فريق تحرير كوبونات نون'}</a><a class="read" href="/articles/${encodeURI(a.slug)}">${uaeBlog?'Read guide →':'اقرأ الدليل ←'}</a></div></div></article>`}).join('');
  const origin=env.SITE_ORIGIN||u.origin,canonical=page===1?`${origin}${blogBase}`:`${origin}${blogBase}?page=${page}`,prev=page>1?(page===2?`${origin}${blogBase}`:`${origin}${blogBase}?page=${page-1}`):'',next=page<totalPages?`${origin}${blogBase}?page=${page+1}`:'';
  const pageLinks=Array.from({length:Math.min(5,totalPages)},(_,i)=>{
    let n;if(totalPages<=5)n=i+1;else if(page<=3)n=i+1;else if(page>=totalPages-2)n=totalPages-4+i;else n=page-2+i;
    return `<a class="${n===page?'current':''}" href="${n===1?blogBase:blogBase+'?page='+n}" aria-label="صفحة ${n}"${n===page?' aria-current="page"':''}>${n}</a>`;
  }).join('');
  const pagination=totalPages>1?`<nav class="pagination" aria-label="صفحات المدونة">${page>1?`<a href="${page===2?blogBase:blogBase+'?page='+(page-1)}">السابق</a>`:''}${pageLinks}${page<totalPages?`<a href="${blogBase}?page=${page+1}">${uaeBlog?'Next':'التالي'}</a>`:''}</nav>`:'';
  const marketLabel=marketFilter==='SA'?'نون السعودية':marketFilter==='AE'?'Noon UAE':'كوبونات نون';
  const blogTitle=uaeBlog?(page===1?'Noon UAE Blog | Latest buyer guides and NOV188':'Noon UAE Blog | Page '+page):page===1?'مدونة '+marketLabel+' | أحدث أدلة الشراء والكوبونات':'مدونة '+marketLabel+' | صفحة '+page;
  const blogDesc=uaeBlog?'Independent Noon UAE buying guides: model comparison, seller terms, delivery, and how to try NOV188 at checkout.':
   'أحدث أدلة '+(marketFilter==='SA'?'نون السعودية':'نون السعودية والإمارات')+': استخدام الكوبون، اختيار المنتجات، مقارنة السعر النهائي، وحل مشاكل الأهلية قبل الدفع.';
  const blogGraph={'@context':'https://schema.org','@graph':[
    {'@type':'Organization','@id':origin+'/#organization',name:'Noon Deals Now',alternateName:'كوبونات نون',url:origin+'/'},
    {'@type':'WebSite','@id':origin+'/#website',name:'Noon Deals Now',alternateName:'كوبونات نون',url:origin+'/',inLanguage:['ar','en'],publisher:{'@id':origin+'/#organization'}},
    {'@type':'CollectionPage','@id':canonical+'#page',url:canonical,name:blogTitle,description:blogDesc,inLanguage:uaeBlog?'en-AE':'ar-SA',isPartOf:{'@id':origin+'/#website'},publisher:{'@id':origin+'/#organization'},mainEntity:{'@id':canonical+'#list'}},
    {'@type':'ItemList','@id':canonical+'#list',numberOfItems:rows.length,itemListElement:rows.map((a,i)=>({'@type':'ListItem',position:offset+i+1,url:origin+'/articles/'+encodeURI(a.slug),name:a.title||a.primaryKeyword||a.slug}))},
    {'@type':'BreadcrumbList','@id':canonical+'#breadcrumb',itemListElement:[
      {'@type':'ListItem',position:1,name:'الرئيسية',item:origin+'/'},
      {'@type':'ListItem',position:2,name:page===1?'المدونة':'المدونة — صفحة '+page,item:canonical}
    ]}
  ]};
  const blogSchema=JSON.stringify(blogGraph).replace(/</g,'\\u003c');
  const archiveAction='<a href="/blog">الكل</a><a href="/blog/saudi">مقالات السعودية</a><a href="/blog/uae">مقالات الإمارات</a><a href="/blog/archive">أرشيف الأيام</a><a href="/blog/archive/all">كل المقالات المحفوظة</a><a href="/blog/archive/english">English UAE</a>';
  const h=`<!doctype html><html lang="${uaeBlog?'en-AE':'ar-SA'}" dir="${uaeBlog?'ltr':'rtl'}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${blogTitle}</title><meta name="description" content="${blogDesc}"><meta name="robots" content="index,follow,max-image-preview:large"><link rel="canonical" href="${canonical}"><link rel="alternate" type="application/rss+xml" title="كوبونات نون — RSS" href="${origin}/feed.xml"><script type="application/ld+json" data-schema="blog-collection">${blogSchema}</script>${prev?`<link rel="prev" href="${prev}">`:''}${next?`<link rel="next" href="${next}">`:''}<style>:root{--ink:#101828;--muted:#667085;--line:#e7e9ee;--gold:#f5c400}*{box-sizing:border-box}body{margin:0;font-family:Tahoma,Arial;background:#f8fafc;color:var(--ink)}.w{width:min(1180px,94%);margin:auto}header{background:#fff;color:#111827;border-bottom:1px solid var(--line);position:sticky;top:0;z-index:20}header .w{min-height:72px;display:flex;align-items:center;justify-content:space-between;gap:18px}header nav{display:flex;gap:18px;flex-wrap:wrap}header a{color:#111827;text-decoration:none;font-weight:800}.brand{font-size:21px;display:flex;align-items:center;gap:9px}.brandMark{width:40px;height:40px;border-radius:12px 12px 12px 4px;background:#111827;color:#ffe34f;display:grid;place-items:center}.hero{padding:48px 0 30px;background:radial-gradient(circle at 15% 10%,rgba(245,196,0,.17),transparent 30%),#fff;border-bottom:1px solid var(--line)}.hero small{font-weight:900;color:#7b6200}.hero h1{font-size:clamp(36px,5vw,54px);margin:10px 0}.hero p{max-width:760px;color:var(--muted);line-height:1.9;font-size:17px}.heroActions{display:flex;gap:10px;flex-wrap:wrap;margin-top:18px}.heroActions a{padding:10px 14px;border-radius:999px;border:1px solid var(--line);background:#fff;color:var(--ink);text-decoration:none;font-weight:900}.pageMeta{margin-top:14px;color:#667085;font-size:13px}.grid{display:grid;grid-template-columns:repeat(3,1fr);gap:18px;padding:34px 0 26px}.card{background:#fff;border:1px solid var(--line);border-radius:20px;overflow:hidden;box-shadow:0 14px 40px rgba(16,24,40,.06);transition:.18s}.card:hover{transform:translateY(-2px);box-shadow:0 20px 54px rgba(16,24,40,.10)}.leadCard{grid-column:span 2;display:grid;grid-template-columns:1.15fr .85fr}.leadCard .thumb{border-bottom:0;border-left:1px solid #edf0f4}.thumb{display:block;background:#fffdf2;border-bottom:1px solid #edf0f4}.thumb img{display:block;width:100%;height:auto;aspect-ratio:1200/760;object-fit:contain}.cardBody{padding:17px}.cardMeta,.cardFoot{display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;color:var(--muted)}.cardAuthor{color:#475467;text-decoration:none;font-weight:800}.cardAuthor:hover{text-decoration:underline}.tag{background:#fff8d5;color:#6f5700;border:1px solid #f0df83;padding:5px 9px;border-radius:999px;font-weight:900}.card h2{font-size:19px;line-height:1.62;margin:12px 0}.leadCard h2{font-size:26px}.card h2 a,.read{text-decoration:none;color:var(--ink)}.card p{color:var(--muted);line-height:1.8;margin:0 0 16px}.read{font-weight:900;color:#344054}.cardFoot{padding-top:12px;border-top:1px solid #f0f1f3}.pagination{display:flex;justify-content:center;gap:8px;flex-wrap:wrap;padding:10px 0 48px}.pagination a{min-width:40px;min-height:40px;padding:9px 12px;border-radius:10px;border:1px solid var(--line);background:#fff;color:#344054;text-decoration:none;font-weight:900;text-align:center}.pagination a.current{background:#111827;color:#fff;border-color:#111827}@media(max-width:900px){.grid{grid-template-columns:1fr 1fr}.leadCard{grid-column:1/-1}}@media(max-width:640px){header .w{display:block;padding:14px 0}header nav{margin-top:10px}.grid{grid-template-columns:1fr}.leadCard{display:block}.leadCard .thumb{display:none}.hero{padding-top:34px}}${BLOG_PREMIUM_CSS}</style></head><body><header><div class="w"><a class="brand" href="/"><span class="brandMark">ك</span><span>${uaeBlog?"Noon Deals Now":"كوبونات نون"}</span></a><nav aria-label="${uaeBlog?"Main navigation":"روابط الموقع الرئيسية"}"><a href="/coupons">${uaeBlog?"Coupons":"الكوبونات"}</a><a href="/saudi">${uaeBlog?"Saudi Arabia":"السعودية"}</a><a href="/uae">${uaeBlog?"UAE":"الإمارات"}</a><a href="/saudi/categories">${uaeBlog?"Categories":"الأقسام"}</a><a href="/blog">${uaeBlog?"Blog":"المدونة"}</a><a href="/golden-keywords">${uaeBlog?"Buying guides":"دليل الشراء"}</a></nav></div></header>${blogPremiumHero({title:uaeBlog?'Noon UAE Shopping Guides':'مدونة '+marketLabel,description:blogDesc,articles:all.length,pages:totalPages,page,market:marketFilter||'ALL',latestPublishedAt:rows[0]?.publishedAt||''})}<main class="w"><section class="grid">${cards}</section>${pagination}</main></body></html>`;
  // Publication is guarded by quality checks, but a per-article human review
  // is not established by the metadata. Do not imply otherwise to readers.
  const honestBlogHtml=h.replace('يراجعها فريق التحرير للتأكد من وضوح السوق والكود والمعلومات الأساسية قبل النشر','تمرّ بفحوص جودة المحتوى لضبط السوق والكود والمعلومات الأساسية قبل النشر');
  return new Response(honestBlogHtml,{headers:{'content-type':'text/html; charset=utf-8','cache-control':'public,max-age=60,s-maxage=300','x-blog-schema':'collection-v1','x-blog-page-size':String(perPage)}});
}

function staticSitemapPaths(name){
  if(name==='pages')return STATIC_PAGE_PATHS;
  if(name==='guides')return STATIC_GUIDE_PATHS;
  if(name==='coupons')return ['/coupons',...APPROVED_COUPON_CODES.map(code=>'/coupon/'+String(code).toLowerCase())];
  return STATIC_MARKET_MONEY_PATHS[name]||[];
}
function staticSitemap(name,origin){
  const paths=[...new Set(staticSitemapPaths(name))];
  const urls=paths.map(path=>`<url><loc>${esc(origin+path)}</loc></url>`).join('');
  return xml(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`);
}

async function sitemapIndex(env,origin){
  const items=[];
  const discovery=await r2json(env,AUDIT_DISCOVERY_CURRENT_KEY,null);
  const discoveryReady=Boolean(discovery?.complete&&Number(discovery?.version)===1&&Number(discovery?.shards)>=0&&discovery?.runId&&discovery?.sourceAuditRunId);
  if(discoveryReady){
    for(let i=0;i<Number(discovery.shards||0);i++)items.push({loc:`${origin}/sitemap-audit-articles-${i}.xml`,lastmod:discovery.generatedAt||null});
    const days=await r2json(env,'bulk/days.json',{days:[]}),cut=Date.parse(discovery.generatedAt||'');
    for(const d of days.days||[]){
      const updated=Date.parse(d.updatedAt||'');
      if(!Number.isFinite(cut)||!Number.isFinite(updated)||updated<=cut)continue;
      for(let i=Number(d.shards||0)-1;i>=0;i--)items.push({loc:`${origin}/sitemap-fresh-articles-${d.day}-${i}.xml`,lastmod:d.updatedAt||null});
    }
  }else{
    const days=await r2json(env,'bulk/days.json',{days:[]});
    for(const d of days.days||[])for(let i=Number(d.shards||0)-1;i>=0;i--)items.push({loc:`${origin}/sitemap-articles-${d.day}-${i}.xml`,lastmod:d.updatedAt||`${d.day}T23:59:59.000Z`});
  }
  for(const n of STATIC_SITEMAPS)items.push({loc:`${origin}/sitemap-${n}.xml`,lastmod:null});
  return `<?xml version="1.0" encoding="UTF-8"?><sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${items.map(x=>`<sitemap><loc>${esc(x.loc)}</loc>${x.lastmod?`<lastmod>${esc(x.lastmod)}</lastmod>`:''}</sitemap>`).join('')}</sitemapindex>`;
}

async function auditArticleSitemap(path,env,origin){
  const m=path.match(/^\/sitemap-audit-articles-(\d+)\.xml$/);if(!m)return null;
  const index=Number(m[1]),discovery=await r2json(env,AUDIT_DISCOVERY_CURRENT_KEY,null);
  if(!discovery?.complete||Number(discovery?.version)!==1||!discovery?.runId||index<0||index>=Number(discovery?.shards||0))return xml('<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"></urlset>');
  const shard=await r2json(env,`maintenance/article-discovery-v1/${discovery.runId}/${index}.json`,null);
  if(!shard||String(shard.runId)!==String(discovery.runId)||String(shard.sourceAuditRunId)!==String(discovery.sourceAuditRunId))return xml('<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"></urlset>');
  const urls=(shard.articles||[]).map(a=>`<url><loc>${esc(origin+'/articles/'+encodeURI(a.slug))}</loc>${a.lastmod?`<lastmod>${esc(a.lastmod)}</lastmod>`:''}</url>`).join('');
  return xml(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`);
}

async function freshArticleSitemap(path,env,origin){
  const m=path.match(/^\/sitemap-fresh-articles-(\d{4}-\d{2}-\d{2})-(\d+)\.xml$/);if(!m)return null;
  const discovery=await r2json(env,AUDIT_DISCOVERY_CURRENT_KEY,null);
  if(!discovery?.complete||!discovery?.generatedAt)return xml('<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"></urlset>');
  const cut=Date.parse(discovery.generatedAt),day=m[1],shard=Number(m[2]),d=await r2json(env,`bulk/day/${day}/${shard}.json`,null);
  if(!d||!Number.isFinite(cut))return xml('<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"></urlset>');
  const rows=(d.articles||[]).filter(a=>{
    const t=Date.parse(a.createdAt||'');
    return Number.isFinite(t)&&t>cut&&sitemapEligible(a);
  });
  const urls=rows.map(a=>`<url><loc>${esc(origin+'/articles/'+encodeURI(a.slug))}</loc><lastmod>${esc(a.updatedAt||a.createdAt||day)}</lastmod></url>`).join('');
  return xml(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`);
}

async function articleSitemap(path,env,origin){
  const m=path.match(/^\/sitemap-articles-(\d{4}-\d{2}-\d{2})-(\d+)\.xml$/);if(!m)return null;
  const day=m[1],shard=Number(m[2]),d=await r2json(env,`bulk/day/${day}/${shard}.json`,null);if(!d)return xml('<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"></urlset>');
  const urls=(d.articles||[]).filter(sitemapEligible).map(a=>`<url><loc>${esc(origin+'/articles/'+encodeURI(a.slug))}</loc><lastmod>${esc(a.updatedAt||a.createdAt||day)}</lastmod></url>`).join('');
  return xml(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`);
}

// Lock market and coupon *before* expensive generation, audit, R2 upload,
// metadata/FAQ/image construction. Historic articles are not mutated.
export function workersAiPublishedByMarketToday(articles,day=new Date().toISOString().slice(0,10)){
  let SA=0,AE=0;
  for(const a of Array.isArray(articles)?articles:[]){
    if(a?.status!=='published'||!String(a.provider||'').startsWith('workers-ai:'))continue;
    if(String(a.createdAt||'').slice(0,10)!==day)continue;
    if(a.country==='SA')SA++;
    else if(a.country==='AE')AE++;
  }
  return {SA,AE,total:SA+AE,day,scope:'Workers AI ControlPlane published articles only; excludes programmatic bulk'};
}

export function marketLockedArticleTopic(topic){
  if(!topic)return topic;
  const country=topic.country==='AE'?'AE':'SA';
  return {...topic,country,code:normalizeMarketCoupon(topic.code,country)};
}

function aiUsage(status,callsUsed=0){
  const day=now().slice(0,10);
  const base=String(status?.workersAiDay||'')===day?Math.max(0,Number(status?.workersAiCallsToday||0)):0;
  return {workersAiDay:day,workersAiCallsToday:base+Math.max(0,Number(callsUsed||0))};
}

async function runOnce(env,{manual=false,rescue=false}={}){
  const cfg=await getGeneratorConfig(env);
  if(!cfg.enabled&&!manual)return {skipped:'paused'};
  const runId=crypto.randomUUID(),lock=await generatorLock(env,runId);
  if(lock.status===409)return {skipped:'already_running'};
  const started=Date.now(),status=await getGeneratorStatus(env),attempt=Number(status.attempts||0);
  let workersAiCallsUsed=0;
  try{
    const st=await readState(env);
    // Saudi programmatic output has been zero despite 12k+ published English
    // posts. Use the existing quality-gated AI rescue for SA until the first
    // Saudi article is actually recorded today; English cron remains active.
    const today=now().slice(0,10);
    const rescueCountry=rescue&&String(status.bulkDay||'')===today&&Number(status.bulkPublishedToday||0)===0?'SA':'';
    const topic=marketLockedArticleTopic(rescue?pickRescueTopic(st,attempt,rescueCountry):pickTopic(st,attempt));
    if(!topic)throw new Error('topic_pool_exhausted');
    const effectiveCfg=rescue?{...cfg,minWords:Math.max(1500,Number(cfg.minWords||1500)),targetWords:1750,qualityThreshold:Math.max(95,Number(cfg.qualityThreshold||95)),rescueMode:true}:cfg;
    const budget=workersAiBudget(env,st,status);
    if(!budget.binding){
      const next={...aiUsage(status,0),attempts:attempt+1,published:Number(status.published||0),drafted:Number(status.drafted||0),failed:Number(status.failed||0),skippedNoAI:Number(status.skippedNoAI||0)+1,lastRun:now(),lastError:'workers_ai_binding_missing',lastOperationalState:'workers-ai-unavailable',lastDurationMs:Date.now()-started};
      await updateGeneratorStatus(env,next);return {ok:true,skipped:'workers_ai_binding_missing',budget};
    }
    if(!budget.available){
      const reason=budget.quotaBlocked?'workers_ai_free_quota_exhausted':budget.remaining<=0?'workers_ai_daily_article_cap':'workers_ai_daily_call_cap';
      if(budget.quotaBlocked)return {ok:true,skipped:reason,budget,resumesAt:budget.quotaResetAt};
      if(String(status.lastError||'')===reason&&String(status.workersAiDay||'')===now().slice(0,10))return {ok:true,skipped:reason,budget};
      const next={...aiUsage(status,0),attempts:attempt+1,published:Number(status.published||0),drafted:Number(status.drafted||0),failed:Number(status.failed||0),skippedNoAI:Number(status.skippedNoAI||0)+1,lastRun:now(),lastError:reason,lastOperationalState:'workers-ai-capped',lastDurationMs:Date.now()-started};
      await updateGeneratorStatus(env,next);return {ok:true,skipped:reason,budget};
    }
    let out;
    try{out=await generateWithWorkersAI(env,topic,effectiveCfg,st,attempt,status);workersAiCallsUsed=Number(out.callsUsed||0)}
    catch(e){workersAiCallsUsed=Number(e?.workersAiCallsUsed||0);throw e}
    if(out.skipped){
      const next={...aiUsage(status,workersAiCallsUsed),attempts:attempt+1,published:Number(status.published||0),drafted:Number(status.drafted||0),failed:Number(status.failed||0),skippedNoAI:Number(status.skippedNoAI||0)+1,lastRun:now(),lastError:String(out.reason||'workers_ai_skipped'),lastOperationalState:'workers-ai-skipped',lastDurationMs:Date.now()-started};
      await updateGeneratorStatus(env,next);return {ok:true,skipped:out.reason||'workers_ai_skipped',budget:out.budget};
    }
    const usage=aiUsage(status,workersAiCallsUsed);
    if(!out.audit.productionReady)throw Object.assign(new Error('quality_gate_'+out.audit.score+'_words_'+out.audit.wordCount),{workersAiCallsUsed});
    const rec=await publishGenerated(env,out.article,topic,out.audit,out.provider);
    const next={...usage,attempts:attempt+1,published:Number(status.published||0)+1,drafted:Number(status.drafted||0),failed:Number(status.failed||0),lastRun:now(),lastSuccess:now(),lastError:null,lastOperationalState:rescue?'rescue-published':'published',lastSlug:rec.slug,lastTitle:rec.title,lastKeyword:rec.primaryKeyword,lastProvider:out.provider,lastQuality:out.audit.score,lastWordCount:out.audit.wordCount,lastDurationMs:Date.now()-started,...(rescue?{lastRescueQuality:out.audit.score,lastRescueWordCount:out.audit.wordCount,lastRescueCallsUsed:workersAiCallsUsed}:{})};
    await updateGeneratorStatus(env,next);
    return {ok:true,record:rec,audit:out.audit,provider:out.provider,workersAiCallsUsed,budget:out.budget};
  }catch(e){
    const usage=aiUsage(status,workersAiCallsUsed||Number(e?.workersAiCallsUsed||0)),quotaHit=isWorkersAiFreeQuotaError(e);
    const next={...usage,attempts:attempt+1,published:Number(status.published||0),drafted:Number(status.drafted||0),failed:Number(status.failed||0)+(quotaHit?0:1),skippedNoAI:Number(status.skippedNoAI||0)+(quotaHit?1:0),lastRun:now(),lastError:quotaHit?'workers_ai_free_quota_exhausted':String(e?.message||e),lastOperationalState:quotaHit?'workers-ai-free-quota-exhausted':'workers-ai-error',lastDurationMs:Date.now()-started,...(quotaHit?{workersAiQuotaDay:now().slice(0,10),workersAiQuotaBlockedAt:now()}:{})};
    await updateGeneratorStatus(env,next);
    return {ok:false,error:next.lastError,resumesAt:quotaHit?new Date(Date.UTC(new Date().getUTCFullYear(),new Date().getUTCMonth(),new Date().getUTCDate()+1)).toISOString():undefined};
  }finally{await generatorUnlock(env,runId)}
}

const NO_IDLE_WINDOW_MS=60*60*1000,NO_IDLE_RESCUE_AFTER_MS=40*60*1000,NO_IDLE_RESCUE_COOLDOWN_MS=8*60*1000;
function latestGenerationSuccessMs(status){
  const stamps=[status?.bulkLastSuccessAt,status?.lastSuccess].map(x=>Date.parse(x||'')).filter(Number.isFinite);
  return stamps.length?Math.max(...stamps):NaN;
}
function generationFreshnessSnapshot(status){
  const lastMs=latestGenerationSuccessMs(status),ageMs=Number.isFinite(lastMs)?Math.max(0,Date.now()-lastMs):null,ageMinutes=ageMs==null?null:Math.round(ageMs/6000)/10;
  return {policy:'quality-gated-no-idle-v2',targetMaxIdleMinutes:60,rescueStartsAfterMinutes:40,rescueCooldownMinutes:8,rescueAttemptsBeforeHour:3,rescueQualityFloor:95,rescueMinWords:1500,lastSuccessfulPublishAt:Number.isFinite(lastMs)?new Date(lastMs).toISOString():null,minutesSinceLastSuccessfulPublish:ageMinutes,withinOneHour:ageMs==null?false:ageMs<NO_IDLE_WINDOW_MS,rescueDue:ageMs==null||ageMs>=NO_IDLE_RESCUE_AFTER_MS,lastRescueAt:status?.bulkNoIdleGuardLastRescueAt||null,lastRescueResult:status?.bulkNoIdleGuardLastRescueResult||null,lastRescueQuality:status?.lastRescueQuality??null,lastRescueWordCount:status?.lastRescueWordCount??null};
}
// With signed remote R2, a second generator in the same Worker invocation
// shares its finite subrequest budget and can terminate the whole Cron tick.
export function remoteR2CronMarketPlan(env,minute){
  const remote=String(env?.REMOTE_EXISTING_R2_ENABLED||'').toLowerCase()==='true';
  return {market:Number(minute)%5===0?'AE':'SA',allowSecondGenerator:!remote,remote};
}

async function guardedBulkTick(env){
  const statusBefore=await getGeneratorStatus(env),freshBefore=generationFreshnessSnapshot(statusBefore),lastRescueMs=Date.parse(statusBefore.bulkNoIdleGuardLastRescueAt||''),cooldown=Number.isFinite(lastRescueMs)&&Date.now()-lastRescueMs<NO_IDLE_RESCUE_COOLDOWN_MS;
  if(freshBefore.rescueDue&&!cooldown){
    const rescue=await runOnce(env,{manual:false,rescue:true}),stamp=now(),result=rescue?.record?'published':String(rescue?.skipped||rescue?.error||'no_publish'),lockBusy=result==='already_running';
    await updateGeneratorStatus(env,{bulkNoIdleGuardLastCheckAt:stamp,bulkNoIdleGuardLastRescueResult:lockBusy?'lock_busy_retry_next_cron':result,...(lockBusy?{}:{bulkNoIdleGuardLastRescueAt:stamp,bulkNoIdleGuardRescueAttempts:Number(statusBefore.bulkNoIdleGuardRescueAttempts||0)+1})});
    if(rescue?.record)return {first:null,rescue,guard:'rescue_published_bulk_deferred'};
    if(lockBusy)return {first:null,rescue,guard:'rescue_lock_busy_retry_next_cron'};
    if(String(env.REMOTE_EXISTING_R2_ENABLED||'').toLowerCase()==='true')return {first:null,rescue,guard:'remote_r2_one_generator_per_cron'};
  }
  const first=await bulkTick(env),skip=first?.skipped||first?.bulk?.skipped||first?.summary?.bulkLastSkipReason||null;
  if(['bulk_already_running','daily_target_reached','bulk_paused','corpus_audit_in_progress'].includes(String(skip||'')))return {first,rescue:null,guard:'blocked_by_runtime_state'};
  const statusAfter=await getGeneratorStatus(env),freshAfter=generationFreshnessSnapshot(statusAfter);
  return {first,rescue:null,guard:freshAfter.rescueDue?'rescue_attempted_before_bulk':'fresh'};
}
function utcDayProgress(){
  const d=new Date(),elapsedMs=d.getUTCHours()*3600000+d.getUTCMinutes()*60000+d.getUTCSeconds()*1000+d.getUTCMilliseconds();
  return Math.max(0,Math.min(1,elapsedMs/86400000));
}
export function dailyPaceSnapshot(env,status){
  const target=Math.max(1,Number(env.BULK_DAILY_TARGET||12000)),today=Math.max(0,Number(status?.bulkPublishedToday||0)),progress=utcDayProgress(),expected=Math.floor(target*progress),deficit=Math.max(0,expected-today),mode=String(env.BULK_DAILY_PACE_MODE||'true').toLowerCase()==='true';
  let rounds=1;if(mode&&deficit>100)rounds=8;else if(mode&&deficit>50)rounds=5;else if(mode&&deficit>25)rounds=3;else if(mode&&deficit>5)rounds=2;
  rounds=Math.max(1,Math.min(Number(env.BULK_PACE_MAX_ROUNDS||8)||8,rounds));
  // Every successful publication must claim the SAME global 60s DO permit.
  // Eight independent bulk passes cannot legally publish eight articles in
  // that minute, but each repeats expensive cross-account S3 reads. On the
  // active remote-R2 rescue Worker the old eight-pass loop exceeded the
  // Cloudflare subrequest ceiling and aborted without publication.
  const remoteR2=String(env.REMOTE_EXISTING_R2_ENABLED||'').toLowerCase()==='true';
  const onePerMinute=Number(env.GLOBAL_PUBLISH_MAX_PER_MINUTE||1)===1 &&
    Number(env.GLOBAL_PUBLISH_MIN_INTERVAL_SECONDS||60)>=60;
  const subrequestProtected=remoteR2&&onePerMinute;
  if(subrequestProtected)rounds=1;
  return {mode,target,today,progress:Number(progress.toFixed(4)),expectedNow:expected,deficit,rounds,behind:deficit>0,subrequestProtected};
}
async function pacedBulkTick(env){
  const before=await getGeneratorStatus(env),pace=dailyPaceSnapshot(env,before);
  const priorityUntil=Date.parse(String(before.bulkBurstPriorityUntil||''));
  if(Number.isFinite(priorityUntil)&&priorityUntil>Date.now())return {skipped:'saudi_priority_burst_active',priorityMarket:'SA',resumeAfter:before.bulkBurstPriorityUntil};
  if(!pace.mode||!pace.behind){
    const single=await guardedBulkTick(env);
    await updateGeneratorStatus(env,{bulkPaceMode:pace.mode,bulkPaceExpectedNow:pace.expectedNow,bulkPaceDeficit:pace.deficit,bulkPaceRoundsPlanned:1,bulkPaceRoundsCompleted:1,bulkPaceLastCheckAt:now()});
    return {pace,single,rounds:1};
  }
  const paceEnv=new Proxy(env,{get(target,prop){
    if(prop==='BULK_BURST_MODE')return 'true';
    if(prop==='BULK_BATCH_SIZE')return '64';
    if(prop==='BULK_CANDIDATE_BUDGET_MS')return String(env.BULK_PACE_CANDIDATE_BUDGET_MS||18000);
    return Reflect.get(target,prop);
  }});
  const results=[];let published=0;
  for(let i=0;i<pace.rounds;i++){
    if(i>0){const status=await getGeneratorStatus(env),lease=Date.parse(String(status.bulkBurstPriorityUntil||''));if(Number.isFinite(lease)&&lease>Date.now())break}
    const r=await bulkTick(paceEnv);results.push(r);
    const n=Number(r?.summary?.bulkLastTickPublished||r?.bulk?.records?.length||0);published+=Math.max(0,n);
    const skip=String(r?.skipped||r?.bulk?.skipped||r?.summary?.bulkLastSkipReason||'');
    if(['bulk_already_running','daily_target_reached','corpus_audit_in_progress','bulk_paused'].includes(skip))break;
  }
  const after=await getGeneratorStatus(env),afterPace=dailyPaceSnapshot(env,after);
  await updateGeneratorStatus(env,{bulkPaceMode:true,bulkPaceExpectedNow:afterPace.expectedNow,bulkPaceDeficit:afterPace.deficit,bulkPaceRoundsPlanned:pace.rounds,bulkPaceRoundsCompleted:results.length,bulkPacePublishedThisCron:published,bulkPaceLastCheckAt:now()});
  return {pace,afterPace,published,rounds:results.length,results};
}

export default{
  async fetch(req,env,ctx){
    const u=new URL(req.url),origin=env.SITE_ORIGIN||u.origin;
    if(u.pathname==='/api/publication-rate'&&req.method==='GET')return json(await getPublicationSlotStatus(env));
    if(u.pathname==='/sitemap.xml')return xml(await sitemapIndex(env,origin));
    {
      const m=u.pathname.match(/^\/sitemap-(pages|guides|coupons|coupons-saudi|coupons-uae)\.xml$/);
      if(m)return staticSitemap(m[1],origin);
    }
    if(u.pathname.startsWith('/sitemap-audit-articles-')){const r=await auditArticleSitemap(u.pathname,env,origin);if(r)return r}
     if(u.pathname.startsWith('/sitemap-fresh-articles-')){const r=await freshArticleSitemap(u.pathname,env,origin);if(r)return r}
     if(u.pathname.startsWith('/sitemap-articles-')){const r=await articleSitemap(u.pathname,env,origin);if(r)return r}
    if(u.pathname==='/blog/archive'){return auditBlogArchivePage(req,env)}
    if(['/blog','/blog/saudi','/blog/uae'].includes(u.pathname)){const r=await bulkBlogPage(req,env,ctx);if(r)return r}
    if(u.pathname.startsWith('/articles/')){const r=await bulkArticlePage(u,env);if(r)return r}
    if(u.pathname==='/api/ai/generate')return json({error:'legacy_external_generation_disabled',version:VERSION,provider:'workers-ai',externalProviders:false,use:'/api/admin/generate-now'},410);
    if(u.pathname==='/api/platform-health')return json({ok:true,version:PLATFORM_VERSION,generatorVersion:VERSION,control:Boolean(env.CONTROL),r2:Boolean(env.CONTENT_FINAL),workersAI:Boolean(env.AI),bulkProgrammatic:true,bulkEngine:BULK_ENGINE_INFO.version,qualityFirst:true,bulkDailyTarget:Number(env.BULK_DAILY_TARGET||0),campaignCalendar:{version:CAMPAIGN_CALENDAR_INFO.version,timezone:CAMPAIGN_CALENDAR_INFO.timezone,tentative:CAMPAIGN_CALENDAR_INFO.tentative,slotShare:CAMPAIGN_CALENDAR_INFO.campaignSlotShare,brandScope:CAMPAIGN_CALENDAR_INFO.brandScope,publicKeywordInjection:CAMPAIGN_CALENDAR_INFO.publicKeywordInjection},active:getCampaignWindow(new Date()).map(x=>({id:x.id,name:x.name,phase:x.phase,countries:x.countries})),ai:{provider:'workers-ai',externalProviders:false,legacyProvidersRemoved:true},time:now()});
    if(u.pathname==='/api/state'&&req.method==='GET'){
      const r=await app.fetch(req,env,ctx);if(!r.ok)return r;
      try{const s=await r.json();s.settings={...(s.settings||{}),aiPrimary:'workers-ai',aiFallback:null,targetWords:1500,minWords:1000,qualityThreshold:95};return json(s,r.status)}catch{return r}
    }
    if(u.pathname==='/api/ai-v2-control-policy'&&req.method==='GET'){
      // Public non-secret policy for the separately deployed minute scheduler.
      // Never expose API key material or authentication tokens.
      try{return json({ok:true,...await getAiV2Control(env),
        ownerCatalogUpdatedAt:COUPON_REGISTRY_INFO.catalogUpdatedAt})}
      catch{return json({ok:false,error:'control_unavailable'},503)}
    }
    if(u.pathname==='/admin'||u.pathname==='/admin/'){
       if(await isAdmin(req,env))return renderSystem1(req,env);
       return renderAdmin(req,env);
     }
     if(u.pathname==='/admin/system1')return renderSystem1(req,env);
     if(u.pathname==='/admin/legacy'||u.pathname==='/admin/seo-settings')return renderAdmin(req,env);
    if(u.pathname==='/api/admin/login'&&req.method==='POST')return secureLogin(req,env);
    if(u.pathname==='/api/admin/generate-now'&&req.method==='POST'){
      if(!(await isAdmin(req,env)))return json({error:'unauthorized'},401);
      return json(await runOnce(env,{manual:true}));
    }
    if(u.pathname==='/api/admin/bulk-now'&&req.method==='POST'){
      if(!(await isAdmin(req,env)))return json({error:'unauthorized'},401);
      return json(await bulkTick(env));
    }
    if(u.pathname==='/api/admin/status'){
      const r=await handleAdminApi(req,env);if(!r)return r;if(!r.ok)return r;
      try{const d=await r.json();delete d.groqReady;d.workersAIReady=Boolean(env.AI);d.generatorVersion=VERSION;d.activeProvider='workers-ai + '+BULK_ENGINE_INFO.version;d.externalProviders=false;d.qualityFirst=true;d.config={...(d.config||{}),model:env.WORKERS_AI_MODEL||'@cf/zai-org/glm-4.7-flash'};return json(d,r.status)}catch{return r}
    }
    if(u.pathname.startsWith('/api/admin/')){const r=await handleAdminApi(req,env);if(r)return r}
    if(u.pathname==='/api/generation-freshness'&&req.method==='GET'){
      const [status,aiV2]=await Promise.all([getGeneratorStatus(env),readAiV2PublicationLedger(env)]),snapshot=combineGenerationFreshness(generationFreshnessSnapshot(status),aiV2),aiV2Info=aiV2PublicationWindows(aiV2);
      return json({ok:true,...snapshot,aiV2Windows:aiV2Info.windows||null,aiV2LedgerAvailable:aiV2Info.available===true,aiV2LastVerified:aiV2Info.lastArticle||null,cron:'* * * * *',bulkLastTickAt:status.bulkLastTickAt||null,bulkLastTickPublished:Number(status.bulkLastTickPublished||0),bulkLastError:status.bulkLastError||null,workersAiLastSuccess:status.lastSuccess||null,qualityThreshold:95,minArticleWords:1500});
    }
    if(u.pathname==='/api/generator-health'){
      const [cfg,status,aiV2]=await Promise.all([getGeneratorConfig(env),getGeneratorStatus(env),readAiV2PublicationLedger(env)]);
      let st={articles:[]},controlStateAvailable=true,controlStateError=null;
      try{st=await readState(env)}catch(e){controlStateAvailable=false;controlStateError=String(e?.message||e).slice(0,220)}
      const workersAI=workersAiBudget(env,st,status);
      const workersAiArticles=(st.articles||[]).filter(a=>a.status==='published'&&String(a.provider||'').startsWith('workers-ai:')).sort((a,b)=>String(b.createdAt||'').localeCompare(String(a.createdAt||''))),lastWorkersAiSuccess=workersAiArticles[0]||null;
      const bulkTotal=Math.max(0,Number(status.bulkPublishedTotal||0)),bulkToday=String(status.bulkDay||'')===now().slice(0,10)?Math.max(0,Number(status.bulkPublishedToday||0)):0;
      const catchupGoal=Math.max(0,Number(env.BULK_CATCHUP_TOTAL||30000)),steadyBatch=Math.max(1,Number(env.BULK_BATCH_SIZE||16)),adaptiveBatch=chooseAdaptiveBulkBatch(env,status),catchupBatch=adaptiveBatch.maxCatchup,effectiveBatch=adaptiveBatch.batchSize,catchupRemaining=Math.max(0,catchupGoal-bulkTotal),catchupHours=Math.max(1,Number(env.BULK_CATCHUP_WINDOW_HOURS||8)),windowMinutes=catchupHours*60,requiredPerMinute=catchupRemaining/windowMinutes,theoreticalPerHour=effectiveBatch*60,theoreticalWindowCapacity=effectiveBatch*windowMinutes,theoreticalHoursAtFullBatch=effectiveBatch?catchupRemaining/effectiveBatch/60:null,dailyTarget=Math.max(0,Number(env.BULK_DAILY_TARGET||32000)),dailyHeadroom=Math.max(0,dailyTarget-bulkToday),lastBatchPublished=Math.max(0,Number(status.bulkLastBatchPublished||0)),lastBatchDurationMs=Math.max(0,Number(status.bulkLastBatchDurationMs||0)),lastBatchExecutionRate=lastBatchPublished&&lastBatchDurationMs?lastBatchPublished*60000/lastBatchDurationMs:null,lastBatchCronCadenceMinutes=lastBatchDurationMs?Math.max(1,Math.ceil(lastBatchDurationMs/60000)):null,lastBatchCadenceRate=lastBatchPublished&&lastBatchCronCadenceMinutes?lastBatchPublished/lastBatchCronCadenceMinutes:null;
      const catchupPlan={target:catchupGoal,current:bulkTotal,remaining:catchupRemaining,windowHours:catchupHours,requiredPerMinute:Number(requiredPerMinute.toFixed(2)),steadyBatchSize:steadyBatch,catchupBatchSize:catchupBatch,adaptiveBatchSize:adaptiveBatch.batchSize,adaptiveMode:adaptiveBatch.mode,adaptiveReason:adaptiveBatch.reason,targetBatchDurationMs:adaptiveBatch.targetMs,minCatchupBatchSize:adaptiveBatch.minCatchup,effectiveBatchSize:effectiveBatch,theoreticalPerHour,theoreticalWindowCapacity,theoreticalHoursAtFullBatch:theoreticalHoursAtFullBatch==null?null:Number(theoreticalHoursAtFullBatch.toFixed(2)),lastBatchPublished,lastBatchDurationMs,lastBatchExecutionRate:lastBatchExecutionRate==null?null:Number(lastBatchExecutionRate.toFixed(2)),lastBatchCronCadenceMinutes,lastBatchCadenceRate:lastBatchCadenceRate==null?null:Number(lastBatchCadenceRate.toFixed(2)),observedCapacityMeetsCurrentRequiredRate:lastBatchCadenceRate==null?null:lastBatchCadenceRate>=requiredPerMinute,dailyTarget,dailyHeadroom,qualityThresholdFloor:BULK_RUNTIME_LIMITS.qualityThresholdFloor,minArticleWords:BULK_RUNTIME_LIMITS.minArticleWords,capacityMeetsEightHourGoal:theoreticalWindowCapacity>=catchupRemaining&&dailyHeadroom>=Math.min(catchupRemaining,theoreticalWindowCapacity)};
      const legacyCount=(st.articles||[]).length,legacyPublished=(st.articles||[]).filter(a=>a.status==='published').length;
      return json({ok:true,degraded:!controlStateAvailable,version:VERSION,cron:'* * * * *',enabled:cfg.enabled,statusBackend:status.backend||'r2-v1',publishPolicy:'Daily pace target '+String(env.BULK_DAILY_TARGET||19200)+' Arabic with active catch-up; publish only useful unique articles that pass score>=95, no P0 issues, core group floor>=88, country/coupon/brand locks; quality gates are never bypassed',preferredProvider:'workers-ai',providers:{workersAI:workersAI.binding,programmaticCloudflare:true,external:false},legacyProvidersRemoved:true,workersAI,workersAiPublishedTotal:workersAiArticles.length,workersAiPublishedTodayByMarket:workersAiPublishedByMarketToday(workersAiArticles,now().slice(0,10)),lastWorkersAiSuccess:lastWorkersAiSuccess?{slug:lastWorkersAiSuccess.slug,createdAt:lastWorkersAiSuccess.createdAt,provider:lastWorkersAiSuccess.provider,quality:lastWorkersAiSuccess.quality,country:lastWorkersAiSuccess.country,coupon:lastWorkersAiSuccess.coupon}:null,models:{workersAI:env.WORKERS_AI_MODEL||'@cf/zai-org/glm-4.7-flash'},bulk:{enabled:Number(env.BULK_DAILY_TARGET||0)>0,engine:status.bulkEngine||BULK_ENGINE_INFO.version,qualityFirst:true,campaignCalendarVersion:status.bulkCampaignCalendarVersion||CAMPAIGN_CALENDAR_INFO.version,activeCampaigns:getCampaignWindow(new Date()).map(x=>({id:x.id,name:x.name,phase:x.phase,countries:x.countries})),lastCampaignId:status.bulkLastCampaignId||null,lastCampaignPhase:status.bulkLastCampaignPhase||null,topicSpace:BULK_ENGINE_INFO.topicSpace,blueprints:BULK_ENGINE_INFO.blueprints,dailyTarget,batchSize:steadyBatch,catchupPlan,publishedToday:bulkToday,publishedTotal:bulkTotal,lastRun:status.bulkLastRun||null,lastError:status.bulkLastError||null,lastErrorStack:status.bulkLastErrorStack||null,lastSkipReason:status.bulkLastSkipReason||null,lastTickAt:status.bulkLastTickAt||null,lastTickPublished:Number(status.bulkLastTickPublished||0),lastSlug:status.bulkLastSlug||null,lastQuality:status.bulkLastQuality??null,lastQualityFloor:status.bulkLastQualityFloor??null,lastGroups:status.bulkLastGroups||null,lastWordCount:status.bulkLastWordCount??null,rejectedQuality:Number(status.bulkRejectedQuality||0),rejectedPreAuditSemantic:Number(status.bulkRejectedPreAuditSemantic||0),rejectedDuplicate:Number(status.bulkRejectedDuplicate||0),rejectedGlobal:Number(status.bulkRejectedGlobal||0),rejectedPreflightGlobal:Number(status.bulkRejectedPreflightGlobal||0),rejectedPreflightRecent:Number(status.bulkRejectedPreflightRecent||0),rejectedPreflightCluster:Number(status.bulkRejectedPreflightCluster||0),lastGlobalRejectReasons:status.bulkLastGlobalRejectReasons||{},lastPreflightGlobalRejectReasons:status.bulkLastPreflightGlobalRejectReasons||{},lastBatchPublished:Number(status.bulkLastBatchPublished||0),lastBatchTries:Number(status.bulkLastBatchTries||0),lastBatchDurationMs:Number(status.bulkLastBatchDurationMs||0),lastBatchYieldPct:status.bulkLastBatchYieldPct==null?null:Number(status.bulkLastBatchYieldPct),lastBatchCandidateBudgetMs:Number(status.bulkLastBatchCandidateBudgetMs||0),lastBatchCandidateBudgetHit:Boolean(status.bulkLastBatchCandidateBudgetHit),lastBatchStageMs:status.bulkLastBatchStageMs||null,pace:{mode:Boolean(status.bulkPaceMode),expectedNow:Number(status.bulkPaceExpectedNow||0),deficit:Number(status.bulkPaceDeficit||0),roundsPlanned:Number(status.bulkPaceRoundsPlanned||0),roundsCompleted:Number(status.bulkPaceRoundsCompleted||0),publishedThisCron:Number(status.bulkPacePublishedThisCron||0),lastCheckAt:status.bulkPaceLastCheckAt||null}},r2Ready:Boolean(env.CONTENT_FINAL),controlReady:controlStateAvailable,generatorControlReady:false,controlStateError,articleCount:legacyCount+bulkTotal+(aiV2.ok?aiV2.count:0),publishedCount:legacyPublished+bulkTotal+(aiV2.ok?aiV2.count:0),aiV2:{publishedCount:aiV2.ok?aiV2.count:null,ledgerAvailable:aiV2.ok,ledgerReason:aiV2.ok?null:aiV2.reason,publicationWindows:aiV2PublicationWindows(aiV2).windows||null,lastArticle:aiV2PublicationWindows(aiV2).lastArticle||null,lastPublishedAt:aiV2.ok?aiV2.ledger.articles.reduce((v,e)=>e.publishedAt>v?e.publishedAt:v,'')||null:null},publishedCountSource:'legacy-DO + bulk-DO + verified-ai-v2-R2-ledger; not full R2 object inventory',draftCount:(st.articles||[]).filter(a=>a.status==='draft').length,status});
    }
    return app.fetch(req,env,ctx);
  },
  async scheduled(event,env,ctx){
    // One cron tick per minute; one market per tick (4 Saudi, 1 UAE).
    // A single Durable Object permit, shared by both markets and legacy
    // scheduled/manual paths, enforces the 60-second rolling global maximum.
    if(app.scheduled)ctx.waitUntil(app.scheduled(event,env,ctx));
    const minute=Math.floor(Number(event?.scheduledTime||Date.now())/60000);
    const publishingPlan=remoteR2CronMarketPlan(env,minute);
    ctx.waitUntil((async()=>{
      // Cron triggers at clock boundaries; the previous article may have
      // acquired its rolling DO slot seconds after the prior boundary.
      // Recheck the SAME atomic permit after a bounded wait so a few seconds
      // of drift never consume the whole next minute.
      const window=await awaitPublicationWindow(()=>getPublicationSlotStatus(env));
      if(!window.ok){
        console.log('publisher_cron_window_deferred',window.reason,window.nextEligibleAt||'');
        return;
      }
      if(minute%5===0){
        const en=await runEnglishScheduledTick(env,{maxPerTick:1,timeBudgetMs:Number(env.ENGLISH_CPU_BUDGET_MS||12000)});
        if(publishingPlan.allowSecondGenerator&&Number(en?.batch?.published||0)===0)await guardedBulkTick(env);
      }else{
        const sa=await guardedBulkTick(env);
        const published=Number(sa?.first?.bulk?.records?.length||0)+(sa?.rescue?.record?1:0);
        // Quality failure or temporary AI quota cannot bypass the global
        // publication permit. English remains the tested market fallback.
        if(publishingPlan.allowSecondGenerator&&published===0)await runEnglishScheduledTick(env,{maxPerTick:1,timeBudgetMs:Number(env.ENGLISH_CPU_BUDGET_MS||12000)});
      }
    })());
  }
};
