import { CosmeticItem, CosmeticType, FaqItem, FeatureItem, ShowcaseAsset, StepItem } from '../types';

/** Official uploaded assets (stored in /public/assets/aistudio/) */
export const ASSETS = {
  logo: './assets/nexlogo-m.svg',
  dragonLine: './assets/aistudio/drg_line_b12b69c4.webp',
  dragonLineAlt: './assets/aistudio/drg_line2_e902fa94.webp',
  dragonShaded: './assets/aistudio/drg_s_6b79b552.webp',
  dragonShadedAlt: './assets/aistudio/drg_s2_18d820b0.webp',
} as const;

/** Official Moein Client community & store links */
export const LINKS = {
  rubikaStoreId: '@matinmira',
  rubikaStoreUrl: 'https://rubika.ir/matinmira',
  rubikaChannel: 'https://rubika.ir/irmrnexa',
  aparat: 'https://www.aparat.com/MatinProPL',
  daramet: 'https://daramet.com/MrNexa',
} as const;

/** Persian labels for every cosmetic type */
export const TYPE_LABELS: Record<CosmeticType, string> = {
  cape: 'شنل',
  wing: 'بال',
  pet: 'پت',
  glasses: 'عینک',
  necklace: 'گردنبند',
  hat: 'کلاه',
  fx: 'پارتیکل',
  vip: 'VIP',
  shield: 'شیلد',
  beard: 'ریش',
  gloves: 'دستکش',
  belt: 'کمربند',
  staff: 'عصا',
  boots: 'چکمه',
};

export const GEAR_TYPES: CosmeticType[] = [
  'glasses',
  'necklace',
  'hat',
  'beard',
  'gloves',
  'belt',
  'staff',
  'shield',
  'boots',
];

/** Shop accent palette per cosmetic for the interactive 3D preview stage */
export const TYPE_ACCENTS: Record<CosmeticType, string> = {
  cape: '#8b5cf6',
  wing: '#a855f7',
  pet: '#38bdf8',
  glasses: '#22d3ee',
  necklace: '#60a5fa',
  hat: '#818cf8',
  fx: '#c084fc',
  vip: '#fbbf24',
  shield: '#38bdf8',
  beard: '#f87171',
  gloves: '#f472b6',
  belt: '#fb923c',
  staff: '#f87171',
  boots: '#f43f5e',
};

