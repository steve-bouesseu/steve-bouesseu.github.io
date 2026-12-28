
"use strict";

/* =========================================
   STEVE BOUESSEU — PORTFOLIO
   JavaScript principal
========================================= */

document.addEventListener("DOMContentLoaded", () => {

    /* -------------------------------------
       1. FILTRAGE DES PROJETS
    ------------------------------------- */

    const filterButtons = document.querySelectorAll(".filter-btn");
    const projectCards = document.querySelectorAll(".project-card");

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

            const isVisible =
                category === "all" ||
                categories.includes(category);

            card.hidden = !isVisible;

        });
    }

    filterButtons.forEach(button => {
        button.addEventListener("click", () => {
            filterProjects(button.dataset.filter, button);
        });
    });


    /* -------------------------------------
       2. EFFET MACHINE A ECRIRE
    ------------------------------------- */

    const typingElement = document.getElementById("typing-text");

    const phrases = [
        "Conception de PCB sous Altium Designer",
        "Simulation sous LTspice & MATLAB/Simulink",
        "Modélisation 3D sous SolidWorks & AutoCAD",
        "Acquisition de données avec LabVIEW",
        "Conception de systèmes électroniques"
    ];

    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    if (typingElement) {

        if (reducedMotion) {

            typingElement.textContent = phrases[0];

        } else {

            let phraseIndex = 0;
            let charIndex = 0;
            let deleting = false;
            let timer;

            function typeEffect() {

                const currentPhrase = phrases[phraseIndex];

                if (deleting) {
                    charIndex--;
                } else {
                    charIndex++;
                }

                typingElement.textContent =
                    currentPhrase.substring(0, charIndex);

                let delay = deleting ? 30 : 55;

                if (!deleting && charIndex === currentPhrase.length) {

                    deleting = true;
                    delay = 1800;

                } else if (deleting && charIndex === 0) {

                    deleting = false;
                    phraseIndex = (phraseIndex + 1) % phrases.length;
                    delay = 400;

                }

                timer = window.setTimeout(typeEffect, delay);
            }

            typeEffect();

            document.addEventListener("visibilitychange", () => {
                if (document.hidden) {
                    clearTimeout(timer);
                } else {
                    clearTimeout(timer);
                    typeEffect();
                }
            });

        }
    }


    /* -------------------------------------
       3. ZOOM DES IMAGES
    ------------------------------------- */

    const modal = document.getElementById("image-modal");
    const modalImg = document.getElementById("modal-img");
    const modalCaption = document.getElementById("modal-caption");
    const closeModalButton = document.getElementById("modal-close");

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

    document.querySelectorAll(".zoomable-img").forEach(image => {

        image.addEventListener("click", () => {
            openModal(image);
        });

        image.addEventListener("keydown", event => {

            if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                openModal(image);
            }

        });

    });

    closeModalButton?.addEventListener("click", closeModal);

    modal?.addEventListener("click", event => {

        if (event.target === modal) {
            closeModal();
        }

    });

    document.addEventListener("keydown", event => {

        if (event.key === "Escape" && modal && !modal.classList.contains("hidden")) {
            closeModal();
        }

    });


    /* -------------------------------------
       4. APPARITION DES SECTIONS
    ------------------------------------- */

    const reveals = document.querySelectorAll(".reveal");

    if (reducedMotion || !("IntersectionObserver" in window)) {

        reveals.forEach(element => {
            element.classList.add("active");
        });

    } else {

        const observer = new IntersectionObserver(entries => {

            entries.forEach(entry => {

                if (entry.isIntersecting) {

                    entry.target.classList.add("active");
                    observer.unobserve(entry.target);

                }

            });

        }, {
            threshold: 0.12,
            rootMargin: "0px 0px -40px 0px"
        });

        reveals.forEach(element => {
            observer.observe(element);
        });

    }


    /* -------------------------------------
       5. PROGRESSION DE DEFILEMENT
    ------------------------------------- */

    const progressBar = document.getElementById("scroll-progress");
    const backToTop = document.getElementById("back-to-top");

    let scrollScheduled = false;

    function updateScroll() {

        const scrollTop = window.scrollY;

        const documentHeight =
            document.documentElement.scrollHeight -
            window.innerHeight;

        const percentage = documentHeight > 0
            ? (scrollTop / documentHeight) * 100
            : 0;

        if (progressBar) {
            progressBar.style.width = `${percentage}%`;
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


    /* -------------------------------------
       6. RETOUR EN HAUT
    ------------------------------------- */

    backToTop?.addEventListener("click", () => {

        window.scrollTo({
            top: 0,
            behavior: reducedMotion ? "instant" : "smooth"
        });

    });


    /* -------------------------------------
       7. ANNEE AUTOMATIQUE
    ------------------------------------- */

    const yearElement = document.getElementById("current-year");

    if (yearElement) {
        yearElement.textContent = new Date().getFullYear();
    }

});
