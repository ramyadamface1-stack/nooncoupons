import {BRANDS} from './commerce-taxonomy.js';
import base,{PUBLIC_CATEGORIES} from './index.js';
import {APPROVED_COUPON_CODES,HOMEPAGE_COUPONS_BY_MARKET} from './approved-coupons.js';
import {COUPON_REGISTRY_INFO} from './coupon-registry.js';
import {goldenKeywordsHub} from './keyword-pages.js';

const ORIGIN='https://noondealsnow.com';
const CODES=APPROVED_COUPON_CODES;
const RESEARCH_UPDATED_AT='2026-09-18';
const RESEARCH_DATA_VERSION='2026-09-18.v1';
const SEARCH_SUGGESTIONS=[
  ...CODES.map(code=>({label:`كود نون ${HOMEPAGE_COUPONS_BY_MARKET.SA.includes(code)?'السعودية':'الإمارات'} ${code}`,hint:'كوبون',url:`/coupon/${code.toLowerCase()}`})),
  {label:'كود خصم نون الإمارات',hint:'كوبون',url:'/uae/noon-coupon-code'},
  {label:'طريقة استخدام كود نون',hint:'دليل',url:'/guide/how-to-use-noon-coupon'},
  {label:'كود نون لا يعمل',hint:'دليل',url:'/guide/coupon-not-working'},
  {label:'كود خصم نون السعودية',hint:'كوبون',url:'/saudi-arabia/noon-coupon-code'},
  {label:'شروط وأهلية كود نون',hint:'دليل',url:'/guide/noon-coupon-eligibility'},
  {label:'جوالات نون السعودية',hint:'قسم',url:'/saudi/category/mobiles'},
  {label:'جوالات نون الإمارات',hint:'قسم',url:'/uae/category/mobiles'},
  {label:'إلكترونيات نون السعودية',hint:'قسم',url:'/saudi/category/electronics'},
  {label:'إلكترونيات نون الإمارات',hint:'قسم',url:'/uae/category/electronics'},
  {label:'الجمال والعناية السعودية',hint:'قسم',url:'/saudi/category/beauty'},
  {label:'الجمال والعناية الإمارات',hint:'قسم',url:'/uae/category/beauty'},
  {label:'البيت والمطبخ السعودية',hint:'قسم',url:'/saudi/category/home'},
  {label:'الألعاب الإلكترونية',hint:'قسم',url:'/saudi/category/gaming'},
  {label:'كل مقالات نون',hint:'مقالات',url:'/blog'}
];
const extraRoutes=[
  '/faq',
  '/research',
  '/glossary',
  '/countries',
  '/noon-coupon-code-saudi-uae',
  '/guide/noon-coupon-eligibility',
  '/guide/noon-shipping-checklist'
];
const LEGACY_INTENT_REDIRECTS=Object.freeze({
  '/coupon/best-noon-coupon-today':'/saudi-arabia/noon-coupon-code',
  '/coupon/noon-new-subscribers-2026':'/guide/noon-coupon-eligibility',
  '/coupon/noon-mobiles-coupon-2026':'/saudi/category/mobiles',
  '/coupon/my-noon-coupon-experience':'/guide/how-to-use-noon-coupon',
  '/coupon/noon-fashion-clothing-coupon':'/saudi/categories',
  '/coupon/noon-beauty-perfumes-coupon-2026':'/saudi/category/beauty',
  '/coupon/fyp2-noon-first-order':'/guide/noon-coupon-eligibility'
});
const intentPages={
  '/guide/noon-coupon-eligibility':{
    title:'شروط وأهلية كود نون | كيف تتحقق قبل الدفع؟',
    h1:'شروط وأهلية كود نون: كيف تعرف إن كان الكود ينطبق على سلتك؟',
    intro:'أهلية الكوبون قد تتغير حسب السوق والحساب والمنتج والبائع والحملة. هذا الدليل يشرح طريقة فحص الأهلية بدون افتراض أن أي كود مخصص تلقائيًا للطلب الأول أو للعملاء الحاليين.',
    bullets:['ابدأ بالسوق الصحيح والحساب الذي ستشتري منه.','اختبر سلة صغيرة ومنتجًا واحدًا قبل إضافة عناصر أخرى.','اقرأ رسالة الأهلية التي يعرضها Noon ولا تخمن سبب القبول أو الرفض.','اعتمد على الإجمالي النهائي وشروط الحملة الحالية قبل الدفع.']
  },
  '/guide/noon-shipping-checklist':{
    title:'الشحن مع كوبون نون | قائمة تحقق قبل الدفع',
    h1:'الشحن مع كوبون نون: كيف تفحص التكلفة بدون افتراض شحن مجاني؟',
    intro:'تكلفة الشحن قد تعتمد على السوق والمنتج والبائع والعنوان والسلة. هذا الدليل يساعدك على مقارنة تكلفة الشحن قبل الكود وبعده بدون ادعاء وجود شحن مجاني أو حد أدنى غير موثق.',
    bullets:['سجّل تكلفة الشحن قبل تطبيق الكود.','ثبّت المنتج والبائع والكمية أثناء المقارنة.','راجع أي شرط أو حد يظهر داخل Noon نفسه.','قارن الإجمالي النهائي بدل التركيز على كلمة “مجاني” وحدها.']
  }
};

