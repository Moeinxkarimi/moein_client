/* Nex Client website — single-page app. Talks to the NexMC server through api.php (same site, HTTPS). */
'use strict';
(() => {
const $ = (s, el) => (el || document).querySelector(s);
const $$ = (s, el) => [...(el || document).querySelectorAll(s)];
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fa = n => Number(n || 0).toLocaleString('fa-IR');
const toman = n => `${fa(n)} <small>تومان</small>`;
const date = t => t ? new Date(t).toLocaleDateString('fa-IR', { year: 'numeric', month: 'short', day: 'numeric' }) : '—';
const dateTime = t => t ? new Date(t).toLocaleString('fa-IR', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : '—';
const ago = t => { const d = Date.now() - t; const m = Math.floor(d / 60000); if (m < 1) return 'همین حالا'; if (m < 60) return fa(m) + ' دقیقه پیش'; const h = Math.floor(m / 60); if (h < 24) return fa(h) + ' ساعت پیش'; return date(t); };
const view = $('#view');
const qs = () => new URLSearchParams(location.search.slice(1));
const store = {
  get(key, fallback = null) { try { const v = localStorage.getItem(key); return v == null ? fallback : v; } catch { return fallback; } },
  set(key, value) { try { localStorage.setItem(key, value); return true; } catch { return false; } },
  remove(key) { try { localStorage.removeItem(key); } catch { /* storage can be disabled by the browser */ } }
};
const storedJSON = (key, fallback) => { try { const raw = store.get(key); return raw == null ? fallback : JSON.parse(raw); } catch { return fallback; } };

/* ------------------------------------------------------------------ state */
const S = {
  token: store.get('nex.token', ''),
  user: storedJSON('nex.user', null),
  me: null, items: [], cfg: {}, health: null, itemsFallback: false,
  cart: storedJSON('nex.cart', [])
};
const saveCart = () => { store.set('nex.cart', JSON.stringify(S.cart)); renderCartBtn(); };
function setAuth(token, user) {
  S.token = token || ''; S.user = user || null; S.me = null;
  if (token) { store.set('nex.token', token); store.set('nex.user', JSON.stringify(user)); }
  else { store.remove('nex.token'); store.remove('nex.user'); }
  renderAuth();
}

/* ------------------------------------------------------------------ api */
const ERR = {
  'bad-name': 'نام کاربری باید ۳ تا ۱۶ حرف انگلیسی، عدد یا _ باشد (همان اسم بازی).',
  'bad-password': 'رمز باید حداقل ۶ کاراکتر باشد.', 'bad-email': 'ایمیل درست نیست.',
  'name-taken': 'این اسم قبلاً ثبت شده است.', 'name-reserved': 'این نام کاربری مجاز نیست (نام‌های تستی مثل test و نام‌های رزرو شده قابل ثبت نیستند).', 'name-deleted': 'این نام متعلق به حسابی است که حذف شده و دیگر قابل ثبت نیست.', 'weak-password': 'رمز خیلی ساده است؛ یک رمز قوی‌تر انتخاب کنید.', 'confirm-name': 'برای تأیید، نام کاربری را دقیق بنویسید.', 'cannot-delete': 'این حساب (مدیر یا مالک) قابل حذف نیست.', forbidden: 'اجازه‌ی این کار را ندارید.', 'bad-role': 'نقش نامعتبر است.', 'bad-login': 'نام کاربری یا رمز اشتباه است.', banned: 'این حساب مسدود شده است.',
  'slow-down': 'تلاش‌ها زیاد بود؛ چند دقیقه بعد دوباره امتحان کنید.', 'bad-code': 'کد نامعتبر است.', 'code-used': 'این کد قبلاً استفاده شده است.',
  'already-owned': 'این آیتم را از قبل دارید.', 'pay-off': 'پرداخت آنلاین هنوز فعال نشده است.', 'shop-closed': 'فروشگاه موقتاً بسته است.',
  gateway: 'درگاه پرداخت پاسخ نداد؛ دوباره تلاش کنید.', 'need-login': 'ابتدا وارد حساب شوید.', 'signed-out': 'دوباره وارد شوید.',
  'bad-key': 'کلید مدیریت اشتباه است.', forbidden: 'دسترسی ندارید.', 'no-site': 'آدرس سایت هنوز ثبت نشده؛ یک بار دیگر امتحان کنید.',
  'bad-subject': 'موضوع تیکت کوتاه است.', 'bad-body': 'متن پیام کوتاه است.', 'too-many': 'تیکت‌های باز شما زیاد است.', 'no-ticket': 'تیکت پیدا نشد.', closed: 'این تیکت بسته شده است.',
  'bad-product': 'اطلاعات محصول کامل نیست.', 'bad-image': 'تصویر باید PNG و حداکثر ۲ مگابایت باشد.', 'bad-price': 'قیمت درست نیست.', 'bad-merchant': 'مرچنت کد درست نیست.', 'bad-order': 'این سفارش پیدا نشد.', 'bad-item': 'این آیتم پیدا نشد.', 'bad-count': 'تعداد درست نیست.', 'bad-action': 'این کار مجاز نیست.', 'no-user': 'کاربر پیدا نشد.', 'too-big': 'حجم فایل یا متن بیش از حد مجاز است.', 'wrong-name': 'نام کاربری با حساب بازی یکی نیست.', 'low-balance': 'موجودی کیف پول کافی نیست.', 'bad-amount': 'مبلغ درست نیست.', network: 'ارتباط با سرور برقرار نشد.'
};
const errText = e => ERR[e] || ERR.network;
async function api(path, body, query) {
  const q = new URLSearchParams(Object.assign({ r: path }, query || {}));
  const o = { method: body ? 'POST' : 'GET', headers: {} };
  if (body) { o.headers['Content-Type'] = 'application/json'; o.body = JSON.stringify(body); }
  if (S.token) o.headers.Authorization = 'Bearer ' + S.token;
  let r, j;
  // v1.3.1: one bad moment on the network no longer flags the site as offline — GETs get a quiet retry,
  // every call has a timeout, and the banner only appears after the server keeps failing (see setOffline).
  for (let t = 0; ; t++) {
    const ctl = 'AbortController' in window ? new AbortController() : null, tm = ctl && setTimeout(() => ctl.abort(), body ? 30000 : 20000);
    if (ctl) o.signal = ctl.signal;
    try { r = await fetch('/api.php?' + q, o); j = await r.json(); }
    catch { r = null; j = null; }
    finally { if (tm) clearTimeout(tm); }
    const netFail = !j || (j.error === 'network' && r.status >= 500);
    if (!netFail || body || t >= 1) break;
    await new Promise(ok => setTimeout(ok, 900));
  }
  if (!j) { setOffline(true); throw new Error('network'); }
  if (j && j.error === 'unknown route' && r.status === 404) { setOffline(true); throw new Error('network'); }
  if (r.status === 401 && S.token && (j.error === 'need-login' || j.error === 'signed-out')) setAuth();
  if (j && j.error === 'network') setOffline(true); else if (r.status < 500) setOffline(false);
  if (!j.ok) throw new Error(j.error || 'network');
  return j;
}
async function loadMe(force) {
  if (!S.token) return null;
  if (S.me && !force) return S.me;
  try { S.me = await api('/api/me'); $('#navAdmin').hidden = !(S.me.user.admin || (S.me.user.staff && (S.me.user.perms || []).length)); return S.me; } catch { return null; }
}
const owns = id => !!(S.me && S.me.owned.some(o => o.item === id)) || !!(item(id) || {}).free;
const fileUrl = name => '/api.php?' + new URLSearchParams({ r: '/files/' + name });

/* ------------------------------------------------------------------ fallback catalog (server unreachable) */
const FALLBACK = [
  { id: 'cape_nexa', type: 'cape', title: 'Nexa Fan 1', fa: 'شنل نکسا فن 1', price: 99000, orig: 120000, sort: 1 },
  { id: 'cape_iran', type: 'cape', title: 'IRAN TAMADON', fa: 'شنل ایران تمدن', price: 129000, orig: 160000, sort: 2 },
  { id: 'cape_girl', type: 'cape', title: 'Anime Girl', fa: 'شنل دختر انیمه', price: 149000, orig: 180000, sort: 3 },
  { id: 'cape_batman', type: 'cape', title: 'Batman', fa: 'شنل بتمن', price: 169000, orig: 200000, sort: 4 },
  { id: 'wing_dragon', type: 'wing', title: 'Ender Dragon Wings', fa: 'بال اندر دراگون', price: 129000, orig: 160000, sort: 5 },
  { id: 'wing_angel', type: 'wing', title: 'Angel Wings', fa: 'بال فرشته', price: 199000, orig: 240000, sort: 6 },
  { id: 'wing_bat', type: 'wing', title: 'Batman Wings', fa: 'بال بتمن', price: 299000, orig: 360000, sort: 7 },
  { id: 'pet_dragon', type: 'pet', title: 'Mini Dragon Pet', fa: 'پت اژدهای کوچک', price: 299000, orig: 350000, sort: 8 },
  { id: 'wing_void', type: 'wing', title: 'Void Wings', fa: 'بال وید', price: 249000, orig: 299000, sort: 9 },
  { id: 'acc_shades', type: 'glasses', title: 'Pixel Shades', fa: 'عینک پیکسلی', price: 150000, orig: 180000, sort: 10 },
  { id: 'acc_necklace', type: 'necklace', title: 'Nex Crystal Necklace', fa: 'گردنبند کریستال نکس', price: 179000, orig: 220000, sort: 11 },
  { id: 'acc_hat', type: 'hat', title: 'Captain Hat', fa: 'کلاه کاپیتان', price: 199000, orig: 240000, sort: 12 },
  { id: 'acc_santa_hat', type: 'hat', title: 'Santa Hat', fa: 'کلاه بابانوئل', price: 149000, orig: 199000, sort: 12.5 },
  { id: 'acc_sun_hat', type: 'hat', title: 'Sun Hat', fa: 'کلاه آفتابی', price: 169000, orig: 210000, sort: 12.6 },
  { id: 'pet_robot', type: 'pet', title: 'Nex Bot', fa: 'ربات نکس‌بات', price: 349000, orig: 420000, sort: 13 },
  { id: 'pet_pup', type: 'pet', title: 'Robo Pup', fa: 'ربات سگ روبو‌پاپ', price: 499000, orig: 590000, sort: 14 },
  { id: 'pet_puff', type: 'pet', title: 'Puffy', fa: 'ربات بادکنکی پافی', price: 699000, orig: 840000, sort: 16.2 },
  { id: 'pet_pal', type: 'pet', title: 'Shoulder Pal', fa: 'پت روی‌شانه', price: 299000, orig: 360000, sort: 16.4 },
  { id: 'pet_box', type: 'pet', title: 'Box Bot', fa: 'ربات جعبه‌ای', price: 549000, orig: 650000, sort: 16 },
  { id: 'wing_cosmic', type: 'wing', title: 'Cosmic Dragon Wings', fa: 'بال اژدهای کیهانی', price: 229000, orig: 275000, sort: 15 },
  { id: 'wing_eagle', type: 'wing', title: 'Eagle Wings', fa: 'بال عقاب', price: 279000, orig: 330000, sort: 17 },
  { id: 'wing_seraph', type: 'wing', title: 'Seraph Wings', fa: 'بال فرشته سفید', price: 399000, orig: 480000, sort: 17.2 },
  { id: 'wing_achaemenid', type: 'wing', title: 'Achaemenid Wings', fa: 'بال هخامنشی', price: 399000, orig: 480000, sort: 17.4 },
  { id: 'wing_autumn', type: 'wing', title: 'Autumn Branch Wings', fa: 'بال شاخه پاییزی', price: 349000, orig: 420000, sort: 17.6 },
  { id: 'fx_hearts', type: 'fx', title: 'Heart Particles', fa: 'پارتیکل قلب', price: 150000, orig: 180000, sort: 16 },
  { id: 'fx_banana', type: 'fx', title: 'Banana Particles', fa: 'پارتیکل موز', price: 150000, orig: 180000, sort: 17 },
  { id: 'fx_cool', type: 'fx', title: 'Cool Face Particles', fa: 'پارتیکل ایموجی عینکی', price: 179000, orig: 220000, sort: 18 },
  { id: 'fx_orbit', type: 'fx', title: 'Orbit Drones', fa: 'ربات‌های چرخان دور بدن', price: 399000, orig: 480000, sort: 18.2 },
  { id: 'fx_smoke', type: 'fx', title: 'Smoke', fa: 'دود رنگی', price: 249000, orig: 300000, sort: 18.4 },
  { id: 'cape_hairex', type: 'cape', title: 'Hairex', fa: 'شنل هیرکس', price: 100000, orig: 120000, sort: 21, partner: 'Hairex' },
  { id: 'cape_mesterlimit', type: 'cape', title: 'Mester Limit', fa: 'شنل مستر لیمیت', price: 100000, orig: 120000, sort: 22, partner: 'Mester Limit' },
  { id: 'cape_catchina', type: 'cape', title: 'Cat in China', fa: 'شنل گربه در چین', price: 75000, orig: 90000, sort: 23 },
  { id: 'cape_crimson', type: 'cape', title: 'Crimson Dragon', fa: 'شنل اژدهای سرخ', price: 75000, orig: 90000, sort: 24 },
  { id: 'cape_bluespark', type: 'cape', title: 'Blue Spark', fa: 'شنل جرقه آبی', price: 50000, orig: 60000, sort: 25 },
  { id: 'cape_belle', type: 'cape', title: 'Crimson Belle', fa: 'شنل کریمسون بل', price: 100000, orig: 120000, sort: 26 },
  { id: 'cape_santa2', type: 'cape', title: 'Santa Cape', fa: 'شنل بابانوئل', price: 75000, orig: 90000, sort: 27 },
  // v1.2 client: the Christmas set, the Santa pet with its sleigh and the round shields
  { id: 'pet_santa', type: 'pet', title: 'Santa Pet', fa: 'پت بابانوئل + سورتمه', price: 599000, orig: 720000, sort: 1.1 },
  { id: 'shield_galaxy', type: 'shield', title: 'Galaxy Shield', fa: 'شیلد کهکشانی', price: 249000, orig: 300000, sort: 1.2 },
  { id: 'shield_xmas', type: 'shield', title: 'Christmas Shield', fa: 'شیلد کریسمسی', price: 199000, orig: 240000, sort: 1.3 },
  { id: 'acc_santa_beard', type: 'beard', title: 'Santa Beard', fa: 'ریش بابانوئل', price: 149000, orig: 180000, sort: 1.4 },
  { id: 'acc_santa_staff', type: 'staff', title: 'Candy Cane Staff', fa: 'عصای بابانوئل', price: 179000, orig: 220000, sort: 1.5 },
  { id: 'acc_santa_gloves', type: 'gloves', title: 'Santa Gloves', fa: 'دستکش بابانوئل', price: 129000, orig: 160000, sort: 1.6 },
  { id: 'acc_santa_belt', type: 'belt', title: 'Santa Belt', fa: 'کمربند بابانوئل', price: 99000, orig: 120000, sort: 1.7 },
  { id: 'acc_santa_neck', type: 'necklace', title: 'Santa Necklace', fa: 'گردنبند بابانوئل', price: 149000, orig: 180000, sort: 1.8 },
  // v1.3 beta: Santa boots and three new 3D wings
  { id: 'acc_santa_boots', type: 'boots', title: 'Santa Boots', fa: 'چکمه بابانوئل', price: 139000, orig: 170000, sort: 1.75 },
  { id: 'wing_darkangel', type: 'wing', title: 'Dark Angel Wings', fa: 'بال فرشته تاریک + هاله', price: 449000, orig: 540000, sort: 1.05 },
  { id: 'wing_bat_crimson', type: 'wing', title: 'Crimson Bat Wings', fa: 'بال خفاشی زرشکی', price: 269000, orig: 320000, sort: 1.15 },
  { id: 'wing_bat_amethyst', type: 'wing', title: 'Amethyst Bat Wings', fa: 'بال خفاشی بنفش', price: 269000, orig: 320000, sort: 1.16 },
  { id: 'cape_matinpropl', type: 'cape', title: 'MatinProPL', fa: 'شنل متین پرو پی‌ال', price: 0, free: true, sort: 0.5 },
  { id: 'cape_nexred', type: 'cape', title: 'NexClient Red', fa: 'شنل نکس کلاینت قرمز', price: 0, free: true, sort: 0.4 },
  { id: 'cape_arctic', type: 'cape', title: 'Arctic Angel', fa: 'شنل آرکتیک انجل', price: 0, free: true, sort: 0.45 },
  { id: 'cape_santa', type: 'cape', title: 'Santa Cape Free', fa: 'شنل بابانوئل رایگان', price: 0, free: true, sort: 0.46 }
];
/* v1.0.6 cosmetics: shown as turntable animations rendered with the client itself (assets/cos/anim_<id>.webp) */
// v1.3beta: every catalogue cosmetic now has a real animated render (assets/cos/anim_<id>.webp) + a still fallback.
const ANIM = ['wing_angel', 'wing_void', 'wing_dragon', 'wing_cosmic', 'wing_eagle', 'wing_seraph', 'wing_achaemenid', 'wing_autumn', 'wing_bat',
  'acc_shades', 'acc_necklace', 'acc_hat', 'acc_santa_hat', 'acc_sun_hat',
  'pet_dragon', 'pet_robot', 'pet_pup', 'pet_box', 'pet_puff', 'pet_pal',
  'fx_hearts', 'fx_banana', 'fx_cool', 'fx_smoke', 'fx_orbit',
  'pet_santa', 'shield_galaxy', 'shield_xmas', 'acc_santa_beard', 'acc_santa_staff', 'acc_santa_gloves', 'acc_santa_belt', 'acc_santa_neck',
  'wing_darkangel', 'wing_bat_crimson', 'wing_bat_amethyst', 'acc_santa_boots'];
const TEXTURE_PREVIEW = {};
const PREVIEW_PENDING = new Set();
const previewKind = it => ANIM.includes(it.id) ? 'animated' : TEXTURE_PREVIEW[it.id] ? 'texture' : PREVIEW_PENDING.has(it.id) ? 'pending' : 'live';
const previewLabel = it => {
  const en = isEnglish();
  return previewKind(it) === 'animated' ? (en ? 'Animated render' : 'رندر متحرک')
    : previewKind(it) === 'texture' ? (en ? 'Client texture' : 'تکسچر واقعی کلاینت')
    : previewKind(it) === 'pending' ? (en ? 'Render asset needed' : 'دارایی رندر لازم است')
    : (en ? 'Interactive preview' : 'پیش‌نمایش تعاملی');
};
const GEAR = ['glasses', 'necklace', 'hat', 'beard', 'gloves', 'belt', 'staff', 'shield', 'boots'];
/* roles: owner (red), media / partner (gold), staff (green) */
const ROLE = { owner: ['OWNER', '#ff2a35'], media: ['PARTNER', '#ffc21a'], staff: ['STAFF', '#2fe36a'], vip: ['VIP', '#9b6bff'] };
const roleBadge = r => ROLE[r] ? `<span class="rolebadge" style="--rc:${ROLE[r][1]}"><img src="assets/img/roles/${r}.png" alt="">${ROLE[r][0]}</span>` : '';
const blockedBadge = () => `<span class="blocked"><img src="assets/img/icon.png" alt="">BLOCKED</span>`;
async function ensureItems() {
  if (S.items.length && !S.itemsFallback && Date.now() - (S.itemsAt || 0) < 60000) return;
  try { S.items = (await api('/api/catalog')).items.filter(i => i && i.id !== 'cape_ryvex' && i.id !== 'cape_radinvex').sort((a, b) => a.sort - b.sort); S.itemsFallback = false; S.itemsAt = Date.now(); }
  catch { if (!S.items.length) { S.items = FALLBACK.slice(); S.itemsFallback = true; } }
}
let offFails = 0, offShown = false, offCheckT = 0;
function setOffline(on) {
  const b = $('#statusBar'); if (!b) return;
  if (location.protocol === 'file:') { b.textContent = 'این صفحه مستقیم از روی فایل باز شده است. سایت را روی هاست (cPanel) باز کنید تا ثبت‌نام، فروشگاه و تیکت کار کنند.'; b.classList.add('on'); return; }
  if (!on) { offFails = 0; clearTimeout(offCheckT); if (offShown) { offShown = false; b.classList.remove('on'); setTimeout(() => { if (!offShown) b.textContent = ''; }, 400); } return; }
  offFails++;
  // first failure: confirm with a quick health check a few seconds later instead of alarming the visitor
  if (offFails < 2) { clearTimeout(offCheckT); offCheckT = setTimeout(() => { healthP = null; loadHealth(); }, 4000); return; }
  if (offShown) return;
  offShown = true;
  b.textContent = 'اتصال به سرور نکس برقرار نیست؛ ثبت‌نام، خرید و تیکت موقتاً کار نمی‌کند. چند دقیقه بعد دوباره امتحان کنید.';
  b.classList.add('on');
}

/* ------------------------------------------------------------------ icons + ui bits */
const I = {
  bolt: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>', wing: '<path d="M3 12c4-6 10-8 18-8-2 6-6 10-12 11"/><path d="M3 12c3 1 6 1 9-1"/><path d="M5 17c3 0 6-1 8-3"/>',
  sync: '<path d="M21 12a9 9 0 0 1-15.5 6.3L3 16"/><path d="M3 12A9 9 0 0 1 18.5 5.7L21 8"/><path d="M21 3v5h-5M3 21v-5h5"/>', shield: '<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z"/><path d="m9 12 2 2 4-4"/>',
  sliders: '<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>', globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>',
  gift: '<rect x="3" y="8" width="18" height="13" rx="2"/><path d="M12 8v13M3 12h18M12 8S10 3 7.5 4 9 8 12 8zm0 0s2-5 4.5-4S15 8 12 8z"/>', dl: '<path d="M12 3v12m0 0-5-5m5 5 5-5M4 19h16"/>',
  cart: '<path d="M6 6h15l-1.5 9h-12z"/><path d="M6 6 5 3H2"/><circle cx="9" cy="20" r="1.4"/><circle cx="18" cy="20" r="1.4"/>', flag: '<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>', sword: '<path d="M14.5 3H21v6.5L10 20.5 3.5 14z"/><path d="m6 17-3 3M8 13l3 3"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>', spark: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2 2M16 16l2 2M18 6l-2 2M8 16l-2 2"/>',
  send: '<path d="m22 2-7 20-4-9-9-4z"/><path d="M22 2 11 13"/>', ticket: '<path d="M21 15a2 2 0 0 1-2 2H8l-4 4V5a2 2 0 0 1 2-2h13a2 2 0 0 1 2 2z"/>',
  rotate: '<path d="M21 12a9 9 0 1 1-3-6.7"/><path d="M21 3v5h-5"/>', hand: '<path d="M18 11V6a2 2 0 0 0-4 0v5M14 10V4a2 2 0 0 0-4 0v6M10 10.5V6a2 2 0 0 0-4 0v8a8 8 0 0 0 16 0v-3a2 2 0 0 0-4 0"/>',
  check: '<path d="m5 12 5 5L20 7"/>', heart: '<path d="M12 20s-7-4.5-9.5-9A4.6 4.6 0 0 1 12 6a4.6 4.6 0 0 1 9.5 5c-2.5 4.5-9.5 9-9.5 9z"/>',
  discord: '<path d="M8 8.5c2.6-.9 5.4-.9 8 0M7.5 16c2.8 1.2 6.2 1.2 9 0"/><path d="M8.3 6 7 4.5C5.3 5 4 5.8 3 7c-1.3 3.3-1.4 6.6-.8 9.8 1.4 1.2 3 2 4.8 2.3M15.7 6 17 4.5c1.7.5 3 1.3 4 2.5 1.3 3.3 1.4 6.6.8 9.8-1.4 1.2-3 2-4.8 2.3"/><circle cx="9" cy="12.5" r="1"/><circle cx="15" cy="12.5" r="1"/>',
  telegram: '<path d="m22 3-20 8 6 2 2 6 3-4 5 4z"/><path d="m8 13 9-6-6 8"/>', insta: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1"/>',
  plus: '<path d="M12 5v14M5 12h14"/>', play: '<path d="M7 4.5v15l13-7.5z"/>', trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>', win: '<path d="M3 5.5 10.5 4.5V11.5H3zM12 4.3 21 3v8.5h-9zM3 13h7.5v7L3 19zM12 13h9v8l-9-1.3z"/>'
};
const svg = (n, extra) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ${extra || ''}>${I[n] || ''}</svg>`;
const TYPE = { cape: 'شنل', wing: 'بال', pet: 'پت', glasses: 'عینک', necklace: 'گردنبند', hat: 'کلاه', fx: 'پارتیکل', vip: 'VIP', shield: 'شیلد', beard: 'ریش', gloves: 'دستکش', belt: 'کمربند', staff: 'عصا', boots: 'چکمه' };
const TYPE_EN = { cape: 'Cape', wing: 'Wings', pet: 'Pet', glasses: 'Glasses', necklace: 'Necklace', hat: 'Hat', fx: 'Particles', vip: 'VIP', shield: 'Shield', beard: 'Beard', gloves: 'Gloves', belt: 'Belt', staff: 'Staff', boots: 'Boots' };
const isEnglish = () => !!(window.NEXLANG && window.NEXLANG() === 'en');
const typeName = type => isEnglish() ? (TYPE_EN[type] || type) : (TYPE[type] || type);
const item = id => id === 'cape_ryvex' ? { id, fa: 'محصول آرشیوی', title: 'Archived cosmetic', price: 0, type: 'cape' } : (S.items.find(i => i.id === id) || FALLBACK.find(i => i.id === id) || { id, fa: id, title: id, price: 0, type: 'cape' });
const avatar = n => `https://mc-heads.net/avatar/${encodeURIComponent(n)}/80`;
let toastT;
function toast(t, kind) { const el = $('#toast'); el.textContent = t; el.className = 'toast on ' + (kind || ''); clearTimeout(toastT); toastT = setTimeout(() => (el.className = 'toast'), 3200); }
function busy(btn, on) { if (!btn) return; btn.disabled = on; if (on) { btn.dataset.t = btn.innerHTML; btn.innerHTML = '<span class="spin" style="margin:0;width:20px;height:20px"></span>'; } else if (btn.dataset.t) btn.innerHTML = btn.dataset.t; }
function reveal() { const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .08 }); $$('.reveal', view).forEach(el => io.observe(el)); }
const priceHtml = it => { const num = n => isEnglish() ? Number(n || 0).toLocaleString('en-US') : fa(n); return it && it.free ? `<span class="prices"><span class="price free">${isEnglish() ? 'Free' : 'رایگان'} <small>${isEnglish() ? 'for everyone' : 'برای همه'}</small></span></span>` : `<span class="prices">${it && it.orig && it.orig > it.price ? `<span class="was en">${num(it.orig)}</span>` : ''}<span class="price">${num(it.price)} <small>${isEnglish() ? 'Toman' : 'تومان'}</small></span></span>`; };
const discountPct = () => { const its = S.items.filter(i => i.orig && i.orig > i.price); return its.length ? Math.max(...its.map(i => Math.round((1 - i.price / i.orig) * 100))) : 20; };
/** small picture of an item (cart, account, admin): the cape's first frame, otherwise a still of the 3D model */
const thumbOf = it => it.type === 'vip' ? 'assets/img/roles/vip.png' : it.custom && it.img ? fileUrl(it.img) : (ANIM.includes(it.id) ? `assets/cos/anim_${it.id}.webp?v=142` : TEXTURE_PREVIEW[it.id] || (it.type === 'cape' ? `assets/cos/${it.id}.jpg` : PREVIEW_PENDING.has(it.id) ? `assets/cos/preview-pending-${it.type}.svg` : `assets/cos/still_${it.id}.jpg?v=142`));

/* ------------------------------------------------------------------ live 3D previews (NexView) */
/** true right after the user dragged a 3D preview (the click that ends a drag must not open the viewer) */
const dragged = el => { const n = el && el.querySelector('.nv'); return !!(n && n.__nv && n.__nv.moved > 6); };
const FREE_IMG = { cape_matinpropl: 'assets/cos/cape_matinpropl.png' };
for (const c of ['cape_nexred', 'cape_hairex', 'cape_mesterlimit', 'cape_catchina', 'cape_crimson', 'cape_bluespark', 'cape_belle', 'cape_arctic', 'cape_santa', 'cape_santa2']) FREE_IMG[c] = `assets/cos/${c}.jpg?v=110`;   // still capes: the picture itself
const specOf = it => it.type === 'cape' ? (it.custom && it.img ? { kind: 'cape', img: fileUrl(it.img) } : FREE_IMG[it.id] ? { kind: 'cape', img: FREE_IMG[it.id] } : { kind: 'cape', id: it.id }) : it.type === 'wing' ? { kind: 'wing', id: it.id } : { kind: 'pet' };
let handles = [];
/* broken pictures: one listener for every <img data-fb> (no inline handlers, so the site works under a strict security policy) */
document.addEventListener('error', e => {
  const im = e.target;
  if (!im || im.tagName !== 'IMG' || !im.dataset || !im.dataset.fb) return;
  const fb = im.dataset.fb; delete im.dataset.fb;
  if (fb === 'remove') im.remove(); else if (fb === 'fade') im.style.opacity = '.25'; else im.src = fb;
}, true);
/* v1.0.8: light mode for weak systems - no live 3D in the grids, no blur / glass, calmer animations (same look). Auto on weak devices; switch in the footer. */
const LITE = (() => {
  try { const v = localStorage.getItem('nex.lite'); if (v === '1') return true; if (v === '0') return false; } catch { /* private mode */ }
  return false;                                                       // v1.0.9: off unless the visitor turns it on (every animation, as before)
})();
document.documentElement.classList.toggle('lite', LITE);
{ const lb = document.getElementById('liteBtn'); if (lb) { lb.textContent = LITE ? 'حالت سبک: روشن' : 'حالت سبک: خاموش'; lb.onclick = () => setLite(!LITE); } }
function setLite(on) { try { localStorage.setItem('nex.lite', on ? '1' : '0'); } catch { /* ignore */ } location.reload(); }
function stage(it, big, dist) { return `<div class="nv${big ? ' big' : ''}" data-id="${esc(it.id)}"${dist ? ` data-dist="${dist}"` : ''}></div>`; }
// v1.4 perf: an animated preview only decodes while it is on screen; off screen it shows its still frame
const animIO = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => {
  const im = e.target, want = e.isIntersecting ? im.dataset.anim : im.dataset.still;
  if (want && im.getAttribute('src') !== want) im.src = want;
}), { rootMargin: '200px 0px' }) : null;
function animWatch(im) { if (!im) return; im.dataset.still = im.getAttribute('src'); if (animIO) animIO.observe(im); else im.src = im.dataset.anim; }
function mountViews(root) {
  $$('.nv[data-id]', root || view).forEach(el => {
    if (el.__mounted) return; el.__mounted = true;
    const it = item(el.dataset.id), big = el.classList.contains('big');
    if (it.type === 'vip') { el.classList.add('nv-static', 'nv-vip'); el.innerHTML = `<img class="still" src="assets/img/roles/vip.png" alt="VIP">`; return; }
    if (ANIM.includes(it.id)) { el.classList.add('nv-static'); el.innerHTML = `<img class="still anim" decoding="async" src="assets/cos/still_${it.id}.jpg?v=142" data-anim="assets/cos/anim_${it.id}.webp?v=142" alt="${esc(it.fa)}" data-fb="${thumbOf(it)}">`; animWatch(el.firstChild); return; }
    if (TEXTURE_PREVIEW[it.id]) { el.classList.add('nv-static', 'nv-texture-preview'); el.innerHTML = `<img class="still texture" loading="lazy" decoding="async" src="${TEXTURE_PREVIEW[it.id]}" alt="${esc(it.fa)} — ${isEnglish() ? 'client texture' : 'تکسچر واقعی کلاینت'}">`; return; }
    if (PREVIEW_PENDING.has(it.id)) { el.classList.add('nv-static', 'nv-preview-pending'); el.innerHTML = `<img class="still pending-art" loading="lazy" decoding="async" src="${thumbOf(it)}" alt="${esc(it.fa)}"><span class="pending-caption">${isEnglish() ? 'Render asset not included' : 'فایل رندر در بسته نبود'}</span>`; return; }
    if (LITE && !big) { el.classList.add('nv-static'); el.innerHTML = `<img class="still" loading="lazy" src="${thumbOf(it)}" alt="${esc(it.fa)}" data-fb="fade">`; return; }
    const h = window.NexView && NexView.view(el, specOf(it), { big, zoom: big, still: thumbOf(it), dist: +el.dataset.dist || 1, yaw: el.dataset.yaw ? +el.dataset.yaw : undefined });
    if (h) handles.push(h);
    else { el.classList.add('nv-static'); el.innerHTML = `<img class="still" src="${thumbOf(it)}" alt="${esc(it.fa)}" data-fb="fade">`; }
  });
}
function dropViews(root) {
  handles = handles.filter(h => { if (!root || root.contains(h.view.el)) { h.destroy(); return false; } return true; });
  if (animIO) $$('img[data-anim]', root || document).forEach(im => animIO.unobserve(im));   // stop watching previews that are being replaced
}

