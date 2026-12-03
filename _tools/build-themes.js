/**
 * Builds the three 3D Salla themes from the official Raed starter + the shared _kit.
 * Usage: node _tools/build-themes.js
 */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const uuid = s => { const h = crypto.createHash('md5').update(s).digest('hex'); return [h.slice(0, 8), h.slice(8, 12), '4' + h.slice(13, 16), 'a' + h.slice(17, 20), h.slice(20, 32)].join('-'); };

const ROOT = path.resolve(__dirname, '..');
const BASE = path.join(ROOT, '_base', 'raed');
const KIT = path.join(ROOT, '_kit');
const OUT = path.join(ROOT, 'themes');

const IMG = [
  'https://cdn.salla.sa/ZrBEO/MopzhoqpTkDObcKc8Q8n77AuydanfsGXdZO7iinH.jpg',
  'https://cdn.salla.sa/ZrBEO/3gOhYSaIhaHxhH2IHWxJYDl9JHwxP6dGKiZFSq4K.jpg',
  'https://cdn.salla.sa/mQgZlG/lkyDjYwvWJNmAQoGnLALLcUkm66rCCDbTyVlSGdH.jpg',
  'https://cdn.salla.sa/mQgZlG/pzOCEw10wCfXeVSpKnL0Ifd1O9ZkTfnZ17RkE14R.jpg',
  'https://cdn.salla.sa/form-builder/D7bG3pgSit43TheOejBOZV7LIfG1y1Cj0hWLmgIh.jpg',
];

const THEMES = [
  {
    slug: 'fakhama-3d',
    palette: 'fakhama',
    name: { ar: 'فخامة 3D', en: 'Fakhama 3D' },
    desc: 'ثيم فاخر داكن بالأسود والذهبي مع حلقة عرض ثلاثية الأبعاد — للعطور والأزياء الراقية',
    fonts: 'Reem+Kufi:wght@400;500;600;700',
    hero: 'ring',
    copy: {
      eyebrow: 'مجموعة حصرية',
      title: 'فخامة تُرى من كل زاوية',
      text: 'عطور وأزياء منتقاة بعناية، تُعرض لك بتجربة ثلاثية الأبعاد تليق بذوقك.',
      btn: 'تسوّق المجموعة',
      btn2: 'اكتشف الجديد',
      chip1: 'شحن مجاني فوق 300 ر.س',
      chip2: 'تغليف فاخر',
      collections: 'عالم الفخامة',
      collectionsSub: 'تشكيلات مختارة بعناية لكل مناسبة',
    },
  },
  {
    slug: 'anaqa-3d',
    palette: 'anaqa',
    name: { ar: 'أناقة 3D', en: 'Anaqa 3D' },
    desc: 'ثيم أزياء تحريري عاجي بطبقات صور ثلاثية الأبعاد تتحرك مع المؤشر',
    fonts: 'Amiri:wght@400;700',
    hero: 'layers',
    copy: {
      eyebrow: 'موسم جديد',
      title: 'أناقة بطبقات من العمق',
      text: 'تشكيلة الموسم بتصاميم هادئة وخامات فاخرة — حرّك المؤشر وشاهد الصور تنبض بالحياة.',
      btn: 'تسوّقي الآن',
      btn2: 'الأكثر مبيعاً',
      chip1: 'تشكيلة الشتاء',
      chip2: '+120 قطعة جديدة',
      collections: 'تسوّق حسب الفئة',
      collectionsSub: 'فساتين، عبايات، حقائب وإكسسوارات',
    },
  },
  {
    slug: 'abeer-3d',
    palette: 'abeer',
    name: { ar: 'عبير 3D', en: 'Abeer 3D' },
    desc: 'ثيم عطور زجاجي بالوردي والبرقوقي مع منتج عائم ثلاثي الأبعاد',
    fonts: 'El+Messiri:wght@400;500;600;700',
    hero: 'float',
    copy: {
      eyebrow: 'عطر الموسم',
      title: 'عبيرٌ يطفو في الذاكرة',
      text: 'اكتشف عطوراً تبقى معك طوال اليوم، بلمسات من الورد والعود والمسك.',
      btn: 'اكتشف العطور',
      btn2: 'اختبر عطرك',
      chip1: '★ 4.9 تقييم العملاء',
      chip2: 'ثبات حتى 12 ساعة',
      collections: 'عائلات العطور',
      collectionsSub: 'زهري، خشبي، شرقي، منعش',
    },
  },
];

