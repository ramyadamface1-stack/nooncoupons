// Keep the complete directory and both market links usable without JavaScript.
export function directoryFilter(kind){
 const labels={
  brands:['ابحث باسم الماركة أو المنتج','آيفون، سامسونج، Nike'],
  categories:['ابحث عن تصنيف','الجوالات، اللابتوبات، العطور'],
  coupons:['ابحث عن كود','NOV170، NOV188']
 };
 const [label,example]=labels[kind];
 return `<style>
 .dirTools{box-sizing:border-box;max-width:760px;margin:12px auto 22px;padding:16px;background:white;border:1px solid #ddd8ec;border-radius:18px;color:#20153e}
 .dirTools label{display:block;font-weight:800;margin-bottom:8px}
 .dirTools input{box-sizing:border-box;display:block;width:100%;min-width:0;border:1px solid #a9a2be;border-radius:11px;padding:12px;font:16px Tahoma,Arial,sans-serif;color:#171329;background:white}
 .dirTools button,.dirMarkets a{font:700 14px Tahoma,Arial,sans-serif;min-height:44px;display:inline-flex;align-items:center;justify-content:center;border-radius:10px;padding:0 10px;box-sizing:border-box;cursor:pointer}
 .dirTools button{border:1px solid #ddd6ee;background:#faf9fe;color:#402384}
 .dirTools button[aria-pressed=true]{background:#6227cb;color:white;border-color:#6227cb}
 .dirChoices,.dirStatus,.dirMarkets{display:flex;gap:6px;align-items:center;flex-wrap:wrap}
 .dirChoices{margin-top:12px}.dirChoices button,.dirMarkets a{flex:1 0 auto}
 .dirStatus{justify-content:space-between;font-size:14px;margin-top:6px}
 .dirStatus button{border:none;text-decoration:underline;background:white}
 .dirMarkets a{background:#f2edff;color:#462392!important;text-decoration:none}
 .dirMarkets a:hover{background:#e7ddff}
 .dirTools :focus-visible,.dirMarkets a:focus-visible{outline:3px solid #6530b0;outline-offset:2px}
 .dirTools [hidden],.dirTools[hidden],main [data-dir-item][hidden],main .dirMarkets a[hidden],main [data-dir-group][hidden],main [data-dir-caption][hidden]{display:none!important}
 .dirEmpty{margin:8px 0;line-height:1.8}.dirEmpty a{color:#522398;text-decoration:underline}
 @media(max-width:700px){.pageHero{padding:12px 0}.pageHero h1{font-size:24px;margin:4px 0}.pageHero .small{margin:0}.pageHero .eyebrow{display:none}.section{padding:14px 0}.dirTools{margin:6px auto 10px}}
 @media(max-width:420px){.dirTools{padding:12px}.dirChoices button{padding:0 7px}.dirStatus{font-size:13px}.dirMarkets a{padding:0 6px}}
 </style><div class="dirTools" data-directory="${kind}" role="search" aria-label="${label}" hidden>
 <label for="dir-query">${label}</label><input id="dir-query" type="search" dir="auto" maxlength="80" placeholder="${example}" autocomplete="off">
 <div class="dirChoices" role="group" aria-label="بلد التوصيل">
 <button type="button" data-region="all" aria-pressed="true">الكل</button>
 <button type="button" data-region="saudi" aria-pressed="false">السعودية</button>
 <button type="button" data-region="uae" aria-pressed="false">الإمارات</button></div>
 <div class="dirStatus"><span role="status" aria-live="polite"></span><button type="button" data-reset>مسح الفلاتر</button></div>
 <p class="dirEmpty" hidden>مفيش نتيجة مطابقة. جرّب بلد تاني أو <a href="/search">ابحث في الموقع كله</a>.</p></div>
 <script>
 document.addEventListener('DOMContentLoaded',function(){
  const box=document.querySelector('[data-directory]');
  if(!box)return;
  const input=box.querySelector('input'), choices=[...box.querySelectorAll('[data-region]')];
  const normalize=value=>value.toLowerCase().replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/[ـً-ْ]/g,'').replace(/[٠-٩]/g,d=>d.charCodeAt(0)-1632).replace(/nov[ -]+(?=[0-9])/g,'nov').trim();
  const groups=[...document.querySelectorAll('[data-dir-group]')];
  for(const card of document.querySelectorAll('[data-dir-group] article.coupon')){
   card.dataset.dirItem=card.querySelector('[data-copy]').dataset.copy;
  }
  const items=[...document.querySelectorAll('[data-dir-item]')].map(el=>{
   const links=[...el.querySelectorAll('.dirMarkets a')];
   const group=el.closest('[data-dir-group]');
   return {el,group,links,text:normalize(el.dataset.dirItem)};
  });
  if(!items.length)return;
  let region='all';
  function render(){
   const query=normalize(input.value);
   const words=query.split(/\\s+/);
   let total=0;
   for(const item of items){
    item.el.hidden=!!((region!=='all'&&item.group&&item.group.dataset.dirGroup!==region)||!words.every(word=>item.text.includes(word)));
    for(const link of item.links)link.hidden=region!=='all'&&!link.pathname.startsWith('/'+region+'/');
    if(!item.el.hidden)total++;
   }
   for(const group of groups){
    group.hidden=!group.querySelector('[data-dir-item]:not([hidden])');
    group.querySelector('[data-dir-caption]').hidden=!!query;
   }
   for(const choice of choices)choice.setAttribute('aria-pressed',String(choice.dataset.region===region));
   box.querySelector('[role=status]').textContent='عرض '+total+' من '+items.length;
   box.querySelector('.dirEmpty').hidden=total>0;
   box.querySelector('.dirEmpty a').href='/search?q='+encodeURIComponent(input.value.trim());
  }
  input.addEventListener('input',render);
  for(const choice of choices)choice.addEventListener('click',()=>{region=choice.dataset.region;render()});
  box.querySelector('[data-reset]').addEventListener('click',()=>{region='all';input.value='';render();input.focus()});
  window.addEventListener('pageshow',render);
  render();box.hidden=false;
 });
 </script>`;
}