/* viewer modal: big live preview with drag + zoom */
function openViewer(id) {
  const it = item(id);
  dropViews($('#viewerBody'));
  const DESC = {
    wing_darkangel: 'بال فرشتهٔ تاریک سه‌بعدی با پرهای لایه‌لایهٔ زغالی و لبهٔ طلایی؛ یک هالهٔ طلایی خاردار با ضربدرهای تیره پشت سرتان آرام می‌چرخد و بالا و پایین می‌رود. بال‌ها آرام و قدرتمند بال می‌زنند، وقتی می‌دوید یا می‌پرید تندتر و موقع شیفت جمع می‌شوند.',
    wing_bat_crimson: 'بال خفاشی زرشکی سه‌بعدی: استخوان‌های تیرهٔ برجسته از شانه تا نوک هر انگشت، پردهٔ نازک زرشکی با دانه‌های پیکسلی، لبه‌های کنگره‌ای و خط دور روشن. ضربهٔ سنگین و آرام خفاش؛ هنگام دویدن و پرش تندتر و موقع شیفت جمع می‌شود.',
    wing_bat_amethyst: 'همان بال خفاشی با رنگ بنفش آمتیست: استخوان‌های تیرهٔ برجسته، پردهٔ بنفش دانه‌دانه و لبه‌های کنگره‌ای با خط دور روشن. بال‌زدن سنگین و آرام؛ هنگام دویدن و پرش تندتر.',
    acc_santa_boots: 'چکمه‌های براق قرمز بابانوئل با زیره و پاشنهٔ مشکی، پنجهٔ گرد، بند مشکی با سگک طلایی و حلقهٔ پف‌دار خز سفید با پوم‌پوم کوچک؛ روی چکمهٔ زره هم درست می‌نشیند.',
    pet_santa: 'بابانوئل کوچولو با کیسهٔ هدیه دنبالتان راه می‌رود؛ دو بار با کلیک اسکرول (دکمهٔ وسط ماوس) رویش بزنید تا «هو هو هو» بگوید و سورتمه‌اش با چهار گوزن (و رودولف با دماغ قرمز درخشان) از بالای سرتان رد شود. بقیهٔ بازیکنان نکس هم آن را می‌بینند و می‌شنوند.',
    shield_galaxy: 'شیلد گرد روی دست چپ: یک دیسک کهکشانی که آرام می‌چرخد، پر از ستاره، با یک سیارهٔ درخشان در وسط؛ در حالت اول‌شخص هم پایین سمت چپ صفحه دیده می‌شود.',
    shield_xmas: 'شیلد گرد کریسمسی روی دست چپ: لبهٔ آبنباتی قرمز و سفید، حلقهٔ سبز با میوه‌های قرمز درخشان، دانهٔ برف بزرگ و قبهٔ طلایی.',
    acc_santa_beard: 'ریش پرپشت و پفی بابانوئل با سبیل پیچ‌دار روی صورت؛ بالا/پایین، جلو/عقب و اندازهٔ آن در منوی کلاینت قابل تنظیم است.',
    acc_santa_staff: 'عصای آبنباتی قرمز و سفید با حلقهٔ طلایی، پاپیون سبز و زنگوله؛ وقتی دستتان خالی است در دست راست، وگرنه روی پشت.',
    acc_santa_gloves: 'دستکش‌های سفید بابانوئل با سرآستین قرمز و خز نرم، روی هر دو دست.',
    acc_santa_belt: 'کمربند پهن مشکی بابانوئل با سگک بزرگ طلایی.',
    acc_santa_neck: 'گردنبند طلایی با سه زنگولهٔ کریسمسی و شاخهٔ برگ راج با میوه‌های قرمز.',
    wing_void: 'بال پیکسلی سبک اندر با استخوان‌های برجسته، پرده‌ی بنفش و ستاره‌های چشمک‌زن؛ با بال‌زدن واقعی و بدون افت فریم.',
    acc_shades: 'عینک پیکسلی معروف با برق سفید روی شیشه‌ها؛ جای آن (بالا/پایین، چپ/راست، جلو/عقب)، اندازه، رنگ فریم و رنگ شیشه در منوی کلاینت با دقت ۰٫۱ پیکسل قابل تنظیم است.',
    acc_necklace: 'زنجیر طلایی و بنفش با آویز کریستال درخشان نکس؛ رنگ کریستال قابل تنظیم است.',
    acc_hat: 'کلاه کاپیتان با لبه‌های طلایی، نشان الماس نکس و پر بنفش؛ رنگ تزئینات قابل تنظیم است.',
    pet_box: 'یک ربات جعبه‌ای خفن روی دو شنی که دنبالتان می‌آید، با چشم‌های دوربینی اطراف را اسکن می‌کند و دست بیلچه‌ای‌اش را تکان می‌دهد. برای بیننده‌ها هم دقیقاً همین‌طور دیده می‌شود.',
    pet_robot: 'ربات بامزه‌ای که روی بلوک‌ها همراه شما راه می‌رود (روی پل هم از خود پل می‌آید، نه از هوا)، دورتان می‌چرخد، می‌پرد و دست تکان می‌دهد.',
    cape_matinpropl: 'شنل «PRO PL» متین؛ رایگان و نامحدود برای همه‌ی بازیکنان نکس کلاینت.',
    cape_nexred: 'شنل قرمز رسمی نکس کلاینت؛ رایگان برای همه.',
    cape_hairex: 'شنل رسمی Hairex؛ از هر خرید سهم پارتنر به خودش می‌رسد. در بازی زیر آن «Partner» نوشته می‌شود.',
    cape_mesterlimit: 'شنل رسمی Mester Limit با نماد بی‌نهایت بنفش؛ از هر خرید سهم پارتنر به خودش می‌رسد.',
    cape_catchina: 'گربه‌ی سیاه کنار معبد چینی، زیر شکوفه‌های صورتی.',
    cape_crimson: 'اژدهای سرخ چینی با نور سبز و دود قرمز.',
    cape_bluespark: 'صاعقه‌ی آبی درخشان روی زمینه‌ی تاریک.',
    cape_belle: 'دختر انیمه‌ای با کلاه کریسمس و درخت نورانی.',
    cape_arctic: 'شب برفی آبی با فانوس و دانه‌های برف؛ رایگان برای همه.',
    vip_month: 'اشتراک VIP یک‌ماهه: تگ VIP در بازی و سایت، آپلود اسکین اختصاصی و قابلیت‌های FPS Boost ویژه.'
  };
  const en = isEnglish();
  const kind = previewKind(it);
  const desc = kind === 'texture'
    ? (en ? 'This is the exact texture extracted from the v1.3 beta client package. A turntable render/model file was not included, so the site shows the authentic texture instead of inventing a 3D model.' : 'این تصویر، تکسچر واقعی استخراج‌شده از بستهٔ کلاینت v1.3 beta است. فایل مدل یا رندر چرخشی در بسته نبود؛ بنابراین به‌جای ساخت مدل سه‌بعدی غیرواقعی، خود تکسچر اصلی نمایش داده می‌شود.')
    : kind === 'pending'
      ? (en ? 'The item is present in the live server catalog, but its dedicated website render asset was not included in the supplied files. The product and its server price remain visible; this is not a final product render.' : 'این محصول در کاتالوگ واقعی سرور وجود دارد، اما فایل رندر اختصاصی آن در فایل‌های ارسالی نبود. محصول و قیمت واقعی آن نمایش داده می‌شود؛ تصویر فعلی رندر نهایی محصول نیست.')
      : en ? (it.type === 'vip' ? 'A 30-day account subscription with a VIP badge and account features.' : it.type === 'cape' ? 'A cosmetic cape preview. The item is linked to your Nex account after purchase.' : it.type === 'wing' ? 'Animated wings with an interactive preview. Rotate the model to inspect the details.' : it.type === 'pet' ? 'A companion cosmetic with an animated preview.' : 'A cosmetic accessory with an animated preview.')
      : (DESC[it.id] || (it.type === 'vip' ? 'اشتراک ماهانهٔ VIP با نشان اختصاصی و امکانات ویژهٔ حساب.' : it.type === 'cape' ? 'شنل با تصویر متحرک؛ همان چیزی که در بازی روی پشت شما دیده می‌شود.' : it.type === 'wing' ? 'بال با انیمیشن اختصاصی؛ پیش‌نمایش متحرک آن را در همین صفحه ببینید.' : 'پت همراه با انیمیشن اختصاصی؛ جزئیات آن در کلاینت نمایش داده می‌شود.'));
  const viewerHelp = kind === 'live' ? (en ? 'Drag to rotate — scroll to zoom' : 'بکشید تا بچرخد — اسکرول برای زوم') : kind === 'animated' ? (en ? 'Animated product preview' : 'پیش‌نمایش متحرک محصول') : kind === 'texture' ? (en ? 'Authentic client texture' : 'تکسچر اصلی کلاینت') : (en ? 'Product render asset not supplied' : 'فایل رندر محصول ارسال نشده است');
  $('#viewerBody').innerHTML = `
    <div class="vstage">${stage(it, true)}<span class="livebadge ${kind === 'pending' ? 'pending' : kind === 'texture' ? 'texture' : ''}"><i></i>${previewLabel(it)}</span><div class="help">${svg('hand')} ${viewerHelp}</div></div>
    <div class="vinfo">
      <button class="x vx" data-close aria-label="${en ? 'Close' : 'بستن'}">✕</button>
      <span class="tagc">${typeName(it.type)}</span>
      <h3>${esc(en ? it.title : it.fa)}</h3>${en ? '' : `<div class="en-t">${esc(it.title)}</div>`}
      ${priceHtml(it)}
      <p class="desc">${desc} ${it.free ? (en ? 'This item is free. Select it in the in-game Cosmetics menu.' : 'این شنل رایگان است: در منوی کلاینت (Cosmetics → Capes) آن را انتخاب کنید.') : (en ? 'After purchase, this item stays linked to your account.' : 'آیتم بعد از خرید برای همیشه روی حساب شما می‌ماند.')}</p>
      <div class="row" style="margin-top:16px">
        ${it.free ? `<button class="btn grow" disabled>${en ? 'Free for everyone ✓' : 'رایگان و نامحدود برای همه ✓'}</button>` : owns(it.id) ? `<button class="btn grow" disabled>${en ? 'Already owned ✓' : 'در حساب شما ✓'}</button>` : `<button class="btn pri grow" data-vbuy="${it.id}">${svg('cart')} ${en ? 'Add to cart' : 'افزودن به سبد'}</button>`}
        ${it.free ? '' : `<button class="btn" data-vgift="${it.id}">${svg('gift')} ${en ? 'Gift' : 'هدیه'}</button>`}
      </div>
    </div>`;
  openPanel('viewerModal');
  mountViews($('#viewerBody'));
  $('#viewerBody').onclick = e => {
    const bb = e.target.closest('[data-vbuy]'), gb = e.target.closest('[data-vgift]');
    if (bb) { if (!S.cart.includes(bb.dataset.vbuy)) S.cart.push(bb.dataset.vbuy); saveCart(); closePanels(); renderCart(); openPanel('cart'); if (route().name === 'shop') renderShopGrid(); }
    if (gb) { closePanels(); openGift(gb.dataset.vgift); }
  };
}