const css=`:root{--p:#111827;--p2:#27334a;--gold:#f5c400;--gold2:#fff4a8;--teal:#087a6a;--ink:#101828;--muted:#667085;--line:#e7e9ee;--soft:#f7f8fb;--card:#fff;--shadow:0 18px 60px rgba(16,24,40,.08)}*{box-sizing:border-box}html{scroll-behavior:smooth}body{margin:0;font-family:Tahoma,Arial,sans-serif;color:var(--ink);background:#fff}a{text-decoration:none;color:inherit}.wrap{width:min(1180px,92%);margin:auto}.notice{background:#0f172a;color:#dbe3ef;font-size:12px}.notice .wrap{display:flex;justify-content:space-between;gap:12px;padding:8px 0}.head{position:sticky;top:0;z-index:30;background:rgba(255,255,255,.96);backdrop-filter:blur(16px);border-bottom:1px solid var(--line)}.nav{min-height:74px;display:flex;align-items:center;justify-content:space-between;gap:20px}.brand{font-size:22px;font-weight:900;display:flex;align-items:center;gap:10px}.mark{width:43px;height:43px;border-radius:13px 13px 13px 4px;background:#111827;display:grid;place-items:center;color:var(--gold);font-weight:900;font-size:23px;box-shadow:inset 0 0 0 1px #ffffff17}.topMarkets{display:flex;gap:4px;padding:4px;background:#f4f4f5;border-radius:12px}.topMarkets a{padding:7px 9px;border-radius:9px;font-size:12px;font-weight:900;color:#475467}.topMarkets a:hover{background:#fff}.links{display:flex;gap:17px;font-size:14px;font-weight:800}.links a:hover{color:#5b6472}.hero{padding:62px 0 46px;background:radial-gradient(circle at 14% 12%,rgba(245,196,0,.18),transparent 31%),radial-gradient(circle at 88% 78%,rgba(8,122,106,.10),transparent 28%),linear-gradient(180deg,#fff 0,#fafbfc 100%);border-bottom:1px solid #f0f1f4}.heroGrid{display:grid;grid-template-columns:1.08fr .92fr;gap:34px;align-items:center}.hero h1{font-size:clamp(42px,5.7vw,70px);line-height:1.06;letter-spacing:-.8px;margin:15px 0}.hero h1 span{background:linear-gradient(90deg,#111827,#576173);-webkit-background-clip:text;background-clip:text;color:transparent}.hero p{color:var(--muted);font-size:18px;line-height:1.9;max-width:760px}.eyebrow{display:inline-flex;padding:8px 12px;border-radius:999px;background:#fff8d5;color:#6f5700;border:1px solid #f4df70;font-size:12px;font-weight:900}.heroCard{background:#111827;color:#fff;border-radius:30px;padding:28px;box-shadow:0 30px 80px rgba(17,24,39,.20);position:relative;overflow:hidden}.heroCard:before{content:'';position:absolute;width:190px;height:190px;border-radius:50%;background:rgba(245,196,0,.12);left:-60px;top:-70px}.heroCard>*{position:relative}.heroCard h2{font-size:30px;margin:10px 0}.heroCard p{color:#cbd5e1;font-size:15px}.codeBig{font:900 30px/1 monospace;letter-spacing:3px;background:#fff;color:#111827;border-radius:15px;padding:16px;text-align:center;border:2px dashed #f5c400}.row{display:flex;gap:10px;flex-wrap:wrap;margin-top:16px}.btn{display:inline-flex;align-items:center;justify-content:center;padding:12px 17px;border-radius:13px;border:1px solid var(--line);background:#fff;font-weight:900;cursor:pointer}.btn.primary{background:#111827;color:#fff;border-color:#111827}.heroCard .btn.primary{background:var(--gold);color:#111827;border-color:var(--gold)}.heroProof{display:flex;gap:9px;flex-wrap:wrap;margin-top:18px}.heroProof span{font-size:12px;padding:8px 10px;border-radius:999px;background:#ffffff0d;border:1px solid #ffffff1f;color:#e5e7eb}.section{padding:44px 0}.section.alt{background:var(--soft)}.sectionTitle{display:flex;align-items:end;justify-content:space-between;gap:15px;margin-bottom:22px}.sectionTitle h2{margin:0;font-size:31px;letter-spacing:-.2px}.sectionTitle p{margin:7px 0 0;color:var(--muted);line-height:1.75}.sectionTitle>a,.sectionTitle .row>a{display:inline-flex;align-items:center;min-height:36px;padding:8px 10px;border-radius:10px}.couponGrid{display:grid;grid-template-columns:repeat(2,1fr);gap:15px}.coupon{background:#fff;border:1px solid var(--line);border-radius:20px;padding:19px;box-shadow:var(--shadow);transition:.18s transform,.18s box-shadow}.coupon:hover{transform:translateY(-2px);box-shadow:0 22px 66px rgba(16,24,40,.11)}.meta{display:flex;justify-content:space-between;gap:10px;font-size:12px;color:var(--muted)}.badge{padding:7px 10px;border-radius:999px;background:#fff8d5;color:#6f5700;border:1px solid #f3e59e;font-weight:900}.coupon h3{margin:12px 0 7px}.coupon p{color:var(--muted);line-height:1.75;margin:0 0 14px}.copyRow{display:flex;gap:10px}.code{flex:1;text-align:center;border:1.5px dashed #c7a600;background:#fffdf1;border-radius:13px;padding:12px;font:900 20px monospace;letter-spacing:2px}.copy{border:0;background:#111827;color:#fff;border-radius:13px;padding:12px 16px;font-weight:900;cursor:pointer}.countryGrid,.intentGrid,.guideGrid{display:grid;grid-template-columns:repeat(2,1fr);gap:16px}.country,.intent,.guide{background:#fff;border:1px solid var(--line);border-radius:21px;padding:21px;box-shadow:var(--shadow)}.country strong{font-size:22px}.country:hover,.intent:hover,.guide:hover{border-color:#cfd4dc}.intent h3,.guide h3{margin:8px 0}.muted{color:var(--muted);line-height:1.8}.marketCats{display:grid;grid-template-columns:repeat(3,1fr);gap:14px}.marketCat{background:#fff;border:1px solid var(--line);border-radius:18px;padding:17px}.marketCat h3{margin:0 0 7px}.marketCat p{margin:0;color:var(--muted);font-size:13px;line-height:1.7}.marketCatLinks{display:flex;gap:8px;flex-wrap:wrap;margin-top:13px}.marketCatLinks a{padding:8px 10px;border-radius:999px;background:#f8fafc;border:1px solid #e5e7eb;font-size:12px;font-weight:900}.trust{display:grid;grid-template-columns:repeat(4,1fr);gap:12px}.trust div{background:#fff;border:1px solid var(--line);border-radius:17px;padding:16px;text-align:center}.trust b{display:block;font-size:24px;color:#111827}.trust small{display:block;color:var(--muted);margin-top:4px}.faq{display:grid;gap:12px}.faq details{background:#fff;border:1px solid var(--line);border-radius:16px;padding:16px 18px}.faq summary{font-weight:900;cursor:pointer}.footer{background:#0f172a;color:#e2e8f0;padding:42px 0;margin-top:35px}.foot{display:grid;grid-template-columns:2fr 1fr 1fr 1fr;gap:24px}.foot p,.foot a{color:#cbd5e1}.foot a:hover{color:#fff}.pageHero{padding:42px 0 20px;background:#fafafa}.pageHero h1{font-size:44px;margin:10px 0}.article{background:#fff;border:1px solid var(--line);border-radius:22px;padding:26px;box-shadow:var(--shadow);line-height:2}.article h2{margin-top:26px}.list{display:grid;gap:12px}.list li{line-height:1.8}.miniCodes{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin-top:18px}.mini{padding:12px;border-radius:13px;border:1px dashed #c7a600;background:#fffdf1;text-align:center;font:900 16px monospace}@media(max-width:900px){.marketCats{grid-template-columns:1fr 1fr}.foot{grid-template-columns:1fr 1fr}}@media(max-width:850px){.links{display:none}.topMarkets{margin-inline-start:auto}.heroGrid,.couponGrid,.countryGrid,.intentGrid,.guideGrid,.trust{grid-template-columns:1fr}.miniCodes{grid-template-columns:repeat(2,1fr)}.hero{padding-top:34px}.hero h1{font-size:40px}.heroCard{order:-1}.sectionTitle{align-items:start;flex-direction:column}}@media(max-width:600px){.marketCats,.foot{grid-template-columns:1fr}.notice .wrap{display:block}.notice .wrap span:last-child{display:none}.hero{padding-bottom:34px}}
.homeHero{background:#fff;padding:46px 0 34px;border-bottom:1px solid var(--line)}
.homeHeroGrid{display:grid;grid-template-columns:minmax(0,1.18fr) minmax(310px,.82fr);gap:28px;align-items:center}
.homeKicker{display:inline-flex;align-items:center;gap:7px;font-size:13px;font-weight:900;color:#705800;margin-bottom:10px}
.homeKicker:before{content:'●';color:var(--gold);font-size:18px}
.homeHero h1{font-size:clamp(38px,5vw,60px);line-height:1.12;margin:6px 0 14px;letter-spacing:-.5px}
.homeHero h1 em{font-style:normal;background:#ffe34f;padding:0 .13em;border-radius:.16em}
.homeHero p{font-size:17px;line-height:1.9;color:var(--muted);max-width:760px}
.searchWrap{position:relative}.couponSearch{display:flex;align-items:center;background:#fff;border:2px solid #111827;border-radius:16px;padding:5px;margin-top:22px;box-shadow:0 10px 30px rgba(17,24,39,.07)}
.couponSearch input{flex:1;border:0;outline:0;padding:13px 14px;background:transparent;font-size:16px;min-width:0}
.couponSearch button{border:0;background:#111827;color:#fff;padding:13px 20px;border-radius:11px;font-weight:900;cursor:pointer}
.searchSuggest{display:none;position:absolute;z-index:20;right:0;left:0;top:calc(100% + 7px);background:#fff;border:1px solid var(--line);border-radius:14px;box-shadow:0 18px 50px rgba(16,24,40,.14);overflow:hidden}.searchSuggest.open{display:block}.searchSuggest a{display:flex;justify-content:space-between;gap:12px;padding:11px 13px;border-bottom:1px solid #f1f2f4;font-weight:800}.searchSuggest a:last-child{border-bottom:0}.searchSuggest a:hover,.searchSuggest a:focus{background:#fffbea}.searchSuggest small{color:var(--muted);font-weight:700}.searchResults{padding:34px 0 52px}.searchTop{max-width:820px;margin-bottom:26px}.searchTop .couponSearch{margin-top:14px}.resultSummary{color:var(--muted);font-size:13px;margin-top:10px}.resultGroups{display:grid;gap:26px}.resultGroup h2{font-size:24px;margin:0 0 13px}.resultGrid{display:grid;grid-template-columns:repeat(3,1fr);gap:13px}.resultCard{display:block;background:#fff;border:1px solid var(--line);border-radius:16px;padding:16px;min-height:126px}.resultCard:hover{border-color:#cfd4dc;box-shadow:0 12px 34px rgba(16,24,40,.06)}.resultType{display:inline-flex;padding:5px 8px;border-radius:999px;background:#fff8d5;color:#705800;font-size:11px;font-weight:900}.resultCard h3{font-size:17px;margin:9px 0 6px}.resultCard p{margin:0;color:var(--muted);font-size:13px;line-height:1.7}.noResults{border:1px dashed #cfd4dc;border-radius:16px;padding:24px;background:#fafafa}.noResults .popularSearches{margin-top:14px}@media(max-width:850px){.resultGrid{grid-template-columns:1fr 1fr}}@media(max-width:600px){.resultGrid{grid-template-columns:1fr}}
.knowledgeGrid{display:grid;grid-template-columns:repeat(3,1fr);gap:14px}.knowledgeCard{background:#fff;border:1px solid var(--line);border-radius:18px;padding:18px}.knowledgeCard h2,.knowledgeCard h3{margin-top:0}.knowledgeStat{font-size:34px;font-weight:900;color:#111827}.knowledgeTable{width:100%;border-collapse:collapse;background:#fff;border:1px solid var(--line);border-radius:16px;overflow:hidden}.knowledgeTable th,.knowledgeTable td{padding:13px 14px;border-bottom:1px solid #eef0f3;text-align:right;vertical-align:top}.knowledgeTable th{background:#fafafa}.knowledgeTable tr:last-child td{border-bottom:0}.citeBox{display:grid;gap:10px}.citeRow{display:grid;grid-template-columns:110px 1fr auto;gap:10px;align-items:center;background:#fff;border:1px solid var(--line);border-radius:14px;padding:12px}.citeRow code{white-space:normal;overflow-wrap:anywhere;color:#344054}.glossaryGrid{display:grid;grid-template-columns:repeat(2,1fr);gap:13px}.termCard{background:#fff;border:1px solid var(--line);border-radius:16px;padding:17px}.termCard h2{font-size:19px;margin:0 0 7px}.termEn{font-size:12px;color:#7a6400;font-weight:900}.researchNote{background:#fffbea;border:1px solid #f0dc73;border-radius:16px;padding:17px;line-height:1.85}@media(max-width:850px){.knowledgeGrid{grid-template-columns:1fr 1fr}.citeRow{grid-template-columns:1fr}.glossaryGrid{grid-template-columns:1fr}}@media(max-width:600px){.knowledgeGrid{grid-template-columns:1fr}}
.popularSearches{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-top:13px;font-size:12px;color:var(--muted)}
.popularSearches a{padding:7px 10px;border-radius:999px;background:#f7f7f7;border:1px solid #ececec;font-weight:800;color:#344054}
.quickCoupon{background:#fffbea;border:1px solid #f0da64;border-radius:20px;padding:22px;position:relative}
.quickCoupon:before,.quickCoupon:after{content:'';position:absolute;width:22px;height:22px;border-radius:50%;background:#fff;top:50%;transform:translateY(-50%)}
.quickCoupon:before{right:-12px;border-left:1px solid #f0da64}.quickCoupon:after{left:-12px;border-right:1px solid #f0da64}
.quickCouponTop{display:flex;justify-content:space-between;gap:10px;align-items:center;color:#6b5a00;font-size:12px;font-weight:900}
.quickCoupon h2{margin:15px 0 8px;font-size:25px}.quickCoupon p{font-size:14px;margin:0 0 14px}
.quickCode{display:flex;align-items:center;gap:10px;background:#fff;border:1.5px dashed #9b8500;border-radius:14px;padding:9px}
.quickCode strong{flex:1;text-align:center;font:900 25px monospace;letter-spacing:2px}.quickCode button{border:0;background:#111827;color:#fff;border-radius:10px;padding:12px 16px;font-weight:900;cursor:pointer}
.summaryBar{border-bottom:1px solid var(--line);background:#fafafa}.summaryBar .wrap{display:grid;grid-template-columns:repeat(4,1fr);padding:0}
.summaryItem{padding:17px 20px;border-left:1px solid var(--line);display:flex;align-items:center;gap:11px}.summaryItem:last-child{border-left:0}
.summaryIcon{width:38px;height:38px;border-radius:12px;background:#fff4a8;display:grid;place-items:center;font-size:19px}.summaryItem b{display:block}.summaryItem small{color:var(--muted)}
.couponGrid{grid-template-columns:repeat(2,minmax(0,1fr))}
.coupon{box-shadow:none;border-radius:16px;padding:0;overflow:visible;position:relative;border:1px solid #e4e7ec}
.couponMain{padding:18px}.couponFooter{display:flex;align-items:center;flex-wrap:wrap;gap:10px;padding:14px 18px;border-top:1px dashed #d0d5dd;background:#fcfcfd;border-radius:0 0 16px 16px}
.coupon .meta{padding:0}.coupon h3{font-size:18px}.coupon .copyRow{margin-top:4px}.coupon .code{background:#fffbea;border-color:#b59a00;font-size:26px;padding:14px}.coupon .copy{background:#111827;min-width:112px}.couponFooter>.btn{font-size:13px;color:#475467}
.couponStatus{font-size:12px;color:#667085}.couponStatus:before{content:'●';color:#12b76a;margin-left:5px}
.countryGrid{grid-template-columns:repeat(2,minmax(0,1fr))}
.country{box-shadow:none;border-radius:16px;display:grid;grid-template-columns:auto 1fr auto;align-items:center;gap:16px}
.country strong{font-size:20px}.country p{margin:4px 0}.country .btn{white-space:nowrap}
.howSteps{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;counter-reset:hstep}
.howStep{counter-increment:hstep;background:#fff;border:1px solid var(--line);border-radius:16px;padding:18px}
.howStep:before{content:counter(hstep);width:32px;height:32px;border-radius:50%;background:#111827;color:#fff;display:grid;place-items:center;font-weight:900;margin-bottom:12px}
.howStep h3{margin:0 0 7px;font-size:17px}.howStep p{margin:0;color:var(--muted);font-size:13px;line-height:1.75}
.marketCats{grid-template-columns:repeat(6,1fr)}
.marketCat{box-shadow:none;text-align:center;padding:16px 10px}.marketCatIcon{font-size:30px;display:block;margin-bottom:8px}.marketCat h3{font-size:15px}.marketCat p{display:none}.marketCatLinks{justify-content:center}.marketCatLinks a{font-size:11px;padding:6px 8px}
.editorialGrid{display:grid;grid-template-columns:1.25fr .75fr;gap:18px}.editorialList{display:grid;gap:10px}
.editorialLead,.editorialItem{background:#fff;border:1px solid var(--line);border-radius:16px;padding:20px}.editorialLead h3{font-size:25px;margin:8px 0}.editorialItem{padding:14px 16px}.editorialItem h3{font-size:16px;margin:3px 0}.editorialItem small,.editorialLead small{color:#7a6400;font-weight:900}
.trustBand{background:#111827;color:#fff;border-radius:20px;padding:25px;display:grid;grid-template-columns:1.4fr repeat(3,1fr);gap:18px;align-items:center}.trustBand h2{margin:0 0 7px}.trustBand p{margin:0;color:#cbd5e1;line-height:1.8}.trustPoint{border-right:1px solid #ffffff22;padding-right:18px}.trustPoint b{display:block;color:#ffe34f;margin-bottom:5px}.trustPoint span{font-size:12px;color:#cbd5e1;line-height:1.7}
.sectionLabel{font-size:12px;font-weight:900;color:#7a6400;margin-bottom:6px}
@media(max-width:980px){.homeHeroGrid,.editorialGrid{grid-template-columns:1fr}.marketCats{grid-template-columns:repeat(3,1fr)}.howSteps{grid-template-columns:1fr 1fr}.summaryBar .wrap{grid-template-columns:1fr 1fr}.summaryItem:nth-child(2){border-left:0}.quickCoupon{max-width:640px}}
@media(max-width:700px){.couponGrid,.countryGrid,.howSteps,.summaryBar .wrap{grid-template-columns:1fr}.topMarkets a{font-size:0;padding:7px}.topMarkets a:first-child:after{content:'🇸🇦';font-size:17px}.topMarkets a:last-child:after{content:'🇦🇪';font-size:17px}.marketCats{grid-template-columns:1fr 1fr}.summaryItem{border-left:0;border-bottom:1px solid var(--line)}.country{grid-template-columns:auto 1fr}.country .btn{grid-column:1/-1}.trustBand{grid-template-columns:1fr}.trustPoint{border-right:0;border-top:1px solid #ffffff22;padding:14px 0 0}.homeHero{padding-top:30px}.couponSearch{flex-direction:column;align-items:stretch}.couponSearch button{width:100%}}
`
const searchStyle=`
.mark,.couponSearch button,.copyResult,.nav .btn.primary{background:#6924ce;color:white;border-radius:12px}
.pageHero{padding:24px 0 0;background:none}
.pageHero h1{font-size:clamp(23px,4vw,34px);margin:0;line-height:1.5;overflow-wrap:anywhere}
.searchResults{padding-top:4px;overflow-wrap:anywhere}
.couponSearch{border-color:#d6c5ef;flex-direction:row;align-items:center;box-shadow:0 4px 18px #4825840a}
.couponSearch:focus-within{border-color:#6924ce}
.couponSearch button{width:auto;min-height:44px;font-size:15px}.couponSearch input{min-height:44px}
.searchTop{margin-bottom:18px}
.searchSuggest{max-height:38vh;overflow:auto}
.resultGroup{margin-bottom:24px}
.resultType{background:#f3edff;color:#5721a9}
.resultCard:hover{border-color:#8653cc}
.resultWithCopy{display:flex;flex-direction:column;border:1px solid var(--line);border-radius:16px}
.resultWithCopy .resultCard{border:0;min-height:0;flex:1}
.copyResult,.pager a{font:700 15px Tahoma,Arial,sans-serif;cursor:pointer;min-height:44px;border:none;padding:10px 14px}
.copyResult{margin:0 16px 16px}
.pager{display:flex;align-items:center;gap:12px;flex-wrap:wrap}
.pager a{border:1px solid #cfbbea;border-radius:12px;color:#5721a9}
:focus-visible{outline:3px solid #8653cc;outline-offset:3px}
@media(max-width:700px){.head .nav>.btn{display:none}.head .nav{gap:8px;min-height:60px}.nav .brand{font-size:18px}.nav .links{gap:10px;justify-content:space-between;flex-wrap:wrap;font-size:12px}.noResults{padding:14px}.pageHero{padding-top:14px}.couponSearch input{padding:10px 8px}}
@media(prefers-reduced-motion:reduce){html{scroll-behavior:auto}}
`;
const js=`<script>(function(){const suggestions=${JSON.stringify(SEARCH_SUGGESTIONS)};function norm(s){return String(s||'').toLowerCase().replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').trim()}function fire(name,data){if(window.__ndnConversionOwner==='brand-runtime-v3'&&(name==='copy_code'||name==='shop_click'||name==='coupon_copy'||name==='noon_outbound'))return;try{if(typeof window.gtag==='function')window.gtag('event',name,data);else{window.dataLayer=window.dataLayer||[];window.dataLayer.push({event:name,...data})}}catch{}}function render(input){const box=input.closest('.searchWrap')?.querySelector('[data-suggestions]');if(!box)return;const q=norm(input.value);if(!q){box.classList.remove('open');box.innerHTML='';return}const rows=suggestions.filter(x=>norm(x.label).includes(q)||norm(x.hint).includes(q)).slice(0,6);box.innerHTML=rows.map(x=>'<a href="'+x.url+'"><span>'+x.label+'</span><small>'+x.hint+'</small></a>').join('');box.classList.toggle('open',rows.length>0)}document.addEventListener('input',e=>{if(e.target.matches('[data-search-input]'))render(e.target)});document.addEventListener('focusin',e=>{if(e.target.matches('[data-search-input]'))render(e.target)});document.addEventListener('click',async e=>{if(!e.target.closest('.searchWrap'))document.querySelectorAll('[data-suggestions]').forEach(x=>x.classList.remove('open'));const cite=e.target.closest('[data-copy-text]');if(cite){const val=cite.dataset.copyText||'';try{await navigator.clipboard.writeText(val);const old=cite.textContent;cite.textContent='تم النسخ ✓';setTimeout(()=>cite.textContent=old,1200)}catch{prompt('انسخ النص',val)}return}const b=e.target.closest('[data-copy]');if(!b)return;const c=b.dataset.copy,market=b.dataset.market||'UNSPECIFIED',placement=b.dataset.placement||'storefront';let ok=false;try{await navigator.clipboard.writeText(c);ok=true;const t=b.dataset.originalLabel||b.textContent;b.dataset.originalLabel=t;clearTimeout(b.restoreTimer);b.textContent='تم النسخ ✓';b.restoreTimer=setTimeout(()=>b.textContent=t,1400)}catch{prompt('انسخ الكود',c)}fire('copy_code',{coupon_code:c,market,page_path:location.pathname,placement,copy_success:ok})});(()=>{const els=[...document.querySelectorAll('[data-coupon-view]')];const seen=new WeakSet();const emit=(el,index)=>{if(seen.has(el))return;seen.add(el);fire('coupon_view',{coupon_code:el.dataset.couponView,market:el.dataset.market||'UNSPECIFIED',page_path:location.pathname,placement:el.dataset.placement||'storefront',box_index:index})};if('IntersectionObserver'in window){const io=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting&&entry.intersectionRatio>=.5){const el=entry.target;emit(el,els.indexOf(el));io.unobserve(el)}}),{threshold:[.5]});els.forEach(el=>io.observe(el))}else els.slice(0,3).forEach((el,index)=>emit(el,index))})();document.addEventListener('submit',e=>{const f=e.target.closest('[data-search]');if(!f)return;e.preventDefault();const q=f.querySelector('input')?.value.trim();if(q)location.href='/search?q='+encodeURIComponent(q)})})();</script>`;
const nav=()=>`<div class="notice"><div class="wrap"><span>كوبونات نون للسعودية والإمارات</span><span>موقع مستقل غير تابع لـ Noon</span></div></div><header class="head"><div class="wrap nav"><a class="brand" href="/"><span class="mark" aria-hidden="true">%</span><span>كوبونات نون</span></a><div class="topMarkets" aria-label="اختيار السوق"><a href="/saudi">🇸🇦 السعودية</a><a href="/uae">🇦🇪 الإمارات</a></div><div class="links"><a href="/coupons">الكوبونات</a><a href="/categories">الأقسام</a><a href="/blog">المقالات</a><a href="/shopping-world">دليل التسوق</a></div><a class="btn primary" href="/search">بحث</a></div></header>`;
const foot=()=>`<footer class="footer"><div class="wrap foot"><div><div class="brand"><span class="mark" aria-hidden="true">%</span><span>كوبونات نون</span></div><p>منصة مستقلة لتنظيم أكواد نون وأدلة التوفير في السعودية والإمارات. لا نعرض نسبة خصم أو أهلية غير موثقة.</p></div><div><b>الدول</b><p><a href="/saudi">السعودية</a></p><p><a href="/uae">الإمارات</a></p><p><a href="/countries">كل الدول</a></p></div><div><b>استكشف</b><p><a href="/blog">الأدلة</a></p><p><a href="/saudi/categories">أقسام السعودية</a></p><p><a href="/uae/categories">أقسام الإمارات</a></p></div><div><b>الثقة</b><p><a href="/coupon-verification">منهجية التحقق</a></p><p><a href="/editorial-policy">السياسة التحريرية</a></p><p><a href="/authors/editorial-team">فريق التحرير</a></p><p><a href="/research">البيانات والمنهجية</a></p><p><a href="/glossary">قاموس المصطلحات</a></p><p><a href="/about">من نحن</a></p></div></div></footer>`;
function page(title,desc,body,path='/',schema){const canonical=ORIGIN+path;const schemas=[{'@context':'https://schema.org','@graph':[{'@type':'Organization','@id':ORIGIN+'/#organization',name:'كوبونات نون',url:ORIGIN+'/'},{'@type':'WebSite','@id':ORIGIN+'/#website',name:'كوبونات نون',url:ORIGIN+'/',inLanguage:'ar',publisher:{'@id':ORIGIN+'/#organization'},potentialAction:{'@type':'SearchAction',target:{'@type':'EntryPoint',urlTemplate:ORIGIN+'/search?q={search_term_string}'},'query-input':'required name=search_term_string'}},{'@type':'WebPage','@id':canonical+'#webpage',name:title,description:desc,url:canonical,inLanguage:'ar',isPartOf:{'@id':ORIGIN+'/#website'},publisher:{'@id':ORIGIN+'/#organization'}}]},...(schema?[schema]:[])];return `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title><meta name="description" content="${desc}"><meta name="robots" content="${path==='/search'?'noindex,follow':'index,follow,max-image-preview:large'}"><link rel="canonical" href="${canonical}"><meta property="og:type" content="website"><meta property="og:title" content="${title}"><meta property="og:description" content="${desc}"><meta property="og:url" content="${canonical}"><style>${css}${path==='/search'?searchStyle:''}</style><script type="application/ld+json">${JSON.stringify(schemas)}</script></head><body>${nav()}<main>${body}</main>${foot()}${js}</body></html>`}
function card(code,i){const market=i%2===0?'SA':'AE',m=market==='SA'?'🇸🇦 السعودية':'🇦🇪 الإمارات';return `<article class="coupon" data-coupon-view="${code}" data-market="${market}" data-placement="home_coupon_grid"><div class="couponMain"><div class="meta"><span class="badge">${m}</span><span class="couponStatus">ضمن القائمة الحالية</span></div><h3>كود نون ${code}</h3><p>انسخ الكود وجرّبه على سلتك. الأهلية وقيمة الخصم تظهر من نون وقت التطبيق.</p></div><div class="couponFooter"><div class="code">${code}</div><button class="copy" data-copy="${code}" data-market="${market}" data-placement="home_coupon_grid">نسخ الكود</button><a href="/coupon/${code.toLowerCase()}" class="btn">التفاصيل</a><a href="${market==='AE'?'https://www.noon.com/uae-ar/':'https://www.noon.com/saudi-ar/'}" class="btn" target="_blank" rel="sponsored noopener noreferrer" data-market="${market}" data-shop-placement="home_coupon_grid">افتح نون ${market==='AE'?'الإمارات':'السعودية'}</a></div></article>`}
function premiumHome(){
  const all=CODES.map(card).join('');
  const intentRows=Object.entries(intentPages).slice(0,5);
  const leadIntent=intentRows[0]?`<a class="editorialLead" href="${intentRows[0][0]}"><small>دليل مختار</small><h3>${intentRows[0][1].h1}</h3><p class="muted">${intentRows[0][1].intro}</p><b>اقرأ الدليل ←</b></a>`:'';
  const moreIntents=intentRows.slice(1).map(([p,x])=>`<a class="editorialItem" href="${p}"><small>دليل شراء</small><h3>${x.h1}</h3><span class="muted">اقرأ المزيد ←</span></a>`).join('');
  const today=new Intl.DateTimeFormat('ar-EG',{dateStyle:'long',timeZone:'Africa/Cairo'}).format(new Date());
  const lastOwnerListReview=new Intl.DateTimeFormat('ar-EG',{dateStyle:'long',timeZone:'Africa/Cairo'}).format(new Date(COUPON_REGISTRY_INFO.catalogUpdatedAt));
  const faq=[
    ['كيف أختار كود نون المناسب؟','ابدأ بالدولة الصحيحة ثم جرّب الكود على نفس السلة. نتيجة نون وقت التطبيق هي المرجع النهائي.'],
    ['هل الأكواد للسعودية والإمارات؟','نعم، الموقع يركز حاليًا على السعودية والإمارات، ولكل سوق صفحات وأقسام مستقلة.'],
    ['لماذا لا تعرضون نسبة خصم ثابتة؟','لأننا لا ننسب نسبة أو حدًا أقصى لأي كود من دون بيانات موثقة.'],
    ['هل الموقع تابع لنون؟','لا، الموقع مستقل ويقدم تنظيمًا للكوبونات وأدلة استخدام وشراء.']
  ];
  const faqSchema={'@context':'https://schema.org','@type':'FAQPage',mainEntity:faq.map(x=>({'@type':'Question',name:x[0],acceptedAnswer:{'@type':'Answer',text:x[1]}}))};
  return page(
    'كوبونات نون السعودية والإمارات | أكواد نون الحالية',
    'اعثر على أكواد نون الحالية للسعودية والإمارات، ابحث بالكود أو القسم، وانسخ الكود مباشرة ثم تحقق من النتيجة داخل السلة.',
    `<section class="homeHero"><div class="wrap homeHeroGrid"><div><div class="homeKicker">أكواد نون الحالية · السعودية والإمارات</div><h1>ابحث، انسخ، وجرّب <em>كود نون</em> قبل الدفع</h1><p>كل الأكواد المتاحة في مكان واحد، مع صفحات منفصلة لكل سوق وأدلة تساعدك تختار المنتج وتختبر الكود بدون ادعاءات خصم غير موثقة.</p><div class="searchWrap"><form class="couponSearch" data-search><input data-search-input name="q" autocomplete="off" aria-label="ابحث عن كود أو قسم" placeholder="ابحث عن كود مثل NOV170 أو قسم مثل الإلكترونيات"><button>بحث</button></form><div class="searchSuggest" data-suggestions role="listbox" aria-label="اقتراحات البحث"></div></div><div class="popularSearches"><span>الأكثر بحثًا:</span><a href="/saudi-arabia/noon-coupon-code">كود نون السعودية</a><a href="/guide/noon-coupon-eligibility">شروط الكوبون</a><a href="/saudi/category/mobiles">الجوالات</a><a href="/saudi/category/laptops">الكمبيوتر واللابتوب</a><a href="/guide/how-to-use-noon-coupon">طريقة استخدام الكود</a><a href="/uae/category/beauty">الجمال</a></div></div><aside class="quickCoupon"><div class="quickCouponTop"><span>كود سريع للتجربة</span><span>تاريخ عرض الصفحة: ${today}</span></div><h2>ابدأ بـ NOV170</h2><p>لو لم ينطبق على سلتك، ارجع إلى قائمة الأكواد وجرب كودًا آخر بدون تغيير المنتجات.</p><div class="quickCode"><strong>NOV170</strong><button data-copy="NOV170" data-market="SA" data-placement="home_quick_coupon">نسخ الكود</button></div><p class="couponReviewNote">آخر اعتماد لقائمة الأكواد من مالك الموقع: ${lastOwnerListReview}. تاريخ عرض اليوم لا يعني أن كل كود جُرّب في سلة نون اليوم؛ تأكد من السعر النهائي والأهلية قبل الطلب.</p><div class="row"><a class="btn" href="/coupon/nov170">شروط وطريقة التجربة</a><a class="btn" href="/coupons">كل الأكواد</a><a class="btn primary" href="https://www.noon.com/saudi-ar/" target="_blank" rel="sponsored noopener noreferrer" data-market="SA" data-shop-placement="home_quick_coupon">افتح نون السعودية</a></div></aside></div></section>
    <div class="summaryBar"><div class="wrap"><div class="summaryItem"><span class="summaryIcon">🎟️</span><div><b>${CODES.length} أكواد</b><small>ضمن القائمة المعتمدة</small></div></div><div class="summaryItem"><span class="summaryIcon">🌍</span><div><b>سوقان</b><small>السعودية والإمارات</small></div></div><div class="summaryItem"><span class="summaryIcon">🧭</span><div><b>أقسام منفصلة</b><small>لكل دولة وروابطها</small></div></div><div class="summaryItem"><span class="summaryIcon">🛡️</span><div><b>بدون مبالغة</b><small>السلة هي المرجع النهائي</small></div></div></div></div>
    <section id="all-codes" class="section"><div class="wrap"><div class="sectionTitle"><div><div class="sectionLabel">أكواد نون الحالية</div><h2>اختر كودًا وانسخه مباشرة</h2><p>جميع الأكواد المعتمدة (${CODES.length}) ظاهرة بدون إخفاء. لا نعرض نسبة خصم إلا عندما تكون موثقة.</p></div><a class="btn" href="/coupons">عرض صفحة الكوبونات</a></div><div class="couponGrid">${all}</div></div></section>
    <section class="section alt"><div class="wrap"><div class="sectionTitle"><div><div class="sectionLabel">اختر بلدك</div><h2>كوبونات نون حسب الدولة</h2><p>استخدم صفحة السوق الصحيحة قبل تجربة الكود.</p></div></div><div class="countryGrid"><a class="country" href="/saudi"><div style="font-size:35px">🇸🇦</div><div><strong>نون السعودية</strong><p class="muted">الأكواد، الأقسام، وأدلة الشراء للسوق السعودي.</p></div><span class="btn">فتح السعودية</span></a><a class="country" href="/uae"><div style="font-size:35px">🇦🇪</div><div><strong>نون الإمارات</strong><p class="muted">الأكواد، الأقسام، وأدلة الشراء للسوق الإماراتي.</p></div><span class="btn">فتح الإمارات</span></a></div></div></section>
    <section class="section"><div class="wrap"><div class="sectionTitle"><div><div class="sectionLabel">طريقة الاستخدام</div><h2>استخدم كود نون في 4 خطوات</h2></div><a href="/guide/how-to-use-noon-coupon">الدليل الكامل ←</a></div><div class="howSteps"><div class="howStep"><h3>اختر الكود</h3><p>اختر الكود من صفحة بلدك أو من القائمة الحالية.</p></div><div class="howStep"><h3>انسخه</h3><p>اضغط «نسخ الكود» بدون إعادة كتابته يدويًا.</p></div><div class="howStep"><h3>طبّقه في السلة</h3><p>أدخل الكود في خانة القسيمة داخل نون.</p></div><div class="howStep"><h3>راجع الإجمالي</h3><p>تأكد من قيمة الخصم والأهلية قبل إتمام الدفع.</p></div></div></div></section>
    <section class="section alt"><div class="wrap"><div class="sectionTitle"><div><div class="sectionLabel">تسوق حسب القسم</div><h2>الأقسام الأكثر فائدة قبل تجربة الكود</h2><p>كل قسم له نسخة مستقلة للسعودية والإمارات.</p></div><div class="row"><a href="/saudi/categories">كل أقسام السعودية</a><a href="/uae/categories">كل أقسام الإمارات</a></div></div><div class="marketCats"><article class="marketCat"><span class="marketCatIcon">📱</span><h3>الجوالات</h3><div class="marketCatLinks"><a href="/saudi/category/mobiles">🇸🇦</a><a href="/uae/category/mobiles">🇦🇪</a></div></article><article class="marketCat"><span class="marketCatIcon">💻</span><h3>الإلكترونيات</h3><div class="marketCatLinks"><a href="/saudi/category/electronics">🇸🇦</a><a href="/uae/category/electronics">🇦🇪</a></div></article><article class="marketCat"><span class="marketCatIcon">💄</span><h3>الجمال</h3><div class="marketCatLinks"><a href="/saudi/category/beauty">🇸🇦</a><a href="/uae/category/beauty">🇦🇪</a></div></article><article class="marketCat"><span class="marketCatIcon">🏠</span><h3>البيت والمطبخ</h3><div class="marketCatLinks"><a href="/saudi/category/home-kitchen">🇸🇦</a><a href="/uae/category/home-kitchen">🇦🇪</a></div></article><article class="marketCat"><span class="marketCatIcon">🎮</span><h3>الألعاب</h3><div class="marketCatLinks"><a href="/saudi/category/gaming">🇸🇦</a><a href="/uae/category/gaming">🇦🇪</a></div></article><article class="marketCat"><span class="marketCatIcon">👟</span><h3>الأحذية والحقائب</h3><div class="marketCatLinks"><a href="/saudi/category/shoes">🇸🇦</a><a href="/uae/category/bags">🇦🇪</a></div></article></div></div></section>
    <section class="section"><div class="wrap"><div class="sectionTitle"><div><div class="sectionLabel">محتوى مفيد</div><h2>أدلة يقرأها المتسوق قبل الدفع</h2><p>بدل حشو الصفحة بروابط متشابهة، اخترنا مسارات واضحة حسب الحاجة.</p></div><a href="/blog">كل المقالات ←</a></div><div class="editorialGrid"><div>${leadIntent}</div><div class="editorialList">${moreIntents}</div></div></div></section>
    <section class="section alt"><div class="wrap"><div class="trustBand"><div><h2>كيف نتعامل مع الأكواد؟</h2><p>نفرّق بين وجود الكود في القائمة وبين ادعاء نسبة خصم أو أهلية. لا نضيف أرقامًا غير موثقة لمجرد تحسين شكل العرض.</p></div><div class="trustPoint"><b>منهجية واضحة</b><span><a href="/coupon-verification">راجع طريقة التحقق من الكوبونات</a></span></div><div class="trustPoint"><b>تحرير مستقل</b><span><a href="/editorial-policy">اقرأ السياسة التحريرية</a></span></div><div class="trustPoint"><b>فريق التحرير</b><span><a href="/authors/editorial-team">من يراجع المحتوى؟</a></span></div></div></div></section>
    <section class="section"><div class="wrap"><div class="sectionTitle"><div><div class="sectionLabel">أسئلة شائعة</div><h2>قبل أن تستخدم الكود</h2></div><a href="/faq">كل الأسئلة ←</a></div><div class="faq">${faq.map(x=>`<details><summary>${x[0]}</summary><p>${x[1]}</p></details>`).join('')}</div></div></section>`,
    '/',
    faqSchema
  )
}
function modernSearchPage(url){
  const query=(url.searchParams.get('q')||'').trim().slice(0,100);
  const raw=query.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
  const norm=s=>String(s||'').toLowerCase().replace(/[ـ\u064b-\u065f]/g,'').replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/\s+/g,' ').trim();
  const q=norm(query).replace(/[٠-٩]/g,d=>d.charCodeAt(0)-1632).replace(/nov[ -]+(?=[0-9])/g,'nov');
  const synonyms={
    'الجوالات':'جوال','الجوال':'جوال','الموبايلات':'موبايل','الهواتف':'هاتف','الامارات':'امارات','السعوديه':'سعوديه',
    'اكواد':'كود','الاكواد':'كود','كوبونات':'كوبون','الكوبونات':'كوبون'
  };
  const terms=q.split(' ').map(t=>Object.hasOwn(synonyms,t)?synonyms[t]:t);
  const pool=[
    ...SEARCH_SUGGESTIONS,
    {label:'حاسبة التوفير على نون',hint:'دليل',url:'/shopping-world',desc:'حساب فرق السعر قبل الكوبون وبعده مع الشحن والرسوم',keywords:'حساب الخصم savings calculator'},
    {label:'الأسئلة الشائعة عن أكواد نون',hint:'دليل',url:'/faq',keywords:'مساعدة help'}, 
    {label:'دليل التوفير في السعودية',hint:'دليل',url:'/guide/saudi-noon-saving-guide'},
    {label:'دليل التوفير في الإمارات',hint:'دليل',url:'/guide/uae-noon-saving-guide'},
    ...PUBLIC_CATEGORIES.flatMap(([slug,name,desc])=>['saudi','uae'].map(m=>({
      label:name+' · '+(m==='saudi'?'السعودية':'الإمارات'),hint:'قسم',url:'/'+m+'/category/'+slug,desc
    }))),
    ...Object.entries(BRANDS).filter(([slug,b])=>/^[a-z0-9-]+$/.test(slug)&&b?.label)
      .flatMap(([slug,b])=>['saudi','uae'].map(m=>({
        label:b.label+' · '+(m==='saudi'?'السعودية':'الإمارات'),hint:'ماركة',
        url:'/'+m+'/brand/'+slug,keywords:[b.short,...(b.aliases||[])].join(' '),
        desc:'دليل منتجات '+b.label+' على نون ومراجعة السعر والضمان قبل الشراء.'
      }))),
    ...Object.entries(intentPages).map(([url,x])=>({label:x.h1,hint:'دليل',url,desc:x.intro})),
    {label:'السعودية',hint:'سوق',url:'/saudi',desc:'كوبونات وأقسام نون السعودية'},
    {label:'الإمارات',hint:'سوق',url:'/uae',desc:'كوبونات وأقسام نون الإمارات'},
    {label:'مدونة كوبونات نون',hint:'مقالات',url:'/blog',desc:'أحدث الأدلة والمقالات'}
  ];
  const seen=new Set(),matches=[];
  for(let x of pool){
    if(seen.has(x.url))continue;
    const code=x.url.startsWith('/coupon/')?x.url.slice(8).toUpperCase():'';
    if(CODES.includes(code)){
      const market=HOMEPAGE_COUPONS_BY_MARKET.SA.includes(code)?'SA':'AE';
      x={...x,code,market,desc:market==='SA'?'جرّبه في سلة نون السعودية وراجع الإجمالي بالريال.':'جرّبه في سلة نون الإمارات وراجع الإجمالي بالدرهم.'};
    }
    const aliases=[
      x.hint==='كوبون'?'كود خصم كوبون نون noon promo code coupon discount':'',
      x.hint==='قسم'||x.hint==='ماركة'?'نون noon':'',
      x.url.endsWith('/mobiles')?'الموبايلات الجوالات الهاتف الهواتف تلفون تليفون phones smartphones':'',
      x.url.endsWith('/laptops')?'الكمبيوتر اللابتوب الحاسوب laptop computers':'',
      x.url.endsWith('/tv')?'شاشات تلفزيون televisions':''
    ];
    const words=norm([...aliases,x.keywords,x.label,x.hint,x.desc,x.url.replaceAll('-',' '),x.url.includes('/uae')||x.label.includes('الإمارات')?'uae':x.label.includes('السعودية')?'saudi ksa':''].join(' '));
    if(q&&terms.every(t=>words.includes(t))){seen.add(x.url);matches.push(x)}}
  const pages=Math.max(1,Math.ceil(matches.length/30));
  const current=Math.min(pages,Math.max(1,parseInt(url.searchParams.get('page'),10)||1));
  const link=n=>'/search?q='+encodeURIComponent(query)+'&amp;page='+n;
  const pager=pages===1?'':`<nav class="pager" aria-label="صفحات نتائج البحث">${current>1?'<a rel="prev" href="'+link(current-1)+'">السابق</a>':''}<span>صفحة ${current} من ${pages}</span>${current<pages?'<a rel="next" href="'+link(current+1)+'">التالي</a>':''}</nav>`;
  const grouped={كوبونات:[],أقسام:[],ماركات:[],أدلة:[],أخرى:[]};
  for(const x of matches.slice((current-1)*30,current*30)){const g=x.hint==='كوبون'?'كوبونات':x.hint==='قسم'?'أقسام':x.hint==='ماركة'?'ماركات':x.hint==='دليل'||x.hint==='مقالات'?'أدلة':'أخرى';grouped[g].push(x)}
  const groups=Object.entries(grouped).filter(([,rows])=>rows.length).map(([name,rows])=>`<section class="resultGroup"><h2>${name}</h2><div class="resultGrid">${rows.map(x=>`${x.code?'<div class="resultWithCopy">':''}<a class="resultCard" href="${x.url}"><span class="resultType">${x.hint}</span><h3>${x.label}</h3><p>${x.desc||'افتح الصفحة للوصول إلى التفاصيل.'}</p></a>${x.code?`<button type="button" class="copyResult" data-copy="${x.code}" data-market="${x.market}" data-placement="search" aria-live="polite">نسخ الكود ${x.code}</button></div>`:''}`).join('')}</div></section>`).join('');
  const empty=`<div class="noResults"><strong>${raw?'لا توجد نتيجة مطابقة لـ «'+raw+'»':'عمليات بحث شائعة'}</strong><p class="muted">جرّب اسم كود، قسم، أو دولة.</p><div class="popularSearches"><a href="/coupon/nov170">NOV170 · السعودية</a><a href="/coupon/nov188">NOV188 · الإمارات</a><a href="/saudi/category/mobiles">الجوالات</a><a href="/saudi/category/computers">الكمبيوتر واللابتوب</a><a href="/guide/how-to-use-noon-coupon">طريقة استخدام الكود</a><a href="/uae/category/beauty">الجمال</a></div></div>`;
  return page(
    'البحث | كوبونات نون',
    'ابحث في أكواد نون والأقسام والأدلة للسعودية والإمارات.',
    `<section class="pageHero"><div class="wrap"><h1>${raw?'نتائج البحث عن «'+raw+'»':'ابحث في كوبونات نون'}</h1></div></section><section class="searchResults"><div class="wrap"><div class="searchTop"><div class="searchWrap"><form class="couponSearch" action="/search" method="get" role="search"><input type="search" dir="auto" list="queries" maxlength="100" name="q" autocomplete="off" value="${raw}" aria-label="ابحث عن كود أو قسم" placeholder="مثال: NOV170 أو الجوالات"><button>بحث</button></form><datalist id="queries">${[...CODES,"السعودية","الإمارات","الجوالات","آيفون","سامسونج","اللابتوب","العطور","طريقة استخدام كود نون"].map(t=>`<option value="${t}"></option>`).join("")}</datalist></div><div class="resultSummary">${raw?'عدد النتائج '+matches.length:'ابحث باسم البلد أو الماركة أو الكود'}</div></div>${raw?(groups||empty):empty}${pager}</div></section>`,
    '/search'
  );
}