/** Detailed Persian descriptions ported from the uploaded Moein Client catalog script */
export const COSMETIC_DESCRIPTIONS: Record<string, string> = {
  wing_darkangel:
    'بال فرشته تاریک سه‌بعدی با پرهای لایه‌لایه زغالی و لبه طلایی؛ همراه با هاله طلایی پشت سر. در حالت دویدن و پرش تندتر بال می‌زند و هنگام شیفت جمع می‌شود.',
  wing_bat_crimson:
    'بال خفاشی زرشکی سه‌بعدی با استخوان‌های تیره برجسته و پرده نازک زرشکی با لبه‌های کنگره‌ای. ضربه سنگین و روان خفاش با واکنش به حرکت بازیکن.',
  wing_bat_amethyst:
    'بال خفاشی با رنگ بنفش آمتیست؛ استخوان‌های تیره برجسته، پرده بنفش دانه‌دانه و لبه‌های کنگره‌ای با خط دور روشن.',
  acc_santa_boots:
    'چکمه‌های براق قرمز بابانوئل با زیره مشکی، بند با سگک طلایی و حلقه پف‌دار خز سفید؛ سازگار با چکمه زره در بازی.',
  pet_santa:
    'بابانوئل کوچولو با کیسه هدیه که دنبالتان راه می‌رود؛ همراه با انیمیشن سورتمه و گوزن‌ها که برای سایر بازیکنان معین نیز قابل مشاهده است.',
  shield_galaxy:
    'شیلد گرد روی دست چپ: دیسک کهکشانی چرخان پر از ستاره با سیاره درخشان در مرکز؛ در نمای اول‌شخص نیز نمایش داده می‌شود.',
  shield_xmas:
    'شیلد گرد کریسمسی روی دست چپ با لبه آبنباتی قرمز و سفید، حلقه سبز، دانه برف بزرگ و قبه طلایی.',
  acc_santa_beard:
    'ریش پرپشت و پفی بابانوئل با سبیل پیچ‌دار روی صورت؛ موقعیت و اندازه آن در منوی کلاینت قابل تنظیم است.',
  acc_santa_staff:
    'عصای آبنباتی قرمز و سفید با حلقه طلایی، پاپیون سبز و زنگوله؛ هنگام خالی بودن دست در دست راست و در غیر این صورت روی پشت نمایش داده می‌شود.',
  acc_santa_gloves: 'دستکش‌های سفید بابانوئل با سرآستین قرمز و خز نرم روی هر دو دست.',
  acc_santa_belt: 'کمربند پهن مشکی بابانوئل با سگک بزرگ طلایی.',
  acc_santa_neck: 'گردنبند طلایی با سه زنگوله کریسمسی و شاخه برگ راج با میوه‌های قرمز.',
  wing_void:
    'بال پیکسلی سبک اندر با استخوان‌های برجسته، پرده بنفش و ستاره‌های چشمک‌زن؛ با بال‌زدن روان و بدون افت فریم.',
  acc_shades:
    'عینک پیکسلی معروف با درخشش سفید روی شیشه‌ها؛ جای‌گذاری، اندازه، رنگ فریم و رنگ شیشه در منوی کلاینت قابل تنظیم است.',
  acc_necklace: 'زنجیر طلایی و بنفش با آویز کریستال درخشان معین؛ با قابلیت تنظیم رنگ کریستال.',
  acc_hat: 'کلاه کاپیتان با لبه‌های طلایی، نشان الماس معین و پر بنفش؛ با قابلیت شخصی‌سازی رنگ تزئینات.',
  pet_box:
    'ربات جعبه‌ای روی دو شنی که دنبالتان می‌آید، با چشم‌های دوربینی اطراف را اسکن می‌کند و دست بیلچه‌ای‌اش را تکان می‌دهد.',
  pet_robot:
    'ربات همراه که روی بلوک‌ها کنار شما راه می‌رود، دورتان می‌چرخد، می‌پرد و دست تکان می‌دهد.',
  cape_matinpropl: 'شنل اختصاصی «PRO PL» متین؛ رایگان و نامحدود برای همه بازیکنان معین کلاینت.',
  cape_nexred: 'شنل قرمز رسمی معین کلاینت؛ رایگان برای تمام کاربران.',
  cape_hairex: 'شنل رسمی Hairex؛ از هر خرید سهم پارتنر به او تعلق می‌گیرد و زیر شنل برچسب Partner نمایش داده می‌شود.',
  cape_mesterlimit: 'شنل رسمی Mester Limit با نماد بی‌نهایت بنفش؛ دارای برچسب Partner در بازی.',
  cape_catchina: 'طرح گربه سیاه کنار معبد چینی زیر شکوفه‌های صورتی.',
  cape_crimson: 'طرح اژدهای سرخ چینی با نور سبز و دود قرمز.',
  cape_bluespark: 'طرح صاعقه آبی درخشان روی زمینه تاریک.',
  cape_belle: 'طرح دختر انیمه‌ای با کلاه کریسمس و درخت نورانی.',
  cape_arctic: 'طرح شب برفی آبی با فانوس و دانه‌های برف؛ رایگان برای همه.',
};

/** Showcase priority order from Moein Client */
export const SHOP_ORDER: string[] = [
  'wing_darkangel', 'acc_santa_boots', 'wing_bat_crimson', 'wing_bat_amethyst', 'pet_santa',
  'shield_galaxy', 'wing_dragon', 'shield_xmas', 'pet_dragon', 'acc_santa_beard',
  'acc_santa_staff', 'wing_cosmic', 'pet_puff', 'wing_void', 'acc_santa_hat',
  'wing_achaemenid', 'pet_box', 'wing_seraph', 'fx_orbit', 'pet_robot',
  'wing_angel', 'pet_pal', 'wing_eagle', 'fx_smoke', 'pet_pup',
  'wing_autumn', 'wing_bat', 'acc_santa_gloves', 'acc_santa_neck', 'acc_santa_belt',
  'acc_hat', 'acc_sun_hat', 'fx_hearts', 'fx_cool', 'acc_shades',
  'acc_necklace', 'fx_banana',
];

