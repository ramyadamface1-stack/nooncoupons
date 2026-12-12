// Each entry is one distinct shopping decision per market, without product claims.
// Keep identifiers stable. New entries should be appended only.
import {establishedEditorialFamilies} from '../automation/ai-v2/topic-expansion.mjs';
const briefs=[
 ['printer','borderless-photo','طباعة الصور دون حواف','Borderless photo sizes'],
 ['laptop','keyboard-layout','لغة لوحة المفاتيح الفعلية','Keyboard layout and labels'],
 ['television','subtitle-formats','ملفات الترجمة عبر USB','USB subtitle formats'],
 ['tablet','case-cutouts','فتحات الجراب ورقم الجيل','Case cutouts by generation'],
 ['projector','throw-distance','مسافة العرض لحجم الصورة','Throw distance by image size'],
 ['earbuds','single-bud','شراء سماعة فردية بديلة','Single bud replacement'],
 ['monitor','portrait-rotation','تدوير الشاشة للوضع الرأسي','Portrait rotation clearance'],
 ['coffee-machine','cup-height','ارتفاع الكوب أسفل الموزع','Cup height below the spout'],
 ['vacuum','under-sofa','ارتفاع الرأس أسفل الأثاث','Floor head clearance'],
 ['router','guest-network','فصل شبكة الضيوف','Guest network isolation'],
 ['washer','door-clearance','مساحة فتح الباب بالكامل','Door swing in tight spaces'],
 ['smart-camera','local-recording','تسجيل محلي دون اشتراك','Recording without a plan'],
 ['speaker','stereo-pair','توافق الاقتران بين جيلين','Stereo pairs across versions'],
 ['dishwasher','plate-height','مقاس الأطباق والرف العلوي','Rack height for dinner plates'],
 ['fridge','drawer-access','سحب الأدراج بجوار الحائط','Drawer access near a wall'],
 ['air-fryer','dual-timing','تزامن طهي وجبتين','Two baskets and finish times'],
 ['keyboard','device-layout','مفاتيح ماك وويندوز','Mac and Windows key mapping'],
 ['suitcase','wheel-height','قياس الحقيبة مع العجلات','Size including the wheels'],
 ['smartwatch','strap-width','مقاس وصلة السوار البديل','Strap connector width'],
 ['headphones','wired-mode','الاستماع السلكي دون شحن','Wired use with no charge']
];
const families=new Map(establishedEditorialFamilies.map(f=>[f[0],f]));
export const buyerQuestions=Object.freeze(briefs.flatMap(([family,id,arabic,english])=>{
 const [,categoryEN,categoryAR,brands]=families.get(family);
 const [brandEN,brandAR]=brands.split(';')[0].split(',');
 return ['SA','AE'].map(country=>{
  const sa=country==='SA',brand=sa?brandAR:brandEN,category=sa?categoryAR:categoryEN;
  const coupon=sa?'NOV170':'NOV188',focus=sa?arabic:english;
  const brandKey=brandEN.toLowerCase().replace(/[^a-z0-9]+/g,'-');
  const topic=brand+' '+category+': '+focus+(sa?' | نون السعودية ':' | Noon UAE ')+coupon;
  return {country,language:sa?'ar-SA':'en-AE',brand,category,coupon,topic,brandKey,
   slug:[sa?'saudi':'uae','buyer',brandKey,family,id,coupon.toLowerCase(),'2026-n13'].join('-'),
   comparisonKey:'editorial-n13-'+family+'-'+id,modelKey:family+'-n13-'+id,
   queryModifier:english,sections:sa?[
    focus+' وما الذي يتغير حسب رقم الموديل',
    'خطوات التحقق من دليل '+brand+' وصور البائع',
    'مثال عملي لمقارنة خيارين قبل الطلب',
    'أسئلة عن الملحقات والإرجاع عند غياب التفاصيل',
    'مقارنة الإجمالي على نون السعودية قبل تجربة NOV170 وبعدها'
   ]:[
    focus+' and how to identify the exact variant',
    'How to check the '+brand+' manual against seller photos',
    'A worked comparison of two purchase options',
    'Missing details to confirm with the seller before ordering',
    'Compare the UAE cart total before and after trying NOV188'
   ]};
 });
}));