const GLOSSARY_TERMS=[
  ['كود خصم','Discount code','رمز نصي يمكن إدخاله في خانة القسيمة داخل المتجر. وجود الكود في الموقع يعني أنه ضمن قائمة الأكواد المعتمدة لدينا للتجربة، وليس ضمانًا لقبوله على كل حساب أو سلة.'],
  ['كوبون','Coupon','تعبير شائع عن رمز أو عرض ترويجي. في هذا الموقع نستخدمه غالبًا للدلالة على كود يمكن نسخه وتجربته داخل سلة نون.'],
  ['Promo Code','Promo code','المقابل الإنجليزي الشائع لكود الخصم. يجب التحقق من الأهلية والنتيجة النهائية داخل المتجر.'],
  ['Voucher Code','Voucher code','مصطلح قريب من Promo Code ويشير عادةً إلى رمز قسيمة يُطبّق أثناء إتمام الطلب.'],
  ['كاش باك','Cashback','استرداد جزء من قيمة الشراء بعد العملية وفق شروط الجهة المقدمة. لا نخلطه مع الخصم الفوري داخل السلة.'],
  ['شحن مجاني','Free shipping','إعفاء من رسوم الشحن وفق شروط المتجر والسلة والموقع. لا ننسبه لأي كود بدون دليل موثوق.'],
  ['الأهلية','Eligibility','مدى انطباق العرض على الحساب أو المنتج أو البائع أو وسيلة الدفع أو السوق وقت الطلب.'],
  ['السعر النهائي','Final price','إجمالي الطلب بعد تطبيق الخصومات ورسوم الشحن وأي تكاليف ظاهرة. هو المرجع العملي عند مقارنة الأكواد.'],
  ['الطلب الأول','First order','طلب قد يخضع لشروط خاصة بالعملاء الجدد. لا نفترض أن كل كود متاح تلقائيًا للحساب الجديد.'],
  ['السوق','Market','نسخة المتجر الخاصة بدولة معينة. نفصل السعودية عن الإمارات لأن العملة والشروط والأهلية قد تختلف.'],
  ['البائع','Seller','الجهة التي تبيع المنتج داخل المنصة. اختلاف البائع قد يغيّر الشحن أو الضمان أو أهلية العرض.'],
  ['التحقق داخل السلة','Cart verification','تجربة الكود على نفس المنتجات ثم مراجعة الإجمالي النهائي قبل الدفع دون تغيير مكونات السلة أثناء المقارنة.']
];