/**
 * Editable Moein Client cosmetic catalog (ported from uploaded app.js FALLBACK).
 * Note: Online payment gateway is not connected in this preview; prices reflect
 * the uploaded Moein Client catalog reference and ordering is handled manually via Rubika.
 */
export const CATALOG: CosmeticItem[] = [
  { id: 'wing_darkangel', type: 'wing', title: 'Dark Angel Wings', fa: 'بال فرشته تاریک + هاله', price: 449000, orig: 540000, sort: 1.05, accent: '#f59e0b' },
  { id: 'wing_bat_crimson', type: 'wing', title: 'Crimson Bat Wings', fa: 'بال خفاشی زرشکی', price: 269000, orig: 320000, sort: 1.15, accent: '#f43f5e' },
  { id: 'wing_bat_amethyst', type: 'wing', title: 'Amethyst Bat Wings', fa: 'بال خفاشی بنفش', price: 269000, orig: 320000, sort: 1.16, accent: '#a855f7' },
  { id: 'pet_santa', type: 'pet', title: 'Santa Pet', fa: 'پت بابانوئل + سورتمه', price: 599000, orig: 720000, sort: 1.1, accent: '#ef4444' },
  { id: 'shield_galaxy', type: 'shield', title: 'Galaxy Shield', fa: 'شیلد کهکشانی', price: 249000, orig: 300000, sort: 1.2, accent: '#38bdf8' },
  { id: 'shield_xmas', type: 'shield', title: 'Christmas Shield', fa: 'شیلد کریسمسی', price: 199000, orig: 240000, sort: 1.3, accent: '#22c55e' },
  { id: 'acc_santa_beard', type: 'beard', title: 'Santa Beard', fa: 'ریش بابانوئل', price: 149000, orig: 180000, sort: 1.4, accent: '#e2e8f0' },
  { id: 'acc_santa_staff', type: 'staff', title: 'Candy Cane Staff', fa: 'عصای بابانوئل', price: 179000, orig: 220000, sort: 1.5, accent: '#fb7185' },
  { id: 'acc_santa_gloves', type: 'gloves', title: 'Santa Gloves', fa: 'دستکش بابانوئل', price: 129000, orig: 160000, sort: 1.6, accent: '#f87171' },
  { id: 'acc_santa_belt', type: 'belt', title: 'Santa Belt', fa: 'کمربند بابانوئل', price: 99000, orig: 120000, sort: 1.7, accent: '#fbbf24' },
  { id: 'acc_santa_boots', type: 'boots', title: 'Santa Boots', fa: 'چکمه بابانوئل', price: 139000, orig: 170000, sort: 1.75, accent: '#ef4444' },
  { id: 'acc_santa_neck', type: 'necklace', title: 'Santa Necklace', fa: 'گردنبند بابانوئل', price: 149000, orig: 180000, sort: 1.8, accent: '#fbbf24' },
  { id: 'wing_dragon', type: 'wing', title: 'Ender Dragon Wings', fa: 'بال اندر دراگون', price: 129000, orig: 160000, sort: 5, accent: '#8b5cf6' },
  { id: 'wing_angel', type: 'wing', title: 'Angel Wings', fa: 'بال فرشته', price: 199000, orig: 240000, sort: 6, accent: '#c4b5fd' },
  { id: 'wing_bat', type: 'wing', title: 'Batman Wings', fa: 'بال بتمن', price: 299000, orig: 360000, sort: 7, accent: '#6366f1' },
  { id: 'pet_dragon', type: 'pet', title: 'Mini Dragon Pet', fa: 'پت اژدهای کوچک', price: 299000, orig: 350000, sort: 8, accent: '#a855f7' },
  { id: 'wing_void', type: 'wing', title: 'Void Wings', fa: 'بال وید', price: 249000, orig: 299000, sort: 9, accent: '#7c3aed' },
  { id: 'acc_shades', type: 'glasses', title: 'Pixel Shades', fa: 'عینک پیکسلی', price: 150000, orig: 180000, sort: 10, accent: '#22d3ee' },
  { id: 'acc_necklace', type: 'necklace', title: 'Moein Crystal Necklace', fa: 'گردنبند کریستال معین', price: 179000, orig: 220000, sort: 11, accent: '#60a5fa' },
  { id: 'acc_hat', type: 'hat', title: 'Captain Hat', fa: 'کلاه کاپیتان', price: 199000, orig: 240000, sort: 12, accent: '#818cf8' },
  { id: 'acc_santa_hat', type: 'hat', title: 'Santa Hat', fa: 'کلاه بابانوئل', price: 149000, orig: 199000, sort: 12.5, accent: '#f43f5e' },
  { id: 'acc_sun_hat', type: 'hat', title: 'Sun Hat', fa: 'کلاه آفتابی', price: 169000, orig: 210000, sort: 12.6, accent: '#fbbf24' },
  { id: 'pet_robot', type: 'pet', title: 'Moein Bot', fa: 'ربات معین‌بات', price: 349000, orig: 420000, sort: 13, accent: '#38bdf8' },
  { id: 'pet_pup', type: 'pet', title: 'Robo Pup', fa: 'ربات سگ روبو‌پاپ', price: 499000, orig: 590000, sort: 14, accent: '#60a5fa' },
  { id: 'wing_cosmic', type: 'wing', title: 'Cosmic Dragon Wings', fa: 'بال اژدهای کیهانی', price: 229000, orig: 275000, sort: 15, accent: '#38bdf8' },
  { id: 'pet_box', type: 'pet', title: 'Box Bot', fa: 'ربات جعبه‌ای', price: 549000, orig: 650000, sort: 16, accent: '#818cf8' },
  { id: 'pet_puff', type: 'pet', title: 'Puffy', fa: 'ربات بادکنکی پافی', price: 699000, orig: 840000, sort: 16.2, accent: '#c084fc' },
  { id: 'pet_pal', type: 'pet', title: 'Shoulder Pal', fa: 'پت روی‌شانه', price: 299000, orig: 360000, sort: 16.4, accent: '#22d3ee' },
  { id: 'wing_eagle', type: 'wing', title: 'Eagle Wings', fa: 'بال عقاب', price: 279000, orig: 330000, sort: 17, accent: '#94a3b8' },
  { id: 'wing_seraph', type: 'wing', title: 'Seraph Wings', fa: 'بال فرشته سفید', price: 399000, orig: 480000, sort: 17.2, accent: '#e0f2fe' },
  { id: 'wing_achaemenid', type: 'wing', title: 'Achaemenid Wings', fa: 'بال هخامنشی', price: 399000, orig: 480000, sort: 17.4, accent: '#f59e0b' },
  { id: 'wing_autumn', type: 'wing', title: 'Autumn Branch Wings', fa: 'بال شاخه پاییزی', price: 349000, orig: 420000, sort: 17.6, accent: '#fb923c' },
  { id: 'fx_hearts', type: 'fx', title: 'Heart Particles', fa: 'پارتیکل قلب', price: 150000, orig: 180000, sort: 16, accent: '#f472b6' },
  { id: 'fx_banana', type: 'fx', title: 'Banana Particles', fa: 'پارتیکل موز', price: 150000, orig: 180000, sort: 17, accent: '#facc15' },
  { id: 'fx_cool', type: 'fx', title: 'Cool Face Particles', fa: 'پارتیکل ایموجی عینکی', price: 179000, orig: 220000, sort: 18, accent: '#38bdf8' },
  { id: 'fx_orbit', type: 'fx', title: 'Orbit Drones', fa: 'ربات‌های چرخان دور بدن', price: 399000, orig: 480000, sort: 18.2, accent: '#818cf8' },
  { id: 'fx_smoke', type: 'fx', title: 'Smoke', fa: 'دود رنگی', price: 249000, orig: 300000, sort: 18.4, accent: '#a78bfa' },
  { id: 'cape_nexa', type: 'cape', title: 'Nexa Fan 1', fa: 'شنل نکسا فن ۱', price: 99000, orig: 120000, sort: 1, accent: '#8b5cf6' },
  { id: 'cape_iran', type: 'cape', title: 'IRAN TAMADON', fa: 'شنل ایران تمدن', price: 129000, orig: 160000, sort: 2, accent: '#22d3ee' },
  { id: 'cape_girl', type: 'cape', title: 'Anime Girl', fa: 'شنل دختر انیمه', price: 149000, orig: 180000, sort: 3, accent: '#ec4899' },
  { id: 'cape_batman', type: 'cape', title: 'Batman', fa: 'شنل بتمن', price: 169000, orig: 200000, sort: 4, accent: '#6366f1' },
  { id: 'cape_hairex', type: 'cape', title: 'Hairex', fa: 'شنل هیرکس', price: 100000, orig: 120000, sort: 21, partner: 'Hairex', accent: '#a855f7' },
  { id: 'cape_mesterlimit', type: 'cape', title: 'Mester Limit', fa: 'شنل مستر لیمیت', price: 100000, orig: 120000, sort: 22, partner: 'Mester Limit', accent: '#7c3aed' },
  { id: 'cape_catchina', type: 'cape', title: 'Cat in China', fa: 'شنل گربه در چین', price: 75000, orig: 90000, sort: 23, accent: '#f472b6' },
  { id: 'cape_crimson', type: 'cape', title: 'Crimson Dragon', fa: 'شنل اژدهای سرخ', price: 75000, orig: 90000, sort: 24, accent: '#ef4444' },
  { id: 'cape_bluespark', type: 'cape', title: 'Blue Spark', fa: 'شنل جرقه آبی', price: 50000, orig: 60000, sort: 25, accent: '#38bdf8' },
  { id: 'cape_belle', type: 'cape', title: 'Crimson Belle', fa: 'شنل کریمسون بل', price: 100000, orig: 120000, sort: 26, accent: '#fb7185' },
  { id: 'cape_santa2', type: 'cape', title: 'Santa Cape', fa: 'شنل بابانوئل', price: 75000, orig: 90000, sort: 27, accent: '#ef4444' },
  { id: 'cape_nexred', type: 'cape', title: 'MoeinClient Red', fa: 'شنل معین کلاینت قرمز', price: 0, free: true, sort: 0.4, accent: '#ef4444' },
  { id: 'cape_arctic', type: 'cape', title: 'Arctic Angel', fa: 'شنل آرکتیک انجل', price: 0, free: true, sort: 0.45, accent: '#38bdf8' },
  { id: 'cape_santa', type: 'cape', title: 'Santa Cape Free', fa: 'شنل بابانوئل رایگان', price: 0, free: true, sort: 0.46, accent: '#f43f5e' },
  { id: 'cape_matinpropl', type: 'cape', title: 'MatinProPL', fa: 'شنل متین پرو پی‌ال', price: 0, free: true, sort: 0.5, accent: '#8b5cf6' },
];

