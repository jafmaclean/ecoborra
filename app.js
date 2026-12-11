/* =========================================================
   EcoBorra — un solo producto, canasta y animaciones
   ========================================================= */
{
const CLP = n => '$' + Math.round(n).toLocaleString('es-CL');
const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;

const PRODUCT = {
  id: 'original',
  name: 'EcoBorra',
  weight: '80 g',
  price: 12000,
  desc: 'Shampoo sólido con extracto filtrado de borra de café reutilizada y menta, formulado para cabello graso o con caspa.',
};

/* Precio: $12.000 c/u · opción 2 barras por $20.000 */
const priceFor = qty => Math.floor(qty / 2) * 20000 + (qty % 2) * 12000;

/* ---------- Barra redonda en SVG ---------- */
function seeded(seed) { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; }
let uidN = 0;
function barSVG({ seed = 7, label = true } = {}) {
  const rnd = seeded(seed * 97 + 13);
  const path = 'M100 30 a70 70 0 1 0 0.01 0 Z';
  const uid = 'b' + (uidN++);
  let specks = '';
  for (let i = 0; i < 120; i++) {
    const x = 30 + rnd() * 140, y = 30 + rnd() * 140, r = 0.6 + rnd() * 2.2;
    const c = rnd() > 0.35 ? '#3d2415' : '#c99a6b';
    specks += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(1)}" fill="${c}" opacity="${(0.35 + rnd() * 0.5).toFixed(2)}"/>`;
  }
  const text = label ? '<text x="100" y="106" text-anchor="middle" font-family="Fraunces, Georgia, serif" font-size="19" font-style="italic" fill="#2b170c" opacity=".55">EcoBorra</text>' : '';
  return `
  <svg viewBox="0 0 200 215" class="bar-svg" aria-hidden="true">
    <defs>
      <radialGradient id="g${uid}" cx="38%" cy="32%" r="80%">
        <stop offset="0" stop-color="#b98458"/><stop offset=".55" stop-color="#8a5634"/><stop offset="1" stop-color="#5a341d"/>
      </radialGradient>
      <clipPath id="c${uid}"><path d="${path}"/></clipPath>
    </defs>
    <path d="${path}" transform="translate(0 14)" fill="#4a2b17"/>
    <path d="${path}" transform="translate(0 7)" fill="#5e3720"/>
    <path d="${path}" fill="url(#g${uid})"/>
    <g clip-path="url(#c${uid})">${specks}</g>
    <path d="${path}" fill="none" stroke="#e8c39b" stroke-opacity=".35" stroke-width="2"/>
    ${text}
  </svg>`;
}

/* ---------- Canasta ---------- */
const CART_KEY = 'ecoborra.cart.v1';
let memQty = 0;
const Cart = {
  qty() {
    try {
      const items = JSON.parse(localStorage.getItem(CART_KEY)) || [];
      return items.filter(i => i.productId === 'original').reduce((a, i) => a + i.qty, 0);
    } catch { return memQty; }
  },
  set(q) {
    memQty = Math.max(0, Math.min(q, 20));
    const items = memQty ? [{ key: 'original:round', productId: 'original', shape: 'round', qty: memQty }] : [];
    try { localStorage.setItem(CART_KEY, JSON.stringify(items)); } catch {}
    renderCartUI();
  },
  add(n) { Cart.set(Cart.qty() + n); },
};

function lineHTML(qty, big = false) {
  return `
  <li class="line ${big ? 'line--big' : ''}">
    <div class="line__img">${barSVG({ seed: 3, label: false })}</div>
    <div class="line__info">
      <strong>${PRODUCT.name}</strong>
      <span>Café y menta · ${PRODUCT.weight}</span>
      <div class="qty">
        <button aria-label="Quitar uno" data-d="-1">−</button>
        <output>${qty}</output>
        <button aria-label="Agregar uno" data-d="1">+</button>
      </div>
    </div>
    <div class="line__price">
      ${CLP(priceFor(qty))}
      <button class="link-btn" data-remove>Eliminar</button>
    </div>
  </li>`;
}