function glossaryPage(){
  const terms=GLOSSARY_TERMS.map(([name,en,desc])=>`<article class="termCard"><span class="termEn">${en}</span><h2>${name}</h2><p class="muted">${desc}</p></article>`).join('');
  const schema={'@context':'https://schema.org','@graph':[
    {'@type':'DefinedTermSet','@id':ORIGIN+'/glossary#terms',name:'قاموس مصطلحات الكوبونات والتسوق',url:ORIGIN+'/glossary',inLanguage:'ar',hasDefinedTerm:GLOSSARY_TERMS.map(([name,en,desc])=>({'@type':'DefinedTerm','@id':ORIGIN+'/glossary#'+encodeURIComponent(en.toLowerCase().replace(/\s+/g,'-')),name,alternateName:en,description:desc,inDefinedTermSet:{'@id':ORIGIN+'/glossary#terms'}}))}
  ]};
  return page('قاموس مصطلحات الكوبونات والتسوق | كوبونات نون','تعريفات واضحة لمصطلحات كود الخصم والكوبون وPromo Code والكاش باك والشحن المجاني والأهلية والسعر النهائي.',
    `<section class="pageHero"><div class="wrap"><span class="eyebrow">Entity Glossary</span><h1>قاموس مصطلحات الكوبونات والتسوق</h1><p class="muted">تعريفات قصيرة وواضحة تساعد القارئ ومحركات البحث ومحركات الإجابة على فهم المصطلحات بنفس المعنى المستخدم في الموقع.</p></div></section><section class="section"><div class="wrap glossaryGrid">${terms}</div></section><section class="section alt"><div class="wrap"><div class="researchNote"><strong>قاعدة الموقع:</strong> لا نعتبر وجود الكود دليلاً على نسبة خصم ثابتة أو أهلية مضمونة. النتيجة الظاهرة داخل سلة نون هي المرجع العملي النهائي.</div></div></section>`,
    '/glossary',schema);
}

