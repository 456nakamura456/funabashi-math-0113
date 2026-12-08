/* =========================================================
   船橋市数学部会 1月研修会 - main.js
   ========================================================= */
(function () {
  "use strict";

  const CFG = window.SITE_CONFIG || {};

  /* ---------- Icons ---------- */
  const ICON = {
    copy: '<svg class="ico-copy" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>',
    check: '<svg class="ico-check" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>',
    chevron: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>',
    up: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m18 15-6-6-6 6"/></svg>'
  };

  /* ---------- Shared header / footer ---------- */
  const PAGES = [
    { href: "index.html", label: "トップ", num: "01" },
    { href: "handson.html", label: "ハンズオン", num: "02" },
    { href: "gifts.html", label: "お土産", num: "03" },
    { href: "practice.html", label: "授業実践", num: "04" },
    { href: "planning.html", label: "単元・授業案", num: "05" }
  ];
  const current = (location.pathname.split("/").pop() || "index.html").toLowerCase();

  function renderHeader() {
    const el = document.getElementById("site-header");
    if (!el) return;
    el.className = "site-header";
    el.innerHTML = `
      <div class="container">
        <a class="brand" href="index.html" aria-label="トップページへ">
          <span class="brand__mark">∑</span>
          <span class="brand__text"><small>船橋市数学部会</small><span>1月研修会</span></span>
        </a>
        <button class="nav-toggle" id="nav-toggle" aria-label="メニューを開く" aria-expanded="false" aria-controls="global-nav"><span></span></button>
        <nav class="nav" id="global-nav" aria-label="メインメニュー">
          ${PAGES.map(p => `<a href="${p.href}" ${p.href === current ? 'aria-current="page"' : ""}><span class="nav__num">${p.num}</span>${p.label}</a>`).join("")}
        </nav>
      </div>`;
    const btn = document.getElementById("nav-toggle");
    btn.addEventListener("click", () => {
      const open = document.body.classList.toggle("nav-open");
      btn.setAttribute("aria-expanded", open);
      btn.setAttribute("aria-label", open ? "メニューを閉じる" : "メニューを開く");
    });
    el.querySelectorAll(".nav a").forEach(a => a.addEventListener("click", () => document.body.classList.remove("nav-open")));
  }

  function renderFooter() {
    const el = document.getElementById("site-footer");
    if (!el) return;
    el.className = "site-footer";
    el.innerHTML = `
      <div class="container">
        <div><strong>船橋市数学部会 1月研修会</strong><br><small>生成AIで広がる数学の授業づくり</small></div>
        <nav aria-label="フッターメニュー">${PAGES.map(p => `<a href="${p.href}">${p.label}</a>`).join("")}</nav>
      </div>`;
  }

  /* ---------- Toast ---------- */
  let toastEl, toastTimer;
  function toast(msg) {
    if (!toastEl) {
      toastEl = document.createElement("div");
      toastEl.className = "toast";
      toastEl.setAttribute("role", "status");
      toastEl.setAttribute("aria-live", "polite");
      document.body.appendChild(toastEl);
    }
    toastEl.innerHTML = `<span class="toast__check"><svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg></span>${msg}`;
    toastEl.classList.add("is-show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("is-show"), 2200);
  }

  /* ---------- Clipboard ---------- */
  async function copyText(text) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch (e) { /* fallback below */ }
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.cssText = "position:fixed;top:0;left:0;opacity:0;";
    document.body.appendChild(ta);
    ta.select();
    ta.setSelectionRange(0, text.length);
    let ok = false;
    try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
    document.body.removeChild(ta);
    return ok;
  }

  function copyButton(label) {
    return `<button type="button" class="btn-copy" data-copy>${ICON.copy}${ICON.check}<span>${label}</span></button>`;
  }

  /* ---------- Prompt cards ---------- */
  function escapeHTML(s) {
    return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }
  // [ ... ] と { ... } を「書き換える場所」としてハイライト
  function highlight(text) {
    return escapeHTML(text).replace(/(\[[^\[\]\n]{1,120}\]|\{[a-z_]+\})/g, '<mark class="ph">$1</mark>');
  }

  function buildPromptCards() {
    document.querySelectorAll(".prompt-card").forEach((card, idx) => {
      const src = card.querySelector('script[type="text/plain"]');
      if (!src) return;
      const raw = src.textContent.replace(/^\n+|\s+$/g, "");
      card._raw = raw;

      const lines = raw.split("\n").length;
      const collapsible = lines > 14;
      const hasPh = /\[[^\[\]\n]{1,120}\]|\{[a-z_]+\}/.test(raw);
      const id = card.id || `prompt-${idx + 1}`;

      // head copy button
      const head = card.querySelector(".prompt-card__head");
      if (head) head.insertAdjacentHTML("beforeend", copyButton("コピー"));

      const body = document.createElement("div");
      body.className = "prompt-body";
      body.dataset.collapsed = collapsible ? "true" : "false";
      body.innerHTML = `<pre class="prompt-text" id="${id}-text" tabindex="0">${highlight(raw)}</pre>${collapsible ? '<div class="prompt-fade"></div>' : ""}`;
      src.replaceWith(body);

      const actions = document.createElement("div");
      actions.className = "prompt-actions";
      actions.innerHTML = `
        <span class="prompt-actions__info">${hasPh ? '<span class="legend-ph"><mark class="ph">[ ]</mark> の部分を書き換えて使います</span>' : `全 ${raw.length.toLocaleString()} 文字`}</span>
        <span style="display:flex;gap:8px;flex-wrap:wrap;">
          ${collapsible ? `<button type="button" class="btn-expand" aria-expanded="false" aria-controls="${id}-text">${ICON.chevron}<span>全文を表示</span></button>` : ""}
          ${copyButton("プロンプトをコピー")}
        </span>`;
      body.after(actions);

      const exp = actions.querySelector(".btn-expand");
      if (exp) {
        exp.addEventListener("click", () => {
          const willOpen = body.dataset.collapsed === "true";
          body.dataset.collapsed = willOpen ? "false" : "true";
          exp.setAttribute("aria-expanded", willOpen);
          exp.querySelector("span").textContent = willOpen ? "折りたたむ" : "全文を表示";
          if (!willOpen) card.scrollIntoView({ behavior: "smooth", block: "start" });
        });
      }
    });

    document.addEventListener("click", async (e) => {
      const btn = e.target.closest("[data-copy]");
      if (!btn) return;
      const card = btn.closest(".prompt-card");
      const text = card ? card._raw : btn.dataset.copyText;
      if (!text) return;
      const ok = await copyText(text);
      if (ok) {
        const lbl = btn.querySelector("span");
        const prev = lbl.textContent;
        btn.classList.add("is-copied");
        lbl.textContent = "コピーしました";
        toast("コピーしました！Geminiに貼り付けてください");
        setTimeout(() => { btn.classList.remove("is-copied"); lbl.textContent = prev; }, 2000);
      } else {
        toast("コピーできませんでした。長押しで選択してください");
      }
    });
  }

  /* ---------- Config bindings ---------- */
  function bindConfig() {
    // href bindings: data-link="links.canvasGuide"
    document.querySelectorAll("[data-link]").forEach(a => {
      const url = a.dataset.link.split(".").reduce((o, k) => (o ? o[k] : undefined), CFG);
      if (url) {
        a.href = url;
        if (/^https?:/.test(url)) { a.target = "_blank"; a.rel = "noopener"; }
      } else {
        a.removeAttribute("href");
        a.classList.add("is-pending");
        a.setAttribute("aria-disabled", "true");
        a.insertAdjacentHTML("beforeend", '<span class="pending-badge">準備中</span>');
      }
    });

    const sp = CFG.speaker || {};
    document.querySelectorAll("[data-speaker]").forEach(el => {
      const v = sp[el.dataset.speaker];
      if (v) el.textContent = v;
    });
    const fb = document.getElementById("link-facebook");
    if (fb) setLink(fb, sp.facebook);
    const ml = document.getElementById("link-email");
    if (ml) {
      if (sp.email) {
        ml.href = "mailto:" + sp.email;
        const t = ml.querySelector("[data-email]");
        if (t) t.textContent = sp.email;
      } else setLink(ml, "");
    }

    const frame = document.getElementById("slide-frame");
    if (frame && CFG.slidesEmbedUrl) {
      frame.innerHTML = `<iframe src="${CFG.slidesEmbedUrl}" title="当日の講演スライド" allowfullscreen loading="lazy"></iframe>`;
    }
    const so = document.getElementById("link-slides");
    if (so) setLink(so, CFG.slidesOpenUrl || CFG.slidesEmbedUrl);
  }
  function setLink(a, url) {
    if (url) { a.href = url; a.target = "_blank"; a.rel = "noopener"; }
    else {
      a.removeAttribute("href"); a.classList.add("is-pending"); a.setAttribute("aria-disabled", "true");
      a.insertAdjacentHTML("beforeend", '<span class="pending-badge">準備中</span>');
    }
  }

  /* ---------- Hero floating symbols ---------- */
  function heroSymbols() {
    const wrap = document.querySelector(".hero__symbols");
    if (!wrap) return;
    const syms = ["x²", "√", "π", "∑", "∫", "y=ax+b", "△", "θ", "∞", "f(x)", "±", "sin"];
    const pos = [[6, 18], [16, 72], [30, 30], [44, 82], [58, 14], [70, 64], [82, 26], [90, 78], [76, 46], [22, 50], [52, 46], [94, 10]];
    wrap.innerHTML = syms.map((s, i) => {
      const [l, t] = pos[i];
      const size = 22 + ((i * 7) % 30);
      return `<span style="left:${l}%;top:${t}%;font-size:${size}px;animation-delay:${-i * 0.8}s">${s}</span>`;
    }).join("");
  }

  /* ---------- Reveal on scroll ---------- */
  function reveal() {
    const els = document.querySelectorAll(".reveal");
    if (!("IntersectionObserver" in window)) { els.forEach(e => e.classList.add("is-in")); return; }
    const io = new IntersectionObserver((entries) => {
      entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); } });
    }, { rootMargin: "0px 0px -8% 0px" });
    els.forEach(e => io.observe(e));
  }

  /* ---------- Back to top ---------- */
  function toTop() {
    const b = document.createElement("button");
    b.className = "to-top"; b.type = "button"; b.setAttribute("aria-label", "ページの先頭へ戻る");
    b.innerHTML = ICON.up;
    document.body.appendChild(b);
    b.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
    const onScroll = () => b.classList.toggle("is-visible", window.scrollY > 600);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  document.addEventListener("DOMContentLoaded", () => {
    renderHeader();
    renderFooter();
    heroSymbols();
    buildPromptCards();
    bindConfig();
    reveal();
    toTop();
  });
})();
