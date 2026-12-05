// ===== Plan Man — shared site behaviour =====

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
const navbar = document.querySelector('.navbar');

// ---------- Navbar: background + scroll progress ----------
const progress = document.createElement('div');
progress.className = 'scroll-progress';
if (navbar) navbar.appendChild(progress);

// ---------- Light / dark theme ----------
const themeBtn = document.querySelector('.theme-toggle');
function applyThemeButton() {
    if (!themeBtn) return;
    const dark = document.documentElement.getAttribute('data-theme') === 'dark';
    themeBtn.innerHTML = dark ? '<i class="ph ph-sun"></i>' : '<i class="ph ph-moon"></i>';
    themeBtn.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
}
applyThemeButton();
if (themeBtn) {
    themeBtn.addEventListener('click', () => {
        const root = document.documentElement;
        const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
        root.classList.add('theme-anim');
        root.setAttribute('data-theme', next);
        try { localStorage.setItem('pm-theme', next); } catch (e) { /* storage unavailable */ }
        applyThemeButton();
        setTimeout(() => root.classList.remove('theme-anim'), 400);
    });
}

// ---------- Mobile menu ----------
const menuToggle = document.querySelector('.menu-toggle');
if (menuToggle) {
    menuToggle.addEventListener('click', () => {
        const open = document.body.classList.toggle('nav-open');
        menuToggle.setAttribute('aria-expanded', open);
        menuToggle.innerHTML = open ? '<i class="ph ph-x"></i>' : '<i class="ph ph-list"></i>';
        document.body.style.overflow = open ? 'hidden' : '';
    });
}

// ---------- Mega menu: click to toggle (touch + keyboard), hover handled in CSS ----------
document.querySelectorAll('.has-mega > button').forEach((btn) => {
    btn.addEventListener('click', () => {
        const item = btn.parentElement;
        const open = !item.classList.contains('open');
        document.querySelectorAll('.has-mega.open').forEach((el) => el.classList.remove('open'));
        item.classList.toggle('open', open);
        btn.setAttribute('aria-expanded', open);
    });
});
document.addEventListener('click', (e) => {
    if (!e.target.closest('.has-mega')) document.querySelectorAll('.has-mega.open').forEach((el) => el.classList.remove('open'));
});
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') document.querySelectorAll('.has-mega.open').forEach((el) => el.classList.remove('open'));
});

// ---------- Tabs ----------
document.querySelectorAll('[data-tabs]').forEach((root) => {
    const buttons = root.querySelectorAll('.tab-btn');
    const panels = root.querySelectorAll('.tab-panel');
    buttons.forEach((btn) => {
        btn.addEventListener('click', () => {
            buttons.forEach((b) => b.setAttribute('aria-selected', b === btn));
            panels.forEach((p) => p.classList.toggle('active', p.id === btn.getAttribute('aria-controls')));
        });
    });
});

// ---------- Split headings into words for the reveal ----------
function splitWords(el) {
    let n = 0;
    const walk = (node) => {
        [...node.childNodes].forEach((child) => {
            if (child.nodeType === Node.TEXT_NODE) {
                const parts = child.textContent.split(/(\s+)/);
                const frag = document.createDocumentFragment();
                parts.forEach((part) => {
                    if (!part) return;
                    if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
                    const outer = document.createElement('span');
                    outer.className = 'split-word';
                    const inner = document.createElement('span');
                    inner.className = 'split-inner';
                    inner.style.setProperty('--w', n++);
                    inner.textContent = part;
                    outer.appendChild(inner);
                    frag.appendChild(outer);
                });
                child.replaceWith(frag);
            } else if (child.nodeType === Node.ELEMENT_NODE && child.tagName !== 'BR') {
                if (child.classList.contains('rotator')) {
                    // Keep the rotating word as one unit
                    const outer = document.createElement('span');
                    outer.className = 'split-word';
                    const inner = document.createElement('span');
                    inner.className = 'split-inner';
                    inner.style.setProperty('--w', n++);
                    child.replaceWith(outer);
                    inner.appendChild(child);
                    outer.appendChild(inner);
                } else {
                    walk(child);
                }
            }
        });
    };
    walk(el);
    el.classList.add('split-text');
}

