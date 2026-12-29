'use strict';
/* عطر تو امضای توست: عطرها، محصول‌ها، سؤال‌ها و امتیازدهی.
   همه‌ی ویژگی‌ها از صفحه‌ی خود محصول در نفیس‌لایف است (۸ دی ۱۴۰۵، «شناسنامه عطرها.md»). چیزی که نفیس ننوشته، این‌جا هم نباشد.
   id: شماره‌ی عطر ۱۰۰ میل؛ بی id یعنی عطر ندارد و فقط پیشنهاد کوچک پایین صفحه است.
   buy: فقط موجودها. عطر، مام، اسپلش و اسپریِ هر عطر همیشه نشان داده می‌شود (حرف امیر): محصولی تمام شد؟ از buy به out ببر تا «فعلاً ناموجوده» بگیرد؛ عطری موجود شد؟ edp را به buy اضافه کن. استیک فقط وقتی موجود است می‌آید.
   for: w خانم، m آقا، u هر دو | warm: ۱ گرم، ۰ معتدل، ۱- خنک | sweet: ۱ شیرین، ۱- تلخ | fam: خانواده‌ی بو [وزن، نت‌هایی که همان بو را می‌دهند]
   sea فصل و sit موقعیت و me شخصیتی که نفیس برایش نوشته، با کلید جواب‌های Q؛ kind، place، soul، mean همان‌ها با نوشته‌ی خود نفیس */