export const FEATURED_COSMETIC_IDS = [
  'wing_darkangel',
  'wing_dragon',
  'pet_dragon',
  'shield_galaxy',
  'cape_nexa',
  'cape_matinpropl',
];

export const FEATURES: FeatureItem[] = [
  {
    icon: 'bolt',
    title: 'عملکرد و سرعت بالا',
    description: 'تجربه‌ای روان با عملکرد بهینه، فریم‌ریت بالا و اتصال پایدار برای رقابت‌های PvP و BedWars.',
  },
  {
    icon: 'wing',
    title: 'کازمتیک‌های اختصاصی',
    description: 'شنل‌های متحرک، بال‌ها و پت‌های سه‌بعدی با قابلیت نمایش برای سایر بازیکنان معین کلاینت.',
  },
  {
    icon: 'sliders',
    title: 'شخصی‌سازی پیشرفته',
    description: 'از چیدمان HUD و کی‌استروک تا CPS، پینگ، وضعیت آرمور و زوم؛ همه‌چیز مطابق سلیقه شما.',
  },
  {
    icon: 'sync',
    title: 'نصب آسان و سریع',
    description: 'بدون دردسر تنظیمات و نصب دستی؛ لانچر را اجرا کنید و مستقیماً وارد بازی شوید.',
  },
  {
    icon: 'shield',
    title: 'سیستم مالکیت امن',
    description: 'مالکیت آیتم‌ها به‌صورت سروری بررسی می‌شود تا هر کازمتیک تنها توسط صاحب حساب استفاده شود.',
  },
  {
    icon: 'gift',
    title: 'خرید و ردیم کد هدیه',
    description: 'کازمتیک دلخواهتان را سفارش دهید یا با کد هدیه برای دوستانتان به‌صورت دائمی فعال کنید.',
  },
  {
    icon: 'user',
    title: 'حساب کاربری یکپارچه',
    description: 'یک حساب برای دسترسی به وب‌سایت، لانچر و کازمتیک‌های اختصاصی در داخل بازی.',
  },
  {
    icon: 'flag',
    title: 'طراحی‌شده برای گیمرهای ایرانی',
    description: 'رابط کاربری فارسی و راست‌به‌چپ، هماهنگ با نیاز و سرعت اتصال کاربران ایرانی.',
  },
];