function totalsHTML(qty) {
  const regular = qty * PRODUCT.price, total = priceFor(qty), off = regular - total;
  return `
    <div class="sum-row"><span>${qty} × ${CLP(PRODUCT.price)}</span><span>${CLP(regular)}</span></div>
    ${off ? `<div class="sum-row sum-row--promo"><span>2 barras por $20.000</span><span>−${CLP(off)}</span></div>` : ''}
    <div class="sum-row sum-row--total"><span>Total</span><span>${CLP(total)}</span></div>`;
}

function renderCartUI() {
  const qty = Cart.qty();
  document.querySelectorAll('[data-cart-count]').forEach(el => { el.textContent = qty; el.hidden = qty === 0; });

  const drawerList = document.querySelector('#drawer-list');
  if (drawerList) {
    drawerList.innerHTML = qty ? lineHTML(qty) : '<li class="empty">Tu canasta está vacía.</li>';
    document.querySelector('#drawer-totals').innerHTML = qty ? totalsHTML(qty) : '';
    document.querySelector('#drawer-go').classList.toggle('is-disabled', !qty);
  }
  const page = document.querySelector('#cart-page');
  if (page) {
    page.querySelector('#cart-lines').innerHTML = qty
      ? lineHTML(qty, true)
      : `<li class="empty empty--big">Tu canasta está vacía.<a class="btn" href="index.html#tienda">Ir a la tienda</a></li>`;
    page.querySelector('#cart-totals').innerHTML = totalsHTML(qty);
    page.querySelector('[data-checkout]').disabled = !qty;
  }
}

/* ---------- Clicks globales ---------- */
document.addEventListener('click', e => {
  const d = e.target.closest('.qty [data-d]');
  if (d) Cart.set(Cart.qty() + Number(d.dataset.d));
  if (e.target.closest('[data-remove]')) Cart.set(0);

  if (e.target.closest('[data-open-cart]')) { e.preventDefault(); document.body.classList.add('drawer-open'); }
  if (e.target.closest('[data-close-cart]')) document.body.classList.remove('drawer-open');

  if (e.target.closest('[data-checkout]')) { e.preventDefault(); document.body.classList.add('lock-open'); }
  if (e.target.classList.contains('lock-scrim') || e.target.closest('button[data-close-lock]')) document.body.classList.remove('lock-open');

  const burger = e.target.closest('.burger');
  if (burger) burger.setAttribute('aria-expanded', document.body.classList.toggle('menu-open'));
  if (e.target.closest('.nav__links a')) {
    document.body.classList.remove('menu-open');
    document.querySelector('.burger')?.setAttribute('aria-expanded', 'false');
  }
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') document.body.classList.remove('drawer-open', 'lock-open', 'menu-open');
});