/* ----------------------------------------------------------- helpers */
const copyDir = (src, dest, skip = []) => {
  fs.mkdirSync(dest, { recursive: true });
  for (const e of fs.readdirSync(src, { withFileTypes: true })) {
    if (skip.includes(e.name)) continue;
    const s = path.join(src, e.name), d = path.join(dest, e.name);
    e.isDirectory() ? copyDir(s, d, skip) : fs.copyFileSync(s, d);
  }
};
const read = p => fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');
const write = (p, c) => { fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, c); };
const mustReplace = (src, find, repl, label) => {
  if (!src.includes(find)) throw new Error(`Patch target not found: ${label}`);
  return src.replace(find, repl);
};

const LINK_SOURCES = [
  ['منتج', 'products'], ['منتجات مع وسم', 'products_tags'], ['تصنيف', 'categories'], ['ماركة تجارية', 'brands'],
  ['صفحة تعريفية', 'pages'], ['مقالة', 'blog_articles'], ['التخفيضات', 'offers_link'], ['رابط خارجي', 'custom'],
].map(([label, v]) => ({ label, key: v, value: v }));

const linkField = (id, label) => ({
  type: 'items', icon: 'sicon-link', label, id, value: null, description: null, required: false,
  format: 'variable-list', searchable: true, source: 'custom', sources: LINK_SOURCES,
});
const textField = (id, label, value, max = 100, format = 'text') => ({
  type: 'string', icon: format === 'textarea' ? 'sicon-typography' : 'sicon-format-text-alt', label, multilanguage: true,
  id, value, required: false, format, placeholder: null, minLength: 0, maxLength: max,
});
const option = (label, value) => ({ label, value, key: value });

const heroComponent = t => ({
  key: uuid(t.slug + '-hero'),
  title: { ar: 'واجهة ثلاثية الأبعاد', en: '3D Hero' },
  icon: 'sicon-image-carousel',
  path: 'home.hero-3d',
  is_default: true,
  fields: [
    { type: 'static', format: 'description', id: 'hero-3d-desc',
      value: '<div>واجهة رئيسية بتأثيرات ثلاثية الأبعاد: <b>حلقة دوّارة</b> أو <b>طبقات عائمة</b> أو <b>منتج طافٍ</b>. الصور المناسبة: عمودية 800×1066 (أو PNG بخلفية شفافة لنمط المنتج الطافي).</div>' },
    { type: 'items', icon: 'sicon-layout-grid', format: 'dropdown-list', id: 'style', label: 'نمط العرض ثلاثي الأبعاد',
      required: true, source: 'Manual',
      selected: [option({ ring: 'حلقة دوّارة 3D', layers: 'طبقات عائمة 3D', float: 'منتج طافٍ 3D' }[t.hero], t.hero)],
      options: [option('حلقة دوّارة 3D', 'ring'), option('طبقات عائمة 3D', 'layers'), option('منتج طافٍ 3D', 'float')] },
    textField('eyebrow', 'نص صغير أعلى العنوان', t.copy.eyebrow, 40),
    textField('title', 'العنوان الرئيسي', t.copy.title, 80),
    textField('text', 'النص الوصفي', t.copy.text, 255, 'textarea'),
    textField('btn_text', 'نص الزر الرئيسي', t.copy.btn, 30),
    linkField('btn_url', 'رابط الزر الرئيسي'),
    textField('btn2_text', 'نص الزر الثانوي', t.copy.btn2, 30),
    linkField('btn2_url', 'رابط الزر الثانوي'),
    textField('chip1', 'شارة عائمة 1', t.copy.chip1, 40),
    textField('chip2', 'شارة عائمة 2', t.copy.chip2, 40),
    { type: 'boolean', icon: 'sicon-toggle-off', label: 'تدوير تلقائي (للحلقة الدوّارة)', id: 'autoplay',
      format: 'switch', required: false, value: true, selected: true },
    {
      id: 'items', type: 'collection', format: 'collection', required: true, minLength: 1, maxLength: 10,
      label: 'صور العرض', item_label: 'صورة',
      value: IMG.map((img, i) => ({ 'items.image': img, 'items.title': ['الأكثر طلباً', 'وصل حديثاً', 'إصدار محدود', 'هدايا', 'العروض'][i], 'items.url': null })),
      fields: [
        { type: 'string', icon: 'sicon-image', value: null, id: 'items.image', label: 'الصورة', format: 'image', required: true,
          description: '* المقاس المناسب 800×1066 بكسل', settings: { width: 800, height: 1066 } },
        textField('items.title', 'العنوان', null, 60),
        linkField('items.url', 'الرابط'),
      ],
    },
  ],
});