export const STEPS: StepItem[] = [
  {
    step: '۰۱',
    title: 'دانلود کلاینت',
    description: 'نسخه نصب متناسب با ویندوز و معماری سیستم خود را از بخش دانلود انتخاب کنید.',
  },
  {
    step: '۰۲',
    title: 'نصب سریع لانچر',
    description: 'فایل نصب را اجرا کرده و مراحل راه‌اندازی Moein Client را در چند ثانیه تکمیل کنید.',
  },
  {
    step: '۰۳',
    title: 'اجرای بازی',
    description: 'حساب خود را متصل کنید و با یک کلیک وارد دنیای Minecraft 1.8.9 شوید.',
  },
  {
    step: '۰۴',
    title: 'کشف امکانات و کازمتیک‌ها',
    description: 'ماژول‌ها، HUD و ظاهر کاراکتر خود را با شنل‌ها و بال‌های دلخواه شخصی‌سازی کنید.',
  },
];

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: 'معین کلاینت چیست؟',
    answer: 'یک کلاینت و لانچر ایرانی برای ماینکرفت ۱.۸.۹ با امکانات تخصصی و بهینه‌سازی‌شده برای PvP و BedWars.',
  },
  {
    question: 'آیا معین کلاینت در اینترنت ملی کار می‌کند؟',
    answer: 'بله، طراحی زیرساخت آن به‌گونه‌ای است که با شرایط شبکه کاربران ایرانی سازگار باشد. این پروژه مستقل است و وابستگی رسمی به Mojang یا Microsoft ندارد.',
  },
  {
    question: 'آیا برای بازی کردن ثبت‌نام ضروری است؟',
    answer: 'خیر، می‌توانید بدون حساب کاربری بازی کنید؛ اما برای ثبت و نگهداری کازمتیک‌ها و ردیم کد به حساب کاربری نیاز دارید.',
  },
  {
    question: 'کدام نسخه‌های ویندوز پشتیبانی می‌شوند؟',
    answer: 'برای ویندوز ۱۰ و ۱۱ نسخه ۶۴بیتی و برای ویندوز ۷ نسخه‌های ۳۲ و ۶۴بیتی به‌صورت جداگانه ارائه می‌شوند.',
  },
  {
    question: 'آیا کازمتیک‌ها دائمی هستند؟',
    answer: 'بله؛ هر آیتمی که خریداری یا با کد هدیه فعال کنید به‌صورت همیشگی روی حساب شما ثبت می‌شود.',
  },
  {
    question: 'برای همکاری و پارتنری چطور اقدام کنم؟',
    answer: 'از طریق بخش پشتیبانی و کانال‌های رسمی معین کلاینت (آپارات و روبیکا) با تیم پروژه در ارتباط باشید.',
  },
];