// ---------- Rotating hero word ----------
document.querySelectorAll('.rotator[data-words]').forEach((rot) => {
    const words = rot.dataset.words.split('|');
    rot.innerHTML = words.map((w, i) => `<span${i === 0 ? ' class="is-active"' : ' aria-hidden="true"'}>${w}</span>`).join('');
    if (reduceMotion || words.length < 2) return;
    const spans = [...rot.children];
    let i = 0;
    setInterval(() => {
        const cur = spans[i];
        i = (i + 1) % spans.length;
        const next = spans[i];
        cur.classList.remove('is-active');
        cur.classList.add('is-leaving');
        cur.setAttribute('aria-hidden', 'true');
        next.classList.remove('is-leaving');
        next.classList.add('is-active');
        next.removeAttribute('aria-hidden');
        setTimeout(() => cur.classList.remove('is-leaving'), 900);
    }, 2800);
});

// ---------- Scroll reveals ----------
// The page's main heading (h1) is not split: it is usually the largest element in the first view, so it
// has to paint straight away (Largest Contentful Paint). Section headings keep the word-by-word reveal.
const splitTargets = [...document.querySelectorAll('.display, .h1, .h2')].filter((el) => el.tagName !== 'H1');
document.querySelectorAll('.reveal-stagger').forEach((parent) => {
    [...parent.children].forEach((child, i) => child.style.setProperty('--i', i));
});

if (reduceMotion || !('IntersectionObserver' in window)) {
    document.querySelectorAll('.reveal, .reveal-stagger').forEach((el) => el.classList.add('in'));
} else {
    splitTargets.forEach(splitWords);
    const io = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            const el = entry.target;
            el.classList.add('in');
            if (el.classList.contains('reveal-stagger')) {
                setTimeout(() => el.classList.add('settled'), 900 + el.children.length * 90);
            }
            io.unobserve(el);
        });
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0 });
    document.querySelectorAll('.reveal, .reveal-stagger, .split-text').forEach((el) => io.observe(el));
}

// ---------- Scroll-driven UI (progress bar, nav, back-to-top) ----------
const topBtn = document.createElement('button');
topBtn.className = 'scroll-to-top';
topBtn.setAttribute('aria-label', 'Back to top');
topBtn.innerHTML = '<i class="ph-bold ph-caret-up"></i>';
topBtn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' }));

// ---------- Links to a section on another page (e.g. products.html?cat=servers#catalog) ----------
// The browser's own jump is lost to smooth scrolling and late layout, so repeat it once the page has loaded.
if (location.hash.length > 1) {
    window.addEventListener('load', () => {
        const target = document.getElementById(decodeURIComponent(location.hash.slice(1)));
        if (target) target.scrollIntoView({ behavior: 'instant', block: 'start' });
    });
}