const collectionsComponent = t => ({
  key: uuid(t.slug + '-flip'),
  title: { ar: 'مربعات تصنيفات ثلاثية الأبعاد', en: '3D Collection Tiles' },
  icon: 'sicon-list',
  path: 'home.collections-3d',
  is_default: true,
  fields: [
    textField('title', 'عنوان القسم', t.copy.collections, 80),
    textField('subtitle', 'وصف القسم', t.copy.collectionsSub, 160),
    {
      id: 'cards', type: 'collection', format: 'collection', required: true, minLength: 2, maxLength: 8,
      label: 'البطاقات', item_label: 'بطاقة',
      value: [0, 1, 2, 3].map(i => ({
        'cards.image': null,
        'cards.title': ['العطور', 'الأزياء', 'الحقائب', 'الهدايا'][i],
        'cards.description': ['روائح تدوم طويلاً', 'تشكيلة الموسم', 'جلد طبيعي فاخر', 'تغليف فاخر مجاني'][i],
        'cards.url': null,
      })),
      fields: [
        { type: 'string', icon: 'sicon-image', value: null, id: 'cards.image', label: 'الصورة (اختياري)', format: 'image', required: false,
          description: '* المقاس المناسب 600×840 بكسل — إذا تركتها فارغة يظهر رسم فني مدمج بألوان الثيم', settings: { width: 600, height: 800 } },
        textField('cards.title', 'العنوان', null, 40),
        textField('cards.description', 'سطر وصفي قصير', null, 60),
        linkField('cards.url', 'الرابط'),
      ],
    },
  ],
});

const depthSettings = t => [
  { type: 'static', id: 't3d-line', format: 'line' },
  { type: 'static', format: 'title', id: 't3d-title', variant: 'h6',
    value: "<div class='rounded-lg' style='background:#1c1915;display:flex;justify-content:center;padding:15px;margin-bottom:20px !important;'><h6 style='color:#fff;font-size:15px;font-weight:bold;'>تأثيرات 3D</h6></div>" },
  { id: 't3d_tilt', label: 'إمالة البطاقات ثلاثية الأبعاد عند مرور المؤشر', type: 'boolean', icon: 'sicon-toggle-off',
    format: 'switch', required: false, value: true, selected: true },
  { id: 't3d_reveal', label: 'ظهور الأقسام بحركة ثلاثية الأبعاد عند التمرير', type: 'boolean', icon: 'sicon-toggle-off',
    format: 'switch', required: false, value: true, selected: true },
  { id: 't3d_use_store_color', label: 'استخدام لون المتجر بدل لون الثيم', description: 'عند التفعيل تأخذ الأزرار والعناصر البارزة اللون الأساسي من إعدادات المتجر',
    type: 'boolean', icon: 'sicon-toggle-off', format: 'switch', required: false, value: false, selected: false },
];