function researchData(){
  return {
    name:'Noon Deals Now coupon dataset and editorial methodology',
    canonical:ORIGIN+'/research',
    version:RESEARCH_DATA_VERSION,
    updatedAt:RESEARCH_UPDATED_AT,
    markets:[{code:'SA',name:'Saudi Arabia'},{code:'AE',name:'United Arab Emirates'}],
    approvedCouponCodes:[...CODES],
    approvedCouponCount:CODES.length,
    marketCount:2,
    evidencePolicy:{
      couponPresence:'A code may be listed for testing when it is in the owner-approved allowlist.',
      discountClaims:'No fixed percentage, cap, expiry date, eligibility, or guaranteed validity is stated without reliable supporting evidence.',
      finalReference:'The Noon cart/checkout result is the final practical reference for eligibility and savings.'
    },
    qualityPolicy:{minimumArticleQualityScore:95,duplicatePrevention:true,marketLock:true,couponAllowlist:true},
    keyResources:{
      couponVerification:ORIGIN+'/coupon-verification',
      editorialPolicy:ORIGIN+'/editorial-policy',
      glossary:ORIGIN+'/glossary',
      researchJson:ORIGIN+'/research.json',
      sitemap:ORIGIN+'/sitemap.xml',
      englishSitemap:ORIGIN+'/sitemap-en-articles.xml',
      englishRss:ORIGIN+'/feed-en.xml',
      llms:ORIGIN+'/llms.txt'
    }
  };
}

