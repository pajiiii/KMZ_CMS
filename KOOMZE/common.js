/* ============================================================
   KOOMZE Common Scripts — shared across all pages
   ============================================================ */

/**
 * Escape a string for safe insertion into HTML text or attribute context.
 * Escapes & < > " ' so it is safe for both element content and double/single-quoted attributes.
 */
function escapeHTML(str) {
    if (str === null || str === undefined) return '';
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

// 仅保留当前介绍编辑器支持的格式；所有事件、样式和额外属性均不输出。
function sanitizeRichText(html) {
    const doc = new DOMParser().parseFromString(String(html || ''), 'text/html');
    const allowed = new Set(['P', 'BR', 'STRONG', 'B', 'EM', 'I', 'U', 'S', 'STRIKE', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'OL', 'UL', 'LI', 'A', 'SPAN']);
    const blocked = new Set(['SCRIPT', 'STYLE', 'IFRAME', 'OBJECT', 'EMBED', 'LINK', 'META', 'BASE', 'FORM', 'INPUT', 'BUTTON', 'TEXTAREA', 'SELECT', 'SVG', 'MATH', 'TEMPLATE', 'NOSCRIPT']);
    function clean(parent) {
        Array.from(parent.childNodes).forEach(el => {
            if (el.nodeType === 8) { el.remove(); return; }
            if (el.nodeType !== 1) return;
            if (blocked.has(el.tagName)) { el.remove(); return; }
            clean(el);
            if (!allowed.has(el.tagName)) { el.replaceWith(...el.childNodes); return; }
            const href = el.tagName === 'A' ? (el.getAttribute('href') || '').trim() : '';
            Array.from(el.attributes).forEach(attr => el.removeAttribute(attr.name));
            if (href) {
                try {
                    const url = new URL(href, window.location.href);
                    if (['http:', 'https:', 'mailto:', 'tel:'].includes(url.protocol)) {
                        el.setAttribute('href', url.href);
                        el.setAttribute('target', '_blank');
                        el.setAttribute('rel', 'noopener noreferrer');
                    }
                } catch (_) { /* 无效链接保留文字 */ }
            }
        });
    }
    clean(doc.body);
    return doc.body.innerHTML;
}

function contentStateHTML(failed) {
    return failed
        ? '<span class="lang-zh">加载失败，请刷新重试</span><span class="lang-tw">載入失敗，請重新整理再試</span><span class="lang-en">Could not load. Please refresh to retry.</span>'
        : '<span class="lang-zh">暂无内容</span><span class="lang-tw">暫無內容</span><span class="lang-en">No content available.</span>';
}

function safeWebURL(value) {
    const link = String(value || '').trim();
    if (!link) return '';
    try {
        return ['http:', 'https:'].includes(new URL(link, window.location.href).protocol) ? link : '';
    } catch (_) { return ''; }
}

// 图标只使用站内固定路径，外轮廓与可动部件分开绘制。
const siteIcons = {
    home: ['M2 11 12 3l10 8M5 9v11h14V9', 'M10 20v-7h4v7'],
    test: ['M3 8V4h4m10 0h4v4M3 16v4h4m10 0h4v-4', 'm7 12 3 3 7-7'],
    chevron: ['M6 9l6 6 6-6'],
    all: ['M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3z', 'M14 14h7v7h-7z'],
    keyboard: ['M4 5h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Z','M6 9h.5M10 9h.5M14 9h.5M18 9h.5M6 12h.5M10 12h.5M14 12h.5M18 12h.5M8 15h8'],
    mouse: ['M5 9a7 7 0 0 1 14 0v6a7 7 0 0 1-14 0Z','M12 6v4'],
    earphone: ['M3 15v-3a9 9 0 0 1 18 0v3','M3 13h4v7H5a2 2 0 0 1-2-2ZM21 13h-4v7h2a2 2 0 0 0 2-2Z'],
    speaker: ['M6 2h12a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1ZM11 6h2','M16 14a4 4 0 1 1-8 0 4 4 0 1 1 8 0Z'],
    camera: ['M4 4.5h16a2.5 2.5 0 0 1 2.5 2.5v10a2.5 2.5 0 0 1-2.5 2.5H4A2.5 2.5 0 0 1 1.5 17V7A2.5 2.5 0 0 1 4 4.5ZM5 8h2.5','M18.5 12a4.5 4.5 0 1 1-9 0 4.5 4.5 0 1 1 9 0Z'],
    accessory: ['M5 9h14v2a7 7 0 0 1-14 0ZM12 18v4','M9 9V3m6 6V3'],
    search: ['M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0Z','m15 15 6 6'],
    download: ['M3 15v4a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-4','M12 3v12m-5-5 5 5 5-5'],
    browser: ['M13 4H3v17h17V11','M10 14 21 3m-7 0h7v7'],
    details: ['M3 4h13l5 5v11H3Z','M8 10h5m-5 4h8'],
    back: ['M21 12H3m7-7-7 7 7 7'],
    forward: ['M3 12h18m-7-7 7 7-7 7'],
    bag: ['M5 8h14l2 13H3Z','M8 10V7a4 4 0 1 1 8 0v3'],
    check: ['M4 12l5 5L20 6'],
    document: ['M5 2h10l5 5v15H5ZM14 2v6h6','M9 12h7m-7 4h5'],
    book: ['M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5Q16 3 12 6v14','M5 9h3m8 0h3'],
    services: ['M4 4h16v12H4Zm4 16h8m-4-4v4','m9 10 2 2 4-4'],
    copyright: ['M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0Z','M15 8.6a4.5 4.5 0 1 0 0 6.8'],
    rules: ['M8 5H4v16h16V5h-4M8 3h8v4H8Z','m8 14 2.5 2.5 5-5'],
    privacy: ['M12 2 3 6v5q0 7 9 11 9-4 9-11V6Z','m8 12 3 3 5-6'],
    warning: ['M12 3 2 20h20Z','M12 9v4m0 3v.3'],
    law: ['M12 3v17m-5 1h10M3 7l18-2','M5 7l-4 8q4 4 8 0Zm14-2-4 8q4 4 8 0Z'],
    archive: ['M3 3h18v5H3Zm2 5v13h14V8','M9 12h6']
};

function siteIcon(name) {
    const [outline, detail] = siteIcons[name];
    return `<svg class="site-icon icon-${name}" viewBox="0 0 24 24" aria-hidden="true">
        <path pathLength="1" d="${outline}"/>
        ${detail ? '<path class="part" pathLength="1" d="' + detail + '"/>' : ''}
    </svg>`;
}

document.querySelectorAll('[data-icon]').forEach(slot => {
    slot.outerHTML = siteIcon(slot.dataset.icon);
});
document.querySelectorAll('.dropdown-toggle').forEach(toggle => {
    toggle.insertAdjacentHTML('beforeend', siteIcon('chevron'));
});

let currentLang = 'zh-CN';

/**
 * Initialize all dropdown menus (hover + click toggle for mobile).
 * Applies to every .dropdown element inside .nav-links.
 */
function initDropdown() {
    const dropdowns = document.querySelectorAll('.nav-links .dropdown');
    dropdowns.forEach(function (dropdown) {
        const menu = dropdown.querySelector('.dropdown-menu');
        if (!menu) return;

        let hideTimer, isHovering = false;

        function show() {
            clearTimeout(hideTimer);
            menu.classList.add('show');
            dropdown.classList.add('open');
        }
        function hide(delay) {
            delay = delay === undefined ? 400 : delay;
            if (isHovering) return;
            clearTimeout(hideTimer);
            hideTimer = setTimeout(function () {
                if (!isHovering) {
                    menu.classList.remove('show');
                    dropdown.classList.remove('open');
                }
            }, delay);
        }

        dropdown.addEventListener('mouseenter', function () { isHovering = true; show(); });
        dropdown.addEventListener('mouseleave', function () { isHovering = false; hide(150); });

        const toggle = dropdown.querySelector('.dropdown-toggle');
        if (toggle) {
            toggle.addEventListener('click', function (e) {
                if (window.innerWidth <= 768 && getComputedStyle(menu).display !== 'none') {
                    e.preventDefault();
                    menu.classList.contains('show') ? hide(0) : show();
                }
            });
        }

        document.addEventListener('click', function (e) {
            if (!dropdown.contains(e.target)) { isHovering = false; hide(0); }
        });
    });
}

// Wait for the page cover to lift so the sweep remains visible on every page.
function initNavMotion() {
    const bar = document.getElementById('topBar');
    if (!bar) return;
    function arrive() {
        bar.classList.add('nav-arrival');
    }
    bar.addEventListener('animationend', event => {
        if (event.animationName === 'navSweep') bar.classList.remove('nav-arrival');
    });
    const cover = document.getElementById('pageLoader');
    if (cover && !cover.classList.contains('hidden')) {
        const observer = new MutationObserver(() => {
            if (!cover.classList.contains('hidden')) return;
            observer.disconnect();
            arrive();
        });
        observer.observe(cover, { attributes: true, attributeFilter: ['class'] });
    } else arrive();

    let below = window.scrollY > 24;
    window.addEventListener('scroll', () => {
        if (window.scrollY > 24) below = true;
        else if (below && window.scrollY <= 1) {
            below = false;
            arrive();
        }
    }, { passive: true });
    window.addEventListener('pageshow', event => {
        if (event.persisted) arrive();
    });
}

/**
 * Restore saved language, bind the #langSelect change event,
 * and invoke the per-page `onLangChanged` callback.
 * Returns the initial language string.
 */
function initCommon(onLangChanged) {
    /* restore saved language */
    initNavMotion();
    let saved;
    try { saved = localStorage.getItem('koomze_lang'); } catch {}
    if (saved && ['zh-CN', 'zh-TW', 'en'].indexOf(saved) !== -1) {
        currentLang = saved;
    }
    document.documentElement.lang = currentLang;

    /* dropdown */
    initDropdown();

    /* language selector */
    var sel = document.getElementById('langSelect');
    if (sel) {
        sel.value = currentLang;
        sel.addEventListener('change', function () {
            currentLang = sel.value;
            try { localStorage.setItem('koomze_lang', currentLang); } catch {}
            document.documentElement.lang = currentLang;
            if (typeof onLangChanged === 'function') onLangChanged(currentLang);
        });
    }

    return currentLang;
}

// ============================================================
//  动态导航下拉菜单 — 从数据库加载产品按分类填充
// ============================================================
/**
 * 获取产品列表：缓存成功结果，共用进行中的请求；失败可再次请求。
 * @returns {Promise<Array>} 产品数组
 */
let _cachedProducts = null;
let _productsRequest = null;
let productCatalogLoadFailed = false;
async function fetchProducts(signal) {
    if (_cachedProducts !== null) return _cachedProducts;
    if (_productsRequest) return _productsRequest;
    _productsRequest = (async () => {
        try {
            const res = await fetch('/api/content/product', { signal });
            if (!res.ok) throw new Error('HTTP ' + res.status);
            const data = await res.json();
            if (!Array.isArray(data)) throw new Error('产品数据格式错误');
            _cachedProducts = data;
            productCatalogLoadFailed = false;
            return _cachedProducts;
        } catch (e) {
            productCatalogLoadFailed = true;
            console.warn('产品列表加载失败:', e.message);
            return [];
        } finally {
            _productsRequest = null;
        }
    })();
    return _productsRequest;
}

/**
 * 初始化导航下拉菜单（填充产品列表）
 * @param {Array|null} products 可选的预获取产品数据，传入则跳过内部 fetch
 */
async function initDynamicNav(products) {
    const catMap = { '键盘': 'keyboard', '鼠标': 'mouse', '耳机': 'earphone', '音箱': 'speaker', '相机': 'camera' };
    const groups = { keyboard: [], mouse: [], earphone: [], speaker: [], camera: [] };

    // 优先使用传入的数据，其次使用缓存，最后才自己请求
    let data = products;
    if (!Array.isArray(data)) {
        data = await fetchProducts();
    }

    if (data && data.length > 0) {
        data.forEach(p => {
            const key = catMap[p.category] || null;
            if (key && groups[key]) groups[key].push({ productId: p.productId, name: p.name });
        });
    }

    // Resolve links from the home page, including when the tester is in a subdirectory.
    const home = document.querySelector('.top-bar .logo-link').href;
    const detail = new URL('product-detail.html', home);
    Object.keys(groups).forEach(cat => {
        const menu = document.querySelector('.dropdown-menu[data-category="' + cat + '"]');
        if (!menu) return;
        const items = groups[cat];
        menu.innerHTML = items.length ? items.map(p =>
            '<a class="dropdown-item" href="' + escapeHTML(detail.href) + '?id=' + encodeURIComponent(p.productId) + '">' + escapeHTML(p.name) + '</a>'
        ).join('') : '<div class="dropdown-item" role="status">' + contentStateHTML(productCatalogLoadFailed) + '</div>';
    });
}

// ============================================================
//  动态底部官方账号 — 从数据库加载，hover 显示二维码
// ============================================================
async function initFooterSocial() {
    const el = document.getElementById('footerSocial');
    if (!el) return;
    try {
        const res = await fetch('/api/content/social');
        if (!res.ok) throw new Error('HTTP ' + res.status);
        const data = await res.json();
        if (!Array.isArray(data)) throw new Error('官方账号数据格式错误');
        if (data.length > 0) {
            el.innerHTML = data.sort((a,b) => (a.order||0)-(b.order||0)).map(item =>
                '<span class="social-platform">' +
                '<span class="social-name">' + escapeHTML(item.name) + '</span>' +
                '<span class="social-qr"><img src="' + escapeHTML(item.qrImage) + '" alt="' + escapeHTML(item.name) + ' 二维码"></span>' +
                '</span>'
            ).join('');
            return;
        }
    } catch(e) { el.innerHTML = contentStateHTML(true); return; }
    el.innerHTML = contentStateHTML(false);
}
