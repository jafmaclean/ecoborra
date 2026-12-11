/* =========================================================
   EcoBorra — catálogo, barras SVG y canasta (localStorage)
   ========================================================= */

const CLP = n => '$' + Math.round(n).toLocaleString('es-CL');

const PRODUCTS = {
  original: {
    id: 'original',
    name: 'EcoBorra Original',
    tag: 'El clásico',
    weight: '80 g',
    price: 12000,
    desc: 'La barra redonda que dio origen a todo. Borra de café reutilizada y menta para cabello graso o con caspa.',
    washes: '≈ 60 lavados',
    shapes: [{ id: 'round', label: 'Redonda' }],
  },
  grande: {
    id: 'grande',
    name: 'EcoBorra Grande',
    tag: 'Más barra, más lavados',
    weight: '120 g',
    price: 16000,
    desc: 'La misma fórmula detox en una barra rectangular más generosa. Ideal para compartir en casa o melenas largas.',
    washes: '≈ 90 lavados',
    shapes: [{ id: 'block', label: 'Bloque' }],
  },
  formas: {
    id: 'formas',
    name: 'EcoBorra Formas',
    tag: 'Edición de autor',
    weight: '70 g',
    price: 13500,
    desc: 'Barras moldeadas a mano en tres figuras. Perfectas para regalar, viajar o simplemente darte un gusto.',
    washes: '≈ 50 lavados',
    shapes: [
      { id: 'hex', label: 'Panal' },
      { id: 'heart', label: 'Corazón' },
      { id: 'leaf', label: 'Hoja' },
    ],
  },
};

/* Promo de feria (del PPT): Original 1 × $12.000 · 2 × $22.000 · 3 × $30.000 */
function originalPrice(qty) {
  const packs3 = Math.floor(qty / 3);
  const rest = qty % 3;
  return packs3 * 30000 + (rest === 2 ? 22000 : rest * 12000);
}

/* ---------- Generador de barras en SVG ---------- */
function seeded(seed) {
  let s = seed;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

const SHAPE_PATHS = {
  round: 'M100 30 a70 70 0 1 0 0.01 0 Z',
  block: 'M38 48 h124 a18 18 0 0 1 18 18 v68 a18 18 0 0 1 -18 18 h-124 a18 18 0 0 1 -18 -18 v-68 a18 18 0 0 1 18 -18 Z',
  hex: 'M100 28 L162 64 L162 136 L100 172 L38 136 L38 64 Z',
  heart: 'M100 168 C40 128 24 96 34 70 C44 42 82 38 100 66 C118 38 156 42 166 70 C176 96 160 128 100 168 Z',
  leaf: 'M100 24 C150 50 168 110 100 176 C32 110 50 50 100 24 Z',
};

function barSVG(shape = 'round', { seed = 7, label = true } = {}) {
  const rnd = seeded(seed * 97 + shape.length * 13);
  const path = SHAPE_PATHS[shape] || SHAPE_PATHS.round;
  const uid = shape + seed + Math.floor(rnd() * 1e6);
  let specks = '';
  for (let i = 0; i < 120; i++) {
    const x = 20 + rnd() * 160, y = 20 + rnd() * 160, r = 0.6 + rnd() * 2.2;
    const c = rnd() > 0.35 ? '#3d2415' : '#c99a6b';
    specks += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(1)}" fill="${c}" opacity="${(0.35 + rnd() * 0.5).toFixed(2)}"/>`;
  }
  const leafMark = shape === 'leaf'
    ? '<path d="M100 52 C102 90 102 130 100 160" stroke="#6b4329" stroke-width="2" fill="none" opacity=".5"/>'
    : '';
  const text = label && shape !== 'leaf' && shape !== 'heart'
    ? `<text x="100" y="${shape === 'block' ? 106 : 104}" text-anchor="middle" font-family="Fraunces, Georgia, serif" font-size="${shape === 'block' ? 22 : shape === 'hex' ? 16 : 18}" font-style="italic" fill="#2b170c" opacity=".55">EcoBorra</text>`
    : '';
  return `
  <svg viewBox="0 0 200 215" class="bar-svg" aria-hidden="true">
    <defs>
      <radialGradient id="g${uid}" cx="38%" cy="32%" r="80%">
        <stop offset="0" stop-color="#b98458"/>
        <stop offset=".55" stop-color="#8a5634"/>
        <stop offset="1" stop-color="#5a341d"/>
      </radialGradient>
      <clipPath id="c${uid}"><path d="${path}"/></clipPath>
      <filter id="s${uid}" x="-30%" y="-30%" width="160%" height="170%">
        <feDropShadow dx="0" dy="14" stdDeviation="10" flood-color="#1d3a33" flood-opacity=".28"/>
      </filter>
    </defs>
    <g filter="url(#s${uid})">
      <path d="${path}" transform="translate(0 14)" fill="#4a2b17"/>
      <path d="${path}" transform="translate(0 7)" fill="#5e3720"/>
      <path d="${path}" fill="url(#g${uid})"/>
      <g clip-path="url(#c${uid})">${specks}${leafMark}</g>
      <path d="${path}" fill="none" stroke="#e8c39b" stroke-opacity=".35" stroke-width="2"/>
      ${text}
    </g>
  </svg>`;
}