// Floating actions (bottom-right): back-to-top above, WhatsApp in the corner
const WHATSAPP_NUMBER = '971585225166';
const WHATSAPP_TEXT = "Hi Plan Man, I'd like to discuss a project.";
const fab = document.createElement('div');
fab.className = 'fab-stack';
const waBtn = document.createElement('a');
waBtn.className = 'wa-btn';
waBtn.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(WHATSAPP_TEXT)}`;
waBtn.target = '_blank';
waBtn.rel = 'noopener';
waBtn.setAttribute('aria-label', 'Chat with Plan Man on WhatsApp');
waBtn.innerHTML = '<span class="wa-label">Chat with us</span><i class="ph-fill ph-whatsapp-logo" aria-hidden="true"></i>';
fab.append(topBtn, waBtn);
document.body.appendChild(fab);

let ticking = false;
function onScroll() {
    const y = window.scrollY;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    if (navbar) navbar.classList.toggle('scrolled', y > 20);
    progress.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
    topBtn.classList.toggle('visible', y > 400);
    ticking = false;
}
window.addEventListener('scroll', () => {
    if (!ticking) { requestAnimationFrame(onScroll); ticking = true; }
}, { passive: true });
onScroll();

// ---------- Pointer effects (desktop only) ----------
if (finePointer && !reduceMotion) {
    // Spotlight on cards
    const spotSelector = '.card, .feature-card, .product-card, .contact-panel';
    const markSpots = (root = document) => root.querySelectorAll(spotSelector).forEach((el) => el.classList.add('spot'));
    markSpots();
    new MutationObserver(() => markSpots()).observe(document.body, { childList: true, subtree: true });

    document.addEventListener('pointermove', (e) => {
        const card = e.target.closest('.spot');
        if (!card) return;
        const r = card.getBoundingClientRect();
        card.style.setProperty('--mx', `${e.clientX - r.left}px`);
        card.style.setProperty('--my', `${e.clientY - r.top}px`);
    }, { passive: true });

    // 3D tilt
    document.querySelectorAll('[data-tilt]').forEach((el) => {
        el.addEventListener('pointermove', (e) => {
            const r = el.getBoundingClientRect();
            const px = (e.clientX - r.left) / r.width - 0.5;
            const py = (e.clientY - r.top) / r.height - 0.5;
            el.classList.add('tilting');
            el.style.transform = `perspective(1000px) rotateX(${(-py * 6).toFixed(2)}deg) rotateY(${(px * 6).toFixed(2)}deg)`;
        });
        el.addEventListener('pointerleave', () => {
            el.classList.remove('tilting');
            el.style.transform = '';
        });
    });

    // Magnetic call-to-action buttons
    document.querySelectorAll('.hero-buttons .btn, .cta-band .btn').forEach((btn) => {
        btn.addEventListener('pointermove', (e) => {
            const r = btn.getBoundingClientRect();
            const dx = e.clientX - (r.left + r.width / 2);
            const dy = e.clientY - (r.top + r.height / 2);
            btn.style.transform = `translate(${dx * 0.18}px, ${dy * 0.28}px)`;
        });
        btn.addEventListener('pointerleave', () => { btn.style.transform = ''; });
    });

    // Hero: cursor light + parallax visual
    const hero = document.querySelector('.hero');
    if (hero) {
        const light = document.createElement('div');
        light.className = 'hero-cursor';
        hero.appendChild(light);
        const visual = hero.querySelector('.hero-visual');
        let tx = hero.clientWidth * 0.7, ty = hero.clientHeight * 0.45, cx = tx, cy = ty, raf;
        const loop = () => {
            cx += (tx - cx) * 0.08;
            cy += (ty - cy) * 0.08;
            light.style.setProperty('--cx', `${cx}px`);
            light.style.setProperty('--cy', `${cy}px`);
            raf = Math.abs(tx - cx) + Math.abs(ty - cy) > 0.5 ? requestAnimationFrame(loop) : null;
        };
        hero.addEventListener('pointermove', (e) => {
            const r = hero.getBoundingClientRect();
            tx = e.clientX - r.left;
            ty = e.clientY - r.top;
            if (!raf) raf = requestAnimationFrame(loop);
            if (visual) {
                const px = (e.clientX - r.left) / r.width - 0.5;
                const py = (e.clientY - r.top) / r.height - 0.5;
                visual.style.setProperty('--vx', `${px * -24}px`);
                visual.style.setProperty('--vy', `${py * -18}px`);
                visual.style.setProperty('--vr', `${px * 6}deg`);
            }
        });
        hero.addEventListener('pointerleave', () => { if (visual) ['--vx', '--vy', '--vr'].forEach((p) => visual.style.removeProperty(p)); });
        loop();
    }
}

// ---------- Scroll-linked hero zoom (Apple-style) ----------
const heroEl = document.querySelector('.hero');
const heroVisual = heroEl && heroEl.querySelector('.hero-visual');
if (heroVisual && !reduceMotion) {
    let heroTick = false;
    const zoom = () => {
        const p = Math.min(Math.max(window.scrollY / (heroEl.offsetHeight || 1), 0), 1);
        heroVisual.style.setProperty('--hero-scale', (1 + p * 0.14).toFixed(3));
        heroVisual.style.setProperty('--hero-shift', `${(p * 40).toFixed(1)}px`);
        heroEl.style.setProperty('--hero-fade', (1 - p * 0.9).toFixed(3));
        heroTick = false;
    };
    window.addEventListener('scroll', () => { if (!heroTick) { requestAnimationFrame(zoom); heroTick = true; } }, { passive: true });
    zoom();
}

// ---------- Footer year ----------
document.querySelectorAll('[data-year]').forEach((el) => { el.textContent = new Date().getFullYear(); });

// ---------- Order (in-stock and pre-order products) ----------
// Products with a quantity picker ([data-order-id] holding an [data-order-add] button) are collected in an order kept
// in this browser. order.html lists it and sends it to Plan Man as an enquiry; nothing is paid online.
window.PMOrder = (function () {
    const KEY = 'pm-order-v1';
    const root = new URL('.', (document.currentScript && document.currentScript.src) || location.href);
    const orderUrl = new URL('order.html', root).href;
    const clamp = (n) => Math.max(1, Math.min(999, Math.round(Number(n)) || 1));
    let memory = [];
    function read() {
        try { const list = JSON.parse(localStorage.getItem(KEY) || '[]'); return Array.isArray(list) ? list.filter((i) => i && i.id && i.name) : []; }
        catch (e) { return memory; }
    }
    function write(list) {
        memory = list;
        try { localStorage.setItem(KEY, JSON.stringify(list)); } catch (e) { /* storage unavailable: keep it for this page */ }
        updateBadge();
        document.dispatchEvent(new CustomEvent('pm-order-change', { detail: list }));
    }
    const count = () => read().reduce((n, i) => n + i.qty, 0);
    function add(item, qty) {
        const list = read();
        const found = list.find((i) => i.id === item.id);
        if (found) found.qty = clamp(found.qty + qty); else list.push({ id: item.id, name: item.name, stock: item.stock, url: item.url, qty: clamp(qty) });
        write(list);
    }
    const setQty = (id, qty) => write(read().map((i) => (i.id === id ? { ...i, qty: clamp(qty) } : i)));
    const remove = (id) => write(read().filter((i) => i.id !== id));
    const clear = () => write([]);

    // Order link in the top bar, with the number of units; shown once something is in the order
    let link;
    function updateBadge() {
        const n = count();
        const bar = document.querySelector('.navbar .theme-toggle');
        if (!link && bar && (n || location.pathname.endsWith('/order.html'))) {
            link = document.createElement('a');
            link.className = 'nav-order';
            link.href = orderUrl;
            bar.parentNode.insertBefore(link, bar);
        }
        if (!link) return;
        link.hidden = !n && !location.pathname.endsWith('/order.html');
        link.innerHTML = `<i class="ph ph-shopping-cart-simple" aria-hidden="true"></i><span class="nav-order-label">Order</span>${n ? `<span class="nav-order-count">${n}</span>` : ''}`;
        link.setAttribute('aria-label', n ? `Your order, ${n} unit${n === 1 ? '' : 's'}` : 'Your order');
    }

    // Short confirmation after adding, with a link to the order
    let toast, toastTimer;
    function notify(text) {
        if (!toast) {
            toast = document.createElement('div');
            toast.className = 'order-toast';
            toast.setAttribute('role', 'status');
            document.body.appendChild(toast);
        }
        toast.innerHTML = `<i class="ph ph-check-circle" aria-hidden="true"></i><span>${text}</span><a class="btn btn-primary btn-sm" href="${orderUrl}">View order</a>`;
        toast.classList.add('show');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => toast.classList.remove('show'), 6000);
    }
    const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

    // Quantity pickers and Add to order buttons, wherever they are (also on cards drawn later by the catalog)
    document.addEventListener('click', (e) => {
        const step = e.target.closest('[data-qty-step]');
        if (step) {
            const input = step.closest('.qty').querySelector('.qty-input');
            input.value = clamp(Number(input.value) + Number(step.dataset.qtyStep));
            return;
        }
        // "Order now" on a product page: put the chosen quantity in the order (once) and open the order page
        const now = e.target.closest('[data-order-now]');
        if (now) {
            const box = document.querySelector('#order [data-order-id]');
            if (!box) return;
            e.preventDefault();
            const input = box.querySelector('.qty-input');
            const qty = clamp(input ? input.value : 1);
            const item = { id: box.dataset.orderId, name: box.dataset.orderName, stock: box.dataset.orderStock, url: box.dataset.orderUrl };
            const found = read().find((i) => i.id === item.id);
            if (!found) add(item, qty); else if (qty > 1) setQty(item.id, qty);
            location.href = orderUrl;
            return;
        }
        const btn = e.target.closest('[data-order-add]');
        if (!btn) return;
        const box = btn.closest('[data-order-id]');
        const input = box.querySelector('.qty-input');
        const qty = clamp(input ? input.value : 1);
        add({ id: box.dataset.orderId, name: box.dataset.orderName, stock: box.dataset.orderStock, url: box.dataset.orderUrl }, qty);
        if (input) input.value = 1;
        notify(`Added ${qty} × ${esc(box.dataset.orderName)} to your order.`);
    });
    document.addEventListener('change', (e) => {
        if (e.target.classList && e.target.classList.contains('qty-input')) e.target.value = clamp(e.target.value);
    });
    window.addEventListener('storage', (e) => { if (e.key === KEY) { updateBadge(); document.dispatchEvent(new CustomEvent('pm-order-change', { detail: read() })); } });
    updateBadge();
    return { read, add, setQty, remove, clear, count, orderUrl };
})();

// Product pages: the sticky bar's "Order now" jumps to the order box, so hide it while that box is on screen.
(function () {
    const box = document.getElementById('order');
    const btn = document.querySelector('.pd-subnav a[href="#order"]');
    if (!box || !btn || !('IntersectionObserver' in window)) return;
    new IntersectionObserver(([entry]) => {
        btn.closest('.pd-subnav').toggleAttribute('data-order-in-view', entry.isIntersecting);
        if (entry.isIntersecting) btn.setAttribute('tabindex', '-1'); else btn.removeAttribute('tabindex');
    }).observe(box);
})();

// ---------- Home: in-stock Supermicro row (arrow buttons and edge fades) ----------
(function () {
    const track = document.getElementById('ready-track');
    if (!track) return;
    const rail = track.parentElement;
    const back = document.querySelector('.ready-arrow[data-scroll="-1"]');
    const fwd = document.querySelector('.ready-arrow[data-scroll="1"]');
    const update = () => {
        const max = track.scrollWidth - track.clientWidth - 2;
        const atStart = track.scrollLeft <= 2, atEnd = track.scrollLeft >= max;
        rail.classList.toggle('at-start', atStart);
        rail.classList.toggle('at-end', atEnd);
        if (back) back.disabled = atStart;
        if (fwd) fwd.disabled = atEnd;
    };
    [back, fwd].forEach((btn) => btn && btn.addEventListener('click', () => {
        const step = Math.max(track.clientWidth * 0.8, 220) * Number(btn.dataset.scroll);
        track.scrollBy({ left: step, behavior: reduceMotion ? 'auto' : 'smooth' });
    }));
    track.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();
})();

// Product page photo gallery: thumbnails swap the main photo; swipe or arrow keys move between photos
document.querySelectorAll('[data-gallery-stage]').forEach((stage) => {
    const img = stage.querySelector('img');
    const thumbs = [...stage.closest('.pd-media').querySelectorAll('[data-gallery-src]')];
    if (!img || thumbs.length < 2) return;
    let cur = 0;
    const show = (i) => {
        i = (i + thumbs.length) % thumbs.length;
        if (i === cur) return;
        const t = thumbs[i];
        const swap = () => {
            img.src = t.dataset.gallerySrc;
            img.width = +t.dataset.w; img.height = +t.dataset.h;
            img.alt = t.dataset.alt;
            stage.classList.toggle('is-sheet', t.dataset.sheet === '1');
        };
        thumbs[cur].removeAttribute('aria-current');
        t.setAttribute('aria-current', 'true');
        t.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: reduceMotion ? 'auto' : 'smooth' });
        cur = i;
        if (reduceMotion) { swap(); return; }
        stage.classList.add('is-swapping');
        const pre = new Image();
        pre.src = t.dataset.gallerySrc;
        const done = () => { swap(); requestAnimationFrame(() => stage.classList.remove('is-swapping')); };
        setTimeout(() => (pre.decode ? pre.decode().then(done, done) : done()), 180);
    };
    thumbs.forEach((t, i) => {
        t.addEventListener('click', (e) => { e.preventDefault(); show(i); });
        t.addEventListener('keydown', (e) => {
            if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
            e.preventDefault();
            show(cur + (e.key === 'ArrowRight' ? 1 : -1));
            thumbs[cur].focus();
        });
    });
    let x0 = null;
    stage.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') x0 = e.clientX; });
    stage.addEventListener('pointerup', (e) => {
        if (x0 === null) return;
        const dx = e.clientX - x0; x0 = null;
        if (Math.abs(dx) > 40) show(cur + (dx < 0 ? 1 : -1));
    });
    stage.addEventListener('pointercancel', () => { x0 = null; });
});