const S = {
  kajal:  {fa:'کژال', id:22065, for:'w', warm:1, sweet:-1, fam:{wood:[3,'سدر'], flower:[1,'لادن']}, notes:['کهربا، زعفران','سدر، لادن','ترکیبات غنی و ماندگار'], kind:'گرم و تلخ',
    sea:['autumn','winter'], sit:['night'], place:'شب‌های رسمی و رویدادهای خاص', me:['seen'], soul:'پرجذبه و شیک‌پوش', mean:'چشمان زیبا', buy:{edp:22065, splash:22367, spray:22121, cream:22133}},
  rojan:  {fa:'روژان', id:22068, for:'w', warm:1, sweet:-1, fam:{flower:[2.5,'یاس'], wood:[2.2,'چوب سدر']}, notes:['مشک، یاس','چوب سدر، هل','کهربا، ادویه‌های گرم'], kind:'گرم و تلخ',
    sea:['autumn','winter'], sit:['night'], place:'مراسم رسمی', me:['sure','seen'], soul:'قوی، پرابهت و بااعتمادبه‌نفس', mean:'طلوع و نور', buy:{edp:22068, splash:22370, spray:22124, cream:22136, stick:22148}},
  lara:   {fa:'لارا', id:22069, for:'w', warm:0, sweet:1, fam:{flower:[3,'گل صدتومانی و رز ترکی'], candy:[2,'تمشک و لیچی']}, notes:['تمشک، لیچی','گل صدتومانی، رز ترکی','پچولی'], kind:'معتدل و شیرین',
    sea:['spring','summer'], sit:['day','date'], place:'هر روز و لحظه‌های عاشقانه', me:['kind'], soul:'لطیف و رمانتیک', mean:'لطافت و زنانگی', buy:{cream:22137}, out:{splash:22371, spray:22125}},
  jina:   {fa:'ژینا', id:22066, for:'w', warm:-1, sweet:1, fam:{flower:[3,'یاس مصری'], fresh:[2.4,'گلابی']}, notes:['گلابی','یاس مصری','پچولی، مشک'], kind:'خنک و شیرین',
    sea:['spring','summer'], sit:['day'], place:'هر روز', me:['laugh'], soul:'شاداب و پرانرژی', mean:'زندگی و شادابی', buy:{splash:22368, spray:22122, cream:22134}},
  hiro:   {fa:'هیرو', id:22067, for:'w', warm:-1, sweet:1, fam:{fresh:[3,'پرتقال سیسیلی'], candy:[1,'میوه']}, notes:['مرکبات مدیترانه‌ای، پرتقال سیسیلی','ترکیبات میوه‌ای','مشک سفید'], kind:'خنک و شیرین',
    sea:['spring','summer'], sit:['out'], place:'روزهای پرجنب‌وجوش', me:['laugh','free'], soul:'پرانرژی، شاداب و اهل هیجان', mean:'آتش و سرخ‌گون', buy:{splash:22369, spray:22123, cream:22135}},
  skailer:{fa:'اسکایلر', id:22064, for:'u', warm:1, sweet:1, fam:{candy:[3,'عسل و وانیل'], wood:[1,'چوب گرم']}, notes:['عسل، دارچین','کهربا، چوب‌های گرم','وانیل، پچولی'], kind:'گرم و شیرین',
    sea:['autumn','winter'], sit:['night','date'], place:'شب و لحظه‌های خاص', me:['calm','kind'], soul:'آرام، درون‌گرا و دوست‌داشتنی', mean:'محافظ؛ به وسعت آسمان', buy:{edp:22064, splash:22376, spray:22120, cream:22132, stick:22144}},
  zenus:  {fa:'زنوس', id:22062, for:'u', warm:1, sweet:-1, fam:{wood:[3,'عود و بخور'], candy:[1,'تمشک']}, notes:['عود، بخور','تمشک، زعفران','چوب صندل، مشک'], kind:'گرم و تلخ، دودی',
    sea:['autumn','winter'], sit:['night','date'], place:'شب‌های خاص و رویدادهای مهم', me:['calm','secret'], soul:'عمیق و آرام، با قدرت درونی', mean:'قدرت و آرامش درونی', buy:{splash:22374, spray:22118, cream:22130, stick:22142}},
  dream:  {fa:'دریم', id:22063, for:'u', warm:-1, sweet:1, fam:{fresh:[3,'نارنگی و گلابی']}, notes:['نارنگی، گلابی','آمبرت','مشک'], kind:'خنک و شیرین',
    sea:['spring','summer'], sit:['day','out'], place:'هر روز، غیررسمی', me:['calm','free'], soul:'آزاد و آرام، بدون مرز', mean:'رویا', buy:{splash:22375, spray:22119, cream:22131}},
  morgan: {fa:'مورگان', id:22061, for:'u', warm:-1, sweet:1, fam:{fresh:[2,'سیب سبز و انجیر'], wood:[2,'چوب شناور']}, notes:['سیب سبز، انجیر','ریحان','چوب شناور'], kind:'خنک و شیرین',
    sea:['summer'], sit:['out'], place:'لحظه‌های آرام و ساده', me:['calm','pure'], soul:'لطیف و دوستدار طبیعت', mean:'موج و دریا', buy:{splash:22373, spray:22117, cream:22129}},
  hira:   {fa:'هیرا', id:22060, for:'m', warm:1, sweet:1, fam:{wood:[2,'چوب‌های گران‌بها'], fresh:[1,'پرتقال خونی'], flower:[1,'شکوفه‌ی پرتقال']}, notes:['پرتقال خونی، فلفل سیاه، اسطوخودوس','شکوفه‌ی پرتقال، چوب‌های گران‌بها','کهربا، خزه، مشک'], kind:'گرم و شیرین',
    sea:['autumn','winter'], sit:['night','date'], place:'شب رسمی، مجلس ویژه و قرار عاشقانه', me:['sure','seen'], soul:'قدرتمند، با اعتمادبه‌نفس بالا', mean:'فراخی و گستردگی', buy:{spray:22116, cream:22128}, out:{splash:22364}},
  barad:  {fa:'باراد', id:22059, for:'m', warm:1, sweet:1, fam:{flower:[2.5,'رز و اسطوخودوس'], wood:[2.4,'چوب و سرو']}, notes:['اسطوخودوس، برگاموت','رز، سرو','چوب‌های گران‌بها، مشک'], kind:'گرم و شیرین، سنگین',
    sea:['autumn','winter'], sit:['night'], place:'شب رسمی و رویدادهای خاص', me:['sure'], soul:'قوی، استوار و باوقار', mean:'استحکام و جوان‌مردی', buy:{spray:22115, cream:22127}, out:{splash:22363}},
  damon:  {fa:'دامون', id:22058, for:'m', warm:-1, sweet:-1, fam:{fresh:[3,'برگاموت و گریپ‌فروت']}, notes:['برگاموت، گریپ‌فروت','زنجبیل','امبروکسان'], kind:'خنک و تلخ',
    sea:['summer'], sit:['day','out'], place:'روزهای گرم، هر روز', me:['free'], soul:'ماجراجو و آزاداندیش', mean:'آزادی و زندگی در لحظه', buy:{splash:22362, spray:22114, cream:22126}},
  // بی‌عطر: فقط اسپلش، اسپری یا مام
  delava: {fa:'دلاوا', for:'w', warm:1, sweet:1, fam:{flower:[3,'شکوفه‌ی گیلاس و رز'], candy:[2,'وانیل و آمارتو']}, sea:['spring','autumn'], sit:['out'], me:[], buy:{splash:22372, spray:22239}},
  intone: {fa:'اینتون', for:'u', warm:.6, sweet:.8, fam:{flower:[2.5,'رز و یاس'], candy:[2,'وانیل و فندق'], fresh:[1,'گلابی']}, sea:['spring','autumn'], sit:['date'], me:[], buy:{splash:22377, spray:22237, cream:22344}},
  glorify:{fa:'گلوریفای', for:'u', warm:1, sweet:-1, fam:{wood:[3,'کندر و چوب سدر'], fresh:[.5,'برگاموت']}, sea:['autumn','winter'], sit:[], me:[], buy:{splash:22379, spray:22238, cream:22346}},
  jivan:  {fa:'ژیوان', for:'m', warm:.8, sweet:.8, fam:{candy:[2.3,'وانیل و پرالین'], wood:[2,'چوب گایاک'], fresh:[1,'نارنگی']}, sea:['autumn','winter'], sit:['date'], me:[], buy:{splash:22366, spray:22235, cream:22343}},
  zaniar: {fa:'زانیار', for:'m', warm:1, sweet:.4, fam:{wood:[3,'پچولی و لابدانوم'], candy:[1,'وانیل']}, sea:['autumn','winter'], sit:['day'], me:[], buy:{spray:22234, cream:22342}},
};
const KIND = {
  edp:   {fa:'عطر', size:'۱۰۰ میل', use:'ادوپرفیوم. چند پاف روی مچ و گردن.'},
  splash:{fa:'بادی اسپلش', size:'۲۰۰ میل', use:'سبک و بدون پارابن، با چای سبز. بعد از حموم و ورزش.'},
  spray: {fa:'اسپری بدن', size:'۲۰۰ میل', use:'بدون لک و چسبندگی. برای روزهای پرکار.'},
  cream: {fa:'مام کرمی', size:'۵۰ میل', use:'ضد تعریق، بدون پارابن و اتانول. زیر بغل، قبل از بیرون رفتن.'},
  stick: {fa:'مام استیک', size:'۷۵ میل', use:'جلوی بوی بد رو می‌گیره، بدون پارابن و اتانول. راحت توی کیف.'},
};
// هر جواب: نوشته، عکسش (نسخه‌ی صبح با s_ شروع می‌شود) و چیزی که درباره‌ی بو نشان می‌دهد؛ q دو خط است و خط دوم پررنگ
const Q = [
  {id:'look',   q:['عطر تو','امضای توست'], a:{classic:{t:'کلاسیک', at:'day'}, luxury:{t:'لاکچری', at:'night'}}},
  {id:'season', q:['حال تو،','حال کدوم فصله؟'], a:{spring:{p:'bahar', t:'بهار', warm:-.5, sweet:1}, summer:{p:'tabestan', t:'تابستون', warm:-1}, autumn:{p:'paeez', t:'پاییز', warm:.5}, winter:{p:'zemestan', t:'زمستون', warm:1}}},
  {id:'smell',  q:['کدوم بو','نگهت می‌داره؟'], a:{fresh:{p:'khonak', t:'پرتقال و گلابی', fam:'fresh'}, flower:{p:'gol', t:'یه بغل گل', fam:'flower'}, candy:{p:'shirin', t:'عسل و وانیل', fam:'candy', sweet:1}, wood:{p:'choob', t:'چوب و عود', fam:'wood', sweet:-1}}},
  {id:'enter',  q:['وارد جمع','که می‌شی…'], a:{calm:{p:'aroom', t:'آروم می‌شینم'}, laugh:{p:'khande', t:'همه رو می‌خندونم', sweet:1}, sure:{p:'mohkam', t:'حرفم رو محکم می‌زنم', sweet:-1}, seen:{p:'hame', t:'همه برمی‌گردن'}}},
  {id:'when',   q:['بیشتر کجا','می‌زنیش؟'], a:{day:{p:'har_rooz', t:'هر روز، سر کار', warm:-.5}, out:{p:'biroon', t:'بیرون و گردش', warm:-1}, date:{p:'gharar', t:'یه قرار مهم', sweet:1}, night:{p:'mehmooni', t:'مهمونی شب', warm:.5}}},
  {id:'word',   q:['دوست داری بگن','چه آدمیه؟'], a:{pure:{p:'sade', t:'ساده و تمیز', warm:-.5}, kind:{p:'mehraboon', t:'گرم و مهربون', warm:.5, sweet:1}, free:{p:'raha', t:'آزاد و رها', warm:-1, sweet:-.5}, secret:{p:'marmooz', t:'مرموز', warm:1, sweet:-1}}},
];
const BOTTLES = Object.keys(S).filter(k => S[k].id), fits = (s, who) => !who || s.for === who || s.for === 'u';
// دو سمتِ صفحه‌ی اول هیچ‌وقت یک عطر نمی‌دهند (حرف امیر): لاکچری از شش عطری که نفیس برای شب و مراسم خاص نوشته، کلاسیک از شش عطر هرروزه
const same = (s, look) => s.sit.includes('night') === (look.at === 'night');
/* امتیاز هر بو؛ با جواب‌های نیمه‌کاره هم کار می‌کند تا صف شیشه‌ها وسط راه روشن و خاموش شود */
function match(who, ans, keys = BOTTLES) {
  return keys.filter(k => fits(S[k], who)).map(k => {
    const s = S[k]; let p = who && s.for === who ? .4 : 0; // بویی که مخصوص خود اوست، کمی جلوتر
    ans.forEach((a, i) => {
      const q = Q[i], t = q.a[a];
      if ('warm' in t) p -= Math.abs(s.warm - t.warm);
      if ('sweet' in t) p -= Math.abs(s.sweet - t.sweet);
      if (t.fam) p += 2.2 * (s.fam[t.fam]?.[0] || 0); // جواب مستقیم «چه بویی»، سنگین‌ترین سؤال
      if (t.at && same(s, t)) p += 99;
      if (q.id === 'season' && s.sea.includes(a)) p += .8; // فصل، جا و شخصیتی که خود نفیس برایش نوشته
      if (q.id === 'when' && s.sit.includes(a)) p += .8;
      if (s.me.includes(a)) p += 1;
    });
    return [k, p];
  }).sort((a, b) => b[1] - a[1]);
}
const shelf = key => Object.keys(KIND).filter(k => S[key].buy[k]), line = key => Object.keys(KIND).filter(k => k === 'edp' && S[key].id || S[key].buy[k] || S[key].out?.[k]); // shelf: موجودها، line: هر چه نشان می‌دهیم؛ عطر همیشه اول
// فقط دلیلی که نفیس خودش نوشته و با جواب آدم جور است
function reasons(key, ans) {
  const s = S[key], [look, season, smell, enter, when, word] = ans.map((a, i) => Q[i].a[a]), f = s.fam[smell.fam], me = [[ans[3], enter], [ans[5], word]].filter(([a]) => s.me.includes(a)).map(([, o]) => `«${o.t}»`), out = [];
  if (f) out.push(`گفتی «${smell.t}»؛ توی ${s.fa} ${f[1]} هست.`);
  if (me.length) out.push(`گفتی ${me.join(' و ')}؛ نفیس ${s.fa} رو برای همچین آدمی نوشته: ${s.soul}.`);
  if (s.sit.includes(ans[4])) out.push(`گفتی «${when.t}»؛ ${s.fa} مال همون‌جاست: ${s.place}.`);
  else if (same(s, look)) out.push(`گفتی «${look.t}»؛ نفیس ${s.fa} رو برای ${s.place} نوشته.`);
  if (s.sea.includes(ans[1])) out.push(`گفتی «${season.t}»؛ فصل ${s.fa} هم ${s.sea.map(k => Q[1].a[k].t).join(' و ')}ه.`);
  return out.length ? out : [`بین عطرهای لاو تایم، ${s.fa} به جواب‌هات نزدیک‌تره.`];
}
if (typeof module !== 'undefined') module.exports = {S, KIND, Q, BOTTLES, match, shelf, line, reasons, fits};