/* ---------- Canasta ---------- */
const CART_KEY = 'ecoborra.cart.v1';
let memCart = [];
const Cart = {
  get() { try { return JSON.parse(localStorage.getItem(CART_KEY)) || []; } catch { return memCart.map(i => ({ ...i })); } },
  save(items) { memCart = items; try { localStorage.setItem(CART_KEY, JSON.stringify(items)); } catch {} renderCartUI(); },
  add(productId, shape, qty = 1) {
    const items = Cart.get();
    const key = productId + ':' + shape;
    const found = items.find(i => i.key === key);
    if (found) found.qty = Math.min(found.qty + qty, 20);
    else items.push({ key, productId, shape, qty });
    Cart.save(items);
  },
  setQty(key, qty) {
    let items = Cart.get();
    if (qty <= 0) items = items.filter(i => i.key !== key);
    else items.forEach(i => { if (i.key === key) i.qty = Math.min(qty, 20); });
    Cart.save(items);
  },
  count() { return Cart.get().reduce((a, i) => a + i.qty, 0); },
  totals() {
    const items = Cart.get();
    let regular = 0;
    let originalQty = 0;
    items.forEach(i => {
      regular += PRODUCTS[i.productId].price * i.qty;
      if (i.productId === 'original') originalQty += i.qty;
    });
    const discount = originalQty * 12000 - originalPrice(originalQty);
    const subtotal = regular - discount;
    const shipping = subtotal === 0 ? 0 : subtotal >= 30000 ? 0 : 3500;
    return { regular, discount, subtotal, shipping, total: subtotal + shipping };
  },
};

function shapeLabel(p, shapeId) {
  return (p.shapes.find(s => s.id === shapeId) || p.shapes[0]).label;
}

function lineHTML(item, big = false) {
  const p = PRODUCTS[item.productId];
  return `
  <li class="line ${big ? 'line--big' : ''}">
    <div class="line__img">${barSVG(item.shape, { seed: 3, label: false })}</div>
    <div class="line__info">
      <strong>${p.name}</strong>
      <span>${shapeLabel(p, item.shape)} · ${p.weight}</span>
      <div class="qty">
        <button aria-label="Quitar uno" data-qty="${item.key}" data-d="-1">−</button>
        <output>${item.qty}</output>
        <button aria-label="Agregar uno" data-qty="${item.key}" data-d="1">+</button>
      </div>
    </div>
    <div class="line__price">
      ${CLP(p.price * item.qty)}
      <button class="link-btn" data-remove="${item.key}">Eliminar</button>
    </div>
  </li>`;
}

function totalsHTML() {
  const t = Cart.totals();
  return `
    <div class="sum-row"><span>Subtotal</span><span>${CLP(t.regular)}</span></div>
    ${t.discount ? `<div class="sum-row sum-row--promo"><span>Promo feria Original</span><span>−${CLP(t.discount)}</span></div>` : ''}
    <div class="sum-row"><span>Envío</span><span>${t.shipping ? CLP(t.shipping) : 'Gratis'}</span></div>
    <div class="sum-row sum-row--total"><span>Total</span><span>${CLP(t.total)}</span></div>`;
}

function renderCartUI() {
  const count = Cart.count();
  document.querySelectorAll('[data-cart-count]').forEach(el => {
    el.textContent = count;
    el.hidden = count === 0;
  });

  const items = Cart.get();
  const drawerList = document.querySelector('#drawer-list');
  if (drawerList) {
    drawerList.innerHTML = items.length
      ? items.map(i => lineHTML(i)).join('')
      : '<li class="empty">Tu canasta está vacía.<br>Elige una barra y vuelve aquí.</li>';
    document.querySelector('#drawer-totals').innerHTML = items.length ? totalsHTML() : '';
    document.querySelector('#drawer-go').classList.toggle('is-disabled', !items.length);
  }

  const page = document.querySelector('#cart-page');
  if (page) {
    page.querySelector('#cart-lines').innerHTML = items.length
      ? items.map(i => lineHTML(i, true)).join('')
      : `<li class="empty empty--big">Tu canasta está vacía.<a class="btn" href="index.html#tienda">Ir a la tienda</a></li>`;
    page.querySelector('#cart-totals').innerHTML = totalsHTML();
    const t = Cart.totals();
    const left = 30000 - t.subtotal;
    page.querySelector('#ship-note').textContent = items.length
      ? (left > 0 ? `Te faltan ${CLP(left)} para envío gratis.` : '¡Tienes envío gratis!')
      : '';
    page.querySelector('#ship-bar').style.width = Math.min(100, (t.subtotal / 30000) * 100) + '%';
  }
}

