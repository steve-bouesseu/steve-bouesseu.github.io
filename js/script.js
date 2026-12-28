
"use strict";

/* =========================================
   STEVE BOUESSEU — PORTFOLIO
   JavaScript principal
========================================= */

document.addEventListener("DOMContentLoaded", () => {

    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    /* =====================================
       1. FILTRAGE DES PROJETS
    ===================================== */

    const filterButtons =
        document.querySelectorAll(".filter-btn");

    const projectCards =
        document.querySelectorAll(".project-card");

    function filterProjects(category, clickedButton) {

        filterButtons.forEach(button => {
            button.classList.remove("active");
            button.setAttribute("aria-pressed", "false");
        });

        clickedButton.classList.add("active");
        clickedButton.setAttribute("aria-pressed", "true");

        projectCards.forEach(card => {

            const categories = (
                card.dataset.category || ""
            ).split(/\s+/);

            card.hidden =
                category !== "all" &&
                !categories.includes(category);

        });
    }

    filterButtons.forEach(button => {

        button.addEventListener("click", () => {

            filterProjects(
                button.dataset.filter,
                button
            );

        });

    });


    /* =====================================
       2. ANIMATION MACHINE À ÉCRIRE
    ===================================== */

    const typingElement =
        document.getElementById("typing-text");

    const phrases = [
        "Conception de PCB sous Altium Designer",
        "Simulation sous LTspice & MATLAB/Simulink",
        "Modélisation 3D sous SolidWorks & AutoCAD",
        "Acquisition de données avec LabVIEW",
        "Conception de systèmes électroniques",
        "Développement de systèmes embarqués"
    ];

    if (typingElement) {

        if (reducedMotion) {

            typingElement.textContent = phrases[0];

        } else {

            let phraseIndex = 0;
            let charIndex = 0;
            let deleting = false;
            let timer = null;

            function typeEffect() {

                const currentPhrase =
                    phrases[phraseIndex];

                charIndex += deleting ? -1 : 1;

                typingElement.textContent =
                    currentPhrase.substring(0, charIndex);

                let delay = deleting ? 30 : 55;

                if (
                    !deleting &&
                    charIndex === currentPhrase.length
                ) {

                    deleting = true;
                    delay = 1800;

                } else if (
                    deleting &&
                    charIndex === 0
                ) {

                    deleting = false;

                    phraseIndex =
                        (phraseIndex + 1) % phrases.length;

                    delay = 400;

                }

                timer = window.setTimeout(typeEffect, delay);
            }

            function startTyping() {

                clearTimeout(timer);
                typeEffect();

            }

            function stopTyping() {

                clearTimeout(timer);

            }

            startTyping();

            document.addEventListener(
                "visibilitychange",
                () => {

                    if (document.hidden) {
                        stopTyping();
                    } else {
                        startTyping();
                    }

                }
            );

        }
    }


    /* =====================================
       3. MODE SOMBRE / MODE CLAIR
    ===================================== */

    const themeToggle =
        document.getElementById("theme-toggle");

    function updateThemeButton() {

        if (!themeToggle) return;

        const isLight =
            document.body.classList.contains("light-mode");

        themeToggle.textContent =
            isLight ? "☾" : "☀";

        themeToggle.setAttribute(
            "aria-label",
            isLight
                ? "Passer au mode sombre"
                : "Passer au mode clair"
        );

    }

    // Restaurer le thème choisi précédemment

    let savedTheme = null;

    try {
        savedTheme = localStorage.getItem("portfolio-theme");
    } catch (error) {
        savedTheme = null;
    }

    if (savedTheme === "light") {
        document.body.classList.add("light-mode");
    }

    updateThemeButton();

    themeToggle?.addEventListener("click", () => {

        document.body.classList.toggle("light-mode");

        const newTheme =
            document.body.classList.contains("light-mode")
                ? "light"
                : "dark";

        try {
            localStorage.setItem(
                "portfolio-theme",
                newTheme
            );
        } catch (error) {
            // Le thème reste fonctionnel sans stockage.
        }

        updateThemeButton();

    });


    /* =====================================
       4. MENU MOBILE
    ===================================== */

    const mobileMenuButton =
        document.getElementById("mobile-menu-btn");

    const mobileMenu =
        document.getElementById("mobile-menu");

    function closeMobileMenu() {

        mobileMenu?.classList.add("hidden");

        mobileMenuButton?.setAttribute(
            "aria-expanded",
            "false"
        );

        mobileMenuButton?.setAttribute(
            "aria-label",
            "Ouvrir le menu"
        );

        if (mobileMenuButton) {
            mobileMenuButton.textContent = "☰";
        }

    }

    mobileMenuButton?.addEventListener("click", () => {

        const isOpening =
            mobileMenu?.classList.contains("hidden");

        mobileMenu?.classList.toggle("hidden");

        mobileMenuButton.setAttribute(
            "aria-expanded",
            String(Boolean(isOpening))
        );

        mobileMenuButton.textContent =
            isOpening ? "✕" : "☰";

        mobileMenuButton.setAttribute(
            "aria-label",
            isOpening ? "Fermer le menu" : "Ouvrir le menu"
        );

    });

    document.querySelectorAll(".mobile-link").forEach(link => {

        link.addEventListener("click", closeMobileMenu);

    });


    /* =====================================
       5. GESTION DES IMAGES MANQUANTES
    ===================================== */

    document.querySelectorAll(".project-image img")
        .forEach(image => {

            function showPlaceholder() {

                image.style.display = "none";

                const container = image.parentElement;

                container.classList.add(
                    "project-placeholder"
                );

                let placeholder =
                    container.querySelector(".placeholder-content");

                if (!placeholder) {

                    placeholder = document.createElement("div");

                    placeholder.className =
                        "placeholder-content";

                    const title = document.createElement("span");

                    title.textContent =
                        "Illustration à ajouter";

                    const description =
                        document.createElement("small");

                    description.textContent =
                        "Capture du projet prochainement";

                    placeholder.append(title, description);

                    container.appendChild(placeholder);

                }

            }

            image.addEventListener(
                "error",
                showPlaceholder
            );

            // Gérer également les images déjà chargées ou en erreur.
            if (image.complete && image.naturalWidth === 0) {
                showPlaceholder();
            }

        });


    /* =====================================
       6. ZOOM DES IMAGES
    ===================================== */

    const modal =
        document.getElementById("image-modal");

    const modalImg =
        document.getElementById("modal-img");

    const modalCaption =
        document.getElementById("modal-caption");

    const closeModalButton =
        document.getElementById("modal-close");

    let previousFocus = null;

    function openModal(image) {

        if (!modal || !modalImg) return;

        previousFocus = image;

        modalImg.src =
            image.currentSrc || image.src;

        modalImg.alt =
            image.alt || "Image du projet";

        if (modalCaption) {

            modalCaption.textContent =
                image.alt || "Détail du projet";

        }

        modal.classList.remove("hidden");

        document.body.style.overflow = "hidden";

        modal.setAttribute("aria-hidden", "false");

        closeModalButton?.focus();

    }

    function closeModal() {

        if (!modal) return;

        modal.classList.add("hidden");

        modal.setAttribute("aria-hidden", "true");

        document.body.style.overflow = "";

        modalImg?.removeAttribute("src");

        previousFocus?.focus();

    }

    document.querySelectorAll(".zoomable-img")
        .forEach(image => {

            image.addEventListener("click", () => {

                if (image.naturalWidth > 0) {
                    openModal(image);
                }

            });

            image.addEventListener("keydown", event => {

                if (
                    event.key === "Enter" ||
                    event.key === " "
                ) {

                    event.preventDefault();

                    if (image.naturalWidth > 0) {
                        openModal(image);
                    }

                }

            });

        });

    closeModalButton?.addEventListener(
        "click",
        closeModal
    );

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


    /* =====================================
       7. APPARITION DES SECTIONS
    ===================================== */

    const reveals =
        document.querySelectorAll(".reveal");

    if (
        reducedMotion ||
        !("IntersectionObserver" in window)
    ) {

        reveals.forEach(element => {
            element.classList.add("active");
        });

    } else {

        const observer = new IntersectionObserver(
            entries => {

                entries.forEach(entry => {

                    if (entry.isIntersecting) {

                        entry.target.classList.add("active");

                        observer.unobserve(entry.target);

                    }

                });

            },
            {
                threshold: 0.12,
                rootMargin: "0px 0px -40px 0px"
            }
        );

        reveals.forEach(element => {
            observer.observe(element);
        });

    }


    /* =====================================
       8. PROGRESSION DE DÉFILEMENT
    ===================================== */

    const progressBar =
        document.getElementById("scroll-progress");

    const backToTop =
        document.getElementById("back-to-top");

    let scrollScheduled = false;

    function updateScroll() {

        const scrollTop = window.scrollY;

        const documentHeight =
            document.documentElement.scrollHeight -
            window.innerHeight;

        const percentage =
            documentHeight > 0
                ? (scrollTop / documentHeight) * 100
                : 0;

        if (progressBar) {

            progressBar.style.width =
                `${percentage}%`;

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


    /* =====================================
       9. RETOUR EN HAUT
    ===================================== */

    backToTop?.addEventListener("click", () => {

        window.scrollTo({

            top: 0,

            behavior: reducedMotion
                ? "auto"
                : "smooth"

        });

    });


    /* =====================================
       10. ANNÉE AUTOMATIQUE
    ===================================== */

    const yearElement =
        document.getElementById("current-year");

    if (yearElement) {

        yearElement.textContent =
            new Date().getFullYear();

    }

});