/* ------------------------------------------------------------------ background: embers + scroll parallax */
(function bgfx() {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const host = document.querySelector('.bgfx');
  // v1.4 perf: the parallax value lives on the background layer only (setting it on <html> made the whole page restyle on every scroll frame)
  let raf = 0;
  addEventListener('scroll', () => { if (raf) return; raf = requestAnimationFrame(() => { raf = 0; if (host) host.style.setProperty('--sy', scrollY); }); }, { passive: true });
  const c = $('#embers'); if (!c || reduce) return;
  const x = c.getContext('2d'); let W, H, ps = [];
  const size = () => { W = c.width = innerWidth; H = c.height = innerHeight; c.style.width = innerWidth + 'px'; c.style.height = innerHeight + 'px'; };
  size(); addEventListener('resize', size);
  // v1.4 perf: one pre-drawn glow sprite per hue (instead of building a radial gradient for every ember on every frame)
  const sprites = {};
  const sprite = h => { h = Math.round(h / 5) * 5; if (sprites[h]) return sprites[h];
    const s = document.createElement('canvas'); s.width = s.height = 48; const g = s.getContext('2d');
    const gr = g.createRadialGradient(24, 24, 0, 24, 24, 24); gr.addColorStop(0, `hsla(${h},90%,78%,1)`); gr.addColorStop(1, `hsla(${h},90%,60%,0)`);
    g.fillStyle = gr; g.fillRect(0, 0, 48, 48); return (sprites[h] = s); };
  const N = innerWidth < 700 ? 22 : 48;
  const spawn = (p, init) => { p.x = Math.random() * W; p.y = init ? Math.random() * H : H + 10; p.r = 0.6 + Math.random() * 2.2; p.vy = 0.15 + Math.random() * 0.55; p.vx = (Math.random() - .5) * 0.25; p.a = 0.2 + Math.random() * 0.6; p.t = Math.random() * 6; p.h = 255 + Math.random() * 30; p.s = sprite(p.h); return p; };
  for (let i = 0; i < N; i++) ps.push(spawn({}, true));
  let last = 0;
  (function loop(now) {
    requestAnimationFrame(loop);
    if (document.hidden || !now || now - last < 33) return;          // 30 fps is plenty for slow embers
    const k = last ? Math.min(3, (now - last) / 16.7) : 2; last = now;   // keep the same speed as before
    x.clearRect(0, 0, W, H); x.globalCompositeOperation = 'lighter';
    for (const p of ps) {
      p.y -= p.vy * k; p.x += (p.vx + Math.sin((p.t += 0.012 * k)) * 0.15) * k;
      if (p.y < -10) spawn(p);
      const R = p.r * 5;
      x.globalAlpha = p.a * (0.6 + 0.4 * Math.sin(p.t * 3));
      x.drawImage(p.s, p.x - R, p.y - R, R * 2, R * 2);
    }
    x.globalAlpha = 1;
  })();
})();


// v1.4: language button shows the flag of the language you switch TO
const FLAG_UK = '<svg viewBox="0 0 60 36" preserveAspectRatio="xMidYMid slice"><clipPath id="fukT"><path d="M30,18h30v18zv18h-30zh-30v-18zv-18h30z"/></clipPath><rect width="60" height="36" fill="#012169"/><path d="M0,0L60,36M60,0L0,36" stroke="#fff" stroke-width="7"/><path d="M0,0L60,36M60,0L0,36" clip-path="url(#fukT)" stroke="#C8102E" stroke-width="4"/><path d="M30,0v36M0,18h60" stroke="#fff" stroke-width="11"/><path d="M30,0v36M0,18h60" stroke="#C8102E" stroke-width="6.5"/></svg>';
const FLAG_IR = '<svg viewBox="0 0 63 36" preserveAspectRatio="xMidYMid slice"><rect width="63" height="12" fill="#239f40"/><rect y="12" width="63" height="12" fill="#fff"/><rect y="24" width="63" height="12" fill="#da0000"/><path d="M0 11.4h63M0 24.6h63" stroke="#fff" stroke-width=".8" stroke-dasharray="1.6 1.2"/><g fill="#da0000"><path d="M31.5 13.6c-.9 1.2-1.4 2.4-1.4 3.9s.6 2.8 1.4 3.9c.8-1.1 1.4-2.4 1.4-3.9s-.5-2.7-1.4-3.9z"/><path d="M29.3 14.6c-1.6 1.2-2.2 4.6-.4 6.6l.5-.4c-1.3-1.6-.9-4.4.4-5.8zM33.7 14.6c1.6 1.2 2.2 4.6.4 6.6l-.5-.4c1.3-1.6.9-4.4-.4-5.8z"/></g></svg>';

// v1.4: one glass pill sits behind the current page and glides to whatever you hover, then back
(function navPill() {
  const nav = document.getElementById('nav'); if (!nav) return;
  const pill = document.createElement('span'); pill.className = 'nav-pill'; pill.setAttribute('aria-hidden', 'true'); nav.prepend(pill);
  const place = a => {
    if (!a || !a.offsetParent || a.hidden) { pill.style.opacity = '0'; return; }
    pill.style.opacity = '1';
    pill.style.width = a.offsetWidth + 'px'; pill.style.height = a.offsetHeight + 'px';
    pill.style.transform = `translate3d(${a.offsetLeft}px,${a.offsetTop}px,0)`;
  };
  const active = () => nav.querySelector('a.on');
  nav.addEventListener('mouseover', e => { const a = e.target.closest('a'); if (a && nav.contains(a)) place(a); });
  nav.addEventListener('focusin', e => { const a = e.target.closest('a'); if (a) place(a); });
  nav.addEventListener('mouseleave', () => place(active()));
  window.navPillSync = () => place(active());
  addEventListener('resize', () => place(active()));
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => place(active()));
  requestAnimationFrame(() => { place(active()); requestAnimationFrame(() => pill.classList.add('ready')); });
})();
/* ------------------------------------------------------------------ header */
function renderAuth() {
  const b = $('#authBox');
  if (S.user) {
    const role = (S.me && S.me.user && S.me.user.role) || '';
    const rank = isEnglish()
      ? (role === 'owner' ? 'Owner' : role === 'media' ? 'Partner' : role === 'staff' ? 'Staff' : 'Member')
      : (role === 'owner' ? 'اونر' : role === 'media' ? 'پارتنر' : role === 'staff' ? 'استف' : 'ممبر');
    const rc = { owner: '#ff6b73', media: '#ffce5a', staff: '#5ff39a' }[role] || '#b7a6ff';
    b.innerHTML = `<a class="acct-chip" href="/account" title="${esc(S.user.name)}"><img class="acct-ava" src="${avatar(S.user.name)}" data-fb="assets/img/icon.png" alt=""><span class="acct-meta"><b class="en">${esc(S.user.name)}</b><em style="--rc:${rc}">${rank}</em></span></a>`;
  } else b.innerHTML = `<a class="btn sm liq-btn login-btn" href="/login">${svg('user')} <span>${isEnglish() ? 'Login' : 'ورود'}</span></a><a class="btn sm liq-btn pri signup-btn" href="/register"><span>${isEnglish() ? 'Sign up' : 'ثبت‌نام'}</span></a>`;
  if (!S.user) $('#navAdmin').hidden = true;
}
function renderCartBtn() { const n = $('#cartN'); n.textContent = fa(S.cart.length); n.hidden = !S.cart.length; }

