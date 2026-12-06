// ===== Order page (order.html) =====
//
// Lists the products and quantities collected with "Add to order" (window.PMOrder in main.js), takes the buyer's
// details and sends the order as an enquiry through the same Google Apps Script as the contact form
// (form-backend/Code.gs): it is saved to the Enquiries sheet and emailed to the sales team. Nothing is paid online;
// the team replies with a quotation, delivery date and payment terms.
// The endpoint and reCAPTCHA SITE key are the public values from contact.js (see README-forms.md).
const ORDER_ENDPOINT = 'https://script.google.com/macros/s/AKfycbwMyPqJRHmSYJCcL7K0S5KsIRLu2wjfT4DEkJATcJ5zUGgSP6fnVwjSOXX0GTG17dTU/exec';
const ORDER_RECAPTCHA_SITE_KEY = '6LfaOcwtAAAAANyTxqiWCC-t7BICUM8vZ5CPcDMh';
const ORDER_EMAIL = 'sales@planmanme.com';
const ORDER_MIN_SECONDS = 4;

(function () {
    const order = window.PMOrder;
    const itemsEl = document.getElementById('order-items');
    const form = document.getElementById('order-form');
    if (!order || !itemsEl || !form) return;

    const products = window.PRODUCTS || [];
    const stockText = window.STOCK_STATUS || {};
    const catArt = window.CATEGORY_ART || {};
    const detailsPanel = document.getElementById('order-details');
    const totalsEl = document.getElementById('order-totals');
    const layout = document.getElementById('order-layout');
    const done = document.getElementById('order-done');
    const status = document.getElementById('form-status');
    const note = document.getElementById('form-note');
    const submitBtn = form.querySelector('button[type="submit"]');
    const captchaBox = document.getElementById('recaptcha');
    const steps = document.querySelectorAll('.order-steps li');
    const f = form.elements;
    const startedAt = Date.now();
    const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

    // The catalog's current name and stock win over what was stored when the item was added
    const current = (item) => {
        const p = products.find((x) => x.id === item.id);
        return { ...item, name: p ? p.name : item.name, stock: p && p.stock ? p.stock : item.stock, product: p };
    };
    const lines = () => order.read().map(current);
    const thumb = (p) => !p ? '' : p.img
        ? `<img src="${esc(p.img)}" alt="" width="${p.imgSize[0]}" height="${p.imgSize[1]}" loading="lazy">`
        : `<img src="assets/illustrations/${esc(p.art || catArt[p.cat] || 'servers')}.svg" alt="" width="400" height="300" loading="lazy">`;

    function setStep(step) {
        steps.forEach((li) => li.classList.toggle('is-current', li.dataset.step === step));
    }

    function render() {
        const list = lines();
        if (!list.length) {
            itemsEl.innerHTML = `<div class="order-empty"><i class="ph ph-shopping-cart-simple" aria-hidden="true"></i><p><strong>Your order is empty.</strong> Add in-stock Supermicro systems with the quantity you need.</p><a class="btn btn-primary" href="products/supermicro-gold-series.html">See products in stock <i class="ph ph-arrow-right"></i></a></div>`;
            detailsPanel.hidden = true;
            totalsEl.innerHTML = '<div><dt>Items</dt><dd>0</dd></div>';
            return;
        }
        detailsPanel.hidden = false;
        itemsEl.innerHTML = `<ul class="order-list">${list.map((i) => {
            const s = stockText[i.stock];
            const specs = i.product ? i.product.specs.filter(([k]) => k !== 'Availability').slice(0, 3).map(([, v]) => v).join(' · ') : '';
            return `<li class="order-line" data-id="${esc(i.id)}">
                <a class="order-thumb" href="${esc(i.url || '#')}" tabindex="-1" aria-hidden="true">${thumb(i.product)}</a>
                <div class="order-line-body">
                    <a class="order-line-name" href="${esc(i.url || '#')}">${esc(i.name)}</a>
                    ${specs ? `<p class="order-line-specs">${esc(specs)}</p>` : ''}
                    ${s ? `<p class="stock-note stock-${esc(i.stock)}"><i class="ph ${i.stock === 'ready' ? 'ph-truck' : 'ph-clock-countdown'}" aria-hidden="true"></i>${esc((i.product && i.product.gtc && s.gtcNote) || s.note)}</p>` : ''}
                </div>
                <div class="order-line-qty">
                    <div class="qty" role="group" aria-label="Quantity of ${esc(i.name)}">
                        <button type="button" class="qty-btn" data-line-step="-1" aria-label="One fewer">&minus;</button>
                        <input class="qty-input" type="number" min="1" max="999" inputmode="numeric" value="${i.qty}" data-line-qty aria-label="Quantity of ${esc(i.name)}">
                        <button type="button" class="qty-btn" data-line-step="1" aria-label="One more">+</button>
                    </div>
                    <button type="button" class="order-remove" data-line-remove><i class="ph ph-trash" aria-hidden="true"></i> Remove</button>
                </div>
            </li>`;
        }).join('')}</ul>`;
        const units = list.reduce((n, i) => n + i.qty, 0);
        const ready = list.filter((i) => i.stock === 'ready').reduce((n, i) => n + i.qty, 0);
        const pre = units - ready;
        totalsEl.innerHTML = `<div><dt>Products</dt><dd>${list.length}</dd></div><div><dt>Units</dt><dd>${units}</dd></div>`
            + (ready ? `<div class="is-ready"><dt>Ready to ship</dt><dd>${plural(ready, 'unit')} · about 2 weeks</dd></div>` : '')
            + (pre ? `<div><dt>Pre-order</dt><dd>${plural(pre, 'unit')} · lead time confirmed</dd></div>` : '')
            + '<div><dt>Price</dt><dd>Quoted by email</dd></div>';
    }

    // Quantity changes and removal; the change is saved at once
    itemsEl.addEventListener('click', (e) => {
        const line = e.target.closest('.order-line');
        if (!line) return;
        if (e.target.closest('[data-line-remove]')) { order.remove(line.dataset.id); return; }
        const step = e.target.closest('[data-line-step]');
        if (step) {
            const item = order.read().find((i) => i.id === line.dataset.id);
            if (item) order.setQty(item.id, item.qty + Number(step.dataset.lineStep));
        }
    });
    itemsEl.addEventListener('change', (e) => {
        if (!e.target.matches('[data-line-qty]')) return;
        order.setQty(e.target.closest('.order-line').dataset.id, e.target.value);
    });
    // Re-render after a change, keeping keyboard focus on the same control
    document.addEventListener('pm-order-change', () => {
        const a = document.activeElement;
        const line = a && a.closest && a.closest('.order-line');
        const key = line && (a.matches('[data-line-qty]') ? 'input' : a.dataset.lineStep ? `[data-line-step="${a.dataset.lineStep}"]` : '');
        render();
        if (key) {
            const again = itemsEl.querySelector(`.order-line[data-id="${CSS.escape(line.dataset.id)}"] ${key === 'input' ? '[data-line-qty]' : key}`);
            if (again) again.focus();
        }
    });
    form.addEventListener('focusin', () => setStep('details'));

    // ---------- reCAPTCHA, as on the contact form ----------
    const configured = !ORDER_ENDPOINT.includes('YOUR_DEPLOYMENT_ID') && !ORDER_RECAPTCHA_SITE_KEY.includes('YOUR_RECAPTCHA');
    let widgetId = null;
    if (configured) {
        note.innerHTML = 'This form is protected by reCAPTCHA. Google\'s <a href="https://policies.google.com/privacy" target="_blank" rel="noopener">Privacy Policy</a> and <a href="https://policies.google.com/terms" target="_blank" rel="noopener">Terms of Service</a> apply.';
        window.pmOrderRecaptchaReady = function () {
            const theme = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
            widgetId = window.grecaptcha.render(captchaBox, { sitekey: ORDER_RECAPTCHA_SITE_KEY, theme });
        };
        const s = document.createElement('script');
        s.src = 'https://www.google.com/recaptcha/api.js?onload=pmOrderRecaptchaReady&render=explicit';
        s.async = true;
        s.defer = true;
        document.head.appendChild(s);
    } else {
        captchaBox.hidden = true;
        note.textContent = `Sending opens your email app with the order filled in, addressed to ${ORDER_EMAIL}.`;
    }

    function showStatus(msg, kind) {
        status.innerHTML = msg;
        status.className = `form-status show${kind ? ' ' + kind : ''}`;
    }

    // A short reference the buyer and the team can quote, e.g. PM-261203-K4QZ
    function reference() {
        const d = new Date();
        const ymd = [d.getFullYear() % 100, d.getMonth() + 1, d.getDate()].map((n) => String(n).padStart(2, '0')).join('');
        const rand = Array.from(crypto.getRandomValues(new Uint8Array(4)), (b) => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[b % 32]).join('');
        return `PM-${ymd}-${rand}`;
    }

    function orderText(list, ref, d) {
        const row = (i) => `${i.qty} × ${i.name} (${i.stock === 'ready' ? 'in stock' : 'pre-order'}${i.product && i.product.gtc ? ', ships after GTC approval' : i.stock === 'ready' ? ', ships in about 2 weeks' : ''})`;
        const out = [`Order reference: ${ref}`, '', 'Products:', ...list.map((i) => `- ${row(i)}`), '',
            `Total units: ${list.reduce((n, i) => n + i.qty, 0)}`, `Deliver to: ${d.emirate}`];
        if (d.po) out.push(`Customer reference / PO: ${d.po}`);
        if (d.notes) out.push('', 'Delivery address and notes:', d.notes);
        return out.join('\n');
    }

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const list = lines();
        if (!list.length) { showStatus('Your order is empty. Add products before sending.', 'error'); return; }

        const missing = [...form.querySelectorAll('[required]')].filter((el) => !el.value.trim() || (el.type === 'email' && !el.checkValidity()));
        if (missing.length) {
            showStatus('Please complete: ' + missing.map((el) => form.querySelector(`label[for="${el.id}"]`).textContent.replace(' *', '')).join(', ') + '.', 'error');
            missing[0].focus();
            return;
        }
        if (f._gotcha.value || (Date.now() - startedAt) / 1000 < ORDER_MIN_SECONDS) {
            showStatus('Thanks! Your order has been received.', 'success');
            return;
        }

        const ref = reference();
        const d = { emirate: f.emirate.value, po: f.po.value.trim(), notes: f.notes.value.trim() };
        const message = orderText(list, ref, d);
        const data = {
            name: f.name.value.trim(), company: f.company.value.trim(), email: f.email.value.trim(), phone: f.phone.value.trim(),
            request: 'Website order', interests: `Deliver to ${d.emirate}`,
            products: list.map((i) => `${i.qty} × ${i.name}`).join('; ').slice(0, 500), message
        };

        if (!configured) {
            location.href = `mailto:${ORDER_EMAIL}?subject=${encodeURIComponent(`Website order ${ref}: ${data.company}`)}&body=${encodeURIComponent(`Name: ${data.name}\nCompany: ${data.company}\nEmail: ${data.email}\nPhone: ${data.phone}\n\n${message}`)}`;
            showStatus(`Your email app should open with the order. If it doesn't, email <a href="mailto:${ORDER_EMAIL}">${ORDER_EMAIL}</a>.`);
            return;
        }
        const token = window.grecaptcha && widgetId !== null ? window.grecaptcha.getResponse(widgetId) : '';
        if (!token) { showStatus('Please tick "I\'m not a robot" before sending.', 'error'); return; }

        const body = new URLSearchParams();
        Object.entries(data).forEach(([k, v]) => { if (v) body.append(k, v); });
        body.append('page', location.pathname);
        body.append('elapsed', String(Math.round((Date.now() - startedAt) / 1000)));
        body.append('_gotcha', f._gotcha.value);
        body.append('g-recaptcha-response', token);

        submitBtn.disabled = true;
        const original = submitBtn.innerHTML;
        submitBtn.innerHTML = 'Sending… <i class="ph ph-circle-notch"></i>';
        try {
            const res = await fetch(ORDER_ENDPOINT, { method: 'POST', body });
            const json = await res.json().catch(() => ({}));
            if (!res.ok || !json.ok) throw new Error(json.error || `HTTP ${res.status}`);
            // Confirmation: what was sent, then an empty order
            document.getElementById('order-done-text').innerHTML = `Thank you, ${esc(data.name.split(' ')[0])}. Your order <strong>${ref}</strong> has reached our sales team. We will email ${esc(data.email)} with a quotation, delivery date and payment terms, usually within one business day.`;
            document.getElementById('order-done-items').innerHTML = `<ul class="order-done-list">${list.map((i) => `<li><span>${i.qty} ×</span> ${esc(i.name)}</li>`).join('')}</ul>`;
            order.clear();
            form.reset();
            layout.hidden = true;
            done.hidden = false;
            setStep('sent');
            done.focus();
            window.scrollTo({ top: 0, behavior: 'instant' });
        } catch (err) {
            window.grecaptcha.reset(widgetId);
            showStatus(`Sorry, we couldn't send your order: ${esc(err.message || 'Network error')}. Please try again, email <a href="mailto:${ORDER_EMAIL}">${ORDER_EMAIL}</a> or WhatsApp +971 58 522 5166.`, 'error');
        } finally {
            submitBtn.disabled = false;
            submitBtn.innerHTML = original;
        }
    });

    render();
})();
