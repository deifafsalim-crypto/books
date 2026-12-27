/* أدوات مشتركة: قوالب HTML آمنة، والأسعار، والبحث، والواتساب */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
class Safe { constructor(s) { this.s = s; } toString() { return this.s; } }
const esc = (v) => String(v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const out = (v) => v == null || v === false || v === true ? '' : v instanceof Safe ? v.s : Array.isArray(v) ? v.map(out).join('') : esc(v);
const html = (st, ...v) => new Safe(st.reduce((a, s, i) => a + s + (i < v.length ? out(v[i]) : ''), ''));
const raw = (s) => new Safe(s);

const MANAGER = document.body.dataset.mode === 'admin'; // admin.html للمدير، و index.html للزبائن
/* لغة المتجر: العربية هي الأصل، والإنجليزية من زر أعلى الصفحة أو رابط فيه ?lang=en. الإدارة عربية دائمًا */
const EN = !MANAGER && (() => { const q = new URLSearchParams(location.search).get('lang'); try { if (q === 'en' || q === 'ar') localStorage.setItem('lang', q); return (q || localStorage.getItem('lang')) === 'en'; } catch { return q === 'en'; } })();
if (EN) { document.documentElement.lang = 'en'; document.documentElement.dir = 'ltr'; }
const tr = (s, v) => { const x = (EN && EN_TEXT[s]) || s; return v ? x.replace(/\{(\w+)\}/g, (m, k) => k in v ? v[k] : m) : x; };
const COMMA = EN ? ', ' : '، ';
function setLang(l) { try { localStorage.setItem('lang', l); } catch { /* يكفي الرابط */ } location.replace(location.pathname + `?lang=${l}` + location.hash); }

const SECTIONS = [['shelf', 'رف الكتب المميزة'], ['cats', 'تصفّح حسب التصنيف'], ['new', 'أحدث الكتب'], ['banners', 'البنرات'], ['offers', 'عليها خصم الآن'], ['suggested', 'كتب قد تعجبك'], ['houses', 'المكتبات ودور النشر'], ['about', 'من نحن']];
const DEFAULTS = {
  site_name: 'دفّتان', site_tagline: 'مكتبة عُمانية', logo: '', announcement: '', hero_image: '',
  hero_title: 'كتابك القادم ينتظرك', hero_text: 'اكتشف عالمًا من الكتب والمعرفة، واختر ما يناسب اهتماماتك بكل سهولة.',
  sections: SECTIONS.map(([k, title]) => ({ k, title, on: true })),
  about: 'مكتبة عُمانية لعرض الكتب الورقية والإلكترونية. تختار كتابك من الموقع، ونكمل معك الطلب على الواتساب.', about_page: '',
  privacy: '', favicon: '', whatsapp: '', phone: '', email: '', address: '', hours: '', instagram: '', x: '', tiktok: '', facebook: '', snapchat: '', youtube: '',
  offers_on: 'yes', offers_title: 'العروض والخصومات', offers_intro: 'أسعار مخفّضة لفترة محدودة أو حتى نفاد النسخ.', list_on: 'yes', fav_on: 'yes',
  currency: 'ر.ع.', currency_long: 'ريال عُماني', decimals: '3', low_stock: '3',
  c_bg: '#F8F5EE', c_sand: '#E6D8C4', c_dark: '#392B23', c_gold: '#B98249', c_olive: '#829078', c_blue: '#A5D4E5',
  wa_book: 'السلام عليكم ورحمة الله وبركاته،\n\nأرغب في شراء الكتاب التالي:\n\nاسم الكتاب: {الاسم}\nاسم المؤلف: {المؤلف}\nنوع الكتاب: {النوع}\nالسعر: {السعر}\nالكمية المطلوبة: {الكمية}\nرمز الكتاب: {الرمز}\nرابط الكتاب: {الرابط}\n\nيرجى تزويدي بتفاصيل الشراء.\n\nشكرًا لكم.',
  wa_list: 'السلام عليكم ورحمة الله وبركاته،\n\nأرغب في شراء الكتب التالية:\n\n{القائمة}\n\nالإجمالي: {الإجمالي}\n\nيرجى تزويدي بتفاصيل الشراء.\n\nشكرًا لكم.',
  wa_ask: 'السلام عليكم ورحمة الله وبركاته،\n\nأستفسر عن توفر الكتاب التالي:\n\nاسم الكتاب: {الاسم}\nرمز الكتاب: {الرمز}\nرابط الكتاب: {الرابط}\n\nشكرًا لكم.',
  wa_general: 'السلام عليكم، عندي استفسار عن كتاب.', en_on: 'yes',
  wa_book_en: 'Hello,\n\nI would like to buy this book:\n\nTitle: {الاسم}\nAuthor: {المؤلف}\nFormat: {النوع}\nPrice: {السعر}\nQuantity: {الكمية}\nBook code: {الرمز}\nLink: {الرابط}\n\nPlease send me the purchase details.\n\nThank you.',
  wa_list_en: 'Hello,\n\nI would like to buy these books:\n\n{القائمة}\n\nTotal: {الإجمالي}\n\nPlease send me the purchase details.\n\nThank you.',
  wa_ask_en: 'Hello,\n\nIs this book available?\n\nTitle: {الاسم}\nBook code: {الرمز}\nLink: {الرابط}\n\nThank you.',
  wa_general_en: 'Hello, I have a question about a book.',
};
let dirty = false, demo = false;
const LIVE_SITE = /\.github\.io$/i.test(location.hostname);
const LISTS = ['categories', 'banners', 'books', 'offers', 'authors', 'houses', 'faq'];
const nextId = (l) => Math.max(0, ...l.map((x) => +x.id || 0)) + 1;
/* يكمّل البيانات الناقصة، ويضيف ملفًا لكل مؤلف أو مكتبة ذُكرت في كتاب */
function shape(d) {
  const o = { settings: { ...DEFAULTS, ...d?.settings } };
  for (const k of LISTS) o[k] = (d?.[k] || []).map((x) => ({ ...x }));
  const sec = o.settings.sections, have = new Set(sec.map((x) => x.k)); o.settings.sections = [...sec.filter((x) => SECTIONS.some(([k]) => k === x.k)), ...SECTIONS.filter(([k]) => !have.has(k)).map(([k, title]) => ({ k, title, on: true }))];
  for (const b of o.books) {
    b.kind ||= 'paper'; b.pub ||= b.hidden ? 'hidden' : 'live'; b.status ||= 'auto';
    if (b.author && !o.authors.some((a) => a.name === b.author)) o.authors.push({ id: nextId(o.authors), name: b.author });
    for (const k of ['publisher', 'library']) if (b[k] && !o.houses.some((h) => h.kind === k && h.name === b[k])) o.houses.push({ id: nextId(o.houses), name: b[k], kind: k });
  }
  return o;
}
let D = shape();
/* نسخة الزائر الإنجليزية: كل نص له ترجمة يُستبدل بها، وما لا ترجمة له يبقى بالعربية */
const NAMES = Object.create(null);
const EN_KEYS = { categories: ['name'], authors: ['name', 'bio'], houses: ['name', 'desc', 'info'], banners: ['title', 'body', 'button'], faq: ['q', 'a'], offers: ['name'], books: ['title', 'sub', 'brief', 'desc'] };
const SET_EN = ['site_name', 'site_tagline', 'announcement', 'hero_title', 'hero_text', 'about', 'about_page', 'privacy', 'offers_title', 'offers_intro', 'address', 'hours', 'currency', 'currency_long', 'wa_book', 'wa_list', 'wa_ask', 'wa_general'];
function localize(d) {
  for (const k of ['authors', 'houses']) for (const x of d[k]) if (x.name_en) { if (EN) NAMES[x.name] = x.name_en; else NAMES[x.name_en] = x.name; }
  if (!EN) return;
  const put = (x, keys) => { for (const k of keys) x[k] = x[`${k}_en`] || EN_TEXT[x[k]] || x[k]; };
  for (const b of d.books) { b.ar = b.title; b.arText = [b.title, b.sub, b.author, b.publisher, b.library].filter(Boolean).join(' '); b.lang = tr(b.lang); for (const k of ['author', 'publisher', 'library']) b[k] = NAMES[b[k]] || b[k]; }
  for (const o of d.offers) o.publisher = NAMES[o.publisher] || o.publisher;
  for (const [l, keys] of Object.entries(EN_KEYS)) for (const x of d[l]) put(x, keys);
  put(d.settings, SET_EN); for (const x of d.settings.sections) put(x, ['title']);
}
const S = () => D.settings;

const latinDigits = (s) => String(s ?? '').replace(/[٠-٩]/g, (d) => d.charCodeAt(0) - 0x660).replace(/[۰-۹]/g, (d) => d.charCodeAt(0) - 0x6f0).replace(/٫/g, '.');
const norm = (s) => latinDigits(s).toLowerCase().normalize('NFKC').replace(/[\u064B-\u065F\u0670\u0640]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
const nowAt = () => new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Muscat', dateStyle: 'short', timeStyle: 'short' }).format(new Date()).replace(' ', 'T'); // توقيت مسقط
const today = () => nowAt().slice(0, 10);
const within = (a, z) => { const n = nowAt(); return (!a || n.slice(0, a.length) >= a) && (!z || n.slice(0, z.length) <= z); };
const amount = (v) => (v / 1000).toFixed(+S().decimals);
const money = (v) => EN ? `${S().currency}\u00a0${amount(v)}` : `${amount(v)} ${S().currency}`;
const okColor = (c) => /^#[0-9a-f]{6}$/i.test(c) ? c : '#392B23';
const inkOn = (hex) => { const c = [1, 3, 5].map((i) => parseInt(okColor(hex).slice(i, i + 2), 16) / 255).map((x) => x <= .03928 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4), l = .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; return (l + .05) / .076 > 1.02 / (l + .05) ? '#392B23' : '#FFFDF8'; };
function count(n, k = 'book') { if (EN) { const w = k === 'copy' ? ['copy', 'copies'] : ['book', 'books']; return `${n || 'No'} ${w[n === 1 ? 0 : 1]}`; } const p = { book: ['كتاب واحد', 'كتابان', 'كتب', 'كتابًا', 'كتاب', 'لا كتب'], copy: ['نسخة واحدة', 'نسختان', 'نسخ', 'نسخة', 'نسخة', 'لا نسخ'] }[k], r = n % 100; return n === 0 ? p[5] : n < 3 ? p[n - 1] : `${n} ${r >= 3 && r <= 10 ? p[2] : r >= 11 ? p[3] : p[4]}`; }

/* الأنواع والتوفر */
const KINDS = { paper: tr('ورقي'), ebook: tr('إلكتروني'), both: tr('ورقي وإلكتروني') };
const eds = (b) => b.kind === 'both' ? ['paper', 'ebook'] : [b.kind];
const statusOf = (b, ed) => (b.kind === 'both' && ed === 'ebook' ? b.eStatus : b.status) || 'auto'; // لكل نوع حالة مستقلة
const minOf = (b) => b.min ?? +S().low_stock;
const avail = (b, ed) => statusOf(b, ed) !== 'auto' ? statusOf(b, ed) : ed === 'ebook' ? 'in' : !b.stock ? 'out' : b.stock <= minOf(b) ? 'low' : 'in';
const canBuy = (b, ed) => ['in', 'low'].includes(avail(b, ed));
const edOf = (b) => eds(b).find((e) => canBuy(b, e)) || eds(b)[0];
const AVAIL = { in: tr('متوفر'), low: tr('كمية محدودة'), out: tr('نفدت الكمية'), soon: tr('قريبًا') };

/* الأسعار: خصم واحد فقط على كل كتاب. إن انطبق أكثر من عرض يُؤخذ السعر الأقل، ولا تُجمع الخصومات */
const discounted = (p, pc) => { const r = Math.round(p * (100 - pc) / 100 / 50) * 50; return r > 0 && r < p ? r : Math.floor(p * (100 - pc) / 100); };
const offerLive = (o) => !o.hidden && within(o.starts, o.ends);
const offerHits = (o, b) => o.scope === 'all' || (o.scope === 'pub' ? !!o.publisher && b.publisher === o.publisher : o.scope === 'cat' ? [b.cat, b.subcat].includes(+o.cat) : (o.codes || []).includes(b.code));
const offerPrice = (o, p) => o.kind === 'amount' ? p - o.value : discounted(p, o.value);
function deal(b, ed = edOf(b)) {
  const base = b.kind === 'both' && ed === 'ebook' ? b.ePrice : b.price; let best = { base, final: base, off: 0, on: false };
  const take = (final, until, offer) => { if (final > 0 && final < best.final) best = { base, final, until, offer, on: true, off: Math.max(1, Math.round((1 - final / base) * 100)) }; };
  if (b.sale != null && ed === eds(b)[0] && within(b.saleStart, b.saleEnd)) take(b.sale, b.saleEnd);
  for (const o of D.offers) if (offerLive(o) && offerHits(o, b)) take(offerPrice(o, base), o.ends, o);
  return best;
}
const onSale = (b) => eds(b).some((e) => deal(b, e).on);
const final = (b) => deal(b).final;

/* الكتب */
const catBy = (id) => D.categories.find((c) => c.id === +id);
const inCat = (b, id) => b.cat === +id || b.subcat === +id;
const isLive = (b) => !!b && b.pub === 'live' && (!b.publishAt || within(b.publishAt, '')); // المجدول لا يظهر قبل موعده
const shown = () => D.books.filter(isLive);
const byCode = (c) => D.books.find((b) => b.code.toLowerCase() === String(c).toLowerCase());
const hay = (b) => norm([b.title, b.title_en, b.arText, b.sub, b.author, catBy(b.cat)?.name, catBy(b.subcat)?.name, b.publisher, b.library, b.keywords, b.code, b.isbn, (b.isbn || '').replace(/\D/g, '')].filter(Boolean).join(' '));
const search = (rows, q) => { const w = norm(q).split(' ').filter(Boolean); return rows.filter((b) => { const h = hay(b); return w.every((x) => h.includes(x)); }); };
const SORTS = { new: tr('الأحدث'), low: tr('السعر: من الأقل'), high: tr('السعر: من الأعلى'), off: tr('الأكبر خصمًا'), title: tr('العنوان') };
const sorted = (rows, s) => [...rows].sort({ low: (a, b) => final(a) - final(b), high: (a, b) => final(b) - final(a), off: (a, b) => deal(b).off - deal(a).off, title: (a, b) => a.title.localeCompare(b.title, EN ? 'en' : 'ar') }[s] || ((a, b) => (b.added || 0) - (a.added || 0)));
const uniq = (k) => [...new Set(shown().map((b) => b[k]).filter(Boolean))].sort((a, b) => a.localeCompare(b, EN ? 'en' : 'ar'));

/* الصور: الجديدة تُعرض من الذاكرة حتى يكتمل نشرها */
const MEM = {};
const img = (n, small) => MEM[n + (small ? '-s' : '')] || `images/${encodeURIComponent(n)}${small ? '-s' : ''}.jpg`;

/* الروابط والواتساب */
const BASE = location.href.replace(/[?#].*$/, '').replace(/[^/]*$/, '');
const link = (b) => `#/book/${encodeURIComponent(b.code)}`;
const shareUrl = (b) => EN ? `${BASE}?lang=en${link(b)}` : b.page ? `${BASE}b/${encodeURIComponent(b.code)}.html` : `${BASE}${link(b)}`;
const waNumber = () => S().whatsapp.replace(/\D/g, '');
const waLink = (t) => `https://wa.me/${waNumber()}?text=${encodeURIComponent(t)}`;
const longMoney = (v) => `${amount(v)} ${S().currency_long}`;
const bothTitles = (b) => b.ar && b.ar !== b.title ? `${b.title} (${b.ar})` : b.title; // حتى تعرف الكتاب من رسالة إنجليزية
/* يملأ القالب، ويحذف السطر الذي لا قيمة له (مثل كتاب بلا مؤلف) */
const fill = (t, v) => t.split('\n').filter((l) => { const m = l.match(/\{([^}]+)\}/); return !(m && m[1] in v && v[m[1]] === ''); }).join('\n').replace(/\{([^}]+)\}/g, (m, k) => k in v ? v[k] : m);
const bookVars = (b, ed, qty) => ({ 'الاسم': bothTitles(b), 'المؤلف': b.author || '', 'السعر': longMoney(deal(b, ed).final), 'النوع': KINDS[ed], 'الكمية': qty, 'الرمز': b.code, 'الرابط': b.page ? `${BASE}b/${encodeURIComponent(b.code)}.html` : `${BASE}${link(b)}` });
const bookMessage = (b, ed = edOf(b), qty = 1) => fill(canBuy(b, ed) ? S().wa_book : S().wa_ask, bookVars(b, ed, qty));

/* محفوظات الزائر في متصفحه: المفضلة، وقائمة الطلب، وما شاهده */
const store = (k, ok) => ({ read() { try { const l = JSON.parse(localStorage.getItem(k) || '[]'); return Array.isArray(l) ? l.filter(ok) : []; } catch { return []; } }, write(l) { try { localStorage.setItem(k, JSON.stringify(l)); } catch { /* التخزين مقفل */ } } });
const FAV = store('fav-codes', (x) => typeof x === 'string'), SEEN = store('seen-codes', (x) => typeof x === 'string'), CART = store('order-list', (x) => x && typeof x.code === 'string' && KINDS[x.ed] && x.qty >= 1 && x.qty <= 99);
const cart = () => CART.read().map((x) => ({ ...x, b: byCode(x.code) })).filter((x) => isLive(x.b) && eds(x.b).includes(x.ed) && canBuy(x.b, x.ed)).map((x) => ({ ...x, one: deal(x.b, x.ed).final }));
const cartTotal = (l) => l.reduce((a, x) => a + x.one * x.qty, 0);
const cartMessage = (l) => fill(S().wa_list, { 'القائمة': l.map((x, i) => `${i + 1}. ${bothTitles(x.b)}${x.b.author ? COMMA + x.b.author : ''}\n   ${tr('النوع')}: ${KINDS[x.ed]} | ${tr('الرمز')}: ${x.b.code}\n   ${tr('الكمية')}: ${x.qty} × ${amount(x.one)} = ${longMoney(x.one * x.qty)}`).join('\n'), 'الإجمالي': longMoney(cartTotal(l)) });

/* تنسيق الوصف: ## عنوان، - بند، **غامق**. يُخزَّن نصًا ويُحوَّل هنا إلى HTML بعد تهريبه */
function rich(t) {
  const out = []; let li = []; const inl = (s) => raw(esc(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')), flush = () => { if (li.length) out.push(html`<ul>${li}</ul>`); li = []; };
  for (const l of String(t || '').split(/\n+/)) { if (!l.trim()) continue; if (/^- /.test(l)) { li.push(html`<li>${inl(l.slice(2))}</li>`); continue; } flush(); out.push(/^## /.test(l) ? html`<h3>${inl(l.slice(3))}</h3>` : html`<p>${inl(l)}</p>`); }
  flush(); return html`${out}`;
}

let toastT;
function toast(t, bad) { const e = $('#toast'); e.textContent = t; e.className = bad ? 'bad' : ''; e.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => { e.hidden = true; }, bad ? 9000 : 5000); }