function toast(msg) {
  let t = document.querySelector('.toast');
  if (!t) { t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(t._h);
  t._h = setTimeout(() => t.classList.remove('show'), 2200);
}

/* ---------- Tienda ---------- */
function mountStore() {
  const grid = document.querySelector('#store-grid');
  if (!grid) return;
  const opts = [{ n: 1, label: '1 barra', price: 12000 }, { n: 2, label: '2 barras', price: 20000 }];
  let pick = 1;

  grid.innerHTML = `
    <article class="product reveal">
      <div class="product__stage tilt-card">
        <div class="product__glow"></div>
        <div class="product__bar" data-bar></div>
      </div>
      <div class="product__info">
        <span class="card__tag">Shampoo sólido detox</span>
        <h3>${PRODUCT.name}</h3>
        <p class="card__meta">${PRODUCT.weight} · Borra de café y menta · Cabello graso o con caspa</p>
        <p class="card__desc">${PRODUCT.desc}</p>
        <p class="usage"><b>Uso:</b> aprox. una vez a la semana, según qué tan graso sea tu cabello.</p>
        <div class="packs" role="radiogroup" aria-label="Cantidad">
          ${opts.map(o => `
            <button role="radio" aria-checked="${o.n === 1}" class="pack ${o.n === 1 ? 'is-on' : ''}" data-pack="${o.n}">
              <b>${o.label}</b><span>${CLP(o.price)}</span>
            </button>`).join('')}
        </div>
        <div class="card__buy">
          <span class="price" id="pack-price">${CLP(12000)}</span>
          <button class="btn magnetic" data-add>Agregar a la canasta</button>
        </div>
      </div>
    </article>`;

  grid.addEventListener('click', e => {
    const k = e.target.closest('[data-pack]');
    if (k) {
      pick = Number(k.dataset.pack);
      grid.querySelectorAll('.pack').forEach(b => { b.classList.toggle('is-on', b === k); b.setAttribute('aria-checked', b === k); });
      const pr = grid.querySelector('#pack-price');
      pr.classList.remove('flip'); void pr.offsetWidth; pr.classList.add('flip');
      pr.textContent = CLP(priceFor(pick));
    }
    if (e.target.closest('[data-add]')) {
      Cart.add(pick);
      toast(pick === 1 ? 'EcoBorra se agregó a tu canasta' : '2 barras EcoBorra se agregaron a tu canasta');
      flyToCart(grid.querySelector('.product__bar'));
    }
  });
}

/* Una barrita "vuela" hasta el ícono de la canasta */
function flyToCart(from) {
  const cart = document.querySelector('.cart-btn');
  const bump = () => { cart.classList.remove('bump'); void cart.offsetWidth; cart.classList.add('bump'); };
  if (REDUCED || !from || !cart) return bump();
  const a = from.getBoundingClientRect(), b = cart.getBoundingClientRect();
  const el = document.createElement('div');
  el.className = 'flyer';
  el.innerHTML = barSVG({ seed: 3, label: false });
  Object.assign(el.style, { left: a.left + a.width / 2 - 40 + 'px', top: a.top + a.height / 2 - 40 + 'px' });
  document.body.appendChild(el);
  const dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height / 2 - (a.top + a.height / 2);
  el.animate([
    { transform: 'translate(0,0) scale(1) rotate(0)', opacity: 1 },
    { transform: `translate(${dx * .5}px, ${dy * .5 - 120}px) scale(.7) rotate(200deg)`, opacity: 1, offset: .5 },
    { transform: `translate(${dx}px, ${dy}px) scale(.15) rotate(400deg)`, opacity: .4 },
  ], { duration: 900, easing: 'cubic-bezier(.5,0,.3,1)' }).onfinish = () => { el.remove(); bump(); };
}

/* ---------- Animaciones ---------- */
function splitHeadings() {
  document.querySelectorAll('[data-split]').forEach(h => {
    let i = 0;
    const wrap = node => {
      [...node.childNodes].forEach(n => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(w => {
            if (!w.trim()) { frag.append(w); return; }
            const s = document.createElement('span');
            s.className = 'w';
            s.innerHTML = `<span style="--i:${i++}">${w}</span>`;
            frag.append(s);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1) wrap(n);
      });
    };
    wrap(h);
    h.classList.add('split');
  });
}

function wordsOnScroll() {
  const p = document.querySelector('[data-words]');
  if (!p) return null;
  p.innerHTML = p.textContent.trim().split(/\s+/).map(w => `<span>${w}</span>`).join(' ');
  const spans = [...p.children];
  return () => {
    const r = p.getBoundingClientRect();
    const prog = Math.min(1, Math.max(0, (innerHeight * .85 - r.top) / (r.height + innerHeight * .35)));
    const lit = Math.round(prog * spans.length);
    spans.forEach((s, i) => s.classList.toggle('lit', i < lit));
  };
}

function scrolly() {
  const sec = document.querySelector('.scrolly');
  if (!sec) return null;
  const bar = sec.querySelector('.scrolly__bar');
  const slides = [...sec.querySelectorAll('.slide')];
  const dots = [...sec.querySelectorAll('.dots i')];
  const bg = sec.querySelector('.scrolly__bg');
  const tones = ['#2f5c55', '#3d6b4f', '#4f7a55', '#6b5a3e'];
  let last = -1;
  return () => {
    const r = sec.getBoundingClientRect();
    const prog = Math.min(1, Math.max(0, -r.top / (r.height - innerHeight)));
    bar.style.transform = `rotate(${prog * 420}deg) scale(${0.85 + Math.sin(prog * Math.PI) * 0.25})`;
    const idx = Math.min(slides.length - 1, Math.floor(prog * slides.length));
    if (idx !== last) {
      slides.forEach((s, i) => s.classList.toggle('is-on', i === idx));
      dots.forEach((d, i) => d.classList.toggle('is-on', i === idx));
      bg.style.background = tones[idx];
      last = idx;
    }
  };
}

function heroTilt() {
  const vis = document.querySelector('.hero__visual');
  if (!vis || REDUCED) return;
  const tilt = vis.querySelector('.tilt');
  window.addEventListener('pointermove', e => {
    const x = e.clientX / innerWidth - .5, y = e.clientY / innerHeight - .5;
    tilt.style.transform = `rotateY(${x * 22}deg) rotateX(${-y * 18}deg)`;
    vis.style.setProperty('--mx', x);
    vis.style.setProperty('--my', y);
  }, { passive: true });
}

function cardTilt() {
  if (REDUCED) return;
  document.querySelectorAll('.tilt-card, .float-card').forEach(c => {
    c.addEventListener('pointermove', e => {
      const r = c.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      c.style.transform = `perspective(900px) rotateY(${x * 8}deg) rotateX(${-y * 8}deg)`;
    });
    c.addEventListener('pointerleave', () => { c.style.transform = ''; });
  });
}

function magnetic() {
  if (REDUCED || matchMedia('(hover: none)').matches) return;
  document.querySelectorAll('.magnetic').forEach(b => {
    b.addEventListener('pointermove', e => {
      const r = b.getBoundingClientRect();
      b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .25}px, ${(e.clientY - r.top - r.height / 2) * .35}px)`;
    });
    b.addEventListener('pointerleave', () => { b.style.transform = ''; });
  });
}

/* Partículas de borra que flotan en el hero */
function grounds() {
  const cv = document.querySelector('.grounds');
  if (!cv || REDUCED) return;
  const ctx = cv.getContext('2d');
  let W, H, dots;
  const resize = () => {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    W = cv.clientWidth; H = cv.clientHeight;
    cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    dots = Array.from({ length: Math.round(W / 22) }, () => ({
      x: Math.random() * W, y: Math.random() * H, r: .8 + Math.random() * 2.4,
      vy: .15 + Math.random() * .45, vx: (Math.random() - .5) * .2, a: .15 + Math.random() * .35,
    }));
  };
  const ro = new ResizeObserver(resize); ro.observe(cv);
  let on = true;
  new IntersectionObserver(([en]) => { on = en.isIntersecting; if (on) requestAnimationFrame(tick); }).observe(cv);
  function tick() {
    if (!on) return;
    ctx.clearRect(0, 0, W, H);
    dots.forEach(d => {
      d.y -= d.vy; d.x += d.vx + Math.sin(d.y / 60) * .15;
      if (d.y < -5) { d.y = H + 5; d.x = Math.random() * W; }
      ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(90,52,29,${d.a})`; ctx.fill();
    });
    requestAnimationFrame(tick);
  }
}

function mountMotion() {
  splitHeadings();
  const io = new IntersectionObserver(entries => {
    entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
  }, { threshold: 0.15 });
  document.querySelectorAll('.reveal, .split').forEach(el => io.observe(el));

  const onScroll = [wordsOnScroll(), scrolly()].filter(Boolean);
  const nav = document.querySelector('.nav');
  const hero = document.querySelector('.hero__visual');
  let ticking = false;
  const run = () => {
    ticking = false;
    onScroll.forEach(f => f());
    nav.classList.toggle('nav--solid', scrollY > 30);
    if (hero) hero.style.setProperty('--py', Math.min(scrollY, 800));
  };
  window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(run); } }, { passive: true });
  window.addEventListener('resize', run);
  run();

  heroTilt(); cardTilt(); magnetic(); grounds();
}

document.addEventListener('DOMContentLoaded', () => {
  mountStore();
  document.querySelectorAll('[data-bar]').forEach((el, i) => { el.innerHTML = barSVG({ seed: 5 + i }); });
  renderCartUI();
  if (document.querySelector('.hero, .store')) mountMotion();
  else {
    const nav = document.querySelector('.nav');
    if (nav) nav.classList.add('nav--solid');
  }
});
window.addEventListener('storage', renderCartUI);
}