/* ------------------------------------------------------------------ panels */
function openPanel(id) { $('#shade').classList.add('on'); $('#' + id).classList.add('on'); document.body.style.overflow = 'hidden'; }
function closePanels() { $('#shade').classList.remove('on'); $$('.drawer.on, .modal.on').forEach(e => e.classList.remove('on')); document.body.style.overflow = ''; dropViews($('#viewerBody')); }
$('#shade').onclick = closePanels;
document.addEventListener('click', e => { if (e.target.closest('[data-close]')) closePanels(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') closePanels(); });

/* ------------------------------------------------------------------ cart + gift */
function renderCart() {
  S.cart = S.cart.filter(id => S.items.some(i => i.id === id) && !owns(id)); saveCart();
  const total = S.cart.reduce((a, id) => a + item(id).price, 0);
  const saved = S.cart.reduce((a, id) => { const it = item(id); return a + (it.orig && it.orig > it.price ? it.orig - it.price : 0); }, 0);
  $('#cartList').innerHTML = S.cart.length ? S.cart.map(id => { const it = item(id); return `<div class="citem"><img src="${thumbOf(it)}" alt="" data-fb="fade"><div class="g"><b>${esc(it.fa)}</b>${priceHtml(it)}</div><button class="x" data-rm="${id}" title="حذف">✕</button></div>`; }).join('')
    : `<div class="empty-cart">${svg('cart')}<div>سبد خرید خالی است.</div><a class="btn sm pri" style="margin-top:14px" href="/shop" data-close>رفتن به فروشگاه</a></div>`;
  $('#cartFoot').style.display = S.cart.length ? '' : 'none';
  $('#cartTotal').innerHTML = toman(total);
  $('#cartSave').innerHTML = saved ? `${svg('bolt', 'style="width:15px;height:15px"')} سود شما از تخفیف عرضه: ${toman(saved)}` : '';
  $('#payBtn').disabled = !S.cart.length; $('#cartMsg').textContent = '';
  walletBtn();
}
$('#cartList').onclick = e => { const b = e.target.closest('[data-rm]'); if (b) { S.cart = S.cart.filter(i => i !== b.dataset.rm); renderCart(); if (route().name === 'shop') renderShopGrid(); } };
$('#cartBtn').onclick = async () => { await ensureItems(); await loadMe(); renderCart(); openPanel('cart'); };
async function startPay(body, btn, msgEl) {
  if (!S.token) { closePanels(); nav('/login?next=shop'); return; }
  msgEl.textContent = ''; busy(btn, true);
  try { const r = await api('/api/order', body); location.href = r.url; }
  catch (e) { msgEl.textContent = errText(e.message); busy(btn, false); }
}
$('#payBtn').onclick = () => startPay({ kind: 'self', items: S.cart }, $('#payBtn'), $('#cartMsg'));
/* v1.0.8: pay from the wallet (partners / staff whose balance the admin topped up) */
function walletBtn() {
  let w = $('#walletPay');
  const bal = S.me && S.me.balance || 0, total = S.cart.reduce((a, id) => a + item(id).price, 0);
  if (!bal || !S.cart.length) { if (w) w.remove(); return; }
  if (!w) { w = document.createElement('button'); w.id = 'walletPay'; w.className = 'btn block'; w.style.marginTop = '8px'; $('#payBtn').after(w); }
  w.disabled = bal < total;
  w.innerHTML = `${svg('bolt', 'style="width:16px;height:16px"')} پرداخت از کیف پول <small class="mut">(موجودی ${fa(bal)} تومان)</small>`;
  w.onclick = async () => {
    if (!confirm(`مبلغ ${fa(total)} تومان از کیف پول شما کم شود؟`)) return;
    busy(w, true);
    try { const r = await api('/api/order/wallet', { items: S.cart }); S.cart = []; saveCart(); S.me = null; await loadMe(true); toast(`خرید شد ✓ موجودی: ${fa(r.balance)} تومان`, 'ok'); closePanels(); if (route().name === 'shop') renderShopGrid(); }
    catch (e) { $('#cartMsg').textContent = errText(e.message); busy(w, false); }
  };
}
let gift = { id: '', q: 1 };
function openGift(id) {
  if (!S.token) { nav('/login?next=shop'); return; }
  const it = item(id); gift = { id, q: 1 };
  $('#giftPic').src = thumbOf(it); $('#giftName').textContent = it.fa; $('#giftEn').textContent = it.title;
  updGift(); $('#giftMsg').textContent = ''; openPanel('giftModal');
}
function updGift() { $('#qVal').textContent = fa(gift.q); $('#giftTotal').innerHTML = toman(item(gift.id).price * gift.q); }
$('#qMinus').onclick = () => { gift.q = Math.max(1, gift.q - 1); updGift(); };
$('#qPlus').onclick = () => { gift.q = Math.min(S.cfg.giftMax || 10, gift.q + 1); updGift(); };
$('#giftPay').onclick = () => startPay({ kind: 'gift', items: [gift.id], qty: gift.q }, $('#giftPay'), $('#giftMsg'));

/* ================================================================== pages */
const pages = {};
let healthP = null;
let liveLast = (() => { try { const v = JSON.parse(localStorage.getItem('nexLive') || 'null'); return v && Date.now() - v.t < 6 * 3600e3 ? v.n : null; } catch { return null; } })();
let liveMiss = 0;
function loadHealth() {
  if (!healthP) healthP = api('/api/health').then(h => { S.health = h; liveMiss = 0; renderLive(h); return h; }).catch(() => { healthP = null; liveMiss++; renderLive(null); return null; });
  return healthP;
}
const liveText = () => liveLast == null ? '—' : (isEnglish() ? Number(liveLast).toLocaleString('en-US') : fa(liveLast));
function renderLive(h) {
  if (h && typeof h.playersOnline === 'number') { liveLast = h.playersOnline; try { localStorage.setItem('nexLive', JSON.stringify({ n: liveLast, t: Date.now() })); } catch {} }
  const down = !h && liveMiss >= 2;                     // one missed check keeps the last number instead of flickering
  const c = $('#liveChip'); if (c) { c.querySelector('.dot').classList.toggle('off', down); const n = c.querySelector('#liveN'); if (n) n.textContent = down || liveLast == null ? '—' : liveText() + ' آنلاین'; }
  const stat = document.getElementById('liveNStat'); if (stat) { const t = down ? '—' : liveText(); if (stat.textContent !== t) stat.textContent = t; }
}
let healthT;
function scheduleHealth() { clearTimeout(healthT); healthT = setTimeout(() => { healthP = null; loadHealth().finally(scheduleHealth); }, offShown || liveMiss ? 15000 : 60000); }
scheduleHealth();
document.addEventListener('visibilitychange', () => { if (!document.hidden) { healthP = null; loadHealth(); scheduleHealth(); } });

/* ---------- home ---------- */
const SHOTS = [['client', 'کلاینت', 1600 / 900], ['launcher', 'لانچر', 1600 / 986]];     // client first (default)
const STEPS = [
  ['دانلود', 'فایل نصب را از صفحهٔ دانلود بگیر.'],
  ['نصب', 'فایل را باز کن و Install را بزن.'],
  ['ساخت حساب', 'با همان اسم بازی‌ات ثبت‌نام کن.'],
  ['اتصال', 'در لانچر، «اتصال حساب نکس» را بزن.'],
  ['بازی!', 'دکمهٔ «اجرای بازی» را بزن؛ تمام.']
];
const FEATS = [
  ['bolt', 'عملکرد و سرعت بالا', 'تجربه‌ای روان با عملکرد بهینه، FPS بالا و اتصال پایدار برای رقابتی بهتر.'],
  ['wing', 'کازمتیک‌های اختصاصی', 'شنل‌های متحرک، بال‌ها و پت‌های جذاب با قابلیت نمایش برای سایر بازیکنان.'],
  ['sliders', 'شخصی‌سازی پیشرفته', 'از HUD و کی‌استروک تا CPS، پینگ، آرمور و زوم؛ همه‌چیز مطابق سلیقه‌ی شما.'],
  ['sync', 'نصب آسان و سریع', 'بدون دردسر تنظیمات و نصب دستی؛ کلاینت را اجرا کنید و وارد بازی شوید.'],
  ['shield', 'سیستم کازمتیک امن', 'مالکیت آیتم‌ها به‌صورت سروری بررسی می‌شود تا هر کازمتیک فقط توسط صاحب آن استفاده شود.'],
  ['gift', 'خرید و فعال‌سازی کازمتیک', 'کازمتیک‌های دلخواهتان را خریداری کنید یا با کد هدیه برای دوستانتان فعال کنید.'],
  ['user', 'حساب کاربری یکپارچه', 'یک حساب برای دسترسی به سایت، لانچر و امکانات اختصاصی نکس کلاینت.'],
  ['flag', 'ساخته‌شده برای گیمرهای ایرانی', 'محیط فارسی، تجربه‌ای متناسب با کاربران ایرانی و دسترسی آسان به امکانات کلاینت.']
];
const FAQ = [
  ['نکس کلاینت چیست؟', 'یک کلاینت و لانچر ایرانی برای ماینکرفت ۱.۸.۹، با امکانات حرفه‌ای برای بدوارز و PvP.'],
  ['آیا نکس کلاینت در اینترنت ملی کار می‌کند؟', 'بله، نکس کلاینت در اینترنت ملی قابل استفاده است و مستقل است و وابستگی رسمی به Mojang یا Microsoft ندارد.'],
  ['آیا برای بازی کردن، ثبت‌نام در سایت ضروری است؟', 'خیر، می‌توانید بدون حساب کاربری بازی کنید؛ اما برای خرید کازمتیک به حساب نیاز دارید.'],
  ['نکس کلاینت از چه سیستم‌عامل‌هایی پشتیبانی می‌کند؟', 'برای ویندوز ۱۰ و ۱۱ نسخهٔ ۶۴بیتی و برای ویندوز ۷ نسخه‌های ۳۲ و ۶۴بیتی، نصاب‌های جداگانه ارائه می‌شوند. فایل هر نسخه پس از انتشار رسمی از صفحهٔ دانلود در دسترس خواهد بود.'],
  ['کازمتیک‌ها همیشگی هستند؟', 'بله. هر آیتمی که بخرید یا ردیم کنید برای همیشه روی حساب شما ثبت می‌شود.'],
  ['برای همکاری و پارتنری چطور اقدام کنم؟', 'از بخش «پشتیبانی» یک تیکت با موضوع «همکاری و پارتنری» ثبت کنید تا شرایط پارتنری برایتان ارسال شود.']
];
const TILES = ['wing_dragon', 'pet_dragon', 'cape_nexa', 'wing_angel'];
let shotT;
pages.home = async () => {
  const en = window.NEXLANG && window.NEXLANG() === 'en';
  const L = (faText, enText) => en ? enText : faText;
  const feats = en ? [
    ['bolt','Smooth performance','A lightweight Minecraft 1.8.9 experience tuned for PvP and BedWars.'],
    ['wing','Animated cosmetics','Capes, wings, pets and accessories with previews from the client assets.'],
    ['sliders','Deep customization','Customize your HUD, modules and visual experience to match your play style.'],
    ['sync','Simple installation','Install the launcher, sign in and let Nex prepare the game for you.'],
    ['shield','Account-based ownership','Cosmetic ownership is checked by the Nex server before it is equipped.'],
    ['gift','Gifts and redeem codes','Buy cosmetics for your account or send a gift code to a friend.'],
    ['user','One Nex account','Use one account across the website, launcher and supported game features.'],
    ['flag','Built for the community','A Persian-first Minecraft client, designed around the local PvP community.']
  ] : FEATS;
  const steps = en ? [
    ['Download','Grab the installer from the download page.'],
    ['Install','Run it and open Nex Client.'],
    ['Create an account','Register with your in-game name.'],
    ['Connect','Sign in to Nex in the launcher.'],
    ['Play','Press Play — that is it.']
  ] : STEPS;
  const faq = en ? [
    ['What is Nex Client?','A Minecraft 1.8.9 client and launcher with features designed for PvP and BedWars.'],
    ['Which Windows versions are supported?','Separate downloads are provided for Windows 10/11 64-bit and Windows 7 32-bit or 64-bit.'],
    ['Do I need an account?','You can launch the game without a website account, but an account is required for purchases and redeem codes.'],
    ['Are cosmetics permanent?','Purchased and redeemed cosmetics stay associated with your Nex account.'],
    ['How do I contact support?','Open a support ticket from the website or use the live chat widget.'],
    ['Is Nex affiliated with Mojang or Microsoft?','No. Nex Client is an independent community project.']
  ] : FAQ;
  const tiles = ['acc_santa_hat', 'pet_puff', 'wing_dragon'];
  view.innerHTML = `
  <section class="hero hero-v3"><div class="wrap hero-v3-grid">
    <div class="hero-txt">
      <h1 class="grad">${L('تجربه‌ای تازه از ماینکرفت','A fresh take on Minecraft')} 1.8.9</h1>
      <p class="lead">${L('نکس کلاینت؛ دومین کلاینت برتر ماینکرفت 1.8.9، با عملکردی سریع، امکانات حرفه‌ای و شخصی‌سازی کامل برای PvP و BedWars.','Nex Client — one of the top Minecraft 1.8.9 clients, with fast performance, pro features and full customization for PvP and BedWars.')}</p>
      <div class="chips">
        <span class="chip">${svg('bolt')} ${L('عملکرد بهینه','Optimized performance')}</span>
        <span class="chip">${svg('sliders')} ${L('ماژول‌های کاربردی','Useful modules')}</span>
        <span class="chip">${svg('wing')} ${L('کازمتیک و FPS Boost','Cosmetics & FPS Boost')}</span>
      </div>
      <div class="cta"><a class="btn pri xl" href="/download">${svg('dl')} ${L('دانلود نکس کلاینت','Download Nex Client')}</a><a class="btn glass-btn xl" href="/shop">${svg('cart')} ${L('مشاهده فروشگاه','Explore cosmetics')}</a></div>
      <div class="hero-proof">
        <span><i></i>${L('ویندوز ۷، ۱۰ و ۱۱','Windows 7, 10 & 11')}</span>
        <span><i></i>${L('ماینکرفت ۱.۸.۹','Minecraft 1.8.9')}</span>
        <span><i></i>${L('رایگان برای شروع','Free to start')}</span>
      </div>
    </div>
    <div class="hero-visual hero-visual-v3">
      <div class="shot-switch" id="shotSwitch">
        <button type="button" class="shot-tab on" data-shot="launcher"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="14" rx="3"/><path d="M3 8.5h18M8 21h8M12 18v3"/></svg><span>${L('لانچر','Launcher')}</span></button>
        <button type="button" class="shot-tab" data-shot="client"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2.8 20 7v10l-8 4.2L4 17V7z"/><path d="m4 7 8 4.3L20 7M12 11.3v9.9"/></svg><span>${L('کلاینت','Client')}</span></button>
        <span class="shot-ind"></span>
      </div>
      <div class="hero-shot">
        <img class="shot on" data-shot="launcher" src="assets/img/shots/launcher.jpg?v=2" alt="${L('نمای لانچر نکس کلاینت','Nex Client launcher')}">
        <img class="shot" data-shot="client" src="assets/img/shots/client.jpg" alt="${L('نکس کلاینت در بازی','Nex Client in-game')}" loading="lazy">
      </div>
    </div>
  </div></section>

  <section class="stats-strip"><div class="wrap stats-grid stats-v4">
    <div class="stat-glass stat-online"><i class="st-ic">${svg('user')}</i><b><span class="live-dot"></span><span id="liveNStat">${liveText()}</span></b><span>${L('بازیکن آنلاین در همین لحظه','Players online right now')}</span></div>
    <div class="stat-glass"><i class="st-ic">${svg('sword')}</i><b dir="ltr">1.8.9</b><span>${L('بهینه‌شده برای PvP و بدوارز','Tuned for PvP & BedWars')}</span></div>
    <div class="stat-glass"><i class="st-ic">${svg('spark')}</i><b dir="ltr">1.3 Beta</b><span>${L('جدیدترین نسخهٔ نکس کلاینت','Latest Nex Client build')}</span></div>
    <div class="stat-glass"><i class="st-ic">${svg('dl')}</i><b dir="ltr">+1000</b><span>${L('نصب موفق تا امروز','Installs so far')}</span></div>
  </div></section>

  <section class="sec trailer-sec"><div class="wrap trailer-v3">
    <div class="sec-h trailer-h reveal"><span class="eyebrow eyebrow-chip">${L('ویدئوی معرفی','INTRO VIDEO')}</span><h2 class="grad big-h">${L('نکس کلاینت را از نزدیک ببینید','See Nex Client up close')}!</h2><p class="sub big-sub">${L('نگاهی نزدیک به محیط لانچر، کازمتیک‌های متحرک و حال‌وهوای واقعی بازی با نکس کلاینت.','A closer look at the launcher, animated cosmetics and the real in-game feel of Nex Client.')}</p></div>
    <div class="trailer trailer-box reveal">
      <video id="trailerVid" preload="metadata" playsinline><source src="assets/video/trailer.mp4" type="video/mp4"></video>
      <button type="button" class="play-ov" id="playOv" aria-label="${L('پخش ویدیو','Play video')}"><span class="play-ic">${svg('play')}</span><b>${L('ویدیو معرفی','Watch the intro')}</b></button>
    </div>
  </div></section>

  <section class="sec"><div class="wrap">
    <div class="sec-h reveal"><h2 class="grad big-h">${L('فراتر از یک کلاینت معمولی','More than a regular client')}</h2><p class="sub big-sub">${L('ابزارهای کاربردی، شخصی‌سازی عمیق و تجربه‌ای یکپارچه؛ همه در یک کلاینت سبک و سریع.','Useful tools, deep customization and one seamless experience — all in a single fast client.')}</p></div>
    <div class="grid g4 feature-grid-v2 feature-grid-v3">${feats.map(([i,t,d]) => `<div class="card feat glass-card reveal"><div class="ic">${svg(i)}</div><h3>${t}</h3><p>${d}</p></div>`).join('')}</div>
  </div></section>

  <section class="sec cosmetics-section"><div class="wrap">
    <div class="sec-h reveal"><span class="eyebrow eyebrow-chip eyebrow-lg eyebrow-xl">${svg('wing')} ${L('فروشگاه کازمتیک','COSMETIC STORE')}</span><h2 class="grad big-h xl-h">${L('استایل خودت را متفاوت کن','Make it truly your own')}</h2><p class="sub big-sub">${L('کلاه‌ها، بال‌ها، پت‌ها و افکت‌های متحرک؛ با پیش‌نمایش زنده و قابلیت نمایش برای سایر بازیکنان در بازی.','Hats, wings, pets and animated effects — with a live preview, and visible to other players in game.')}</p></div>
    <div class="tiles tiles-v2 tiles-v3" id="tiles"></div>
    <div class="center-cta"><a class="btn pri see-all" href="/shop">${svg('cart')} ${L('دیدن همهٔ کازمتیک‌ها','Browse all cosmetics')}</a></div>
  </div></section>

  <section class="sec"><div class="wrap">
    <div class="syspick glass-panel reveal">
      <div class="syspick-txt">
        <span class="eyebrow eyebrow-chip">${L('برای سیستم شما','BUILT FOR YOUR PC')}</span>
        <h2 class="grad big-h">${L('نسخهٔ مناسب ویندوز تو','The right build for your Windows')}</h2>
        <p>${L('برای ویندوز ۱۰ و ۱۱ نسخهٔ ۶۴بیتی و برای ویندوز ۷ نسخه‌های ۳۲ و ۶۴بیتی؛ سبک، سریع و بدون دردسرِ نصب.','64-bit for Windows 10 and 11, plus 32 and 64-bit builds for Windows 7 — light, fast and effortless to install.')}</p>
        <a class="btn pri lg" href="/download">${svg('dl')} ${L('رفتن به صفحهٔ دانلود','Open downloads')}</a>
      </div>
      <div class="syspick-os">
        <div class="os-badge"><span class="os-ic">${svg('win')}</span><b>Windows 11</b><small>64-bit</small></div>
        <div class="os-badge"><span class="os-ic">${svg('win')}</span><b>Windows 10</b><small>64-bit</small></div>
        <div class="os-badge"><span class="os-ic">${svg('win')}</span><b>Windows 7</b><small>32 / 64-bit</small></div>
      </div>
    </div>
  </div></section>

  <section class="sec"><div class="wrap"><div class="sec-h reveal"><h2 class="grad big-h">${L('از نصب تا بازی در پنج قدم','From install to play in five steps')}</h2></div><div class="steps steps-v2 steps-v3 reveal">${steps.map(([t,d],i) => `<div class="card step glass-card"><div class="n">0${i+1}</div><h3>${t}</h3><p>${d}</p></div>`).join('')}</div></div></section>

  <section class="sec lb-sec"><div class="wrap"><div class="sec-h reveal"><h2 class="grad big-h">${L('بازیکنان برتر','Top players')}</h2><p class="sub big-sub">${L('بر اساس زمان بازی ثبت‌شده در سرور نکس.','Ranked by recorded playtime on Nex.')}</p></div><div class="lb-board glass-panel lb-v3" id="homeLb"><div class="mut" style="text-align:center;padding:24px">${L('در حال بارگذاری…','Loading…')}</div></div></div></section>

  <section class="sec" id="faq"><div class="wrap"><div class="sec-h reveal"><span class="eyebrow eyebrow-chip eyebrow-lg">FAQ</span><h2 class="grad big-h">${L('سؤالات پرتکرار','Frequently asked questions')}</h2></div><div class="grid g2">${faq.map(([q,a]) => `<div class="card qa glass-card reveal"><div class="qm">?</div><div><h3>${q}</h3><p>${a}</p></div></div>`).join('')}</div></div></section>

  <section class="sec final-cta-sec"><div class="wrap"><div class="banner banner-v2 reveal"><div><span class="eyebrow">NEX CLIENT · v1.3 beta</span><h2>${L('آماده‌ای وارد بازی شوی؟','Ready to jump in?')}</h2><p>${L('نسخهٔ مناسب ویندوزت را انتخاب کن و به جامعهٔ نکس بپیوند.','Choose your Windows build and join the Nex community.')}</p><div class="cta"><a class="btn pri xl" href="/download">${svg('dl')} ${L('دانلود رایگان','Download free')}</a><a class="btn glass-btn xl" href="/tickets">${svg('ticket')} ${L('پشتیبانی','Support')}</a></div></div><img class="bdragon" src="assets/img/nexlogo.webp" alt="Nex Client"></div></div></section>`;
  reveal();
  // hero: launcher / client image switch (default launcher)
  const sw = $('#shotSwitch');
  if (sw) {
    const tabs = $$('.shot-tab', sw), shots = $$('.hero-shot .shot', view);
    const pick = name => { tabs.forEach(t => t.classList.toggle('on', t.dataset.shot === name)); shots.forEach(im => im.classList.toggle('on', im.dataset.shot === name)); sw.classList.toggle('is-client', name === 'client'); };
    sw.onclick = e => { const t = e.target.closest('.shot-tab'); if (t) pick(t.dataset.shot); };
  }
  // trailer: click the big play button to start (no cover afterwards)
  const ov = $('#playOv'), vid = $('#trailerVid');
  if (ov && vid) ov.onclick = () => { vid.setAttribute('controls', ''); ov.classList.add('gone'); try { vid.play(); } catch (_) {} };
  loadHealth();
  await ensureItems();
  const tileRoot = $('#tiles');
  if (tileRoot) {
    tileRoot.innerHTML = tiles.filter(id => S.items.some(i => i.id === id)).map(id => { const it = item(id); return `<button type="button" class="tile tile-v2" data-view="${id}"><span class="tile-stage">${stage(it, false, 1.06)}</span><span class="lbl"><span>${esc(en ? it.title : it.fa)}</span><small>${esc(typeName(it.type))}</small></span><span class="tile-arrow">↗</span></button>`; }).join('');
    tileRoot.onclick = e => { const b = e.target.closest('[data-view]'); if (b && !dragged(b)) openViewer(b.dataset.view); };
  }
  mountViews(view);
  loadLeaderboard();
};

/** v1.3 beta: fetch the top players by playtime and render the home leaderboard. */
function fmtPlay(sec) {
  sec = Math.max(0, Math.floor(sec || 0)); const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60);
  return h > 0 ? `${h} ساعت${m ? ' و ' + m + ' دقیقه' : ''}` : `${m} دقیقه`;
}
async function loadLeaderboard() {
  const box = document.getElementById('homeLb'); if (!box) return;
  try {
    const r = await api('/api/leaderboard', null, { limit: 10 });
    const top = (r && r.top) || [];
    if (!top.length) { box.innerHTML = '<div class="mut" style="text-align:center;padding:24px">هنوز رکوردی ثبت نشده — اولین نفر باش!</div>'; return; }
    box.innerHTML = top.map(p => {
      const medal = p.rank === 1 ? '🥇' : p.rank === 2 ? '🥈' : p.rank === 3 ? '🥉' : `<b>${p.rank}</b>`;
      const rank = (p.role && p.role !== 'member') ? `<span class="lb-role r-${esc(p.role)}">${esc(p.role)}</span>` : '';
      const vip = p.vip ? '<span class="lb-vip">VIP</span>' : '';
      const on = p.online ? '<i class="lb-on" title="آنلاین"></i>' : '';
      return `<div class="lb-row${p.rank <= 3 ? ' top' : ''}"><span class="lb-rank">${medal}</span><span class="lb-name">${on}${esc(p.name)} ${rank}${vip}</span><span class="lb-time">${fmtPlay(p.seconds)}</span></div>`;
    }).join('');
    const me = r && r.me;                                              // the server may include the viewer's own standing
    const inTop = me && top.some(p => p.rank === me.rank);
    if (me && me.rank && !inTop) {
      const en = isEnglish();
      box.innerHTML += `<div class="lb-you"><span class="lb-rank"><b>${me.rank}</b></span><span class="lb-name">${en ? 'You' : 'شما'} — ${esc(me.name || (S.user && S.user.name) || '')}</span><span class="lb-time">${fmtPlay(me.seconds)}</span></div>`;
    } else if (S.user && !top.some(p => (p.name || '').toLowerCase() === S.user.name.toLowerCase())) {
      const en = isEnglish();
      box.innerHTML += `<div class="lb-you lb-you-empty">${en ? 'Play on Nex to appear on the leaderboard.' : 'در سرور نکس بازی کن تا در لیدربورد ظاهر شوی.'}</div>`;
    }
  } catch (e) { box.innerHTML = '<div class="mut" style="text-align:center;padding:24px">لیدربورد در دسترس نیست.</div>'; }
}

/* ---------- shop ---------- */
let shopTab = 'all';
pages.shop = async () => {
  const en = window.NEXLANG && window.NEXLANG() === 'en'; const L = (faText,enText) => en ? enText : faText;
  view.innerHTML = `<section class="page shop-page"><div class="wrap">
    <div class="pagehead pagehead-v2"><span class="eyebrow eyebrow-chip eyebrow-lg">${L('فروشگاه رسمی','OFFICIAL STORE')}</span><h1>${L('فروشگاه','The Nex')} <span class="grad">${L('نکس کلاینت','Store')}</span></h1><p>${L('کازمتیک‌ها را با پیش‌نمایش‌های متحرک ببینید؛ آیتم‌های خریداری‌شده روی حساب شما ثبت می‌شوند.','Explore cosmetics with animated previews. Purchases are linked to your Nex account.')}</p></div>
    <div class="shop-notice glass-panel reveal">
      <div class="shop-notice-ic">${svg('gift')}</div>
      <div class="shop-notice-tx"><b>${L('خرید از طریق سایت فعلاً فعال نیست','Checkout on the website is not available yet')}</b><span>${L('برای خرید هر کازمتیک، به آیدی روبیکای زیر پیام بده:','To buy any cosmetic, message this Rubika ID:')}</span>
        <button type="button" class="rb-id" id="rbCopy" title="${L('کپی آیدی','Copy ID')}"><span class="rb-logo"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2.5 20.5 7v10L12 21.5 3.5 17V7z"/><path d="M12 7.5 16 10v4l-4 2.5L8 14v-4z"/></svg></span><b dir="ltr">@matinmira</b><span class="rb-copy"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="11" height="11" rx="2.5"/><path d="M5 15V6a2 2 0 0 1 2-2h8"/></svg><em>${L('کپی','Copy')}</em></span></button>
      </div>
      <a class="btn pri shop-notice-btn" href="https://rubika.ir/matinmira" target="_blank" rel="noopener">${svg('send')} ${L('سفارش در روبیکا','Order on Rubika')}</a>
    </div>
    <div class="shopbar">${(en ? [['all','All'],['cape','Capes'],['wing','Wings'],['gear','Accessories'],['pet','Pets & Bots'],['fx','Effects']] : [['all', 'همه'], ['cape', 'شنل‌ها'], ['wing', 'بال‌ها'], ['gear', 'اکسسوری'], ['pet', 'پت و ربات'], ['fx', 'پارتیکل']]).map(([k, t]) => `<button class="tab ${shopTab === k ? 'on' : ''}" data-t="${k}">${t}</button>`).join('')}</div>
    <div class="grid g4" id="shopGrid"><div class="spin"></div></div>
  </div></section>`;
  reveal();                                                   // v1.3: the Rubika notice uses .reveal — without this it stayed invisible
  const rbc = $('#rbCopy');
  if (rbc) rbc.onclick = () => {
    const id = '@matinmira', done = () => { rbc.classList.add('ok'); toast(L('آیدی روبیکا کپی شد: @matinmira', 'Rubika ID copied: @matinmira'), 'ok'); setTimeout(() => rbc.classList.remove('ok'), 1800); };
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(id).then(done, () => window.open('https://rubika.ir/matinmira', '_blank', 'noopener'));
    else { const t = document.createElement('textarea'); t.value = id; t.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(t); t.select(); try { document.execCommand('copy'); done(); } catch {} t.remove(); }
  };
  $('.shopbar').onclick = e => { const b = e.target.closest('[data-t]'); if (!b) return; shopTab = b.dataset.t; $$('.tab').forEach(t => t.classList.toggle('on', t === b)); renderShopGrid(); };
  await Promise.all([ensureItems(), loadMe()]);
  const so = $('#saleoff'); if (so) so.textContent = fa(discountPct()) + '٪';
  renderShopGrid();
};
// v1.3: showcase order — the most impressive cosmetics first, everything else after, capes always at the end
const SHOP_ORDER = ['wing_darkangel', 'acc_santa_boots', 'wing_bat_crimson', 'wing_bat_amethyst', 'pet_santa', 'shield_galaxy', 'wing_dragon', 'shield_xmas', 'pet_dragon', 'acc_santa_beard', 'acc_santa_staff', 'wing_cosmic', 'pet_puff', 'wing_void', 'acc_santa_hat', 'wing_achaemenid', 'pet_box',
  'wing_seraph', 'fx_orbit', 'pet_robot', 'wing_angel', 'pet_pal', 'wing_eagle', 'fx_smoke', 'pet_pup', 'wing_autumn', 'wing_bat',
  'acc_santa_gloves', 'acc_santa_neck', 'acc_santa_belt', 'acc_hat', 'acc_sun_hat', 'fx_hearts', 'fx_cool', 'acc_shades', 'acc_necklace', 'fx_banana'];
function shopRank(it, i) {
  if (it.type === 'cape') return 10000 + i;                 // all capes go last, in their catalogue order
  const k = SHOP_ORDER.indexOf(it.id);
  return k >= 0 ? k : 1000 + i;                              // anything new and unlisted sits after the showcase, before capes
}
function renderShopGrid() {
  const g = $('#shopGrid'); if (!g) return;
  dropViews(g);
  if (!S.items.length) { g.innerHTML = `<div class="empty">${ERR.network}</div>`; return; }
  const list = S.items.map((it, i) => [it, shopRank(it, i)])
    .filter(([i]) => shopTab === 'all' || i.type === shopTab || (shopTab === 'gear' && GEAR.includes(i.type)))
    .sort((a, b) => a[1] - b[1]).map(([it]) => it);
  g.innerHTML = list.length ? list.map(it => {
    const own = owns(it.id), inCart = S.cart.includes(it.id), off = it.orig && it.orig > it.price ? Math.round((1 - it.price / it.orig) * 100) : 0;
    return `<div class="card item glowb"><div class="stage" data-view="${it.id}">${stage(it)}<span class="livebadge ${previewKind(it) === 'pending' ? 'pending' : previewKind(it) === 'texture' ? 'texture' : ''}"><i></i>${previewLabel(it)}</span><span class="tag">${typeName(it.type)}</span>${it.partner ? `<span class="partnerb">PARTNER · <span class="en">${esc(it.partner)}</span></span>` : ''}${it.free ? `<span class="ownb freeb">${isEnglish() ? 'Free' : 'رایگان'}</span>` : own ? `<span class="ownb">${isEnglish() ? 'Owned ✓' : 'داری ✓'}</span>` : off ? `<span class="off">${fa(off)}٪ ${isEnglish() ? 'off' : 'تخفیف'}</span>` : ''}</div>
      <div class="body"><h3>${esc(isEnglish() ? it.title : it.fa)}</h3>${isEnglish() ? '' : `<span class="en-t">${esc(it.title)}</span>`}${priceHtml(it)}
      <div class="acts">${it.free ? `<button class="btn sm ok" disabled>${isEnglish() ? 'Free — available in the client ✓' : 'رایگان — در کلاینت فعال است ✓'}</button>` : own ? `<button class="btn sm" disabled>${isEnglish() ? 'In your account' : 'در حساب شما'}</button>` : `<a class="btn sm pri block" href="https://rubika.ir/matinmira" target="_blank" rel="noopener">${svg('send')} ${isEnglish() ? 'Order on Rubika' : 'سفارش از روبیکا'}</a>`}</div></div></div>`;
  }).join('') : `<div class="empty">${isEnglish() ? 'No items in this category.' : 'آیتمی در این دسته نیست.'}</div>`;
  mountViews(g);
  g.onclick = e => {
    const v = e.target.closest('[data-view]'), b = e.target.closest('[data-buy]'), gb = e.target.closest('[data-gift]');
    if (b) { const id = b.dataset.buy; if (!S.cart.includes(id)) S.cart.push(id); saveCart(); renderShopGrid(); renderCart(); openPanel('cart'); return; }
    if (gb) { openGift(gb.dataset.gift); return; }
    if (v && !dragged(v)) openViewer(v.dataset.view);
  };
}

/* ---------- redeem ---------- */
pages.redeem = async () => {
  view.innerHTML = `<section class="page"><div class="wrap redeem">
    <div class="gift">${svg('gift')}</div>
    <h1>ردیم کد</h1><p class="mut" style="margin:8px 0 26px">کد ۱۶ حرفی را وارد کنید تا آیتم برای همیشه به حساب شما اضافه شود.</p>
    <div class="card">
      ${S.token ? `<form id="rf"><input class="input code" id="code" maxlength="19" placeholder="XXXX-XXXX-XXXX-XXXX" autocomplete="off" spellcheck="false"><div class="msg" id="rm"></div><button class="btn pri lg block" id="rb">فعال‌سازی</button></form>`
        : `<p style="margin-bottom:16px">برای استفاده از ردیم کد باید در سایت حساب داشته باشید.</p><div class="row"><a class="btn pri grow" href="/register?next=redeem">ثبت‌نام</a><a class="btn grow" href="/login?next=redeem">ورود</a></div>`}
    </div></div></section>`;
  const inp = $('#code'); if (!inp) return;
  await ensureItems(); inp.focus();
  inp.oninput = () => { const v = inp.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 16); inp.value = v.replace(/(.{4})(?=.)/g, '$1-'); };
  $('#rf').onsubmit = async e => {
    e.preventDefault(); const m = $('#rm'), b = $('#rb');
    if (inp.value.replace(/-/g, '').length !== 16) { m.className = 'msg bad'; m.textContent = 'کد باید ۱۶ حرف باشد.'; return; }
    busy(b, true);
    try { const r = await api('/api/redeem', { code: inp.value }); m.className = 'msg ok'; m.textContent = `«${r.item.fa}» به حساب شما اضافه شد 🎉`; inp.value = ''; S.me = null; toast('ردیم شد: ' + r.item.fa, 'ok'); }
    catch (er) { m.className = 'msg bad'; m.textContent = errText(er.message); }
    busy(b, false);
  };
};

/* ---------- download ---------- */
pages.download = async () => {
  const en = window.NEXLANG && window.NEXLANG() === 'en';
  const L = (faText, enText) => en ? enText : faText;
  view.innerHTML = `<section class="page download-page"><div class="wrap">
    <div class="pagehead pagehead-v2"><h1>${L('دانلود نکس کلاینت','Download Nex Client')}</h1><p>${L('نسخهٔ نصب را دقیقاً مطابق ویندوز و معماری سیستم انتخاب کنید. فایل‌ها پس از بارگذاری روی هاست به‌صورت خودکار فعال می‌شوند.','Choose the installer that matches your Windows version and architecture. Downloads become active as soon as the installer files are uploaded to the site.')}</p></div>
    <div class="download-grid" id="downloadGrid"><div class="glass-panel download-card loading-card"><span class="spin"></span><p>${L('در حال بررسی فایل‌ها…','Checking available installers…')}</p></div></div>
    <div class="download-note glass-panel"><div class="note-icon">${svg('shield')}</div><div><b>${L('قبل از نصب','Before installing')}</b><p>${L('ویندوز ۷ از نسخهٔ قدیمی‌تر لانچر استفاده می‌کند. برای این سیستم‌عامل، نصاب ۳۲ یا ۶۴بیتی مناسب را دستی نصب کنید. نسخهٔ ویندوز ۱۰/۱۱ فقط ۶۴بیتی است.','Windows 7 uses a legacy launcher build. Install the matching 32-bit or 64-bit package manually. The Windows 10/11 release is 64-bit only.')}</p></div></div>
    <div class="download-help"><span>${L('مشکل در دانلود یا نصب دارید؟','Need help downloading or installing?')}</span><a href="/tickets">${L('ارتباط با پشتیبانی','Contact support')} ↗</a></div>
  </div></section>`;
  try {
    const res = await fetch('/download.php?manifest=1', { cache: 'no-store', credentials: 'same-origin' });
    if (!res.ok) throw new Error('manifest');
    const manifest = await res.json();
    const rows = [
      { id: 'win10', title: L('ویندوز ۱۰ و ۱۱','Windows 10 & 11'), arch: '64-bit', desc: L('نسخهٔ پایدار برای سیستم‌های جدید','Recommended build for modern PCs'), badge: L('پیشنهادی','Recommended'), file: 'NexLuncher-Setup-v1.3beta-Win10-11-64bit.exe' },
      { id: 'win7x64', title: L('ویندوز ۷','Windows 7'), arch: '64-bit', desc: L('برای ویندوز ۷ نسخهٔ ۶۴بیتی','For 64-bit Windows 7'), badge: 'x64', file: 'NexLuncher-Setup-v1.3beta-Win7-64bit.exe' },
      { id: 'win7x86', title: L('ویندوز ۷','Windows 7'), arch: '32-bit', desc: L('برای ویندوز ۷ نسخهٔ ۳۲بیتی','For 32-bit Windows 7'), badge: 'x86', file: 'NexLuncher-Setup-v1.3beta-Win7-32bit.exe' }
    ];
    $('#downloadGrid').innerHTML = rows.map(row => {
      const item = manifest.files && manifest.files[row.id] || {};
      const ready = !!item.available;
      const size = item.bytes ? `${(item.bytes / 1048576).toFixed(1)} MB` : L('پس از انتشار','After release');
      return `<article class="glass-panel download-card ${ready ? 'ready' : 'not-ready'}"><div class="download-card-head"><span class="os-icon">${svg('win')}</span><span class="download-badge ${row.id === 'win10' ? 'recommended' : ''}">${row.badge}</span></div><h2>${row.title}</h2><div class="download-arch">${row.arch}</div><p>${row.desc}</p><div class="download-meta"><span>v1.3 beta</span><span>${size}</span></div>${ready ? `<a class="btn pri block" href="/download.php?file=${row.id}">${svg('dl')} ${L('دانلود نصب‌کننده','Download installer')}</a>` : `<button class="btn block" type="button" disabled>${L('فایل هنوز بارگذاری نشده','Installer not uploaded yet')}</button>`}<small class="file-state ${ready ? 'ok' : ''}">${ready ? L('فایل آمادهٔ دریافت است','Installer is ready') : L('پس از ساخت EXE در پوشهٔ download قرار دهید.','Upload the built EXE to the download folder to enable this link.')}</small></article>`;
    }).join('');
  } catch {
    $('#downloadGrid').innerHTML = `<div class="glass-panel download-card error-card"><b>${L('وضعیت دانلود در دسترس نیست','Download status unavailable')}</b><p>${L('لطفاً چند لحظه بعد دوباره تلاش کنید یا با پشتیبانی تماس بگیرید.','Please try again shortly or contact support.')}</p></div>`;
  }
};

/* ---------- auth ---------- */
function authPage(kind) {
  const reg = kind === 'register';
  view.innerHTML = `<section class="auth"><div class="card">
    <img class="lk" src="assets/img/nexlogo.webp" alt="">
    <h2>${reg ? 'ساخت حساب' : 'ورود به حساب'}</h2>
    <p class="sub">${reg ? 'نام کاربری = <b>دقیقاً اسم شما در ماینکرفت</b>' : 'با همان اسم داخل بازی وارد شوید'}</p>
    <form id="af" autocomplete="on">
      <div class="field"><label>نام کاربری (اسم بازی)</label><input class="input ltr" id="u" maxlength="16" autocomplete="username" required></div>
      <div class="field"><label>رمز عبور</label><input class="input ltr" id="p" type="password" maxlength="72" autocomplete="${reg ? 'new-password' : 'current-password'}" required></div>
      ${reg ? `<div class="field"><label>تکرار رمز</label><input class="input ltr" id="p2" type="password" maxlength="72" autocomplete="new-password" required></div>
      <div class="field"><label>ایمیل (اختیاری)</label><input class="input ltr" id="em" type="email" maxlength="120" autocomplete="email"></div>` : ''}
      <div class="msg bad" id="am"></div>
      <button class="btn pri lg block" id="ab">${reg ? 'ساخت حساب' : 'ورود'}</button>
    </form>
    <div class="alt">${reg ? 'حساب دارید؟ <a href="/login">ورود</a>' : 'حساب ندارید؟ <a href="/register">ثبت‌نام</a>'}</div>
  </div></section>`;
  const next = qs().get('next') || 'account';
  $('#u').focus();
  $('#af').onsubmit = async e => {
    e.preventDefault(); const m = $('#am'), u = $('#u').value.trim(), p = $('#p').value;
    if (!/^[A-Za-z0-9_]{3,16}$/.test(u)) { m.textContent = ERR['bad-name']; return; }
    if (reg && p !== $('#p2').value) { m.textContent = 'دو رمز یکسان نیستند.'; return; }
    busy($('#ab'), true);
    try {
      const r = await api(reg ? '/api/auth/register' : '/api/auth/login', reg ? { username: u, password: p, email: $('#em').value.trim() } : { username: u, password: p });
      setAuth(r.token, r.user); toast(reg ? 'حساب ساخته شد 🎉' : 'خوش آمدید ' + r.user.name, 'ok'); nav('/' + next);
    } catch (er) {
      if (er.message === 'banned') {                                   // a blocked account: say it clearly, with the Nex logo
        $('.auth .card').innerHTML = `<div class="blockcard"><img src="assets/img/nexlogo.webp" alt=""><div class="bk">BLOCKED</div><h2>این حساب مسدود شده است</h2><p class="sub en">${esc(u)}</p><p class="mut">اگر فکر می‌کنید اشتباهی شده، از راه‌های ارتباطی پایین صفحه با پشتیبانی تماس بگیرید.</p><a class="btn" href="/">صفحه اصلی</a></div>`;
        return;
      }
      m.textContent = errText(er.message); busy($('#ab'), false);
    }
  };
}
pages.login = () => authPage('login');
pages.register = () => authPage('register');

/* ---------- account / dashboard ---------- */
pages.account = async () => {
  if (!S.token) { nav('/login'); return; }
  view.innerHTML = '<div class="spin" style="margin:120px auto"></div>';
  await ensureItems();
  const me = await loadMe(true);
  if (!me) { nav('/login'); return; }
  let tickets = []; try { tickets = (await api('/api/tickets')).tickets; } catch { /* offline */ }
  const free = me.gifts.filter(g => !g.usedBy && g.item !== 'cape_ryvex').length;
  const visibleOwnedCount = me.owned.filter(o => o.item !== 'cape_ryvex').length;
  const ST = { paid: ['b-ok', 'پرداخت شد'], pending: ['b-wait', 'در انتظار'], failed: ['b-bad', 'ناموفق'] };
  view.innerHTML = `<section class="page"><div class="wrap">
    <div class="card dash-head">
      <img class="avatar" src="${avatar(me.user.name)}" data-fb="assets/img/icon.png" alt="">
      <div class="grow"><h1 class="en" style="font-family:var(--en)">${esc(me.user.name)} ${roleBadge(me.user.role)}${me.vip ? roleBadge('vip') : ''}</h1><span class="mut">عضو از ${date(me.user.created)} · ${me.online ? '<span style="color:var(--ok)">● در بازی</span>' : 'آفلاین'}</span></div>
      <a class="btn sm" href="/redeem">${svg('gift')} ردیم کد</a><a class="btn sm" href="/tickets">${svg('ticket')} پشتیبانی</a>${me.user.staff && !me.user.admin && (me.user.perms || []).length ? `<a class="btn sm pri" href="/admin">${svg('ticket')} پنل استف</a>` : ''}<button class="btn sm" id="logout">خروج</button>
    </div>
    <div class="statgrid">
      <div class="card ministat"><b>${fa(visibleOwnedCount)}</b><span>کازمتیک</span></div>
      <div class="card ministat"><b>${fa(free)}</b><span>کد هدیه‌ی آزاد</span></div>
      <div class="card ministat"><b>${fa(me.orders.filter(o => o.status === 'paid').length)}</b><span>خرید موفق</span></div>
      <div class="card ministat"><b>${fa(tickets.length)}</b><span>تیکت</span></div>
      ${me.balance || me.partner ? `<div class="card ministat wal"><b>${fa(me.balance || 0)}</b><span>موجودی کیف پول (تومان)</span></div>` : ''}
      <div class="card ministat vipstat"><b>${me.vip ? (me.vipUntil === -1 ? 'دائمی' : 'فعال') : '—'}</b><span>${me.vip ? (me.vipUntil === -1 ? 'VIP' : 'VIP تا ' + date(me.vipUntil)) : 'VIP ندارید'}</span></div>
    </div>
    ${me.vip ? vipPanel(me) : vipBuyCard()}
    ${me.partner ? partnerHtml(me.partner) : ''}
    <div class="grid g2" style="align-items:start">
      <div class="card box"><h3>کازمتیک‌های من <span class="cnt">${fa(me.owned.filter(o => o.item !== 'cape_ryvex').length)}</span></h3>
        ${me.owned.some(o => o.item !== 'cape_ryvex') ? `<div class="owned">${me.owned.filter(o => o.item !== 'cape_ryvex').map(o => { const it = item(o.item); return `<div class="o"><img src="${thumbOf(it)}" data-fb="fade" alt=""><div>${esc(it.fa)}</div></div>`; }).join('')}</div>`
          : `<div class="empty">هنوز کازمتیکی ندارید.<br><a class="btn pri sm" style="margin-top:12px" href="/shop">فروشگاه</a></div>`}
      </div>
      <div class="card box"><h3>کدهای هدیه <span class="cnt">${fa(free)} آزاد</span></h3>
        ${me.gifts.some(g => g.item !== 'cape_ryvex') ? `<div class="scroll"><table class="tbl"><tr><th>کد</th><th>آیتم</th><th>وضعیت</th></tr>${me.gifts.filter(g => g.item !== 'cape_ryvex').map(g => `<tr><td><span class="code copy" data-copy="${esc(g.code)}" title="کپی">${esc(g.code)}</span></td><td>${esc(item(g.item).fa)}</td><td>${g.usedBy ? `<span class="badge b-mut en">${esc(g.usedBy)}</span>` : '<span class="badge b-ok">آزاد</span>'}</td></tr>`).join('')}</table></div>`
          : `<div class="empty">برای خرید کد هدیه، در فروشگاه دکمه‌ی هدیه را بزنید.</div>`}
      </div>
      <div class="card box"><h3>سفارش‌ها</h3>
        ${me.orders.length ? `<div class="scroll"><table class="tbl"><tr><th>#</th><th>آیتم</th><th>مبلغ</th><th>وضعیت</th><th>تاریخ</th></tr>${me.orders.map(o => `<tr><td class="en">${o.id}</td><td>${o.kind === 'gift' ? '🎁 ' : ''}${o.items.items.map(i => esc(item(i).fa)).join('، ')}${o.items.qty > 1 ? ' ×' + fa(o.items.qty) : ''}</td><td>${fa(o.amount)}</td><td><span class="badge ${(ST[o.status] || ST.pending)[0]}">${(ST[o.status] || ST.pending)[1]}</span></td><td>${date(o.at)}</td></tr>`).join('')}</table></div>` : '<div class="empty">سفارشی ندارید.</div>'}
      </div>
      ${me.wallet && me.wallet.length ? `<div class="card box"><h3>کیف پول <span class="cnt">${fa(me.balance)} تومان</span></h3><div class="scroll"><table class="tbl"><tr><th>مبلغ</th><th>بابت</th><th>موجودی</th><th>تاریخ</th></tr>${me.wallet.map(w => `<tr><td style="color:${w.delta > 0 ? 'var(--ok)' : '#f87171'}">${w.delta > 0 ? '+' : '−'}${fa(Math.abs(w.delta))}</td><td>${{ topup: 'شارژ توسط مدیر', take: 'کسر توسط مدیر', buy: 'خرید', sale: 'سهم فروش شنل' }[w.reason] || esc(w.reason)}</td><td>${fa(w.after)}</td><td>${date(w.at)}</td></tr>`).join('')}</table></div></div>` : ''}
      <div class="card box"><h3>تغییر رمز</h3>
        <form id="pf"><div class="field"><input class="input ltr" type="password" id="po" placeholder="رمز فعلی" autocomplete="current-password" required></div>
        <div class="field"><input class="input ltr" type="password" id="pn" placeholder="رمز جدید" autocomplete="new-password" required></div>
        <div class="msg" id="pm"></div><button class="btn pri block" id="pb">ذخیره</button></form>
      </div>
    </div></div></section>`;
  $('#logout').onclick = async () => { try { await api('/api/auth/logout', {}); } catch { /* ignore */ } setAuth(); nav('/'); };
  view.onclick = e => { const c = e.target.closest('[data-copy]'); if (c) navigator.clipboard.writeText(c.dataset.copy).then(() => toast('کپی شد', 'ok')); };
  $('#pf').onsubmit = async e => {
    e.preventDefault(); const m = $('#pm'); busy($('#pb'), true);
    try { const pr = await api('/api/auth/password', { old: $('#po').value, password: $('#pn').value }); if (pr.token) { S.token = pr.token; store.set('nex.token', pr.token); } m.className = 'msg ok'; m.textContent = 'رمز تغییر کرد.'; $('#pf').reset(); }
    catch (er) { m.className = 'msg bad'; m.textContent = er.message === 'bad-login' ? 'رمز فعلی اشتباه است.' : errText(er.message); }
    busy($('#pb'), false);
  };
};

function vipBuyCard() {
  const it = item('vip_month') || { price: 350000, orig: 500000 };
  return `<div class="card vipcard"><div class="vipcard-h">${svg('bolt')}<h3>VIP نکس کلاینت</h3><span class="rolebadge" style="--rc:#9b6bff"><img src="assets/img/roles/vip.png" alt="">VIP</span></div>
    <p class="mut">تگ VIP در بازی و سایت، پشتیبانی اولویت‌دار، پریست‌های FPS Boost ویژه و آپلود اسکین اختصاصی (به‌زودی).</p>
    <div class="vip-price"><b>${fa(it.price)}</b> تومان <small class="mut">/ ۳۰ روز</small> ${it.orig ? `<s class="mut">${fa(it.orig)}</s>` : ''}</div>
    <button class="btn pri" data-vbuy="vip_month">${svg('bolt')} خرید VIP</button></div>`;
}
function vipPanel(me) {
  return `<div class="card vipcard active"><div class="vipcard-h">${svg('bolt')}<h3>شما VIP هستید</h3><span class="rolebadge" style="--rc:#9b6bff"><img src="assets/img/roles/vip.png" alt="">VIP</span></div>
    <p class="mut">${me.vipUntil === -1 ? 'دسترسی VIP دائمی دارید.' : 'اعتبار VIP شما تا <b>' + date(me.vipUntil) + '</b> فعال است.'}</p>
    <ul class="vipperks"><li>تگ VIP در بازی و سایت</li><li>پشتیبانی اولویت‌دار</li><li>پریست‌های FPS Boost ویژه</li><li>آپلود اسکین اختصاصی (به‌زودی)</li></ul>
    ${me.vipUntil !== -1 ? `<button class="btn" data-vbuy="vip_month">تمدید VIP</button>` : ''}</div>`;
}
function partnerHtml(p) {
  return `<div class="card box partnerbox"><h3>پنل پارتنر ${roleBadge('media')} <span class="cnt">سهم شما از هر فروش</span></h3>
    <div class="kpis">${[['فروش کل', fa(p.sales)], ['درآمد کل (تومان)', fa(p.earned)], ['فروش ۳۰ روز', fa(p.monthSales)], ['درآمد ۳۰ روز', fa(p.monthEarned)]].map(([t, v]) => `<div class="card kpi"><b>${v}</b><span>${t}</span></div>`).join('')}</div>
    ${p.items.length ? `<div class="scroll"><table class="tbl"><tr><th>شنل</th><th>قیمت</th><th>سهم</th><th>تعداد فروش</th><th>درآمد شما</th></tr>${p.items.map(i => `<tr><td>${esc(i.fa)}</td><td>${fa(i.price)}</td><td>${fa(i.share)}٪</td><td><b>${fa(i.sales)}</b></td><td><b>${fa(i.earned)}</b></td></tr>`).join('')}</table></div>` : '<div class="empty">هنوز شنلی به نام شما ثبت نشده است؛ مدیر آن را در پنل مدیریت به شما می‌دهد.</div>'}
    ${p.recent.length ? `<h3 style="margin-top:14px">آخرین فروش‌ها</h3><div class="scroll"><table class="tbl"><tr><th>شنل</th><th>خریدار</th><th>تعداد</th><th>سهم شما</th><th>زمان</th></tr>${p.recent.map(r => `<tr><td>${esc(item(r.item).fa)}</td><td class="en">${esc(r.buyer)}</td><td>${fa(r.qty)}</td><td>${fa(r.earned)}</td><td>${dateTime(r.at)}</td></tr>`).join('')}</table></div>` : ''}
    <p class="hint" style="margin-top:10px">درآمد شما مستقیم به کیف پولتان اضافه می‌شود و می‌توانید با آن از فروشگاه خرید کنید. برای تسویه از طریق تیکت (موضوع همکاری) با مدیر در ارتباط باشید.</p></div>`;
}

/* ---------- tickets ---------- */
const TOPICS = { support: 'پشتیبانی', payment: 'پرداخت و خرید', bug: 'گزارش مشکل', partner: 'همکاری و پارتنری', other: 'سایر' };
pages.tickets = async () => {
  const q = qs();
  if (!S.token) { nav('/login?next=tickets' + (q.get('new') ? encodeURIComponent('?new=' + q.get('new')) : '')); return; }
  if (q.get('id')) return ticketView(+q.get('id'));
  view.innerHTML = '<div class="spin" style="margin:120px auto"></div>';
  let list = []; try { list = (await api('/api/tickets')).tickets; } catch { /* offline */ }
  const ST = { open: ['b-ok', 'باز'], closed: ['b-mut', 'بسته'] };
  view.innerHTML = `<section class="page"><div class="wrap" style="max-width:880px">
    <div class="card dash-head"><div class="grow"><h1>پشتیبانی و تیکت‌ها</h1><span class="mut">برای پشتیبانی، خرید، گزارش مشکل یا همکاری و پارتنری تیکت بزنید.</span></div><button class="btn pri" id="newTk">${svg('plus')} تیکت جدید</button></div>
    ${list.length ? `<div class="tklist">${list.map(t => `<a class="tkrow" href="/tickets?id=${t.id}"><div class="grow"><b>${esc(t.subject)}</b><div class="mut" style="font-size:13.5px">${esc(t.topicFa)} · ${ago(t.updated)}</div></div>${t.unread ? '<span class="badge b-bad">پاسخ جدید</span>' : ''}<span class="badge ${(ST[t.status] || ST.open)[0]}">${(ST[t.status] || ST.open)[1]}</span></a>`).join('')}</div>`
      : `<div class="card"><div class="empty">${svg('ticket', 'width="46" height="46" style="opacity:.5;margin:0 auto 10px;display:block"')}هنوز تیکتی ندارید.</div></div>`}
  </div></section>`;
  $('#newTk').onclick = () => newTicket();
  if (q.get('new')) newTicket(q.get('new'));
};
function newTicket(topic) {
  $('#modalBody').innerHTML = `<div class="card" style="padding:28px">
    <button class="x vx" data-close aria-label="بستن">✕</button>
    <h3>تیکت جدید</h3>
    <div class="field"><label>موضوع</label><select class="input" id="tkTopic">${Object.entries(TOPICS).map(([k, v]) => `<option value="${k}" ${k === topic ? 'selected' : ''}>${v}</option>`).join('')}</select></div>
    <div class="field"><label>عنوان</label><input class="input" id="tkSubject" maxlength="100" placeholder="${topic === 'partner' ? 'مثلاً: درخواست پارتنری' : 'مثلاً: مشکل در پرداخت'}"></div>
    <div class="field"><label>پیام</label><textarea class="input" id="tkBody" rows="5" maxlength="4000" placeholder="توضیح کامل..."></textarea></div>
    <div class="msg bad" id="tkMsg"></div>
    <button class="btn pri block" id="tkSend">${svg('send')} ارسال تیکت</button>
  </div>`;
  openPanel('modal');
  $('#tkSend').onclick = async () => {
    const m = $('#tkMsg'); busy($('#tkSend'), true);
    try { const r = await api('/api/tickets', { topic: $('#tkTopic').value, subject: $('#tkSubject').value, body: $('#tkBody').value }); closePanels(); toast('تیکت ثبت شد', 'ok'); nav('/tickets?id=' + r.ticket.id); }
    catch (e) { m.textContent = errText(e.message); busy($('#tkSend'), false); }
  };
}
async function ticketView(id) {
  view.innerHTML = '<div class="spin" style="margin:120px auto"></div>';
  let t; try { t = (await api('/api/ticket', null, { id })).ticket; } catch { nav('/tickets'); return; }
  const render = t => {
    view.innerHTML = `<section class="page"><div class="wrap" style="max-width:780px">
      <a class="btn sm" href="/tickets" style="margin-bottom:18px">→ بازگشت به تیکت‌ها</a>
      <div class="card"><div class="tkhead"><div><span class="badge ${t.status === 'open' ? 'b-ok' : 'b-mut'}">${t.status === 'open' ? 'باز' : 'بسته'}</span> <b style="font-size:18px">${esc(t.subject)}</b><div class="mut" style="font-size:13.5px;margin-top:4px">${esc(t.topicFa)} · ${date(t.created)}</div></div>${t.status === 'open' ? `<button class="btn sm" id="tkClose">بستن تیکت</button>` : ''}</div>
        <div class="tkmsgs" id="tkMsgs">${t.msgs.map(m => `<div class="tkmsg ${m.admin ? 'adm' : 'usr'}"><div class="tkwho">${m.admin ? 'پشتیبانی نکس' : esc(m.name || 'شما')}<span class="mut"> · ${ago(m.at)}</span></div><div class="tkbody">${esc(m.body).replace(/\n/g, '<br>')}</div></div>`).join('')}</div>
        ${t.status === 'open' ? `<div class="tkreply"><textarea class="input" id="tkRep" rows="2" maxlength="4000" placeholder="پاسخ شما..."></textarea><button class="btn pri" id="tkSendRep" aria-label="ارسال">${svg('send')}</button></div>` : '<div class="empty" style="padding:14px">این تیکت بسته شده است.</div>'}
      </div></div></section>`;
    const ms = $('#tkMsgs'); if (ms) ms.scrollTop = ms.scrollHeight;
    if ($('#tkClose')) $('#tkClose').onclick = async () => { try { const r = await api('/api/ticket/close', { id }); render(r.ticket); } catch (e) { toast(errText(e.message), 'bad'); } };
    if ($('#tkSendRep')) {
      const send = async () => { const b = $('#tkRep').value.trim(); if (!b) return; busy($('#tkSendRep'), true); try { const r = await api('/api/ticket/reply', { id, body: b }); render(r.ticket); } catch (e) { toast(errText(e.message), 'bad'); busy($('#tkSendRep'), false); } };
      $('#tkSendRep').onclick = send;
      $('#tkRep').onkeydown = e => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) send(); };
    }
  };
  render(t);
}

/* ---------- pay callback ---------- */
pages.pay = async () => {
  const q = qs();
  view.innerHTML = `<section class="page"><div class="wrap" style="max-width:560px"><div class="card" id="pr"><div class="result"><div class="spin"></div><h2>در حال بررسی پرداخت…</h2></div></div></div></section>`;
  let html;
  try {
    const r = await api('/api/order/verify', { authority: q.get('Authority'), status: q.get('Status') });
    if (r.status === 'paid') { if (r.kind === 'self') { S.cart = []; saveCart(); } S.me = null;
      html = `<div class="result"><div class="big ok">✓</div><h2>پرداخت موفق</h2><p class="mut">کد پیگیری: <span class="en">${esc(r.ref)}</span></p><p>${r.kind === 'gift' ? 'کدهای هدیه در حساب شما آماده‌اند.' : 'آیتم‌ها به حساب شما اضافه شدند و در بازی فعال‌اند.'}</p><a class="btn pri" href="/account">حساب من</a></div>`;
    } else html = `<div class="result"><div class="big bad">✕</div><h2>پرداخت انجام نشد</h2><p class="mut">اگر مبلغی کم شده، تا ۷۲ ساعت به حساب شما برمی‌گردد.</p><a class="btn pri" href="/shop">بازگشت به فروشگاه</a></div>`;
  } catch (e) { html = `<div class="result"><div class="big bad">!</div><h2>خطا</h2><p class="mut">${errText(e.message)}</p><a class="btn" href="/account">حساب من</a></div>`; }
  $('#pr').innerHTML = html;
};

/* ---------- admin ---------- */
let aTab = 'dash';
pages.admin = async () => {
  if (!S.token) { nav('/login?next=admin'); return; }
  view.innerHTML = '<div class="spin" style="margin:120px auto"></div>';
  const me = await loadMe(true);
  if (!me) { nav('/login?next=admin'); return; }
  const perms = me.user.perms || [];
  const can = p => me.user.admin || perms.includes(p);
  if (!me.user.admin && !(me.user.staff && perms.length)) {
    view.innerHTML = `<section class="auth"><div class="card"><img class="lk" src="assets/img/nexlogo.webp" alt=""><h2>ورود مدیر</h2><p class="sub">کلید مدیریت (در فایل config.json سرور) را وارد کنید.</p>
      <form id="cf"><input class="input ltr" id="ck" placeholder="NEX-XXXX-XXXX-XXXX" autocomplete="off"><div class="msg bad" id="cm"></div><button class="btn pri block" id="cb">تأیید</button></form></div></section>`;
    $('#cf').onsubmit = async e => { e.preventDefault(); busy($('#cb'), true); try { await api('/api/admin/claim', { key: $('#ck').value }); toast('شما مدیر شدید', 'ok'); S.me = null; pages.admin(); } catch (er) { $('#cm').textContent = errText(er.message); busy($('#cb'), false); } };
    return;
  }
  S.can = can;
  await ensureItems();
  const TABS = [['dash', 'داشبورد', 'stats'], ['users', 'کاربران', 'users_view'], ['shop', 'محصولات و قیمت', 'products'], ['codes', 'ردیم کدها', 'codes_view'], ['orders', 'سفارش‌ها', 'orders_view'], ['partners', 'پارتنرها', 'partners'], ['deleted', 'حساب‌های حذف‌شده', '#admin'], ['tickets', 'تیکت‌ها', 'tickets'], ['settings', 'تنظیمات', '#admin'], ['log', 'گزارش', 'log']]
    .filter(t => t[2] === '#admin' ? me.user.admin : can(t[2]));
  if (!TABS.some(t => t[0] === aTab)) aTab = TABS[0][0];
  view.innerHTML = `<section class="page"><div class="wrap">
    <div class="card dash-head"><div class="grow"><h1>${me.user.admin ? 'پنل مدیریت' : 'پنل استف ' + roleBadge('staff')}</h1><span class="mut">${me.user.admin ? 'نکس کلاینت' : 'دسترسی‌های شما را مدیر تعیین کرده است'}</span></div></div>
    <div class="atabs">${TABS.map(([k, t]) => `<button class="tab ${aTab === k ? 'on' : ''}" data-a="${k}">${t}</button>`).join('')}</div>
    <div id="ab"><div class="spin"></div></div></div></section>`;
  $('.atabs').onclick = e => { const b = e.target.closest('[data-a]'); if (!b) return; aTab = b.dataset.a; $$('.atabs .tab').forEach(t => t.classList.toggle('on', t === b)); adminTab(); };
  adminTab();
};
const itemOpts = sel => S.items.filter(i => !i.free).map(i => `<option value="${i.id}" ${sel === i.id ? 'selected' : ''}>${esc(i.fa)}</option>`).join('');
async function adminTab() {
  const box = $('#ab'); box.onclick = null; box.innerHTML = '<div class="spin"></div>';
  try {
    if (aTab === 'dash') {
      const s = await api('/api/admin/stats');
      const left = {}; for (const c of s.codes) { left[c.item] = left[c.item] || { n: 0, used: 0 }; left[c.item].n += c.n; left[c.item].used += c.used; }
      box.innerHTML = `<div class="kpis">${[['کاربران', s.users], ['آنلاین', s.online], ['آنلاین با حساب', s.withAccount], ['کازمتیک فعال', s.owned], ['سفارش موفق', s.paidOrders], ['فروش کل (ت)', s.revenue], ['فروش ۲۴ ساعت', s.today], ['تیکت باز', (s.tickets || {}).open || 0], ['سهم پارتنرها (ت)', s.partnerEarned || 0], ['موجودی کیف‌پول‌ها (ت)', s.wallets || 0]].map(([t, v]) => `<div class="card kpi"><b>${fa(v)}</b><span>${t}</span></div>`).join('')}</div>
        ${(s.tickets || {}).unread ? `<div class="card note" style="margin-bottom:14px;border-color:rgba(167,139,250,.45)">🔔 ${fa(s.tickets.unread)} تیکت خوانده‌نشده دارید — به تب «تیکت‌ها» بروید.</div>` : ''}
        <div class="card box"><h3>ردیم کدها</h3><div class="scroll"><table class="tbl"><tr><th>آیتم</th><th>کل</th><th>استفاده‌شده</th><th>باقی</th></tr>${S.items.map(i => { const l = left[i.id] || { n: 0, used: 0 }; return `<tr><td>${esc(i.fa)}</td><td>${fa(l.n)}</td><td>${fa(l.used)}</td><td><b>${fa(l.n - l.used)}</b></td></tr>`; }).join('')}</table></div></div>
        ${!s.settings || s.settings.merchant ? '' : '<div class="card note" style="margin-top:14px;border-color:rgba(251,191,36,.4)">⚠️ درگاه زرین‌پال هنوز تنظیم نشده؛ از تب «تنظیمات» مرچنت کد را وارد کنید.</div>'}`;
    } else if (aTab === 'users') { await adminUsers(box); }
    else if (aTab === 'shop') { await adminShop(box); }
    else if (aTab === 'codes') { await adminCodes(box); }
    else if (aTab === 'partners') { await adminPartners(box); }
    else if (aTab === 'deleted') {
      const r = await api('/api/admin/deleted');
      box.innerHTML = `<div class="card"><h3 style="font:800 18px var(--head);margin-bottom:6px">نام‌های حذف‌شده</h3><p class="hint" style="margin-bottom:12px">این نام‌ها دیگر قابل ثبت‌نام و ورود نیستند. با «آزاد کردن» دوباره قابل ثبت می‌شوند.</p>${r.names.length ? `<div class="scroll"><table class="tbl"><tr><th>نام</th><th>حذف توسط</th><th>تاریخ</th><th></th></tr>${r.names.map(n => `<tr><td class="en"><b>${esc(n.name)}</b></td><td class="en">${esc(n.by || '')}</td><td>${date(n.at)}</td><td><button class="btn sm" data-free="${esc(n.name)}">آزاد کردن</button></td></tr>`).join('')}</table></div>` : '<div class="empty">حسابی حذف نشده است.</div>'}</div>`;
      box.onclick = async e => { const b = e.target.closest('[data-free]'); if (!b) return; if (!confirm('نام ' + b.dataset.free + ' دوباره قابل ثبت شود؟')) return; try { await api('/api/admin/freename', { name: b.dataset.free }); toast('آزاد شد', 'ok'); b.closest('tr').remove(); } catch (er) { toast(errText(er.message), 'bad'); } };
    }
    else if (aTab === 'orders') {
      const r = await api('/api/admin/orders');
      const ST = { paid: ['b-ok', 'موفق'], pending: ['b-wait', 'در انتظار'], failed: ['b-bad', 'ناموفق'] };
      box.innerHTML = `<div class="card">${r.orders.length ? `<div class="scroll"><table class="tbl"><tr><th>#</th><th>کاربر</th><th>آیتم</th><th>مبلغ</th><th>وضعیت</th><th>کد پیگیری</th><th>زمان</th></tr>${r.orders.map(o => `<tr><td class="en">${o.id}</td><td class="en">${esc(o.user)}</td><td>${o.kind === 'gift' ? '🎁 ' : ''}${o.items.items.map(i => esc(item(i).fa)).join('، ')}${o.items.qty > 1 ? ' ×' + fa(o.items.qty) : ''}</td><td>${fa(o.amount)}</td><td><span class="badge ${(ST[o.status] || ST.pending)[0]}">${(ST[o.status] || ST.pending)[1]}</span></td><td class="en">${esc(o.ref || '')}</td><td>${dateTime(o.at)}</td></tr>`).join('')}</table></div>` : '<div class="empty">سفارشی نیست.</div>'}</div>`;
    } else if (aTab === 'tickets') { await adminTickets(box); }
    else if (aTab === 'settings') { await adminSettings(box); }
    else if (aTab === 'log') {
      const r = await api('/api/admin/log');
      box.innerHTML = `<div class="card"><div class="scroll"><table class="tbl"><tr><th>زمان</th><th>کاربر</th><th>کار</th><th>جزئیات</th></tr>${r.log.map(l => `<tr><td>${dateTime(l.ts)}</td><td class="en">${esc(l.name || '')}</td><td class="en">${esc(l.action)}</td><td class="en hint" style="direction:ltr;text-align:left">${esc(l.detail || '')}</td></tr>`).join('')}</table></div></div>`;
    }
  } catch (e) { box.innerHTML = `<div class="empty">${errText(e.message)}</div>`; }
}
const PERM_FA = { tickets: 'پاسخ به تیکت‌ها', users_view: 'دیدن کاربران', users_ban: 'مسدود / رفع مسدودی', users_grant: 'دادن / گرفتن آیتم', users_password: 'تغییر رمز کاربران', codes_view: 'دیدن ردیم کدها', codes_make: 'ساخت ردیم کد', orders_view: 'دیدن سفارش‌ها', products: 'محصولات و قیمت‌ها', stats: 'داشبورد و آمار', log: 'گزارش کارها', wallet: 'شارژ کیف پول', partners: 'مدیریت پارتنرها' };
async function adminUsers(box) {
  const can = S.can || (() => true), isAdmin = !!(S.me && S.me.user.admin);
  const PAGE = 1000; let offset = 0, total = 0, rows = [];                 // v1.0.9: every account on one page (paging only past 1000)
  box.innerHTML = `<div class="card"><div class="form-row"><div class="field"><input class="input ltr" id="uq" placeholder="جستجوی نام کاربری یا ایمیل"></div>
    <select class="input" id="uf" style="width:170px"><option value="">همه کاربران</option><option value="banned">مسدودها</option><option value="staff">استف و مدیرها</option><option value="media">پارتنر</option></select>
    <button class="btn pri" id="us">جستجو</button></div><div class="hint" id="ucount" style="margin:6px 2px 10px"></div><div id="ul"></div>
    <div class="row" style="justify-content:center;gap:8px;margin-top:12px"><button class="btn sm" id="uprev">صفحه قبل</button><span class="mut" id="upage"></span><button class="btn sm" id="unext">صفحه بعد</button><button class="btn sm" id="umore">نمایش بیشتر</button><button class="btn sm pri" id="uall">نمایش همه</button></div></div>`;
  const rowHtml = u => `<tr>
      <td class="en"><b>${esc(u.name)}</b> ${roleBadge(u.role)}${u.vip ? roleBadge('vip') : ''}${u.banned ? ' ' + blockedBadge() : ''}${u.admin ? ' <span class="badge b-wait">admin</span>' : ''}${u.online ? ' <span style="color:var(--ok)">●</span>' : ''}<div class="hint">${esc(u.email || '')}</div>${u.balance || ['media', 'staff'].includes(u.role) ? `<div class="hint">کیف پول: <b>${fa(u.balance || 0)}</b> ت${can('wallet') ? ` <button class="btn sm" style="height:26px;padding:0 10px" data-act="balance" data-u="${esc(u.name)}">شارژ / کسر</button>` : ''}</div>` : ''}${can('users_grant') ? `<div class="hint">VIP: <b style="color:${u.vip ? '#9b6bff' : 'inherit'}">${u.vip ? (u.vipUntil === -1 ? 'دائمی' : 'فعال') : '—'}</b> <button class="btn sm" style="height:26px;padding:0 10px" data-act="vip" data-u="${esc(u.name)}">VIP</button></div>` : ''}</td>
      <td>${date(u.created)}</td><td><div class="chips2">${u.owned.filter(i => !(item(i) || {}).free).map(i => `<span class="tagc">${esc(item(i).fa)}${can('users_grant') ? ` <button class="chipx" title="گرفتن این آیتم" data-act="revoke" data-item="${esc(i)}" data-u="${esc(u.name)}">×</button>` : ''}</span>`).join('') || '—'}</div></td>
      <td>${u.banned ? blockedBadge() : '<span class="badge b-ok">فعال</span>'}
        ${u.role === 'owner' || !isAdmin ? '' : `<select class="input" style="height:34px;width:130px;margin-top:6px" data-role="${esc(u.name)}"><option value="" ${!u.role ? 'selected' : ''}>کاربر عادی</option><option value="media" ${u.role === 'media' ? 'selected' : ''}>پارتنر</option><option value="staff" ${u.role === 'staff' ? 'selected' : ''}>استف</option></select>`}
        ${isAdmin && u.role === 'staff' && !u.admin ? `<details class="perms"><summary class="btn sm" style="margin-top:6px">دسترسی‌ها (${fa(u.perms.length)})</summary><div class="permgrid" data-perms="${esc(u.name)}">${Object.keys(PERM_FA).map(p => `<label class="chk"><input type="checkbox" value="${p}" ${u.perms.includes(p) ? 'checked' : ''}> ${PERM_FA[p]}</label>`).join('')}<button class="btn sm pri" data-saveperms="${esc(u.name)}">ذخیره دسترسی‌ها</button></div></details>` : ''}</td>
      <td><div class="row" style="flex-wrap:wrap;gap:6px">${can('users_grant') ? `<select class="input" style="height:38px;width:150px" data-sel="${esc(u.name)}">${itemOpts()}</select>
        <button class="btn sm" data-act="grant" data-u="${esc(u.name)}">افزودن</button><button class="btn sm" data-act="revoke" data-u="${esc(u.name)}">حذف</button>` : ''}
        ${can('users_ban') ? `<button class="btn sm" data-act="${u.banned ? 'unban' : 'ban'}" data-u="${esc(u.name)}">${u.banned ? 'رفع مسدودی' : 'مسدود'}</button>` : ''}${can('users_password') ? `<button class="btn sm" data-act="password" data-u="${esc(u.name)}">رمز جدید</button>` : ''}${isAdmin && !u.admin && u.role !== 'owner' ? `<button class="btn sm danger" data-act="delete" data-u="${esc(u.name)}">حذف حساب</button>` : ''}</div></td></tr>`;
  const paint = () => {
    $('#ul').innerHTML = rows.length ? `<div class="scroll"><table class="tbl"><tr><th>نام</th><th>عضویت</th><th>آیتم‌ها</th><th>وضعیت</th><th>کار</th></tr>${rows.map(rowHtml).join('')}</table></div>` : '<div class="empty">کاربری نیست.</div>';
    const pages = Math.max(1, Math.ceil(total / PAGE)), cur = Math.floor(offset / PAGE) + 1;
    $('#ucount').textContent = `${fa(total)} کاربر · نمایش ${fa(rows.length)}`;
    $('#upage').textContent = `صفحه ${fa(cur)} از ${fa(pages)}`;
    $('#uprev').disabled = offset <= 0; $('#unext').disabled = offset + PAGE >= total; $('#umore').hidden = offset + rows.length >= total;
  };
  const load = async (append) => {
    const r = await api('/api/admin/users', null, { q: $('#uq').value, filter: $('#uf').value, offset: append ? offset + rows.length : offset, limit: PAGE });
    total = r.total != null ? r.total : r.users.length;
    rows = append ? rows.concat(r.users) : r.users;
    paint();
  };
  const reload = () => load(false);
  $('#us').onclick = () => { offset = 0; reload(); }; $('#uq').onkeydown = e => { if (e.key === 'Enter') { offset = 0; reload(); } }; $('#uf').onchange = () => { offset = 0; reload(); };
  $('#uprev').onclick = () => { offset = Math.max(0, offset - PAGE); reload(); };
  $('#unext').onclick = () => { offset += PAGE; reload(); };
  $('#umore').onclick = () => load(true);
  $('#uall').onclick = async () => {                                   // v1.0.8: every account at once, no search needed
    const b = $('#uall'); busy(b, true);
    try { const r = await api('/api/admin/users', null, { q: $('#uq').value, filter: $('#uf').value, offset: 0, limit: 5000 }); offset = 0; total = r.total; rows = r.users; paint(); $('#unext').disabled = true; }
    catch (er) { toast(errText(er.message), 'bad'); }
    busy(b, false);
  };
  $('#ul').onchange = async e => {
    const sel = e.target.closest('[data-role]'); if (!sel) return;
    const u = sel.dataset.role, r = sel.value, names = { '': 'کاربر عادی', media: 'پارتنر', staff: 'استف' };
    if (!confirm(`نقش ${u} به «${names[r]}» تغییر کند؟ (آیکون و نیم‌تگ او در بازی برای همه عوض می‌شود)`)) { reload(); return; }
    try { await api('/api/admin/user', { name: u, action: 'role', arg: r }); toast('نقش ذخیره شد', 'ok'); reload(); } catch (er) { toast(errText(er.message), 'bad'); reload(); }
  };
  $('#ul').onclick = async e => {
    const sp = e.target.closest('[data-saveperms]');
    if (sp) {
      const u = sp.dataset.saveperms, list = [...sp.parentElement.querySelectorAll('input:checked')].map(i => i.value);
      try { await api('/api/admin/user', { name: u, action: 'perms', arg: list }); toast('دسترسی‌ها ذخیره شد (از ورود بعدی او)', 'ok'); reload(); } catch (er) { toast(errText(er.message), 'bad'); }
      return;
    }
    const b = e.target.closest('[data-act]'); if (!b) return;
    const u = b.dataset.u, act = b.dataset.act; let arg = null;
    if (act === 'grant' || act === 'revoke') arg = b.dataset.item || $(`[data-sel="${CSS.escape(u)}"]`).value;
    if (act === 'revoke' && !confirm(`«${item(arg).fa}» از حساب ${u} گرفته شود؟`)) return;
    if (act === 'delete') {
      const typed = prompt(`حذف کامل حساب ${u} از سرور و سایت.\nآیتم‌ها، تیکت‌ها، کیف پول و ورودهای او پاک می‌شوند و این نام دیگر قابل ثبت و ورود نیست.\nبرای تأیید، نام کاربری را دقیق بنویسید:`);
      if (!typed) return;
      arg = typed.trim();
    }
    if (act === 'password') { arg = prompt('رمز جدید برای ' + u + ' (حداقل ۶ کاراکتر):'); if (!arg) return; }
    if (act === 'balance') {
      const v = prompt('مبلغ (تومان) برای کیف پول ' + u + '\nشارژ: عدد مثبت (مثلاً 500000) · کسر: عدد منفی (مثلاً -100000)');
      if (!v) return;
      const n = Math.trunc(Number(String(v).replace(/[^\d-]/g, '').replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d))));
      if (!n) { toast('مبلغ درست نیست', 'bad'); return; }
      arg = { amount: n, note: prompt('توضیح (اختیاری):') || '' };
    }
    if (act === 'vip') {
      const v = prompt('VIP برای ' + u + '\nتعداد روز (مثلاً 30) · برای حذف VIP بنویسید: remove');
      if (!v) return;
      arg = /remove/i.test(v) ? 'remove' : Math.trunc(Number(String(v).replace(/[^\d-]/g, '').replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d))));
      if (arg !== 'remove' && !arg) { toast('تعداد روز درست نیست', 'bad'); return; }
    }
    if (act === 'ban' && !confirm(u + ' مسدود شود؟ (بازی او بسته می‌شود و لانچر اجازه اجرا نمی‌دهد)')) return;
    try { await api('/api/admin/user', { name: u, action: act, arg }); toast('انجام شد', 'ok'); reload(); } catch (er) { toast(errText(er.message), 'bad'); }
  };
  reload();
}
async function adminPartners(box) {
  const r = await api('/api/admin/partners');
  const opts = S.items.filter(i => !i.free).map(i => `<option value="${i.id}">${esc(i.fa)} — ${esc(i.title)}</option>`).join('');
  box.innerHTML = `<div class="card" style="margin-bottom:16px"><h3 style="font:800 18px var(--head);margin-bottom:6px">دادن شنل به پارتنر</h3>
    <p class="hint" style="margin-bottom:12px">از هر فروش این آیتم (خرید عادی، کد هدیه یا کیف پول) سهم پارتنر خودکار به کیف پول او اضافه می‌شود و در بازی زیر شنل «Partner» نوشته می‌شود. نام کاربری را خالی بگذارید تا آیتم از پارتنر گرفته شود.</p>
    <div class="form-row"><select class="input" id="pi">${opts}</select><div class="field"><input class="input ltr" id="pn" placeholder="نام کاربری پارتنر"></div><div class="field" style="max-width:120px"><input class="input ltr" id="ps" type="number" min="0" max="100" value="70" title="سهم (٪)"></div><button class="btn pri" id="pb">ذخیره</button></div></div>
    <div class="card">${r.partners.length ? `<div class="scroll"><table class="tbl"><tr><th>آیتم</th><th>پارتنر</th><th>سهم</th><th>تعداد فروش</th><th>سهم پرداخت‌شده</th><th>موجودی پارتنر</th><th></th></tr>${r.partners.map(p => `<tr><td>${esc(item(p.item).fa)}</td><td class="en"><b>${esc(p.user)}</b></td><td>${fa(p.share)}٪</td><td><b>${fa(p.sales)}</b></td><td>${fa(p.earned)}</td><td>${fa(p.balance)}</td><td><button class="btn sm" data-unp="${esc(p.item)}">حذف</button></td></tr>`).join('')}</table></div>` : '<div class="empty">هنوز آیتمی به پارتنری داده نشده است.</div>'}</div>`;
  $('#pb').onclick = async () => {
    busy($('#pb'), true);
    try { await api('/api/admin/partner', { item: $('#pi').value, name: $('#pn').value.trim(), share: $('#ps').value }); toast('ذخیره شد', 'ok'); S.itemsAt = 0; adminPartners(box); }
    catch (er) { toast(errText(er.message), 'bad'); busy($('#pb'), false); }
  };
  box.onclick = async e => {
    const b = e.target.closest('[data-unp]'); if (!b) return;
    if (!confirm('این آیتم از پارتنر گرفته شود؟ (درآمدهای قبلی می‌ماند)')) return;
    try { await api('/api/admin/partner', { item: b.dataset.unp, name: '' }); toast('حذف شد', 'ok'); adminPartners(box); } catch (er) { toast(errText(er.message), 'bad'); }
  };
}
async function adminShop(box) {
  const s = await api('/api/admin/stats');
  box.innerHTML = `<div class="card" style="margin-bottom:16px"><h3 style="font:800 18px var(--head);margin-bottom:14px">افزودن شنل جدید</h3>
    <div class="form-row"><div class="field"><label>نام فارسی</label><input class="input" id="pfa" placeholder="مثلاً: شنل اژدها"></div><div class="field"><label>نام انگلیسی</label><input class="input ltr" id="pen" placeholder="Dragon Cape"></div></div>
    <div class="form-row"><div class="field" style="max-width:170px"><label>قیمت (تومان)</label><input class="input ltr" id="pprice" type="number" min="1000" step="1000" value="99000"></div><div class="field" style="max-width:170px"><label>قیمت قبل (اختیاری)</label><input class="input ltr" id="porig" type="number" min="1000" step="1000"></div>
    <div class="field"><label>تصویر شنل (PNG)</label><input class="input" id="pimg" type="file" accept="image/png" style="padding-top:12px"></div><button class="btn pri" id="padd">${svg('plus')} افزودن محصول</button></div>
    <p class="hint">یک تصویر PNG بدهید: یا بافت استاندارد شنل ماینکرفت (۶۴×۳۲ یا هر اندازه‌ی ۲ به ۱)، یا هر تصویر دلخواه که روی شنل قرار می‌گیرد. بعد از افزودن، در فروشگاه سه‌بعدی نمایش داده می‌شود و در بازی برای دارندگانش فعال است.</p></div>
    <div class="card"><div class="scroll"><table class="tbl"><tr><th></th><th>آیتم</th><th>قیمت (تومان)</th><th>قیمت قبل</th><th>فعال</th><th></th></tr>${s.items.map(i => `<tr><td><img class="athumb" src="${thumbOf(i)}" data-fb="fade" alt=""></td><td><b>${esc(i.fa)}</b>${i.custom ? ' <span class="badge b-wait">سفارشی</span>' : ''}<div class="hint en">${i.type}</div></td>
      <td><input class="input ltr" style="height:40px;width:140px" type="number" min="1000" step="1000" value="${i.price}" data-price="${i.id}"></td>
      <td><input class="input ltr" style="height:40px;width:120px" type="number" min="0" step="1000" value="${i.orig || ''}" data-orig="${i.id}" ${i.custom ? '' : 'disabled title="فقط محصولات سفارشی"'}></td>
      <td><label class="check"><input type="checkbox" data-active="${i.id}" ${i.active ? 'checked' : ''}></label></td>
      <td><div class="row"><button class="btn sm pri" data-save="${i.id}" data-custom="${i.custom ? 1 : 0}">ذخیره</button>${i.custom ? `<button class="btn sm icon" data-del="${i.id}" title="حذف">${svg('trash')}</button>` : ''}</div></td></tr>`).join('')}</table></div></div>`;
  $('#padd').onclick = async () => {
    const f = $('#pimg').files[0];
    if (!$('#pfa').value || !$('#pen').value) { toast('نام محصول را کامل کنید', 'bad'); return; }
    busy($('#padd'), true);
    try {
      let image = null;
      if (f) image = await new Promise((res, rej) => { const rd = new FileReader(); rd.onload = () => res(rd.result); rd.onerror = rej; rd.readAsDataURL(f); });
      await api('/api/admin/product', { title: $('#pen').value, fa: $('#pfa').value, price: Number($('#pprice').value), orig: Number($('#porig').value) || null, image });
      S.items = []; await ensureItems(); toast('محصول اضافه شد', 'ok'); adminShop(box);
    } catch (e) { toast(errText(e.message), 'bad'); busy($('#padd'), false); }
  };
  box.querySelector('table').onclick = async e => {
    const sv = e.target.closest('[data-save]'), dl = e.target.closest('[data-del]');
    if (sv) { const id = sv.dataset.save, custom = sv.dataset.custom === '1';
      try {
        if (custom) await api('/api/admin/product/edit', { id, price: Number($(`[data-price="${id}"]`).value), orig: Number($(`[data-orig="${id}"]`).value) || null, active: $(`[data-active="${id}"]`).checked });
        else await api('/api/admin/item', { id, price: Number($(`[data-price="${id}"]`).value), active: $(`[data-active="${id}"]`).checked });
        S.items = []; await ensureItems(); toast('ذخیره شد', 'ok');
      } catch (er) { toast(errText(er.message), 'bad'); }
    }
    if (dl) { if (!confirm('این محصول حذف شود؟')) return; try { await api('/api/admin/product/delete', { id: dl.dataset.del }); S.items = []; await ensureItems(); toast('حذف شد', 'ok'); adminShop(box); } catch (er) { toast(errText(er.message), 'bad'); } }
  };
}
/** Redeem codes as a plain text file: a title per item, then one code per line. */
function codesTxt(groups) {
  const lines = ['Nex Client - redeem codes - ' + new Date().toLocaleString('fa-IR'), ''];
  for (const [it, codes] of groups) { const i = item(it); lines.push(`# ${i.title} (${i.fa}) - ${codes.length}`); for (const c of codes) lines.push(c); lines.push(''); }
  return '\ufeff' + lines.join('\r\n');
}
function saveFile(text, name, type) { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: type + ';charset=utf-8' })); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }
async function adminCodes(box) {
  box.innerHTML = `<div class="card" style="margin-bottom:16px"><h3 style="font:800 18px var(--head);margin-bottom:14px">ساخت ردیم کد</h3>
    <div class="form-row"><div class="field"><label>آیتم</label><select class="input" id="ci">${itemOpts()}</select></div><div class="field" style="max-width:170px"><label>تعداد</label><input class="input ltr" id="cn" type="number" min="1" max="5000" value="10"></div><div class="field" style="max-width:140px"><label>فایل</label><select class="input" id="cfmt"><option value="txt">TXT</option><option value="csv">CSV</option></select></div><button class="btn pri" id="cg">ساخت و دانلود</button></div></div>
    <div class="card" style="margin-bottom:16px"><h3 style="font:800 18px var(--head);margin-bottom:6px">ساخت دسته‌ای (از هر کازمتیک چند تا)</h3>
    <p class="hint" style="margin-bottom:12px">جلوی هر آیتم تعداد کد را بنویسید (خالی یا ۰ = هیچ). همه با هم ساخته می‌شوند و در یک فایل TXT، جدا شده بر اساس آیتم، دانلود می‌شوند.</p>
    <div class="batchgrid">${S.items.filter(i => !i.free).map(i => `<label class="batchrow"><span>${esc(i.fa)}</span><input class="input ltr" type="number" min="0" max="5000" placeholder="0" data-bitem="${i.id}"></label>`).join('')}</div>
    <div class="row" style="gap:8px;margin-top:12px"><button class="btn pri" id="cbg">ساخت همه و دانلود TXT</button><span class="mut" id="cbm"></span></div></div>
    <div class="card"><div class="form-row"><div class="field"><label>آیتم</label><select class="input" id="fi"><option value="">همه</option>${itemOpts()}</select></div>
    <div class="field"><label>وضعیت</label><select class="input" id="fs"><option value="">همه</option><option value="free">آزاد</option><option value="used">استفاده‌شده</option></select></div>
    <div class="field"><label>جستجو</label><input class="input ltr" id="fq"></div><button class="btn" id="fl">نمایش</button><button class="btn" id="fx">خروجی CSV</button></div><div id="cl"></div></div>`;
  const filt = () => ({ item: $('#fi').value, state: $('#fs').value, q: $('#fq').value });
  const load = async () => {
    const r = await api('/api/admin/codes', null, { ...filt(), limit: 300 });
    $('#cl').innerHTML = r.codes.length ? `<div class="scroll"><table class="tbl"><tr><th>کد</th><th>آیتم</th><th>نوع</th><th>استفاده</th></tr>${r.codes.map(c => `<tr><td><span class="code copy" data-copy="${c.code}">${c.code}</span></td><td>${esc(item(c.item).fa)}</td><td><span class="badge b-mut">${c.kind === 'gift' ? 'هدیه' : 'ردیم'}</span></td><td>${c.usedBy ? `<span class="en">${esc(c.usedBy)}</span> · ${dateTime(c.usedAt)}` : '<span class="badge b-ok">آزاد</span>'}</td></tr>`).join('')}</table></div><p class="hint" style="margin-top:8px">حداکثر ۳۰۰ ردیف؛ برای همه از خروجی CSV استفاده کنید.</p>` : '<div class="empty">کدی نیست.</div>';
  };
  const download = async (q, name) => { const r = await fetch('/api.php?' + new URLSearchParams({ r: '/api/admin/codes', format: 'csv', limit: 20000, ...q }), { headers: { Authorization: 'Bearer ' + S.token } }); if (!r.ok) { toast('خطا', 'bad'); return; } const a = document.createElement('a'); a.href = URL.createObjectURL(await r.blob()); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); };
  $('#fl').onclick = load; $('#fx').onclick = () => download(filt(), 'nex-codes.csv');
  $('#cl').onclick = e => { const c = e.target.closest('[data-copy]'); if (c) navigator.clipboard.writeText(c.dataset.copy).then(() => toast('کپی شد', 'ok')); };
  $('#cbg').onclick = async () => {
    const want = [...document.querySelectorAll('[data-bitem]')].map(i => [i.dataset.bitem, Math.max(0, Math.min(5000, Math.floor(Number(i.value) || 0)))]).filter(x => x[1] > 0);
    if (!want.length) { toast('برای حداقل یک آیتم تعداد بنویسید', 'bad'); return; }
    const b = $('#cbg'); busy(b, true); const done = [];
    try {
      for (const [it, n] of want) { $('#cbm').textContent = `در حال ساخت ${item(it).fa} ...`; const r = await api('/api/admin/codes', { item: it, count: n }); done.push([it, r.codes]); }
      saveFile(codesTxt(done), `nex-codes-${new Date().toISOString().slice(0, 10)}.txt`, 'text/plain');
      $('#cbm').textContent = ''; toast(fa(done.reduce((a, d) => a + d[1].length, 0)) + ' کد ساخته شد', 'ok'); load();
    } catch (er) { toast(errText(er.message), 'bad'); if (done.length) saveFile(codesTxt(done), 'nex-codes-partial.txt', 'text/plain'); }
    busy(b, false);
  };
  $('#cg').onclick = async () => {
    const b = $('#cg'); busy(b, true);
    try { const r = await api('/api/admin/codes', { item: $('#ci').value, count: Number($('#cn').value) });
      const it = $('#ci').value, txt = $('#cfmt').value === 'txt';
      const body = txt ? codesTxt([[it, r.codes]]) : '\ufeffitem,code\r\n' + r.codes.map(c => it + ',' + c).join('\r\n');
      saveFile(body, `nex-${it}-${r.codes.length}.${txt ? 'txt' : 'csv'}`, txt ? 'text/plain' : 'text/csv');
      toast(fa(r.codes.length) + ' کد ساخته شد', 'ok'); load();
    } catch (er) { toast(errText(er.message), 'bad'); } busy(b, false);
  };
  load();
}
async function adminTickets(box) {
  let filter = '';
  const render = async () => {
    const r = await api('/api/admin/tickets', null, filter ? { filter } : {});
    box.innerHTML = `<div class="card"><div class="shopbar" style="justify-content:flex-start;margin-bottom:16px">${[['', 'همه'], ['open', 'باز'], ['closed', 'بسته']].map(([k, t]) => `<button class="tab ${filter === k ? 'on' : ''}" data-f="${k}">${t}</button>`).join('')}</div>
      ${r.tickets.length ? `<div class="tklist">${r.tickets.map(t => `<button class="tkrow" data-id="${t.id}"><div class="grow"><b>${esc(t.subject)} ${t.unread ? '<span class="badge b-bad">جدید</span>' : ''}</b><div class="mut" style="font-size:13.5px"><span class="en">${esc(t.name)}</span> · ${esc(t.topicFa)} · ${ago(t.updated)}</div></div><span class="badge ${t.status === 'open' ? 'b-ok' : 'b-mut'}">${t.status === 'open' ? 'باز' : 'بسته'}</span></button>`).join('')}</div>` : '<div class="empty">تیکتی نیست.</div>'}</div>`;
    box.querySelector('.shopbar').onclick = e => { const b = e.target.closest('[data-f]'); if (b) { filter = b.dataset.f; render(); } };
    box.querySelectorAll('[data-id]').forEach(b => (b.onclick = () => adminTicketView(+b.dataset.id, render)));
  };
  render();
}
async function adminTicketView(id, back) {
  const t = (await api('/api/admin/ticket', null, { id })).ticket;
  const box = $('#ab');
  const render = t => {
    box.innerHTML = `<button class="btn sm" id="tkBack" style="margin-bottom:16px">→ بازگشت</button>
      <div class="card"><div class="tkhead"><div><span class="badge ${t.status === 'open' ? 'b-ok' : 'b-mut'}">${t.status === 'open' ? 'باز' : 'بسته'}</span> <b style="font-size:18px">${esc(t.subject)}</b><div class="mut" style="font-size:13.5px;margin-top:4px">کاربر: <span class="en">${esc(t.user)}</span> · ${esc(t.topicFa)} · ${date(t.created)}</div></div>${t.status === 'open' ? `<button class="btn sm" id="tkClose">بستن</button>` : ''}</div>
        <div class="tkmsgs">${t.msgs.map(m => `<div class="tkmsg ${m.admin ? 'adm' : 'usr'}"><div class="tkwho">${esc(m.name || t.user)}<span class="mut"> · ${ago(m.at)}</span></div><div class="tkbody">${esc(m.body).replace(/\n/g, '<br>')}</div></div>`).join('')}</div>
        <div class="tkreply"><textarea class="input" id="tkRep" rows="2" placeholder="پاسخ پشتیبانی..."></textarea><button class="btn pri" id="tkSendRep" aria-label="ارسال">${svg('send')}</button></div>
        ${t.topic === 'partner' && S.cfg.partnerText ? '' : ''}
      </div>`;
    $('#tkBack').onclick = back;
    if ($('#tkClose')) $('#tkClose').onclick = async () => { const r = await api('/api/admin/ticket/close', { id }); render(r.ticket); };
    const send = async () => { const b = $('#tkRep').value.trim(); if (!b) return; busy($('#tkSendRep'), true); try { const r = await api('/api/admin/ticket/reply', { id, body: b }); render(r.ticket); } catch (e) { toast(errText(e.message), 'bad'); busy($('#tkSendRep'), false); } };
    $('#tkSendRep').onclick = send; $('#tkRep').onkeydown = e => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) send(); };
  };
  render(t);
}
async function adminSettings(box) {
  const s = (await api('/api/admin/stats')).settings;
  box.innerHTML = `<div class="grid g2" style="align-items:start"><div class="card"><h3 style="font:800 18px var(--head);margin-bottom:14px">درگاه زرین‌پال</h3>
    <div class="field"><label>مرچنت کد</label><input class="input ltr" id="sm" value="${esc(s.merchant)}" placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"></div>
    <label class="check" style="margin-bottom:10px"><input type="checkbox" id="ssb" ${s.sandbox ? 'checked' : ''}> حالت آزمایشی (Sandbox)</label>
    <label class="check" style="margin-bottom:10px"><input type="checkbox" id="sso" ${s.shopOpen ? 'checked' : ''}> فروشگاه باز است</label>
    <div class="field"><label>حداکثر تعداد کد هدیه در هر خرید</label><input class="input ltr" id="sg" type="number" min="1" max="50" value="${s.giftMax}"></div>
    <h3 style="font:800 18px var(--head);margin:18px 0 14px">کلاینت</h3>
    <label class="check" style="margin-bottom:10px"><input type="checkbox" id="srn" ${s.requireNex ? 'checked' : ''}> قبل از ورود به سرور، اتصال به سرور نکس لازم است</label>
    <div class="field"><label>آدرس سرور ماینکرفت (دکمه‌ی لانچر)</label><input class="input ltr" id="smc" value="${esc(s.mcServer)}"></div></div>
    <div class="card"><h3 style="font:800 18px var(--head);margin-bottom:14px">لینک‌های فوتر</h3>
    <div class="field"><label>آپارات</label><input class="input ltr" id="sap" value="${esc(s.aparat)}" placeholder="https://www.aparat.com/..."></div>
    <div class="field"><label>روبیکا</label><input class="input ltr" id="sru" value="${esc(s.rubika)}" placeholder="https://rubika.ir/..."></div>
    <div class="field"><label>دونیت / حمایت (دارمت)</label><input class="input ltr" id="sda" value="${esc(s.daramet || '')}" placeholder="https://daramet.com/..."></div>
    <div class="field"><label>دیسکورد (اختیاری)</label><input class="input ltr" id="sd" value="${esc(s.discord)}"></div>
    <div class="field"><label>تلگرام (اختیاری)</label><input class="input ltr" id="st" value="${esc(s.telegram)}"></div>
    <div class="field"><label>اینستاگرام (اختیاری)</label><input class="input ltr" id="si" value="${esc(s.instagram)}"></div>
    <div class="field"><label>متن شرایط پارتنری (برای پاسخ به تیکت‌های پارتنری)</label><textarea class="input" id="sp" rows="3">${esc(s.partner)}</textarea></div></div></div>
    <div style="margin-top:16px"><button class="btn pri lg" id="ss">ذخیره‌ی تنظیمات</button></div>`;
  $('#ss').onclick = async () => {
    try { await api('/api/admin/settings', { settings: { merchant: $('#sm').value, sandbox: $('#ssb').checked, shopOpen: $('#sso').checked, giftMax: Number($('#sg').value), requireNex: $('#srn').checked, mcServer: $('#smc').value, discord: $('#sd').value, telegram: $('#st').value, instagram: $('#si').value, aparat: $('#sap').value, rubika: $('#sru').value, daramet: $('#sda').value, partner: $('#sp').value } });
      toast('ذخیره شد', 'ok'); loadConfig();
    } catch (er) { toast(errText(er.message), 'bad'); }
  };
}