function researchPage(){
  const data=researchData();
  const updated=new Intl.DateTimeFormat('ar-EG',{day:'numeric',month:'long',year:'numeric',timeZone:'Africa/Cairo'}).format(new Date(data.updatedAt+'T12:00:00Z'));
  const codeRows=CODES.map(c=>`<tr><td><a href="/coupon/${c.toLowerCase()}"><strong>${c}</strong></a></td><td>ضمن قائمة الأكواد المعتمدة للتجربة</td><td>السعودية والإمارات — تحقق من السلة</td></tr>`).join('');
  const md=`Noon Deals Now. "Coupon dataset and editorial methodology." Updated ${data.updatedAt}. ${ORIGIN}/research`;
  const html=`<cite><a href="${ORIGIN}/research">Noon Deals Now — Coupon dataset and editorial methodology</a></cite>`;
  const apa=`Noon Deals Now. (${data.updatedAt.slice(0,4)}). Coupon dataset and editorial methodology. ${ORIGIN}/research`;
  const faq=[
    ['هل عدد الأكواد هنا يعني أنها مضمونة لكل مستخدم؟','لا. القائمة تحدد الأكواد المسموح للموقع بعرضها وتجربتها، بينما الأهلية والخصم الفعلي يحددهما المتجر وقت الطلب.'],
    ['هل تنشر الصفحة نسب خصم أو تواريخ انتهاء افتراضية؟','لا. لا ننشر نسبة أو حدًا أقصى أو تاريخ انتهاء كحقيقة إلا عند وجود دليل موثوق.'],
    ['كيف يتم الفصل بين السعودية والإمارات؟','تعامل الصفحات مع كل سوق على حدة لأن العملة والأهلية والبائعين والشروط قد تختلف بين الدولتين.']
  ];
  const schema={'@context':'https://schema.org','@graph':[
    {'@type':'Dataset','@id':ORIGIN+'/research#dataset',name:'Noon Deals Now coupon dataset and methodology',url:ORIGIN+'/research',description:'Owner-approved Noon coupon code dataset for Saudi Arabia and the UAE with evidence-first editorial rules.',creator:{'@id':ORIGIN+'/#organization'},dateModified:data.updatedAt,version:data.version,inLanguage:['ar','en'],spatialCoverage:['Saudi Arabia','United Arab Emirates'],variableMeasured:[{'@type':'PropertyValue',name:'Approved coupon codes',value:String(data.approvedCouponCount)},{'@type':'PropertyValue',name:'Supported markets',value:String(data.marketCount)},{'@type':'PropertyValue',name:'Minimum article quality score',value:'95'}],measurementTechnique:'Owner allowlist + cart verification guidance + editorial quality gates'},
    {'@type':'FAQPage','@id':ORIGIN+'/research#faq',mainEntity:faq.map(([q,a])=>({'@type':'Question',name:q,acceptedAnswer:{'@type':'Answer',text:a}}))}
  ]};
  return page('بيانات ومنهجية كوبونات نون | Research','صفحة مرجعية قابلة للاقتباس تشرح نطاق بيانات الموقع، الأكواد المعتمدة، الأسواق، وسياسة التحقق من الادعاءات.',
    `<section class="pageHero"><div class="wrap"><span class="eyebrow">Research & Methodology</span><h1>بيانات ومنهجية كوبونات نون</h1><p class="muted">مرجع شفاف لما يعرضه الموقع وما لا يدّعيه، مع بيانات قابلة للاقتباس مبنية على حقائق داخلية موثقة فقط.</p><p class="muted">آخر تحديث: ${updated}</p></div></section>
    <section class="section"><div class="wrap"><div class="knowledgeGrid"><div class="knowledgeCard"><div class="knowledgeStat">${CODES.length}</div><strong>أكواد معتمدة فقط</strong><p class="muted">لا يسمح النظام بعرض كود خارج الـallowlist.</p></div><div class="knowledgeCard"><div class="knowledgeStat">2</div><strong>أسواق حية</strong><p class="muted">السعودية والإمارات، مع فصل الصفحات والسياق بينهما.</p></div><div class="knowledgeCard"><div class="knowledgeStat">95+</div><strong>بوابة جودة المقال</strong><p class="muted">الحد الأدنى المستهدف قبل نشر المحتوى الجديد.</p></div></div></div></section>
    <section class="section alt"><div class="wrap"><div class="sectionTitle"><div><span class="eyebrow">Dataset</span><h2>قائمة الأكواد التي يسمح الموقع بعرضها</h2><p>وجود الكود في القائمة لا يعني ضمان نسبة خصم أو أهلية ثابتة.</p></div></div><table class="knowledgeTable"><thead><tr><th>الكود</th><th>الحالة داخل الموقع</th><th>طريقة التحقق</th></tr></thead><tbody>${codeRows}</tbody></table></div></section>
    <section class="section"><div class="wrap"><h2>قواعد الأدلة والادعاءات</h2><ol class="list"><li>لا ننشر نسبة خصم أو حدًا أقصى كحقيقة من دون مصدر موثوق.</li><li>لا نضع تاريخ انتهاء افتراضي لمجرد تحسين الـSchema.</li><li>لا نصف كودًا بأنه مضمون لكل حساب أو سلة.</li><li>نعتبر نتيجة سلة نون المرجع العملي النهائي للأهلية والخصم.</li><li>نمنع الأكواد غير الموجودة في القائمة المعتمدة من الظهور في الصفحات والمقالات.</li></ol><div class="row"><a class="btn" href="/coupon-verification">منهجية التحقق</a><a class="btn" href="/editorial-policy">السياسة التحريرية</a><a class="btn" href="/glossary">قاموس المصطلحات</a><a class="btn" href="/research.json" type="application/json">JSON dataset</a></div></div></section>
    <section class="section alt"><div class="wrap"><h2>استشهد بنا</h2><p class="muted">صيغ جاهزة لذكر صفحة المنهجية بدون اختراع أرقام أو نتائج غير منشورة.</p><div class="citeBox"><div class="citeRow"><strong>Markdown</strong><code>${md}</code><button class="btn" data-copy-text="${md}">نسخ</button></div><div class="citeRow"><strong>HTML</strong><code>${html.replace(/</g,'&lt;').replace(/>/g,'&gt;')}</code><button class="btn" data-copy-text="${html.replace(/"/g,'&quot;')}">نسخ</button></div><div class="citeRow"><strong>APA</strong><code>${apa}</code><button class="btn" data-copy-text="${apa}">نسخ</button></div></div></div></section>
    <section class="section"><div class="wrap faq"><h2>أسئلة عن المنهجية</h2>${faq.map(([q,a])=>`<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</div></section>`,
    '/research',schema);
}


function countriesPage(){
  const schema={'@context':'https://schema.org','@graph':[
    {'@type':'CollectionPage','@id':ORIGIN+'/countries#page',url:ORIGIN+'/countries',name:'دول نون المتاحة في كوبونات نون',description:'بوابة السعودية والإمارات داخل موقع كوبونات نون.',inLanguage:'ar',isPartOf:{'@id':ORIGIN+'/#website'},mainEntity:{'@id':ORIGIN+'/countries#list'}},
    {'@type':'ItemList','@id':ORIGIN+'/countries#list',name:'أسواق نون المتاحة',numberOfItems:2,itemListElement:[
      {'@type':'ListItem',position:1,name:'نون السعودية',url:ORIGIN+'/saudi'},
      {'@type':'ListItem',position:2,name:'نون الإمارات',url:ORIGIN+'/uae'}
    ]},
    {'@type':'BreadcrumbList',itemListElement:[
      {'@type':'ListItem',position:1,name:'الرئيسية',item:ORIGIN+'/'},
      {'@type':'ListItem',position:2,name:'الدول',item:ORIGIN+'/countries'}
    ]}
  ]};
  return page(
    'دول نون المتاحة | السعودية والإمارات',
    'اختر سوق نون الصحيح في السعودية أو الإمارات للوصول إلى الكوبونات والأقسام والأدلة الخاصة بكل دولة.',
    `<section class="pageHero"><div class="wrap"><span class="eyebrow">اختر السوق</span><h1>نون السعودية والإمارات</h1><p class="muted">نفصل السوقين لأن العملة والأهلية والشحن والبائعين وشروط العروض قد تختلف. اختَر الدولة أولًا ثم انتقل إلى الكوبون أو القسم.</p></div></section>
    <section class="section"><div class="wrap countryGrid">
      <article class="country"><div style="font-size:42px">🇸🇦</div><div><strong>نون السعودية</strong><p class="muted">صفحات كوبونات وأقسام وأدلة مخصصة للسوق السعودي.</p><div class="row"><a class="btn primary" href="/saudi">فتح السعودية</a><a class="btn" href="/saudi-arabia/noon-coupon-code">أكواد السعودية</a><a class="btn" href="/saudi/categories">الأقسام</a></div></div></article>
      <article class="country"><div style="font-size:42px">🇦🇪</div><div><strong>نون الإمارات</strong><p class="muted">صفحات كوبونات وأقسام وأدلة مخصصة للسوق الإماراتي.</p><div class="row"><a class="btn primary" href="/uae">فتح الإمارات</a><a class="btn" href="/uae/noon-coupon-code">أكواد الإمارات</a><a class="btn" href="/uae/categories">الأقسام</a></div></div></article>
    </div></section>
    <section class="section alt"><div class="wrap"><div class="researchNote"><strong>ليه بنفصل الدول؟</strong> لأن قبول نفس الكود أو أثره قد يختلف حسب السوق والحساب والسلة. لا ننقل نتيجة سوق إلى سوق آخر باعتبارها مؤكدة.</div><div class="row"><a class="btn" href="/coupon-verification">منهجية التحقق</a><a class="btn" href="/research">البيانات والمنهجية</a></div></div></section>`,
    '/countries',schema
  );
}

function faqPage(){const qa=[['كيف أستخدم كود نون؟','انسخ الكود، أضف المنتجات إلى السلة، أدخل الكود في خانة القسيمة، ثم تحقق من إجمالي الطلب قبل الدفع.'],['هل يمكن تجربة أكثر من كود؟','نعم، يمكنك تجربة الأكواد الحالية واحدًا بعد الآخر لمعرفة أيها ينطبق على سلتك.'],['هل نفس الكود يعمل في السعودية والإمارات؟','قد تختلف الأهلية بين السوقين، لذلك لكل دولة صفحة مستقلة، والسلة هي المرجع النهائي.'],['هل يوجد كود للطلب الأول؟','قد توجد حملات للعملاء الجدد، لكننا لا ننسب أهلية لأي كود بدون شروط مؤكدة. راجع شروط الطلب الأول في سلة نون قبل تأكيد الشراء.'],['ماذا أفعل إذا لم يعمل الكود؟','راجع الدولة والحساب والمنتجات وطريقة الدفع ثم جرّب كودًا آخر.'],['هل توجد نسبة خصم ثابتة؟','لا نعرض نسبة ثابتة إلا إذا كانت موثقة بشكل صريح.'],['هل نون مصر متاح هنا؟','الموقع يغطي حاليًا السعودية والإمارات فقط. لا توجد لدينا أكواد مخصصة لمصر.']];const schema={'@context':'https://schema.org','@type':'FAQPage',mainEntity:qa.map(x=>({'@type':'Question',name:x[0],acceptedAnswer:{'@type':'Answer',text:x[1]}}))};return page('الأسئلة الشائعة عن كوبونات نون','إجابات مباشرة عن استخدام أكواد نون في السعودية والإمارات، فشل الكود، الطلب الأول، والدولة الصحيحة.',`<section class="pageHero"><div class="wrap"><span class="eyebrow">الأسئلة الشائعة</span><h1>الأسئلة الشائعة عن كوبونات نون</h1><p class="muted">اختر السؤال لعرض الإجابة أو انتقل إلى دليل الاستخدام.</p></div></section><section class="section"><div class="wrap faq">${qa.map(x=>`<details><summary>${x[0]}</summary><p>${x[1]}</p></details>`).join('')}<h2>روابط المساعدة</h2><p><a class="btn" href="/guide/how-to-use-noon-coupon">طريقة الاستخدام</a> <a class="btn" href="/guide/coupon-not-working">حل مشاكل الكود</a> <a class="btn" href="/shopping-world#compare">حاسبة التوفير</a></p><p><a href="/saudi">أكواد السعودية</a> · <a href="/uae">أكواد الإمارات</a></p></div></section>`,'/faq',schema)}
function intentPage(path,data){const codes=CODES.map(c=>`<span class="mini">${c}</span>`).join('');return page(data.title,data.intro,`<section class="pageHero"><div class="wrap"><span class="eyebrow">دليل كوبونات نون</span><h1>${data.h1}</h1><p class="muted">${data.intro}</p></div></section><section class="section"><div class="wrap"><article class="article"><h2>ما الذي ننصح به؟</h2><ul class="list">${data.bullets.map(x=>`<li>${x}</li>`).join('')}</ul><h2>الأكواد الحالية المتاحة للتجربة</h2><div class="miniCodes">${codes}</div><div class="row"><a class="btn primary" href="/coupons">عرض كل الأكواد حسب الدولة</a><a class="btn" href="/saudi">السعودية</a><a class="btn" href="/uae">الإمارات</a></div><h2>مهم قبل الدفع</h2><p>لا تعتمد على اسم الصفحة أو وصف الكود وحده. نتيجة السلة هي المرجع النهائي لقيمة الخصم والأهلية.</p></article></div></section>`,path)}
function countryCompare(){return page('كود خصم نون السعودية والإمارات | مقارنة السوقين','صفحة تجمع السعودية والإمارات وتوضح لماذا يجب فصل شروط الكوبون بين السوقين مع عرض الأكواد الحالية.',`<section class="pageHero"><div class="wrap"><span class="eyebrow">السعودية والإمارات</span><h1>كوبونات نون السعودية والإمارات</h1><p class="muted">سوقان منفصلان، قائمة أكواد حالية واحدة، وشروط قد تختلف حسب الدولة والحساب.</p></div></section><section class="section"><div class="wrap countryGrid"><a class="country" href="/saudi"><div style="font-size:36px">🇸🇦</div><strong>السعودية</strong><p class="muted">${CODES.length} أكواد حالية وصفحة مخصصة للسوق السعودي.</p><span class="btn primary">فتح السعودية</span></a><a class="country" href="/uae"><div style="font-size:36px">🇦🇪</div><strong>الإمارات</strong><p class="muted">${CODES.length} أكواد حالية وصفحة مخصصة للسوق الإماراتي.</p><span class="btn primary">فتح الإمارات</span></a><div class="country"><h3>لماذا نفصل السوقين؟</h3><p class="muted">لأن العملة والأهلية وشروط الحملة والمنتجات المستثناة قد تختلف، لذلك لا نخلط نتائج دولة بأخرى.</p></div></div></section>`,'/noon-coupon-code-saudi-uae')}
async function extendedSitemap(request,env,ctx){const r=await base.fetch(request,env,ctx);const xml=await r.text();const extra=extraRoutes.map(p=>`<url><loc>${ORIGIN}${p}</loc><changefreq>weekly</changefreq><priority>.7</priority></url>`).join('');return new Response(xml.replace('</urlset>',extra+'</urlset>'),{status:r.status,headers:{'content-type':'application/xml; charset=utf-8','cache-control':'public, max-age=300'}})}
export default {async fetch(request,env,ctx){const url=new URL(request.url);const path=url.pathname.replace(/\/+$/,'')||'/';if(path==='/')return new Response(premiumHome(),{headers:{'content-type':'text/html; charset=utf-8','cache-control':'public, max-age=0, s-maxage=300'}});if(path==='/search')return new Response(modernSearchPage(url),{headers:{'content-type':'text/html; charset=utf-8','cache-control':'private, no-store','x-robots-tag':'noindex, follow'}});if(path==='/research.json')return new Response(JSON.stringify(researchData()),{headers:{'content-type':'application/json; charset=utf-8','cache-control':'public, max-age=60, s-maxage=300'}});if(path==='/research')return new Response(researchPage(),{headers:{'content-type':'text/html; charset=utf-8','cache-control':'public, max-age=0, s-maxage=300','link':'<'+ORIGIN+'/research.json>; rel="alternate"; type="application/json"','x-research-json':'v1'}});if(path==='/glossary')return new Response(glossaryPage(),{headers:{'content-type':'text/html; charset=utf-8','cache-control':'public, max-age=0, s-maxage=300'}});if(path==='/countries')return new Response(countriesPage(),{headers:{'content-type':'text/html; charset=utf-8','cache-control':'public, max-age=0, s-maxage=300'}});if(path==='/golden-keywords')return new Response(goldenKeywordsHub(ORIGIN),{headers:{'content-type':'text/html; charset=utf-8','cache-control':'private, no-store','x-robots-tag':'noindex, follow','x-golden-keywords':'internal-strategy-v2'}});if(path==='/faq')return new Response(faqPage(),{headers:{'content-type':'text/html; charset=utf-8','cache-control':'public, max-age=0, s-maxage=300'}});if(path==='/noon-coupon-code-saudi-uae')return new Response(countryCompare(),{headers:{'content-type':'text/html; charset=utf-8','cache-control':'public, max-age=0, s-maxage=300'}});if(LEGACY_INTENT_REDIRECTS[path])return Response.redirect(ORIGIN+LEGACY_INTENT_REDIRECTS[path],301);if(intentPages[path])return new Response(intentPage(path,intentPages[path]),{headers:{'content-type':'text/html; charset=utf-8','cache-control':'public, max-age=0, s-maxage=300'}});const oldCode=path.match(/^\/coupon\/((?:ops|nov)\d+)$/i);if(oldCode&&!CODES.includes(oldCode[1].toUpperCase()))return Response.redirect(ORIGIN+'/coupons',301);if(path==='/coupon/ramy25-ramadan')return Response.redirect(ORIGIN+'/coupons',301);if(path==='/sitemap.xml')return extendedSitemap(request,env,ctx);return base.fetch(request,env,ctx)},scheduled:base.scheduled};
