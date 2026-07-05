document.addEventListener("DOMContentLoaded", () => {
    const toggle = document.querySelector("#menu-toggle");
    const drawer = document.querySelector("#mobile-drawer");
    const header = document.querySelector(".site-header");
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (window.lucide) {
        window.lucide.createIcons();
    }

    const closeDrawer = () => {
        if (!toggle || !drawer) return;

        drawer.classList.remove("active");
        document.body.classList.remove("drawer-open");
        toggle.classList.remove("active");
        toggle.setAttribute("aria-expanded", "false");
    };

    if (toggle && drawer) {
        toggle.setAttribute("aria-expanded", "false");

        toggle.addEventListener("click", () => {
            const isOpen = drawer.classList.toggle("active");
            document.body.classList.toggle("drawer-open", isOpen);
            toggle.classList.toggle("active", isOpen);
            toggle.setAttribute("aria-expanded", String(isOpen));
        });

        drawer.querySelectorAll("a").forEach((link) => {
            link.addEventListener("click", closeDrawer);
        });

        window.addEventListener("keydown", (event) => {
            if (event.key === "Escape") closeDrawer();
        });
    }

    document.querySelectorAll('a[href^="#"]').forEach((link) => {
        link.addEventListener("click", (event) => {
            const hash = link.getAttribute("href");
            if (!hash || hash === "#") return;

            const target = document.querySelector(hash);
            if (!target) return;

            event.preventDefault();
            closeDrawer();

            const headerHeight = header ? header.offsetHeight : 0;
            const extraOffset = window.innerWidth <= 560 ? 14 : 16;
            const targetTop = target.getBoundingClientRect().top + window.scrollY - headerHeight - extraOffset;

            window.scrollTo({
                top: Math.max(targetTop, 0),
                behavior: prefersReducedMotion ? "auto" : "smooth"
            });

            window.history.pushState(null, "", hash);
        });
    });

    const revealItems = document.querySelectorAll(".reveal, .pillar-grid article, .use-list article, .insight-card");
    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.classList.add("is-visible");
                revealObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.16 });

    revealItems.forEach((item) => revealObserver.observe(item));

    const counters = document.querySelectorAll("[data-count]");
    const counterObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;

            const counter = entry.target;
            const target = Number(counter.dataset.count);
            const hasFraction = counter.querySelector("sup");
            const start = performance.now();
            const duration = 1300;

            const update = (now) => {
                const progress = Math.min((now - start) / duration, 1);
                const eased = 1 - Math.pow(1 - progress, 3);
                const value = Math.round(target * eased);
                counter.innerHTML = hasFraction ? `${value}<sup>/100</sup>` : String(value);

                if (progress < 1) {
                    requestAnimationFrame(update);
                }
            };

            requestAnimationFrame(update);
            counterObserver.unobserve(counter);
        });
    }, { threshold: 0.6 });

    counters.forEach((counter) => counterObserver.observe(counter));
});