export const SHOWCASE_ASSETS: ShowcaseAsset[] = [
  {
    id: 'dragon-shaded',
    title: 'نماد اژدهای بنفش Moein',
    subtitle: 'هویت بصری اصلی',
    description: 'تصویرسازی اصلی اژدهای نئونی بنفش در میان ابرهای درخشان؛ الهام‌بخش طراحی Dark Liquid Glass و فضای اصلی معین کلاینت.',
    src: ASSETS.dragonShaded,
    blend: true,
    tag: 'اثر اصلی آپلودشده',
  },
  {
    id: 'nex-logo',
    title: 'لوگوی رسمی Moein Client',
    subtitle: 'نشان الماس نئونی',
    description: 'نشان الماسی M با گرادیان بنفش به آبی الکتریک و سیان؛ حفظ‌شده در تناسب، رنگ و هویت بصری معین کلاینت.',
    src: ASSETS.logo,
    blend: false,
    tag: 'لوگوی رسمی',
  },
  {
    id: 'dragon-line',
    title: 'طرح خطی اژدهای نئونی',
    subtitle: 'لایه پارالاکس پس‌زمینه',
    description: 'تصویرسازی خطی اژدهای شرقی با هاله بنفش که در پس‌زمینه متحرک وب‌سایت و قاب‌های شیشه‌ای به کار رفته است.',
    src: ASSETS.dragonLine,
    blend: true,
    tag: 'طرح گرافیکی',
  },
  {
    id: 'dragon-shaded-alt',
    title: 'زاویه جایگزین اژدهای سایه‌دار',
    subtitle: 'عنصر نمایشی کازمتیک‌ها',
    description: 'نسخه دوم اژدهای بنفش با جزئیات روشن برای نمایش در کارت‌های ویژه و بخش معرفی کازمتیک‌های اژدهایی.',
    src: ASSETS.dragonShadedAlt,
    blend: true,
    tag: 'اثر اصلی آپلودشده',
  },
];