/* ------------------------------------------------------------- build */
for (const t of THEMES) {
  const dir = path.join(OUT, t.slug);
  console.log('Building', t.slug);
  // clean everything except installed deps and git history
  if (fs.existsSync(dir)) {
    for (const e of fs.readdirSync(dir)) {
      if (!['node_modules', '.git'].includes(e)) fs.rmSync(path.join(dir, e), { recursive: true, force: true });
    }
  }
  copyDir(BASE, dir, ['.git', '.github', 'node_modules', 'CHANGELOG.md']);
  copyDir(KIT, dir);
  fs.copyFileSync(path.join(ROOT, '_themes', t.palette, 'palette.scss'), path.join(dir, 'src/assets/styles/06-depth/palette.scss'));

  // styles
  const scssPath = path.join(dir, 'src/assets/styles/app.scss');
  write(scssPath, read(scssPath).replace(
    "@import './05-utilities/font-customization';",
    "@import './05-utilities/font-customization';\n\n// 3D LAYER\n@import './06-depth/palette';\n@import './06-depth/core';",
  ));

  // js
  const jsPath = path.join(dir, 'src/assets/js/app.js');
  let js = read(jsPath);
  js = mustReplace(js, "import AppHelpers from \"./app-helpers\";", "import AppHelpers from \"./app-helpers\";\nimport initDepth3D from './partials/depth-3d';", 'app.js import');
  js = mustReplace(js, '    initTootTip();\n', '    initTootTip();\n    initDepth3D();\n', 'app.js init');
  js = js.replace('ThemeApp(Raed)', `ThemeApp(${t.name.en})`);
  write(jsPath, js);

  // master layout
  const masterPath = path.join(dir, 'src/views/layouts/master.twig');
  let m = read(masterPath);
  m = mustReplace(m, "    <link rel=\"stylesheet\" href=\"{{ 'app.css' | asset }}\">",
    `    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=${t.fonts}&display=swap">
    <link rel="stylesheet" href="{{ 'app.css' | asset }}">`, 'master fonts');
  m = mustReplace(m, '            --s-radius: .75rem;\n        }',
    `            --s-radius: .75rem;
        }
        {% if theme.settings.get('t3d_use_store_color', false) %}
        :root {
            --t3d-accent: {{ theme.color.primary }};
            --t3d-accent-deep: {{ theme.color.darker(0.25) }};
            --t3d-on-accent: {{ theme.color.reverse_text }};
        }
        {% endif %}`, 'master store color');
  m = mustReplace(m, '<body id="app" class="theme-raed overflow-x-hidden',
    `<body id="app" class="theme-raed theme-depth theme-${t.slug} overflow-x-hidden
  {{ theme.settings.get('t3d_tilt', true) ? '' : ' t3d-no-tilt' }}
  {{ theme.settings.get('t3d_reveal', true) ? '' : ' t3d-no-reveal' }}`, 'master body');
  write(masterPath, m);

  // twilight.json
  const twPath = path.join(dir, 'twilight.json');
  const tw = JSON.parse(read(twPath));
  tw.name = t.name;
  tw.repository = 'https://github.com/ezzil3724/sallah67';
  tw.author_email = '';
  tw.settings = [...tw.settings, ...depthSettings(t)];
  tw.components = [heroComponent(t), collectionsComponent(t), ...tw.components.map(c => ({ ...c, is_default: c.path === 'home.enhanced-slider' ? false : c.is_default }))];
  write(twPath, JSON.stringify(tw, null, 4) + '\n');

  // package.json
  const pkgPath = path.join(dir, 'package.json');
  const pkg = JSON.parse(read(pkgPath));
  pkg.name = `salla-${t.slug}`;
  pkg.version = '1.0.0';
  pkg.description = t.desc;
  pkg.author = '';
  pkg.repository = { type: 'git', url: 'git+https://github.com/ezzil3724/sallah67.git' };
  write(pkgPath, JSON.stringify(pkg, null, 2) + '\n');

  // README
  write(path.join(dir, 'README.md'), `# ${t.name.ar} — ${t.name.en}

${t.desc}.

ثيم لمتاجر **سلة** مبني على محرك **Twilight** الرسمي (انطلاقاً من ثيم رائد مفتوح المصدر، رخصة MIT)، مع طبقة تأثيرات ثلاثية الأبعاد:

- **واجهة 3D** (\`home.hero-3d\`) بثلاثة أنماط: حلقة دوّارة، طبقات عائمة، منتج طافٍ — النمط الافتراضي هنا: **${{ ring: 'حلقة دوّارة', layers: 'طبقات عائمة', float: 'منتج طافٍ' }[t.hero]}**.
- **مربعات تصنيفات 3D** (\`home.collections-3d\`): شكل قوس/كبسولة بإطار عائم خلفي وملصق زجاجي بارز، مع رسوم فنية مدمجة عند عدم رفع صور.
- **إمالة بطاقات المنتجات** مع لمعة ضوئية تتبع المؤشر.
- **ظهور الأقسام بحركة 3D** عند التمرير.
- يحترم إعداد \`prefers-reduced-motion\`، ويتعطل الميلان تلقائياً على شاشات اللمس.
- إعدادات من لوحة سلة: تشغيل/إيقاف الإمالة والحركة، واستخدام لون المتجر بدل لون الثيم.

## التطوير

\`\`\`bash
pnpm install
salla theme preview   # معاينة مباشرة على متجرك التجريبي
pnpm run production   # بناء الملفات النهائية
\`\`\`

## الملفات المضافة

| الملف | الوصف |
|---|---|
| \`src/assets/js/partials/depth-3d.js\` | محرك التأثيرات ثلاثية الأبعاد |
| \`src/assets/styles/06-depth/core.scss\` | أنماط 3D المشتركة |
| \`src/assets/styles/06-depth/palette.scss\` | ألوان وخطوط هذا الثيم |
| \`src/views/components/home/hero-3d.twig\` | الواجهة ثلاثية الأبعاد |
| \`src/views/components/home/collections-3d.twig\` | مربعات التصنيفات ثلاثية الأبعاد |
`);
}
console.log('Done ->', OUT);
