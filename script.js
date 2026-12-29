const menuToggle = document.querySelector(".menu-toggle");
const primaryNav = document.querySelector(".primary-nav");
const meaningToggle = document.querySelector(".meaning-toggle");
const brandMeaning = document.querySelector(".brand-meaning");

function setMenuOpen(open) {
  if (!menuToggle || !primaryNav) return;
  const isMobile = window.matchMedia("(max-width: 680px)").matches;
  menuToggle.setAttribute("aria-expanded", String(open));
  primaryNav.classList.toggle("is-open", open);
  primaryNav.inert = isMobile && !open;
  primaryNav.setAttribute("aria-hidden", String(isMobile && !open));
  document.body.classList.toggle("nav-open", open && isMobile);
}

function closeMenu() {
  setMenuOpen(false);
}

if (menuToggle && primaryNav) {
  closeMenu();
  menuToggle.addEventListener("click", () => {
    const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
    setMenuOpen(!isOpen);
  });

  primaryNav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", closeMenu);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeMenu();
  });

  window.addEventListener("resize", () => {
    closeMenu();
  });
}

if (meaningToggle && brandMeaning) {
  const setMeaningOpen = (open) => {
    meaningToggle.setAttribute("aria-expanded", String(open));
    meaningToggle.setAttribute(
      "aria-label",
      open ? "Hide the meaning of FIKRAN" : "Show the meaning of FIKRAN"
    );
    brandMeaning.hidden = !open;
  };

  meaningToggle.addEventListener("click", () => {
    setMeaningOpen(meaningToggle.getAttribute("aria-expanded") !== "true");
  });

  document.addEventListener("click", (event) => {
    if (!event.target.closest(".brand-lockup")) setMeaningOpen(false);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !brandMeaning.hidden) {
      setMeaningOpen(false);
      meaningToggle.focus();
    }
  });
}

const revealTargets = document.querySelectorAll(
  ".about-heading, .about-origin, .about-copy, .about-visual, .about-tagline, .about-value, .founder-profile, .services-heading, .service-card, .innovation-heading, .innovation-card, .approach-intro, .approach-content, .contact-intro, .contact-information, .contact-form"
);
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if ("IntersectionObserver" in window && !reduceMotion) {
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );
  revealTargets.forEach((target) => {
    target.classList.add("reveal");
    revealObserver.observe(target);
  });
} else {
  revealTargets.forEach((target) => target.classList.add("is-visible"));
}

document.querySelectorAll(".service-card, .project-link").forEach((link) => {
  link.addEventListener("click", () => {
    const message = document.querySelector("#contact-form [name='message']");
    if (message && !message.value) {
      message.value = `I'm interested in exploring ${link.dataset.service}.`;
    }
  });
});

const contactForm = document.querySelector("#contact-form");
const formStatus = document.querySelector("#form-status");

if (contactForm && formStatus) {
  contactForm.addEventListener("submit", (event) => {
    event.preventDefault();
    formStatus.textContent = "";
    if (!contactForm.reportValidity()) return;

    formStatus.textContent =
      "No submission endpoint is configured, so your enquiry has not been sent.";
  });
}

const year = document.querySelector("#year");
if (year) year.textContent = String(new Date().getFullYear());