document.addEventListener('click', e => {
  const q = e.target.closest('[data-qty]');
  if (q) {
    const item = Cart.get().find(i => i.key === q.dataset.qty);
    if (item) Cart.setQty(item.key, item.qty + Number(q.dataset.d));
  }
  const r = e.target.closest('[data-remove]');
  if (r) Cart.setQty(r.dataset.remove, 0);
});

/* ---------- Drawer ---------- */
function openDrawer() { document.body.classList.add('drawer-open'); }
function closeDrawer() { document.body.classList.remove('drawer-open'); }
document.addEventListener('click', e => {
  if (e.target.closest('[data-open-cart]')) { e.preventDefault(); openDrawer(); }
  if (e.target.closest('[data-close-cart]')) closeDrawer();
  if (e.target.closest('.nav__links a')) {
    document.body.classList.remove('menu-open');
    document.querySelector('.burger')?.setAttribute('aria-expanded', 'false');
  }
});
document.addEventListener('keydown', e => { if (e.key === 'Escape') { closeDrawer(); closeLock(); } });

/* ---------- Pago bloqueado ---------- */
function openLock() { document.body.classList.add('lock-open'); }
function closeLock() { document.body.classList.remove('lock-open'); }
document.addEventListener('click', e => {
  if (e.target.closest('[data-checkout]')) { e.preventDefault(); openLock(); }
  if (e.target.closest('[data-close-lock]')) closeLock();
});

/* ---------- Toast ---------- */
function toast(msg) {
  let t = document.querySelector('.toast');
  if (!t) { t = document.createElement('div'); t.className = 'toast'; document.body.appendChild(t); }
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(t._h);
  t._h = setTimeout(() => t.classList.remove('show'), 2200);
}

/* ---------- Tienda (index) ---------- */
function mountStore() {
  const grid = document.querySelector('#store-grid');
  if (!grid) return;

  grid.innerHTML = Object.values(PRODUCTS).map(p => `
    <article class="card reveal" data-product="${p.id}">
      <span class="card__tag">${p.tag}</span>
      <div class="card__stage">${barSVG(p.shapes[0].id, { seed: 11 })}</div>
      <h3>${p.name}</h3>
      <p class="card__meta">${p.weight} · ${p.washes}</p>
      <p class="card__desc">${p.desc}</p>
      ${p.shapes.length > 1 ? `
        <div class="shapes" role="radiogroup" aria-label="Figura">
          ${p.shapes.map((s, i) => `<button role="radio" aria-checked="${i === 0}" class="shape ${i === 0 ? 'is-on' : ''}" data-shape="${s.id}">${s.label}</button>`).join('')}
        </div>` : '<div class="shapes shapes--single"><span>Forma: ' + p.shapes[0].label + '</span></div>'}
      <div class="card__buy">
        <span class="price">${CLP(p.price)}</span>
        <button class="btn" data-add="${p.id}">+ Agregar</button>
      </div>
      <p class="card__promo">${p.id === 'original' ? 'Promo feria: 2 × $22.000 · 3 × $30.000' : p.id === 'grande' ? '50% más producto que la Original' : 'Elige tu figura favorita'}</p>
    </article>`).join('');

  grid.addEventListener('click', e => {
    const s = e.target.closest('[data-shape]');
    if (s) {
      const card = s.closest('.card');
      card.querySelectorAll('.shape').forEach(b => { b.classList.toggle('is-on', b === s); b.setAttribute('aria-checked', b === s); });
      const stage = card.querySelector('.card__stage');
      stage.classList.remove('pop'); void stage.offsetWidth;
      stage.innerHTML = barSVG(s.dataset.shape, { seed: 11 });
      stage.classList.add('pop');
    }
    const a = e.target.closest('[data-add]');
    if (a) {
      const card = a.closest('.card');
      const p = PRODUCTS[a.dataset.add];
      const shape = card.querySelector('.shape.is-on')?.dataset.shape || p.shapes[0].id;
      Cart.add(p.id, shape, 1);
      toast(`${p.name} (${shapeLabel(p, shape)}) se agregó a tu canasta`);
      document.querySelectorAll('.cart-btn').forEach(b => { b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump'); });
    }
  });

  // Barras decorativas del hero y secciones
  document.querySelectorAll('[data-bar]').forEach(el => {
    el.innerHTML = barSVG(el.dataset.bar, { seed: Number(el.dataset.seed || 5) });
  });
}

/* ---------- Animaciones de scroll ---------- */
function mountReveal() {
  const io = new IntersectionObserver(entries => {
    entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
  }, { threshold: 0.15 });
  document.querySelectorAll('.reveal').forEach(el => io.observe(el));

  const hero = document.querySelector('.hero__visual');
  if (hero) {
    window.addEventListener('scroll', () => {
      const y = Math.min(window.scrollY, 700);
      hero.style.setProperty('--py', y);
    }, { passive: true });
  }

  const nav = document.querySelector('.nav');
  window.addEventListener('scroll', () => nav.classList.toggle('nav--solid', window.scrollY > 30), { passive: true });
}

document.addEventListener('DOMContentLoaded', () => {
  mountStore();
  renderCartUI();
  mountReveal();
});
window.addEventListener('storage', renderCartUI);
