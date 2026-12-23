const roleElement = document.querySelector(".home-content .text");

const ROLES = {
    en: ["Frontend Developer", "Web Developer", "Full Stack Developer"],
    ar: ["مطوّر واجهات أمامية", "مطوّر ويب", "مطوّر Full Stack"]
};
let typedInstance = null;

function startTyped(lang) {
    if (!roleElement) return;
    if (typedInstance && typeof typedInstance.destroy === "function") typedInstance.destroy();
    if (typeof Typed === "function") {
        typedInstance = new Typed(roleElement, {
            strings: ROLES[lang],
            typeSpeed: 100,
            backSpeed: 100,
            backDelay: 1000,
            loop: true
        });
    } else {
        roleElement.textContent = ROLES[lang][0];
    }
}

startTyped("en");

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const revealTargets = document.querySelectorAll(
    ".about-img, .about-text, .services .sub-title, .services-list > div, body > .sub-title, .container1, .main-text h2, .portfolio-content .row, .contact-text, .contact-form"
);

if (!prefersReducedMotion.matches && "IntersectionObserver" in window) {
    const skillsSection = document.querySelector("#skills");

    revealTargets.forEach(element => {
        element.classList.add("reveal-on-scroll");

        const siblings = element.parentElement
            ? [...element.parentElement.children].filter(sibling => sibling.matches(".reveal-on-scroll"))
            : [];
        element.style.setProperty("--reveal-delay", `${Math.min(siblings.indexOf(element), 3) * 90}ms`);
    });

    document.body.classList.add("reveal-ready");

    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add("is-visible");
                if (entry.target.matches("#skills")) {
                    entry.target.classList.add("skills-visible");
                }
                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.12,
        rootMargin: "0px 0px -36px 0px"
    });

    revealTargets.forEach(element => revealObserver.observe(element));

    if (skillsSection) {
        revealObserver.observe(skillsSection);
    }
}

const navigationLinks = [...document.querySelectorAll(".navbar a[href^='#']")];
const navigationSections = navigationLinks
    .map(link => document.querySelector(link.getAttribute("href")))
    .filter(section => section instanceof HTMLElement);

if ("IntersectionObserver" in window && navigationSections.length) {
    const navigationObserver = new IntersectionObserver(entries => {
        const activeEntry = entries
            .filter(entry => entry.isIntersecting)
            .sort((first, second) => first.boundingClientRect.top - second.boundingClientRect.top)[0];

        if (!activeEntry) {
            return;
        }

        navigationLinks.forEach(link => {
            const isActive = link.hash === `#${activeEntry.target.id}`;
            link.classList.toggle("active", isActive);

            if (isActive) {
                link.setAttribute("aria-current", "location");
            } else {
                link.removeAttribute("aria-current");
            }
        });
    }, {
        rootMargin: "-20% 0px -60% 0px"
    });

    navigationSections.forEach(section => navigationObserver.observe(section));
}

const homeSection = document.querySelector(".home");
const canUseParallax = window.matchMedia("(pointer: fine)").matches && !prefersReducedMotion.matches;

if (homeSection && canUseParallax) {
    let pointerFrame = 0;

    homeSection.addEventListener("pointermove", event => {
        if (pointerFrame) {
            return;
        }

        pointerFrame = window.requestAnimationFrame(() => {
            const bounds = homeSection.getBoundingClientRect();
            const x = ((event.clientX - bounds.left) / bounds.width) * 100;
            const y = ((event.clientY - bounds.top) / bounds.height) * 100;

            homeSection.style.setProperty("--glow-x", `${x.toFixed(1)}%`);
            homeSection.style.setProperty("--glow-y", `${y.toFixed(1)}%`);
            pointerFrame = 0;
        });
    }, { passive: true });

    homeSection.addEventListener("pointerleave", () => {
        homeSection.style.removeProperty("--glow-x");
        homeSection.style.removeProperty("--glow-y");
    });
}

/* ---------- language switch: English by default, Arabic kept in place ---------- */
(function () {
    "use strict";
    var STORE_KEY = "portflio-lang";
    var button = document.getElementById("lang-toggle");
    if (!button) return;

    function apply(lang) {
        var isAr = lang === "ar";
        document.documentElement.lang = isAr ? "ar" : "en";
        /* the page stays laid out exactly as it is in English */
        document.documentElement.dir = "ltr";
        document.body.dir = "ltr";

        document.querySelectorAll("[data-en]").forEach(function (el) {
            var value = el.getAttribute(isAr ? "data-ar" : "data-en");
            if (value === null) return;
            if (el.tagName === "INPUT") el.value = value;
            else el.textContent = value;
        });

        document.querySelectorAll("[data-ph-en]").forEach(function (el) {
            var value = el.getAttribute(isAr ? "data-ph-ar" : "data-ph-en");
            if (value !== null) el.placeholder = value;
        });

        button.textContent = isAr ? "EN" : "AR";
        button.setAttribute("lang", isAr ? "en" : "ar");
        button.setAttribute("aria-label", isAr ? "Switch to English" : "Switch to Arabic");
        startTyped(lang);

        try { localStorage.setItem(STORE_KEY, lang); } catch (error) {}
    }

    button.addEventListener("click", function () {
        apply(document.documentElement.lang === "ar" ? "en" : "ar");
    });

    var saved = "en";
    try { saved = localStorage.getItem(STORE_KEY) || "en"; } catch (error) {}
    if (saved === "ar") apply("ar");
})();

/* ---------- skills: fill the bars and count the numbers when the section is seen ---------- */
(function () {
    "use strict";
    var skills = document.querySelector("#skills");
    if (!skills) return;

    var numbers = [].slice.call(skills.querySelectorAll(".radial-bar .percentage"));
    var arcs = [].slice.call(skills.querySelectorAll(".radial-bars .path"));
    var finals = numbers.map(function (el) { return parseInt(el.textContent, 10) || 0; });
    var finalOffsets = arcs.map(function (el) { return getComputedStyle(el).strokeDashoffset; });
    var reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

    function showFinal() {
        numbers.forEach(function (el, i) { el.textContent = finals[i] + "%"; });
        arcs.forEach(function (el, i) { el.style.strokeDashoffset = finalOffsets[i]; });
        skills.classList.add("skills-visible");
    }

    function run() {
        if (reduced.matches) { showFinal(); return; }

        arcs.forEach(function (el, i) {
            el.style.strokeDasharray = "502";
            el.style.strokeDashoffset = "502";
            el.style.transition = "stroke-dashoffset 1s cubic-bezier(.22, .7, .2, 1)";
        });

        requestAnimationFrame(function () {
            arcs.forEach(function (el, i) { el.style.strokeDashoffset = finalOffsets[i]; });
        });

        var started = null;
        function step(now) {
            if (started === null) started = now;
            var t = Math.min(1, (now - started) / 1000);
            var eased = 1 - Math.pow(1 - t, 3);
            numbers.forEach(function (el, i) { el.textContent = Math.round(finals[i] * eased) + "%"; });
            if (t < 1) requestAnimationFrame(step);
        }
        requestAnimationFrame(step);
    }

    if (!("IntersectionObserver" in window)) { showFinal(); return; }

    var observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
            if (!entry.isIntersecting) return;
            run();
            observer.unobserve(entry.target);
        });
    }, { threshold: 0.25 });

    observer.observe(skills);
})();
