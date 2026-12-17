/* =========================
   1. MENU MOBILE
========================= */

const menuToggle = document.getElementById("menuToggle");
const navigation = document.getElementById("navigation");

menuToggle.addEventListener("click", () => {

    const isOpen = navigation.classList.toggle("active");

    menuToggle.textContent = isOpen ? "✕" : "☰";

    menuToggle.setAttribute("aria-expanded", isOpen);

});


/* =========================
   2. FERMER LE MENU
========================= */

const links = document.querySelectorAll(".navigation a");

links.forEach(link => {

    link.addEventListener("click", () => {

        navigation.classList.remove("active");

        menuToggle.textContent = "☰";

        menuToggle.setAttribute("aria-expanded", "false");

    });

});


/* =========================
   3. ANIMATIONS AU SCROLL
========================= */

const elements = document.querySelectorAll(
    ".about-grid, .projects-heading, .featured-project, .project-card, .skills-heading, .skill, .contact-content, .instagram-card"
);

elements.forEach(element => {
    element.classList.add("reveal");
});


const observer = new IntersectionObserver((entries) => {

    entries.forEach(entry => {

        if (entry.isIntersecting) {

            entry.target.classList.add("visible");

            observer.unobserve(entry.target);

        }

    });

}, {
    threshold: 0.12
});


elements.forEach(element => {
    observer.observe(element);
});


/* =========================
   4. CHARGEMENT INSTAGRAM
========================= */

function loadInstagram() {

    if (window.instgrm && window.instgrm.Embeds) {

        window.instgrm.Embeds.process();

    }

}

window.addEventListener("load", () => {

    loadInstagram();

});


/* =========================
   5. ANNÉE AUTOMATIQUE
========================= */

console.log("Portfolio Mélina chargé avec succès.");

console.log("Bienvenue dans mon univers audiovisuel.");