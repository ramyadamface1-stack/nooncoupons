import {directoryFilter} from './directory-filter.js';
import {BRANDS,CATEGORIES} from './commerce-taxonomy.js';
const origin='https://noondealsnow.com';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function serializeSchema(node){return JSON.stringify(node).replace(/</g,'\u003c')}
export function brandDirectoryResponse(req){
  const u=new URL(req.url);
  if(req.method!=='GET'||u.pathname.replace(/\/+$/,'')!=='/brands')return null;
  const rows=Object.entries(BRANDS).filter(([slug,brand])=>/^[a-z0-9-]+$/.test(slug)&&brand?.label);
  const entries=rows.map(([slug,brand],i)=>{
    const category=CATEGORIES[brand.categories?.[0]]?.label||'منتجات نون';
    return '<article class="card" data-dir-item="'+esc([brand.label,brand.short,category,...(brand.aliases||[])].join(' '))+'"><h2>'+esc(brand.label)+' <small>'+esc(brand.short||'')+'</small></h2><p>'+esc(category)+'</p><p class="dirMarkets"><a href="/saudi/brand/'+slug+'" aria-label="'+esc(brand.label)+' السعودية">نون السعودية</a><a href="/uae/brand/'+slug+'" aria-label="'+esc(brand.label)+' الإمارات">نون الإمارات</a></p></article>';
  }).join('');
  const title='دليل براندات وماركات نون في السعودية والإمارات';
  const canonical=origin+'/brands',description='اكتشف صفحات البراندات والأقسام على نون السعودية ونون الإمارات. قارن البائع والتوصيل وأهلية كوبون الخصم داخل السلة قبل الدفع.';
  const structured={'@context':'https://schema.org','@graph':[
    {'@type':'Organization','@id':origin+'/#organization',name:'Noon Deals Now',url:origin+'/'},
    {'@type':'CollectionPage','@id':canonical+'#webpage',name:title,url:canonical,description,inLanguage:'ar'},
    {'@type':'ItemList',name:'براندات نون السعودية والإمارات',itemListElement:rows.flatMap(([slug,brand],i)=>['saudi','uae'].map((market,n)=>({'@type':'ListItem',position:i*2+n+1,name:brand.label+' — '+(market==='saudi'?'السعودية':'الإمارات'),url:origin+'/'+market+'/brand/'+slug})))}]};
  const style='<style>body{margin:0;color:#17202e;background:#f8fafc;font:16px/1.8 Tahoma,Arial,sans-serif}header,footer{background:#111827;color:white;padding:20px 5%}header nav{display:flex;gap:8px 16px;flex-wrap:wrap}header a,footer a{color:white}header{padding:12px 4%}footer a{display:inline-block;margin:6px 10px}main{max-width:1180px;margin:10px auto;padding:16px}main>p{margin:6px 0}h1{font-size:clamp(22px,4vw,36px);margin:8px 0}h1{line-height:1.45}.grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:15px}.card{background:white;border-radius:15px;padding:20px;border:1px solid #e4e8ef}.card h2{margin:0;font-size:21px}.card small{font-size:15px;color:#525c6b}.card a{color:#123b84}a:focus-visible{outline:3px solid #e9b400}@media(max-width:850px){.grid{grid-template-columns:repeat(2,minmax(0,1fr))}}@media(max-width:600px){.grid{grid-template-columns:1fr}}</style>';
  const social='<meta property="og:type" content="website"><meta property="og:title" content="'+esc(title)+'"><meta property="og:description" content="'+esc(description)+'"><meta property="og:url" content="'+canonical+'"><meta property="og:image" content="'+origin+'/assets/featured/brands.svg"><meta name="twitter:card" content="summary_large_image">';
  const html='<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+esc(title)+' | Noon Deals Now</title><meta name="robots" content="index,follow,max-image-preview:large"><meta name="description" content="'+esc(description)+'"><link rel="canonical" href="'+canonical+'">'+social+style+'<script type="application/ld+json">'+serializeSchema(structured)+'</script></head><body><header><nav class="ndn-restored-legacy-nav" aria-label="روابط التسوق"><a href="/">الرئيسية</a><a href="/saudi/noon-coupon-code">كوبونات السعودية</a><a href="/uae/noon-coupon-code">كوبونات الإمارات</a><a href="/categories">الأقسام</a><a href="/coupons">الأكواد</a><a href="/search">بحث</a><a href="/blog">المدونة</a></nav></header><main><h1>'+esc(title)+'</h1><p>'+esc(description)+'</p>'+directoryFilter('brands')+'<section class="grid" aria-label="قائمة البراندات">'+entries+'</section></main><footer>موقع مستقل غير تابع لشركة نون. تأكد من قبول الكود والسعر النهائي عند الدفع.<p><a href="/saudi/categories">أقسام السعودية</a><a href="/uae/categories">أقسام الإمارات</a><a href="/golden-keywords">دليل الشراء</a><a href="/editorial-policy">السياسة التحريرية</a></p></footer></body></html>';
  return new Response(html,{headers:{'content-type':'text/html; charset=utf-8','cache-control':'public,max-age=300,s-maxage=900,stale-while-revalidate=3600','x-brand-directory':'v1'}});
}
function existingStructuredTypes(html){
  const found=new Set();
  for(const match of String(html).matchAll(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)){
    try{
      const parsed=JSON.parse(match[1]);
      const nodes=Array.isArray(parsed)?parsed:[parsed];
      for(const node of nodes){
        if(!node||typeof node!=='object')continue;
        const values=[node,...(Array.isArray(node['@graph'])?node['@graph']:[])];
        for(const value of values){
          const types=Array.isArray(value?.['@type'])?value['@type']:[value?.['@type']];
          for(const type of types)if(type)found.add(type);
        }
      }
    }catch{}
  }
  return found;
}
export async function enrichHomepageSchema(req,res){
  if(req.method!=='GET'||new URL(req.url).pathname!=='/'||!res?.ok||!(res.headers.get('content-type')||'').includes('text/html'))return res;
  let html=await res.text();
  const known=existingStructuredTypes(html);
  const graph=[
    {'@type':'Organization','@id':origin+'/#organization',name:'Noon Deals Now',url:origin+'/',description:'Independent coupon and shopping-guide site serving Saudi Arabia and the UAE.'},
    {'@type':'WebSite','@id':origin+'/#website',url:origin+'/',name:'Noon Deals Now',inLanguage:['ar','en'],publisher:{'@id':origin+'/#organization'}},
    {'@type':'WebPage','@id':origin+'/#webpage',url:origin+'/',name:'كوبونات نون السعودية والإمارات',isPartOf:{'@id':origin+'/#website'},inLanguage:'ar'}
  ].filter(node=>!known.has(node['@type']));
  if(graph.length){
    const tag='<script id="home-organization-jsonld-v2" type="application/ld+json">'+serializeSchema({'@context':'https://schema.org','@graph':graph})+'</script>';
    html=html.replace(/<\/head>/i,tag+'</head>');
  }
  // A favicon is too small to be an informative social sharing image.
  // Reuse an existing, verified SVG resource; don't add or generate R2 objects.
  const image=origin+'/assets/featured/brands.svg';
  if(/<meta\b[^>]*property=["']og:image["'][^>]*>/i.test(html)){
    html=html.replace(/<meta\b[^>]*property=["']og:image["'][^>]*>/i,meta=>
      /content=["'][^"']*["']/i.test(meta)?meta.replace(/content=["'][^"']*["']/i,'content="'+image+'"'):meta.slice(0,-1)+' content="'+image+'">');
  }else html=html.replace(/<\/head>/i,'<meta property="og:image" content="'+image+'"></head>');
  if(!/<meta\b[^>]*name=["']twitter:image["']/i.test(html))html=html.replace(/<\/head>/i,'<meta name="twitter:image" content="'+image+'"></head>');
  if(!/<meta\b[^>]*name=["']twitter:card["']/i.test(html))html=html.replace(/<\/head>/i,'<meta name="twitter:card" content="summary_large_image"></head>');
  const h=new Headers(res.headers);h.delete('content-length');h.set('x-home-schema','deduplicated-graph-v2');
  return new Response(html,{status:res.status,statusText:res.statusText,headers:h});
}
