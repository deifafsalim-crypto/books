/* التنقل بين الصفحات، والرف، والمفضلة، وقائمة الطلب، والبحث الفوري، والتطبيق */
const badge = (s, n) => { const e = $(s); if (e) { e.textContent = n; e.hidden = !n; } };
function paint() {
  const l = FAV.read(); badge('[data-favcount]', l.length); badge('[data-cartcount]', cart().reduce((a, x) => a + x.qty, 0));
  for (const b of $$('[data-fav]')) { const on = l.includes(b.dataset.fav), t = $('span', b); b.setAttribute('aria-pressed', on); if (t) t.textContent = on ? tr('في المفضلة') : tr('المفضلة'); }
}
let current = null, adminFresh = false;
const route = () => { const h = location.hash.startsWith('#/') ? location.hash.slice(2) : '', [p, q] = h.split('?'); return { parts: p.split('/').map((x) => { try { return decodeURIComponent(x); } catch { return x; } }), q: new URLSearchParams(q) }; };
/* ألوان الهوية من الإعدادات */
function theme() { const ic = $('link[rel=icon]'); if (ic) { const h = S().favicon ? img(S().favicon, true) : 'icon.svg'; if (ic.getAttribute('href') !== h) { ic.removeAttribute('type'); ic.href = h; } } const s = S(), r = document.documentElement.style; for (const [k, v] of [['ivory', 'c_bg'], ['sand', 'c_sand'], ['brown', 'c_dark'], ['gold', 'c_gold'], ['olive', 'c_olive'], ['blue', 'c_blue']]) /^#[0-9a-f]{6}$/i.test(s[v]) && s[v].toLowerCase() !== DEFAULTS[v].toLowerCase() ? r.setProperty(`--${k}`, s[v]) : r.removeProperty(`--${k}`); }
function showStore(a, r) {
  $('#css-store').disabled = false; if (MANAGER) $('#css-admin').disabled = true; theme();
  r ||= [tr('هذه الصفحة غير موجودة'), page(tr('هذه الصفحة غير موجودة'), html`<div class="empty"><p>${tr('ربما أُزيل الكتاب، أو نُشر قبل لحظات فانتظر دقيقة ثم حدّث الصفحة.')}</p><a class="btn main" href="#/books">${tr('عرض جميع الكتب')}</a></div>`)];
  $('#app').innerHTML = String(layout(a, r[1])); document.body.className = r[2] || ''; document.title = r[0] ? `${r[0]} | ${S().site_name}` : S().site_name + COMMA + S().site_tagline; mountStore();
}
function render() {
  const { parts: [a = '', b0, c], q } = route(), app = $('#app'); let b = b0;
  if (MANAGER && a === 'admin') {
    $('#css-store').disabled = true; $('#css-admin').disabled = false; document.documentElement.removeAttribute('style');
    if (!GH.cfg && LIVE_SITE && b !== 'login') b = 'login'; // على الموقع المنشور: الدخول أولًا
    if (GH.cfg && b === 'login') b = 'home';
    const r = (Object.hasOwn(ADMIN, b || 'home') ? ADMIN[b || 'home'](b === b0 ? c : '', q) : null) || ['books', 'غير موجود', html`<div class="none"><p>ربما حُذف هذا العنصر.</p><a class="btn" href="#/admin/books">الكتب</a></div>`];
    app.innerHTML = String((r[0] === 'login' ? gate : shell)(...r)); document.body.className = r[0] === 'login' ? 'adm plain' : 'adm'; document.title = `${r[1]} | الإدارة`; mountAdmin();
  } else {
    showStore(a, Object.hasOwn(PAGES, a) ? PAGES[a](b, q) : null);
    if (MANAGER) app.insertAdjacentHTML('afterbegin', '<p class="back">هذه معاينة لما يراه الزبون <a href="#/admin">رجوع إلى الإدارة</a></p>');
    if (a === 'book' && b) SEEN.write([b, ...SEEN.read().filter((x) => x !== b)].slice(0, 30));
  }
  current = location.hash;
}
function mountStore() {
  paint();
  const finder = $('#finder'), hits = $('.hits'), fq = $('#fq'), openFind = () => { finder.showModal(); fq.focus(); };
  $('[data-search]').onclick = openFind; if ($('[data-search2]')) $('[data-search2]').onclick = openFind; $('[data-close]').onclick = () => finder.close(); finder.onclick = (e) => { if (e.target === finder || e.target.closest('.hits a')) finder.close(); };
  $('[data-skip]').onclick = (e) => { e.preventDefault(); $('#main').focus(); };
  $('[data-find]').onsubmit = (e) => { e.preventDefault(); const q = fq.value.trim(); finder.close(); location.hash = q ? `#/books?q=${encodeURIComponent(q)}` : '#/books'; };
  fq.oninput = () => { const q = fq.value.trim(); if (q.length < 2) return hits.replaceChildren(); const r = search(shown(), q).slice(0, 6); hits.innerHTML = String(r.length ? html`${r.map((b) => html`<li><a href="${link(b)}">${b.images?.length ? html`<img src="${img(b.images[0], true)}" alt="">` : html`<i style="background:${okColor(b.color)}"></i>`}<b>${b.title}</b><small>${b.author}</small><span>${money(final(b))}</span></a></li>`)}` : html`<li>${tr('لا نتائج مطابقة. جرّب كلمة أقصر.')}</li>`); };
  const f = $('[data-filter]'); if (f) { f.onsubmit = (e) => { e.preventDefault(); f.onchange(); }; f.onchange = () => { const s = new URLSearchParams([...new FormData(f)].filter(([k, v]) => v && !(k === 'sort' && v === (f.dataset.filter === 'offers' ? 'off' : 'new')))).toString(); location.hash = `#/${f.dataset.filter}${s ? '?' + s : ''}`; }; }
  const art = $('[data-code]'); if (art) mountBookPage(art);
  mountInstall();
  const s = $('[data-shelf]'); if (!s) return;
  const ul = $('ul', s), show = (v) => $('.now').replaceChildren($('template', v).content.cloneNode(true));
  const open = (v) => { for (const x of $$('.vol', s)) { x.classList.toggle('open', x === v); $('.spine', x).setAttribute('aria-expanded', x === v); } show(v); if (ul.scrollWidth > ul.clientWidth) setTimeout(() => { const a = v.getBoundingClientRect(), b = ul.getBoundingClientRect(); ul.scrollBy({ left: a.left + a.width / 2 - b.left - b.width / 2, behavior: 'smooth' }); }, 560); };
  s.onclick = (e) => { const b = e.target.closest('.spine'); if (b) b.parentNode.classList.contains('open') ? $('.face', b.parentNode).click() : open(b.parentNode); };
  s.onkeydown = (e) => { const n = e.key === (EN ? 'ArrowRight' : 'ArrowLeft') ? 'nextElementSibling' : e.key === (EN ? 'ArrowLeft' : 'ArrowRight') ? 'previousElementSibling' : '', v = n && e.target.closest('.vol')?.[n]; if (v) { e.preventDefault(); $('.spine', v).focus(); open(v); } };
  show($('.vol.open', s));
}
function mountBookPage(art) {
  const b = PREVIEW || byCode(art.dataset.code), box = $('.buy', art), lb = $('.lightbox'); let ed = edOf(b), qty = 1;
  const draw = () => { box.innerHTML = String(buyBox(b, ed, qty)); $('[data-dock]').innerHTML = String(html`${price(b, ed)}${orderBtn(b, ed, qty)}`); paint(); };
  box.onclick = async (e) => {
    const t = e.target.closest('button'); if (!t) return;
    if (t.dataset.ed) { ed = t.dataset.ed; qty = 1; draw(); $(`[data-ed=${ed}]`, box).focus(); } else if (t.dataset.n) { qty = Math.min(99, Math.max(1, qty + +t.dataset.n)); draw(); ($(`[data-n="${t.dataset.n}"]:not(:disabled)`, box) || $('[data-n="1"]', box)).focus(); }
    else if (t.dataset.add) { e.stopPropagation(); addToList(b.code, ed, qty); }
    else if ('share' in t.dataset) { const url = shareUrl(b); try { if (navigator.share) await navigator.share({ title: b.title, text: b.author ? b.title + COMMA + b.author : b.title, url }); else { await navigator.clipboard.writeText(url); toast(tr('نُسخ رابط الكتاب.')); } } catch (x) { if (x.name !== 'AbortError') toast(url); } }
  };
  for (const t of $$('[data-img]')) t.onclick = () => { for (const x of $$('[data-img]')) x.removeAttribute('aria-current'); t.setAttribute('aria-current', 'true'); $('.main-img img').src = img(t.dataset.img); };
  const zoom = () => { $('img', lb).src = $('.main-img img').src; $('img', lb).alt = tr('غلاف {x}', { x: b.title }); lb.showModal(); }; if ($('[data-zoom]')) { $('[data-zoom]').onclick = zoom; $('.main-img img').onclick = zoom; } lb.onclick = () => lb.close();
}
let PREVIEW = null;
function addToList(code, ed, n = 1) { const l = CART.read(), x = l.find((i) => i.code === code && i.ed === ed); if (x) x.qty = Math.min(99, x.qty + n); else { if (l.length >= 30) return toast(tr('القائمة ممتلئة: 30 كتابًا في الرسالة الواحدة.'), true); l.push({ code, ed, qty: n }); } CART.write(l); paint(); toast(tr('أُضيف «{x}» إلى قائمة الطلب.', { x: byCode(code)?.title || '' })); }
document.addEventListener('click', (e) => {
  if (e.target.closest('[data-lang]')) { e.preventDefault(); return setLang(EN ? 'ar' : 'en'); }
  const f = e.target.closest('[data-fav]'), a = e.target.closest('[data-add]'), q = e.target.closest('[data-q]');
  if (f) { const c = f.dataset.fav, l = FAV.read(); FAV.write(l.includes(c) ? l.filter((x) => x !== c) : [c, ...l]); route().parts[0] === 'favorites' ? render() : paint(); }
  if (a && !a.closest('.buy')) { const b = byCode(a.dataset.add); if (b) addToList(b.code, edOf(b)); }
  if (q) { const [code, ed] = q.closest('[data-line]').dataset.line.split('|'), n = +q.dataset.q; CART.write(CART.read().map((x) => x.code === code && x.ed === ed ? { ...x, qty: n ? Math.min(99, Math.max(1, x.qty + n)) : 0 } : x).filter((x) => x.qty)); render(); $(`[data-line="${CSS.escape(code)}|${ed}"] [data-q="${n}"]:not(:disabled)`)?.focus(); }
  if (e.target.closest('[data-clearlist]')) { CART.write([]); render(); }
});

/* التطبيق المثبّت */
let installer = null;
addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); installer = e; mountInstall(); });
addEventListener('appinstalled', () => { installer = null; mountInstall(); });
function mountInstall() {
  const box = $('[data-installbox]'); if (!box) return;
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1), done = matchMedia('(display-mode: standalone)').matches || navigator.standalone; box.hidden = done || MANAGER || !(installer || ios);
  $('p', box).textContent = ios ? tr('في سفاري: اضغط زر المشاركة، ثم «إضافة إلى الشاشة الرئيسية».') : tr('تظهر أيقونة المتجر على شاشة هاتفك ويفتح مثل أي تطبيق.'); const b = $('[data-install]', box); b.hidden = !installer; b.onclick = async () => { const p = installer; installer = null; await p.prompt(); mountInstall(); };
}
if (!MANAGER && 'serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => { /* الموقع يعمل بدونه */ });

/* المدير يعمل دائمًا على آخر نسخة محفوظة، لذلك تُحمَّل قبل عرض الصفحة لا بعدها */
async function show() {
  if (MANAGER && GH.cfg && !adminFresh) {
    adminFresh = true; $('#app').innerHTML = '<p style="padding:3rem">جارٍ تحميل آخر نسخة…</p>';
    try { D = (await GH.latest()).data; } catch (e) { adminFresh = false; toast(e.message, true); }
  }
  render();
}
addEventListener('hashchange', () => {
  if (dirty) { const to = location.hash; history.replaceState(null, '', current); confirmFirst('عندك تعديل لم يُنشر بعد. هل تتركه؟', 'اترك الصفحة').then((y) => { if (y) { dirty = false; location.hash = to; } }); return; }
  const keep = [...route().q].length && current?.split('?')[0] === location.hash.split('?')[0];
  show().then(() => { if (!keep) { scrollTo(0, 0); $('#main').focus({ preventScroll: true }); } });
});
addEventListener('beforeunload', (e) => { if (dirty) e.preventDefault(); });
(() => {
  demo = MANAGER && !GH.cfg; if (MANAGER && !location.hash) history.replaceState(null, '', '#/admin');
  const s = document.createElement('script'); s.src = `data/store.js?t=${Math.floor(Date.now() / 6e4)}`;
  s.onload = () => { D = shape(window.STORE); if (EN && !S().en_on) return setLang('ar'); if (!MANAGER) localize(D); show(); };
  s.onerror = () => { $('#app').innerHTML = String(html`<p style="padding:3rem">${tr('تعذّر تحميل الكتب. تحقق من الاتصال ثم حدّث الصفحة.')}</p>`); }; document.head.append(s);
})();
