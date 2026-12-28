"use strict";

document.addEventListener("DOMContentLoaded", () => {
  const $ = (s, p = document) => p.querySelector(s);
  const $$ = (s, p = document) => [...p.querySelectorAll(s)];
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.documentElement.classList.add("js");

  /* Thème clair / sombre */
  const themeToggle = $("#theme-toggle");
  function applyTheme(theme) {
    const light = theme === "light";
    document.body.classList.toggle("light-mode", light);
    const action = light ? "Mode sombre" : "Mode clair";
    if (themeToggle) {
      $(".theme-icon", themeToggle).textContent = light ? "☾" : "☼";
      $(".theme-label", themeToggle).textContent = action;
      themeToggle.setAttribute("aria-label", "Activer le " + action.toLowerCase());
    }
    const meta = $('meta[name="theme-color"]');
    if (meta) meta.content = light ? "#f4f7fb" : "#08111f";
  }
  let theme = "dark";
  try { theme = localStorage.getItem("portfolio-theme") || theme; } catch {}
  applyTheme(theme);
  themeToggle?.addEventListener("click", () => {
    theme = document.body.classList.contains("light-mode") ? "dark" : "light";
    applyTheme(theme);
    try { localStorage.setItem("portfolio-theme", theme); } catch {}
  });

  /* Menu mobile */
  const menuButton = $("#menu-toggle");
  const nav = $("#primary-nav");
  function setMenu(open) {
    if (!menuButton || !nav) return;
    nav.classList.toggle("open", open);
    menuButton.setAttribute("aria-expanded", String(open));
    menuButton.setAttribute("aria-label", open ? "Fermer le menu" : "Ouvrir le menu");
  }
  menuButton?.addEventListener("click", () => setMenu(!nav.classList.contains("open")));
  nav?.addEventListener("click", e => { if (e.target.closest("a")) setMenu(false); });
  document.addEventListener("keydown", e => { if (e.key === "Escape") setMenu(false); });
  window.addEventListener("resize", () => { if (window.innerWidth > 850) setMenu(false); });

  /* Filtres : un projet peut avoir plusieurs catégories, séparées par des espaces */
  const filters = $$(".filter-btn");
  filters.forEach(button => button.addEventListener("click", () => {
    const category = button.dataset.filter;
    filters.forEach(b => {
      b.classList.toggle("active", b === button);
      b.setAttribute("aria-pressed", String(b === button));
    });
    $$(".project-card").forEach(card => {
      const list = (card.dataset.category || "").split(/\s+/);
      card.hidden = category !== "all" && !list.includes(category);
      card.classList.add("is-visible");
    });
  }));

  /* Texte animé : les phrases se modifient dans l'attribut data-phrases du HTML */
  const typing = $("#typing-text");
  const phrases = (typing?.dataset.phrases || "").split("|").filter(Boolean);
  if (typing && phrases.length && !reducedMotion) {
    let p = 0, c = 0, deleting = false;
    (function type() {
      c += deleting ? -1 : 1;
      typing.textContent = phrases[p].slice(0, c);
      let delay = deleting ? 30 : 55;
      if (!deleting && c >= phrases[p].length) { deleting = true; delay = 1600; }
      else if (deleting && c <= 0) { deleting = false; p = (p + 1) % phrases.length; delay = 400; }
      setTimeout(type, delay);
    })();
  }

  /* Images manquantes */
  $$(".project-card img").forEach(img => {
    const fail = () => {
      const box = document.createElement("div");
      box.className = "media-placeholder";
      box.textContent = "Illustration à venir";
      img.replaceWith(box);
    };
    if (img.complete && !img.naturalWidth) fail();
    else img.addEventListener("error", fail);
  });

  /* Agrandissement des images */
  const dialog = document.createElement("dialog");
  dialog.className = "lightbox";
  dialog.innerHTML = '<button type="button" aria-label="Fermer">✕</button><img alt=""><p></p>';
  document.body.append(dialog);
  dialog.addEventListener("click", e => {
    if (e.target === dialog || e.target.closest("button")) dialog.close();
  });
  $$(".project-card img").forEach(img => {
    img.tabIndex = 0;
    img.setAttribute("role", "button");
    const open = () => {
      $("img", dialog).src = img.src;
      $("img", dialog).alt = img.alt;
      $("p", dialog).textContent = img.alt;
      dialog.showModal();
    };
    img.addEventListener("click", open);
    img.addEventListener("keydown", e => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(); }
    });
  });

  /* Apparition des blocs */
  const reveals = $$(".reveal");
  if (reducedMotion || !("IntersectionObserver" in window)) {
    reveals.forEach(el => el.classList.add("is-visible"));
  } else {
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-visible");
      observer.unobserve(entry.target);
    }), { threshold: 0.05 });
    reveals.forEach(el => observer.observe(el));
  }

  /* Progression et retour en haut */
  const progress = $("#scroll-progress");
  const backToTop = $("#back-to-top");
  function onScroll() {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    if (progress) progress.style.width = (max > 0 ? (window.scrollY / max) * 100 : 0) + "%";
    backToTop?.classList.toggle("visible", window.scrollY > 400);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  backToTop?.addEventListener("click", () =>
    window.scrollTo({ top: 0, behavior: reducedMotion ? "auto" : "smooth" }));

  const year = $("#current-year");
  if (year) year.textContent = new Date().getFullYear();
});
