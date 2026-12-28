
"use strict";

document.addEventListener("DOMContentLoaded", () => {

    /* =========================================
       1. CONFIGURATION GÉNÉRALE
    ========================================= */

    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    const $ = (selector, parent = document) =>
        parent.querySelector(selector);

    const $$ = (selector, parent = document) =>
        [...parent.querySelectorAll(selector)];


    /* =========================================
       2. MODE SOMBRE / MODE CLAIR
    ========================================= */

    const themeToggle = $("#theme-toggle");
    const body = document.body;

    function applyTheme(theme) {

        const isLight = theme === "light";

        body.classList.toggle("light-mode", isLight);

        if (themeToggle) {
            themeToggle.textContent = isLight ? "☾" : "☀";

            themeToggle.setAttribute(
                "aria-label",
                isLight
                    ? "Passer au mode sombre"
                    : "Passer au mode clair"
            );

            themeToggle.setAttribute(
                "aria-pressed",
                String(isLight)
            );
        }

        const themeColor = $("meta[name='theme-color']");

        if (themeColor) {
            themeColor.content = isLight ? "#f4f7fb" : "#070d19";
        }

    }

    let savedTheme = "dark";

    try {
        const storedTheme = localStorage.getItem("portfolio-theme");

        if (storedTheme === "light" || storedTheme === "dark") {
            savedTheme = storedTheme;
        }
    } catch (error) {
        console.warn("Stockage du thème indisponible.");
    }

    applyTheme(savedTheme);

    themeToggle?.addEventListener("click", () => {

        const newTheme = body.classList.contains("light-mode")
            ? "dark"
            : "light";

        applyTheme(newTheme);

        try {
            localStorage.setItem("portfolio-theme", newTheme);
        } catch (error) {
            console.warn("Impossible de sauvegarder le thème.");
        }

    });


    /* =========================================
       3. MENU MOBILE
    ========================================= */

    const mobileMenuButton = $("#mobile-menu-btn");
    const mobileMenu = $("#mobile-menu");

    function closeMobileMenu() {

        if (!mobileMenu || !mobileMenuButton) return;

        mobileMenu.classList.add("hidden");

        mobileMenuButton.textContent = "☰";
        mobileMenuButton.setAttribute("aria-expanded", "false");
        mobileMenuButton.setAttribute(
            "aria-label",
            "Ouvrir le menu"
        );

    }

    mobileMenuButton?.addEventListener("click", () => {

        if (!mobileMenu) return;

        const isOpening = mobileMenu.classList.contains("hidden");

        mobileMenu.classList.toggle("hidden");

        mobileMenuButton.textContent = isOpening ? "✕" : "☰";

        mobileMenuButton.setAttribute(
            "aria-expanded",
            String(isOpening)
        );

        mobileMenuButton.setAttribute(
            "aria-label",
            isOpening ? "Fermer le menu" : "Ouvrir le menu"
        );

    });

    $$(".mobile-link").forEach(link => {
        link.addEventListener("click", closeMobileMenu);
    });

    // Fermer le menu lors du passage à la version ordinateur.
    window.addEventListener("resize", () => {
        if (window.innerWidth > 768) {
            closeMobileMenu();
        }
    });


    /* =========================================
       4. FILTRAGE DES PROJETS
    ========================================= */

    const filterButtons = $$(".filter-btn");
    const projectCards = $$(".project-card");

    filterButtons.forEach(button => {

        button.addEventListener("click", () => {

            const category = button.dataset.filter || "all";

            filterButtons.forEach(btn => {
                btn.classList.remove("active");
                btn.setAttribute("aria-pressed", "false");
            });

            button.classList.add("active");
            button.setAttribute("aria-pressed", "true");

            projectCards.forEach(card => {

                const categories = (
                    card.dataset.category || ""
                ).split(/\s+/);

                const shouldShow =
                    category === "all" ||
                    categories.includes(category);

                card.hidden = !shouldShow;

            });

        });

    });


    /* =========================================
       5. ANIMATION DU TEXTE D'ACCUEIL
    ========================================= */

    const typingElement = $("#typing-text");

    const phrases = [
        "Conception de PCB sous Altium Designer",
        "Simulation sous LTspice et MATLAB",
        "Modélisation 3D sous SolidWorks",
        "Instrumentation avec LabVIEW",
        "Systèmes embarqués et IoT",
        "Automatisation et réseaux industriels"
    ];

    if (typingElement) {

        if (reducedMotion) {

            typingElement.textContent = phrases[0];

        } else {

            let phraseIndex = 0;
            let charIndex = 0;
            let deleting = false;
            let typingTimer;

            function typeEffect() {

                if (document.hidden) return;

                const currentPhrase = phrases[phraseIndex];

                typingElement.textContent =
                    currentPhrase.substring(0, charIndex);

                if (!deleting) {

                    charIndex++;

                    if (charIndex > currentPhrase.length) {

                        deleting = true;

                        typingTimer = setTimeout(typeEffect, 1600);
                        return;

                    }

                } else {

                    charIndex--;

                    if (charIndex < 0) {

                        charIndex = 0;
                        deleting = false;

                        phraseIndex =
                            (phraseIndex + 1) % phrases.length;

                        typingTimer = setTimeout(typeEffect, 400);
                        return;

                    }

                }

                typingTimer = setTimeout(
                    typeEffect,
                    deleting ? 30 : 55
                );

            }

            typeEffect();

            document.addEventListener("visibilitychange", () => {

                clearTimeout(typingTimer);

                if (!document.hidden) {
                    typeEffect();
                }

            });

        }

    }


    /* =========================================
       6. GESTION DES IMAGES
    ========================================= */

    $$(".project-image img").forEach(image => {

        const container = image.closest(".project-image");

        function showImagePlaceholder() {

            if (!container) return;

            image.style.display = "none";

            container.classList.add("project-placeholder");

            // Ne pas créer deux placeholders.
            if ($(".placeholder-content", container)) return;

            const placeholder = document.createElement("div");
            placeholder.className = "placeholder-content";

            const title = document.createElement("span");
            title.textContent = "Illustration à ajouter";

            const description = document.createElement("small");
            description.textContent = "Capture du projet prochainement";

            placeholder.append(title, description);
            container.appendChild(placeholder);

        }

        image.addEventListener("error", showImagePlaceholder);

        if (image.complete && image.naturalWidth === 0) {
            showImagePlaceholder();
        }

    });


    /* =========================================
       7. ZOOM DES IMAGES
    ========================================= */

    const modal = $("#image-modal");
    const modalImg = $("#modal-img");
    const modalCaption = $("#modal-caption");
    const modalClose = $("#modal-close");

    let previousFocus = null;

    function openModal(image) {

        if (!modal || !modalImg) return;

        previousFocus = image;

        modalImg.src = image.currentSrc || image.src;
        modalImg.alt = image.alt || "Image du projet";

        if (modalCaption) {
            modalCaption.textContent =
                image.alt || "Détail du projet";
        }

        modal.classList.remove("hidden");
        modal.setAttribute("aria-hidden", "false");

        document.body.style.overflow = "hidden";

        modalClose?.focus();

    }

    function closeModal() {

        if (!modal) return;

        modal.classList.add("hidden");
        modal.setAttribute("aria-hidden", "true");

        document.body.style.overflow = "";

        if (modalImg) {
            modalImg.removeAttribute("src");
        }

        previousFocus?.focus();
        previousFocus = null;

    }

    $$(".zoomable-img").forEach(image => {

        image.setAttribute("tabindex", "0");
        image.setAttribute("role", "button");
        image.setAttribute(
            "aria-label",
            "Agrandir : " + (image.alt || "image du projet")
        );

        image.addEventListener("click", () => {

            if (image.naturalWidth > 0) {
                openModal(image);
            }

        });

        image.addEventListener("keydown", event => {

            if (event.key === "Enter" || event.key === " ") {

                event.preventDefault();

                if (image.naturalWidth > 0) {
                    openModal(image);
                }

            }

        });

    });

    modalClose?.addEventListener("click", closeModal);

    modal?.addEventListener("click", event => {

        if (event.target === modal) {
            closeModal();
        }

    });

    document.addEventListener("keydown", event => {

        if (
            event.key === "Escape" &&
            modal &&
            !modal.classList.contains("hidden")
        ) {
            closeModal();
        }

    });


    /* =========================================
       8. ANIMATION DES SECTIONS
    ========================================= */

    const revealElements = $$(".reveal");

    if (
        reducedMotion ||
        !("IntersectionObserver" in window)
    ) {

        revealElements.forEach(element => {
            element.classList.add("active");
        });

    } else {

        const revealObserver = new IntersectionObserver(
            entries => {

                entries.forEach(entry => {

                    if (entry.isIntersecting) {

                        entry.target.classList.add("active");

                        revealObserver.unobserve(entry.target);

                    }

                });

            },
            {
                threshold: 0.10,
                rootMargin: "0px 0px -40px 0px"
            }
        );

        revealElements.forEach(element => {
            revealObserver.observe(element);
        });

    }


    /* =========================================
       9. BARRE DE PROGRESSION
    ========================================= */

    const progressBar = $("#scroll-progress");
    const backToTop = $("#back-to-top");

    let scrollScheduled = false;

    function updateScroll() {

        const scrollTop = window.scrollY;

        const scrollHeight =
            document.documentElement.scrollHeight -
            window.innerHeight;

        const percentage = scrollHeight > 0
            ? (scrollTop / scrollHeight) * 100
            : 0;

        if (progressBar) {
            progressBar.style.width = percentage + "%";
        }

        backToTop?.classList.toggle(
            "is-hidden",
            scrollTop < 400
        );

        scrollScheduled = false;

    }

    window.addEventListener("scroll", () => {

        if (!scrollScheduled) {

            window.requestAnimationFrame(updateScroll);

            scrollScheduled = true;

        }

    }, { passive: true });

    updateScroll();


    /* =========================================
       10. RETOUR EN HAUT
    ========================================= */

    backToTop?.addEventListener("click", () => {

        window.scrollTo({
            top: 0,
            behavior: reducedMotion ? "auto" : "smooth"
        });

    });


    /* =========================================
       11. ANNÉE AUTOMATIQUE
    ========================================= */

    const yearElement = $("#current-year");

    if (yearElement) {
        yearElement.textContent = new Date().getFullYear();
    }


    /* =========================================
       12. NAVIGATION ET ANCRES
    ========================================= */

    $$('a[href^="#"]').forEach(link => {

        link.addEventListener("click", event => {

            const targetId = link.getAttribute("href");

            if (!targetId || targetId === "#") return;

            const target = $(targetId);

            if (!target) return;

            event.preventDefault();

            target.scrollIntoView({
                behavior: reducedMotion ? "auto" : "smooth",
                block: "start"
            });

            // Mettre à jour l'adresse sans recharger la page.
            history.replaceState(null, "", targetId);

        });

    });


    /* =========================================
       13. LECTEURS VIDÉO
    ========================================= */

    $$("video").forEach(video => {

        video.setAttribute("playsinline", "");
        video.setAttribute("preload", "metadata");

        // Éviter le démarrage automatique avec le son.
        if (!video.hasAttribute("autoplay")) {
            video.pause();
        }

    });


    /* =========================================
       14. INITIALISATION
    ========================================= */

    closeMobileMenu();

    console.log(
        "Portfolio Steve Bouesseu : JavaScript chargé avec succès."
    );

});
