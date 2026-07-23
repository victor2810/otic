// =============================================================
// LUMEN ÓTICA — interações
// =============================================================
(function () {
  "use strict";

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* -----------------------------------------------------------
     1. Lente interativa (assinatura visual do hero)
     Arrastar o botão circular ajusta o raio da área "em foco"
     sobre a camada desfocada, simulando uma lente corretiva.
  ----------------------------------------------------------- */
  function initLensDemo() {
    const demo = document.getElementById("lensDemo");
    const knob = document.getElementById("lensKnob");
    const sharpLayer = document.getElementById("lensSharp");
    if (!demo || !knob || !sharpLayer) return;

    let dragging = false;

    function setFocusFromClientXY(clientX, clientY) {
      const rect = demo.getBoundingClientRect();
      let x = clientX - rect.left;
      let y = clientY - rect.top;
      x = Math.max(0, Math.min(rect.width, x));
      y = Math.max(0, Math.min(rect.height, y));

      knob.style.left = x + "px";
      knob.style.top = y + "px";
      knob.style.transform = "translate(-50%,-50%)";

      const radius = Math.max(rect.width, rect.height) * 0.32;
      sharpLayer.style.clipPath = `circle(${radius}px at ${x}px ${y}px)`;

      const pct = Math.round((x / rect.width) * 100);
      knob.setAttribute("aria-valuenow", String(pct));
    }

    function onPointerDown(e) {
      dragging = true;
      demo.setPointerCapture && e.pointerId != null && demo.setPointerCapture(e.pointerId);
      const point = e.touches ? e.touches[0] : e;
      setFocusFromClientXY(point.clientX, point.clientY);
    }
    function onPointerMove(e) {
      if (!dragging) return;
      const point = e.touches ? e.touches[0] : e;
      setFocusFromClientXY(point.clientX, point.clientY);
      e.preventDefault();
    }
    function onPointerUp() { dragging = false; }

    demo.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove, { passive: false });
    window.addEventListener("pointerup", onPointerUp);
    demo.addEventListener("touchstart", onPointerDown, { passive: true });
    window.addEventListener("touchmove", onPointerMove, { passive: false });
    window.addEventListener("touchend", onPointerUp);

    // Acessibilidade via teclado: setas movem o foco horizontalmente
    knob.addEventListener("keydown", (e) => {
      const rect = demo.getBoundingClientRect();
      const current = parseFloat(knob.style.left) || rect.width / 2;
      let next = current;
      if (e.key === "ArrowRight") next += 24;
      else if (e.key === "ArrowLeft") next -= 24;
      else return;
      e.preventDefault();
      setFocusFromClientXY(rect.left + next, rect.top + rect.height / 2);
    });

    // Estado inicial: foco levemente à esquerda de centro
    const rect = demo.getBoundingClientRect();
    setFocusFromClientXY(rect.left + rect.width * 0.42, rect.top + rect.height * 0.5);

    // Pequena animação de sedução na carga (a menos que reduced motion)
    if (!prefersReducedMotion) {
      let t = 0;
      const sway = setInterval(() => {
        t += 1;
        const rect2 = demo.getBoundingClientRect();
        const x = rect2.width * (0.42 + 0.06 * Math.sin(t / 6));
        setFocusFromClientXY(rect2.left + x, rect2.top + rect2.height * 0.5);
        if (t > 40) clearInterval(sway);
      }, 40);
      demo.addEventListener("pointerdown", () => clearInterval(sway), { once: true });
    }
  }

  /* -----------------------------------------------------------
     2. Catálogo de produtos (renderizado via dados locais)
  ----------------------------------------------------------- */
  const PRODUCTS = [
    { name: "Modelo Aurora",  tag: "Redonda",     price: "R$ 349,00", shape: "round" },
    { name: "Modelo Cascade", tag: "Geométrica",  price: "R$ 389,00", shape: "square" },
    { name: "Modelo Ipê",     tag: "Gatinho",     price: "R$ 419,00", shape: "cat" },
    { name: "Modelo Trilha",  tag: "Esportiva",   price: "R$ 379,00", shape: "sport" },
    { name: "Modelo Noronha", tag: "Sol · Redonda", price: "R$ 459,00", shape: "round" },
    { name: "Modelo Bruma",   tag: "Sol · Geométrica", price: "R$ 469,00", shape: "square" },
  ];

  const SHAPE_SVG = {
    round: `<svg viewBox="0 0 120 60" width="72" height="36"><circle cx="32" cy="30" r="20" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="88" cy="30" r="20" fill="none" stroke="currentColor" stroke-width="3"/><line x1="52" y1="30" x2="68" y2="30" stroke="currentColor" stroke-width="3"/></svg>`,
    square: `<svg viewBox="0 0 120 60" width="72" height="36"><rect x="12" y="12" width="40" height="36" rx="3" fill="none" stroke="currentColor" stroke-width="3"/><rect x="68" y="12" width="40" height="36" rx="3" fill="none" stroke="currentColor" stroke-width="3"/><line x1="52" y1="28" x2="68" y2="28" stroke="currentColor" stroke-width="3"/></svg>`,
    cat: `<svg viewBox="0 0 120 60" width="72" height="36"><path d="M10 34c0-14 12-22 24-16 8 4 8 16 0 18-10 2-24-2-24-2Z" fill="none" stroke="currentColor" stroke-width="3"/><path d="M110 34c0-14-12-22-24-16-8 4-8 16 0 18 10 2 24-2 24-2Z" fill="none" stroke="currentColor" stroke-width="3"/><line x1="52" y1="26" x2="68" y2="26" stroke="currentColor" stroke-width="3"/></svg>`,
    sport: `<svg viewBox="0 0 120 60" width="72" height="36"><path d="M8 30c6-14 20-18 26-8 4 6 16 6 20 0 6-10 20-6 26 8" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="32" cy="30" r="16" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="88" cy="30" r="16" fill="none" stroke="currentColor" stroke-width="3"/></svg>`,
  };

  function renderProducts() {
    const grid = document.getElementById("productGrid");
    if (!grid) return;
    grid.innerHTML = PRODUCTS.map((p, i) => `
      <article class="product-card reveal" style="--delay:${i * 70}ms">
        <div class="product-thumb">${SHAPE_SVG[p.shape]}</div>
        <div class="product-body">
          <span class="product-tag">${p.tag}</span>
          <h3>${p.name}</h3>
          <span class="product-price">${p.price}</span>
          <button class="btn btn-ghost btn-small product-add" type="button" data-name="${p.name}">Adicionar à sacola</button>
        </div>
      </article>
    `).join("");

    grid.querySelectorAll(".product-add").forEach((btn) => {
      btn.addEventListener("click", () => {
        incrementCart();
        showToast(`${btn.dataset.name} adicionado à sacola.`);
      });
    });

    // novos elementos .reveal precisam ser observados
    observeReveals();
  }

  /* -----------------------------------------------------------
     3. Carrinho (contador de demonstração)
  ----------------------------------------------------------- */
  let cartCount = 0;
  function incrementCart() {
    cartCount += 1;
    const el = document.getElementById("cartCount");
    if (el) el.textContent = String(cartCount);
  }
  function initCartButton() {
    const cartBtn = document.getElementById("cartBtn");
    if (!cartBtn) return;
    cartBtn.addEventListener("click", () => {
      showToast(cartCount === 0
        ? "Sua sacola está vazia — explore a coleção."
        : `Você tem ${cartCount} item(ns) na sacola.`);
    });
  }

  /* -----------------------------------------------------------
     4. Toast simples
  ----------------------------------------------------------- */
  let toastTimer = null;
  function showToast(message) {
    const toast = document.getElementById("toast");
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 2600);
  }

  /* -----------------------------------------------------------
     5. Menu mobile
  ----------------------------------------------------------- */
  function initMobileNav() {
    const toggle = document.getElementById("navToggle");
    const nav = document.getElementById("mainNav");
    if (!toggle || !nav) return;
    toggle.addEventListener("click", () => {
      const isOpen = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", String(isOpen));
    });
    nav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        nav.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  /* -----------------------------------------------------------
     6. Revelar ao rolar a página (IntersectionObserver)
  ----------------------------------------------------------- */
  let revealObserver = null;
  function observeReveals() {
    if (prefersReducedMotion) return;
    if (!revealObserver) {
      revealObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in-view");
            revealObserver.unobserve(entry.target);
          }
        });
      }, { threshold: 0.15 });
    }
    document.querySelectorAll(".reveal:not(.in-view)").forEach((el) => revealObserver.observe(el));
  }

  function observeSpecRows() {
    const rows = document.querySelectorAll(".spec-row");
    if (!rows.length) return;
    const obs = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("in-view");
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.4 });
    rows.forEach((row) => obs.observe(row));
  }

  /* -----------------------------------------------------------
     7. Newsletter (demonstração local, sem backend)
  ----------------------------------------------------------- */
  function initNewsletter() {
    const form = document.getElementById("newsletterForm");
    const status = document.getElementById("newsletterStatus");
    if (!form) return;
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const email = document.getElementById("newsletterEmail").value;
      if (status) status.textContent = `Prontinho — vamos avisar ${email} sobre as novidades.`;
      form.reset();
    });
  }

  /* -----------------------------------------------------------
     Inicialização
  ----------------------------------------------------------- */
  document.addEventListener("DOMContentLoaded", () => {
    initLensDemo();
    renderProducts();
    initCartButton();
    initMobileNav();
    initNewsletter();
    observeReveals();
    observeSpecRows();

    if (prefersReducedMotion) {
      document.querySelectorAll(".reveal").forEach((el) => el.classList.add("in-view"));
      document.querySelectorAll(".spec-row").forEach((el) => el.classList.add("in-view"));
    }
  });
})();
