// Generates static previews (no Salla runtime) for each built theme: previews/<slug>.html
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'previews');
fs.mkdirSync(OUT, { recursive: true });

const js = fs.readFileSync(path.join(ROOT, '_kit/src/assets/js/partials/depth-3d.js'), 'utf8')
  .replace('export default function initDepth3D', 'window.initDepth3D = function initDepth3D');

const themes = [
  { slug: 'fakhama-3d', font: 'Reem+Kufi:wght@400;700', mode: 'ring', title: 'فخامة تُرى من كل زاوية', eyebrow: 'مجموعة حصرية' },
  { slug: 'anaqa-3d', font: 'Amiri:wght@400;700', mode: 'layers', title: 'أناقة بطبقات من العمق', eyebrow: 'موسم جديد' },
  { slug: 'abeer-3d', font: 'El+Messiri:wght@400;700', mode: 'float', title: 'عبيرٌ يطفو في الذاكرة', eyebrow: 'عطر الموسم' },
];
const IMG = [
  'https://cdn.salla.sa/ZrBEO/MopzhoqpTkDObcKc8Q8n77AuydanfsGXdZO7iinH.jpg',
  'https://cdn.salla.sa/ZrBEO/3gOhYSaIhaHxhH2IHWxJYDl9JHwxP6dGKiZFSq4K.jpg',
  'https://cdn.salla.sa/mQgZlG/lkyDjYwvWJNmAQoGnLALLcUkm66rCCDbTyVlSGdH.jpg',
  'https://cdn.salla.sa/mQgZlG/pzOCEw10wCfXeVSpKnL0Ifd1O9ZkTfnZ17RkE14R.jpg',
  'https://cdn.salla.sa/form-builder/D7bG3pgSit43TheOejBOZV7LIfG1y1Cj0hWLmgIh.jpg',
];
const ART = fs.readFileSync(path.join(ROOT, '_kit/src/views/components/home/collections-3d.twig'), 'utf8').match(/<svg[\s\S]*?<\/svg>/g);
const names = ['عطر العود الملكي', 'فستان سهرة مخملي', 'حقيبة جلد طبيعي', 'مسك الورد', 'عباية كريب فاخرة'];

const visual = mode => {
  if (mode === 'ring') return `<div class="t3d-ring-stage"><div class="t3d-ring">${IMG.map((s, i) =>
    `<figure class="t3d-ring__item"><a href="#" draggable="false"><img src="${s}" draggable="false" alt=""><figcaption>${names[i]}</figcaption></a></figure>`).join('')}</div>
    <span class="t3d-ring-reflection"></span><div class="t3d-ring-nav"><button data-ring-prev>›</button><button data-ring-next>‹</button></div></div>`;
  if (mode === 'layers') return `<div class="t3d-layers">${IMG.slice(0, 3).map((s, i) =>
    `<a href="#" class="t3d-layers__card" data-depth="${[0.6, 0.25, 1][i]}"><img src="${s}" alt=""></a>`).join('')}
    <div class="t3d-layers__badge" data-depth="1.3">تشكيلة الشتاء<small>+120 قطعة جديدة</small></div></div>`;
  return `<div class="t3d-float"><span class="t3d-float__halo"></span><span class="t3d-float__disc" data-depth="0.2"></span><span class="t3d-float__shadow"></span>
    <div class="t3d-float__layer" data-depth="0.8"><a href="#" class="t3d-float__product"><img src="${IMG[0]}" alt="" style="object-fit:cover;border-radius:24px"></a></div>
    <span class="t3d-float__chip t3d-float__chip--1" data-depth="1.4">★ 4.9 تقييم العملاء</span><span class="t3d-float__chip t3d-float__chip--2" data-depth="1.1">ثبات حتى 12 ساعة</span></div>`;
};

const card = (s, i) => `<div class="s-product-card-entry s-product-card-vertical">
  <div class="s-product-card-image" style="height:260px"><a href="#"><img class="loaded" src="${s}" alt="" style="object-fit:cover"></a>
  ${i === 1 ? '<div class="s-product-card-promotion-title">خصم 20%</div>' : ''}</div>
  <div class="s-product-card-content"><div class="s-product-card-content-main"><h3 class="s-product-card-content-title"><a href="#">${names[i]}</a></h3>
  <p class="s-product-card-content-subtitle">إصدار محدود</p></div>
  <div class="s-product-card-content-sub"><h4 class="s-product-card-price">${[450, 890, 620, 310, 740][i]} ر.س</h4></div>
  <a href="#" class="t3d-btn" style="width:100%;padding:.7rem 1rem">أضف للسلة</a></div></div>`;

for (const t of themes) {
  const css = path.relative(OUT, path.join(ROOT, 'themes', t.slug, 'public', 'app.css')).replace(/\\/g, '/');
  fs.writeFileSync(path.join(OUT, `${t.slug}.html`), `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>${t.slug} preview</title>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=${t.font}&family=Tajawal:wght@400;700&display=swap">
<link rel="stylesheet" href="${css}"><style>:root{--font-main:'Tajawal'}</style></head>
<body class="theme-raed theme-depth theme-${t.slug}">
<section class="s-block t3d-hero t3d-hero--${t.mode}"><span class="t3d-hero__orb t3d-hero__orb--a"></span><span class="t3d-hero__orb t3d-hero__orb--b"></span><span class="t3d-hero__floor"></span>
<div class="container"><div class="t3d-hero__grid"><div data-reveal><span class="t3d-hero__eyebrow">${t.eyebrow}</span><h1 class="t3d-hero__title">${t.title}</h1>
<p class="t3d-hero__text">عطور وأزياء منتقاة بعناية، تُعرض لك بتجربة ثلاثية الأبعاد تليق بذوقك.</p>
<div class="t3d-hero__actions"><a href="#" class="t3d-btn">تسوّق المجموعة ‹</a><a href="#" class="t3d-btn t3d-btn--ghost">اكتشف الجديد</a></div></div>
<div class="t3d-hero__visual">${visual(t.mode)}</div></div></div></section>
<section class="s-block t3d-collections"><div class="container"><div class="t3d-collections__head"><h2>تسوّق حسب الفئة</h2><p>تشكيلات مختارة بعناية لكل مناسبة</p></div>
<div class="t3d-collections__grid" style="--cols:4">${ART.map((svg, i) => `<a href="#" class="t3d-tile" data-tilt="9"><span class="t3d-tile__frame"></span>
<div class="t3d-tile__media">${svg}</div><span class="t3d-tile__index">0${i + 1}</span>
<div class="t3d-tile__label"><div><h3>${['العطور', 'الأزياء', 'الحقائب', 'الهدايا'][i]}</h3><p>${['روائح تدوم طويلاً', 'تشكيلة الموسم', 'جلد طبيعي فاخر', 'تغليف فاخر مجاني'][i]}</p></div><i>‹</i></div></a>`).join('')}</div></div></section>
<section class="s-block" style="padding-block:3rem"><div class="container"><div class="s-block__title" style="margin-bottom:2rem"><h2 style="font-size:2rem">وصل حديثاً</h2></div>
<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:1.5rem">${IMG.map(card).join('')}</div></div></section>
<script>${js}\ninitDepth3D();</script></body></html>`);
  console.log('preview ->', `previews/${t.slug}.html`);
}
