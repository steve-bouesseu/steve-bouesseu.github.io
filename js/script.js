// 1. Filtrage interactif des projets
function filterProjects(category, clickedButton) {
    const cards = document.querySelectorAll('.project-card');
    const buttons = document.querySelectorAll('.filter-btn');

    buttons.forEach(btn => {
        btn.classList.remove('bg-cyan-500', 'text-slate-950', 'font-bold', 'shadow-lg', 'shadow-cyan-500/25');
        btn.classList.add('bg-slate-800', 'text-slate-300');
    });

    clickedButton.classList.remove('bg-slate-800', 'text-slate-300');
    clickedButton.classList.add('bg-cyan-500', 'text-slate-950', 'font-bold', 'shadow-lg', 'shadow-cyan-500/25');

    cards.forEach(card => {
        const categories = card.getAttribute('data-category');
        if (category === 'all' || categories.includes(category)) {
            card.style.display = 'block';
            setTimeout(() => { card.style.opacity = '1'; }, 50);
        } else {
            card.style.display = 'none';
        }
    });
}

document.addEventListener('DOMContentLoaded', () => {
    // 2. Animation machine à écrire dans la section d'accueil
    const typingElement = document.getElementById('typing-text');
    const phrases = [
        "Conception de PCB sous Altium Designer",
        "Simulation sous LTspice & MATLAB/Simulink",
        "Modélisation 3D SolidWorks & AutoCAD",
        "Acquisition & tests automatisés LabVIEW"
    ];
    let phraseIndex = 0;
    let charIndex = 0;
    let isDeleting = false;

    function typeEffect() {
        if (!typingElement) return;
        const currentPhrase = phrases[phraseIndex];

        if (isDeleting) {
            typingElement.textContent = currentPhrase.substring(0, charIndex - 1);
            charIndex--;
        } else {
            typingElement.textContent = currentPhrase.substring(0, charIndex + 1);
            charIndex++;
        }

        let speed = isDeleting ? 35 : 65;

        if (!isDeleting && charIndex === currentPhrase.length) {
            speed = 1800; // Pause à la fin du mot
            isDeleting = true;
        } else if (isDeleting && charIndex === 0) {
            isDeleting = false;
            phraseIndex = (phraseIndex + 1) % phrases.length;
            speed = 400;
        }
        setTimeout(typeEffect, speed);
    }
    typeEffect();

    // 3. Zoom plein écran sur les schémas et rendus 3D
    const modal = document.getElementById('image-modal');
    const modalImg = document.getElementById('modal-img');
    const modalCaption = document.getElementById('modal-caption');

    document.querySelectorAll('.zoomable-img').forEach(img => {
        img.addEventListener('click', () => {
            modalImg.src = img.src;
            modalCaption.textContent = img.alt;
            modal.classList.remove('hidden');
        });
    });

    if (modal) {
        modal.addEventListener('click', () => {
            modal.classList.add('hidden');
        });
    }

    // 4. Apparition douce des sections au défilement (Scroll Reveal)
    const reveals = document.querySelectorAll('.reveal');
    const revealOnScroll = () => {
        const windowHeight = window.innerHeight;
        reveals.forEach(el => {
            const elementTop = el.getBoundingClientRect().top;
            if (elementTop < windowHeight - 80) {
                el.classList.add('active');
            }
        });
    };
    window.addEventListener('scroll', revealOnScroll);
    revealOnScroll(); // Déclenche au chargement

    // 5. Barre de progression et bouton retour en haut
    const progressBar = document.getElementById('scroll-progress');
    const backToTopBtn = document.getElementById('back-to-top');

    window.addEventListener('scroll', () => {
        const scrollTop = window.scrollY;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const scrollPercent = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
        if (progressBar) progressBar.style.width = scrollPercent + '%';

        if (backToTopBtn) {
            if (scrollTop > 400) {
                backToTopBtn.classList.remove('opacity-0', 'pointer-events-none');
            } else {
                backToTopBtn.classList.add('opacity-0', 'pointer-events-none');
            }
        }
    });
});