/* ------------------------------------------------------------------ router + footer links */
function route() { const name = (location.pathname.replace(/^\//, '').split('/')[0].split('?')[0]) || 'home'; return { name: pages[name] ? name : 'home' }; }
function nav(path) { if (path && path[0] !== '/') path = '/' + path; if (location.pathname + location.search === path) return go(); history.pushState({}, '', path); return go(); }
async function go() {
  const r = route(); closePanels(); $('#nav').classList.remove('on');
  const titles = { home: 'Nex Client — نکس کلاینت', shop: 'فروشگاه کازمتیک | Nex Client', download: 'دانلود نکس کلاینت v1.3 beta', redeem: 'ردیم کد | Nex Client', tickets: 'پشتیبانی | Nex Client', account: 'حساب کاربری | Nex Client', login: 'ورود | Nex Client', register: 'ثبت‌نام | Nex Client', admin: 'مدیریت | Nex Client' };
  document.title = titles[r.name] || 'Nex Client';
  const canon = document.querySelector('link[rel=canonical]'); if (canon) canon.href = 'https://nexclient.ir' + (location.pathname === '/' ? '/' : location.pathname);
  dropViews(view);
  $$('#nav a').forEach(a => a.classList.toggle('on', a.dataset.r === r.name));
  if (window.navPillSync) navPillSync();
  window.scrollTo(0, 0); view.onclick = null;
  try { await pages[r.name](); } catch (e) { console.error(e); view.innerHTML = `<div class="empty" style="padding:120px 10px">${ERR.network}</div>`; }
}
async function loadConfig() {
  try {
    S.cfg = await api('/api/config');
    const so = S.cfg.social || {}, box = $('#social');
    for (const k of ['aparat', 'rubika', 'daramet']) { const a = box.querySelector(`[data-s="${k}"]`); if (a && so[k]) a.href = so[k]; }
    if (so.daramet) $('#donateCard').href = so.daramet;
    for (const [k, ic, name] of [['discord', 'discord', 'دیسکورد'], ['telegram', 'telegram', 'تلگرام'], ['instagram', 'insta', 'اینستاگرام']]) {
      let a = box.querySelector(`[data-s="${k}"]`);
      if (so[k] && !a) box.insertAdjacentHTML('beforeend', `<a href="${esc(so[k])}" target="_blank" rel="noopener" data-s="${k}">${svg(ic)}${name}</a>`);
      else if (a && !so[k]) a.remove();
      else if (a) a.href = so[k];
    }
  } catch { /* the footer keeps its built-in links */ }
}
document.addEventListener('click', e => { const g = e.target.closest('[data-go]'); if (!g) return; e.preventDefault(); const go2 = () => { const t = document.getElementById(g.dataset.go); if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' }); }; if (route().name !== 'home') { Promise.resolve(nav('/')).then(go2); } else go2(); });
$('#burger').onclick = () => { $('#nav').classList.toggle('on'); requestAnimationFrame(() => window.navPillSync && navPillSync()); };
window.addEventListener('popstate', go);
document.addEventListener('click', e => {
  const a = e.target.closest('a[href]'); if (!a) return;
  if (a.target === '_blank' || a.hasAttribute('download') || a.hasAttribute('data-native') || a.hasAttribute('data-go')) return;
  const raw = a.getAttribute('href'); if (!raw || /^(mailto:|tel:|javascript:|blob:|data:)/i.test(raw)) return;
  let u; try { u = new URL(raw, location.href); } catch { return; }
  if (u.origin !== location.origin) return;
  if (u.pathname === '/api.php' || u.pathname === '/download.php' || u.pathname.startsWith('/assets/') || u.pathname.startsWith('/download/') || /\.(exe|zip|jar|mp4|webp|png|jpg|pdf)$/i.test(u.pathname)) return;
  e.preventDefault();
  const target = u.pathname + u.search;
  if (u.hash) {
    const id = decodeURIComponent(u.hash.slice(1));
    if ((u.pathname || '/') === location.pathname && !u.search) {
      const el = id ? document.getElementById(id) : null; if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    nav(target || '/');
    window.setTimeout(() => { const el = id && document.getElementById(id); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 420);
    return;
  }
  nav(target || '/');
});
/* ---------- bilingual EN / FA (chrome + landing; inner dashboards stay Persian) ---------- */
const I18N = {
  'nav.home': ['خانه', 'Home'], 'nav.shop': ['فروشگاه', 'Store'], 'nav.redeem': ['ردیم کد', 'Redeem'],
  'nav.support': ['پشتیبانی', 'Support'], 'nav.download': ['دانلود', 'Download'], 'nav.admin': ['مدیریت', 'Admin'],
  'foot.client': ['نکس کلاینت', 'Nex Client'], 'foot.contact': ['ارتباط با ما', 'Contact us'],
  'foot.made': ['ساخته‌شده با ❤ توسط', 'Made with ❤ by'],
  'foot.about': ['نکس کلاینت با تمرکز بر کیفیت، عملکرد و تجربه‌ای روان ساخته شده تا ماینکرفت ۱.۸.۹ را بهتر از همیشه تجربه کنید؛ سریع، سبک و پر از امکانات حرفه‌ای برای PvP و بدوارز.', 'Nex Client is built around quality, performance and a smooth Minecraft 1.8.9 experience, with practical features for PvP and BedWars.'],
  'foot.download': ['دانلود', 'Download'], 'foot.cosmetics': ['فروشگاه کازمتیک', 'Cosmetic store'], 'foot.redeem': ['ردیم کد', 'Redeem code'],
  'foot.tickets': ['تیکت‌ها', 'Tickets'], 'foot.faq': ['سؤالات رایج', 'FAQ'], 'foot.partner': ['همکاری و پارتنری', 'Partnership'],
  'foot.donate': ['حمایت از نکس کلاینت', 'Support Nex Client'], 'foot.donateDesc': ['با دونیت در دارمت، به رشد و ادامه‌ی پروژه کمک کنید.', 'Support the project and help Nex Client grow.'],
  'foot.donateLink': ['دونیت', 'Donate'], 'foot.legal': ['نکس کلاینت یک پروژه‌ی مستقل است و هیچ وابستگی رسمی به Mojang یا Microsoft ندارد.', 'Nex Client is an independent project and is not officially affiliated with Mojang or Microsoft.'],
  'foot.rights': ['تمامی حقوق محفوظ است.', 'All rights reserved.']
};
let LANG = store.get('nex.lang', 'fa');
if (!['fa', 'en'].includes(LANG)) LANG = 'fa';
window.NEXLANG = () => LANG;
const tr = (fa_, en_) => LANG === 'en' ? en_ : fa_;
window.tr = tr;
function applyLang() {
  const en = LANG === 'en';
  document.documentElement.lang = en ? 'en' : 'fa';
  document.documentElement.dir = en ? 'ltr' : 'rtl';
  document.body.classList.toggle('ltr', en);
  for (const el of document.querySelectorAll('[data-i18n]')) { const d = I18N[el.getAttribute('data-i18n')]; if (d) el.textContent = d[en ? 1 : 0]; }
  const lbl = document.getElementById('langLbl'); if (lbl) lbl.textContent = en ? 'FA' : 'EN';
  const fl = document.getElementById('langFlag'); if (fl) fl.innerHTML = en ? FLAG_IR : FLAG_UK;
  const cart = document.getElementById('cartBtn'); if (cart) { cart.title = en ? 'Shopping cart' : 'سبد خرید'; cart.setAttribute('aria-label', cart.title); }
  const live = document.getElementById('liveChip'); if (live) live.title = en ? 'Players online' : 'بازیکن آنلاین';
  const burger = document.getElementById('burger'); if (burger) burger.setAttribute('aria-label', en ? 'Menu' : 'منو');
  const lite = document.getElementById('liteBtn'); if (lite) lite.textContent = en ? (document.documentElement.classList.contains('lite') ? 'Lite mode: on' : 'Lite mode: off') : (document.documentElement.classList.contains('lite') ? 'حالت سبک: روشن' : 'حالت سبک: خاموش');
}
$('#langBtn').onclick = () => { LANG = LANG === 'en' ? 'fa' : 'en'; store.set('nex.lang', LANG); applyLang(); renderAuth(); renderLive(S.health || null); go(); };
applyLang();
if (location.protocol === 'file:') setOffline(true);
renderAuth(); renderCartBtn(); loadConfig(); loadHealth(); if (S.token) loadMe().then(renderAuth);
go();
})();