export const SHOP_CATEGORIES: { id: 'all' | 'cape' | 'wing' | 'gear' | 'pet' | 'fx' | 'free'; label: string }[] = [
  { id: 'all', label: 'همه آیتم‌ها' },
  { id: 'wing', label: 'بال‌ها' },
  { id: 'cape', label: 'شنل‌ها' },
  { id: 'gear', label: 'اکسسوری' },
  { id: 'pet', label: 'پت و ربات' },
  { id: 'fx', label: 'پارتیکل' },
  { id: 'free', label: 'رایگان' },
];

export const SUPPORT_TOPICS = [
  { id: 'support', label: 'پشتیبانی فنی' },
  { id: 'payment', label: 'سفارش و خرید کازمتیک' },
  { id: 'bug', label: 'گزارش مشکل یا باگ' },
  { id: 'partner', label: 'همکاری و پارتنری' },
  { id: 'other', label: 'سایر موضوعات' },
];

export function formatFaNumber(value: number): string {
  return Number(value || 0).toLocaleString('fa-IR');
}

export function getCosmeticDescription(item: CosmeticItem): string {
  if (item.description) return item.description;
  if (COSMETIC_DESCRIPTIONS[item.id]) return COSMETIC_DESCRIPTIONS[item.id];
  if (item.type === 'cape') {
    return 'شنل اختصاصی معین کلاینت با نمایش واضح روی پشت کاراکتر در داخل بازی.';
  }
  if (item.type === 'wing') {
    return 'بال سه‌بعدی با انیمیشن روان که هنگام حرکت، دویدن و پرش واکنش نشان می‌دهد.';
  }
  if (item.type === 'pet') {
    return 'پت همراه با انیمیشن اختصاصی که در بازی کنار شما حرکت می‌کند و برای کاربران معین دیده می‌شود.';
  }
  return 'اکسسوری اختصاصی معین کلاینت با قابلیت تنظیم و نمایش روی کاراکتر در بازی.';
}

export function getShopRank(item: CosmeticItem, index: number): number {
  if (item.type === 'cape') return 10000 + index;
  const orderIndex = SHOP_ORDER.indexOf(item.id);
  return orderIndex >= 0 ? orderIndex : 1000 + index;
}

export function getDiscountPercent(item: CosmeticItem): number {
  if (!item.orig || item.orig <= item.price || item.free) return 0;
  return Math.round((1 - item.price / item.orig) * 100);
}
