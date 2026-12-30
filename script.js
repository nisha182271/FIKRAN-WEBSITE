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
    const message = document.querySelector("#contact-form [name='projectDetails']");
    if (message && !message.value) {
      message.value = `I'm interested in exploring ${link.dataset.service}.`;
    }
  });
});

const contactForm = document.querySelector("#contact-form");
const formStatus = document.querySelector("#form-status");

if (contactForm && formStatus) {
  const phoneInput = contactForm.querySelector("[name='phone']");
  const emailInput = contactForm.querySelector("[name='email']");
  const submitButton = contactForm.querySelector("[type='submit']");
  const submitLabel = contactForm.querySelector(".submit-label");
  const honeypot = contactForm.querySelector("[name='website']");
  const responseFrame = contactForm.querySelector("iframe[name='enquiry-response-frame']");
  const responseTimeoutMs = 30000;
  const defaultSubmitLabel = submitLabel?.textContent || "Send Enquiry";
  let submissionPending = false;
  let responseTimeout;

  const isAllowedResponseOrigin = (origin) => {
    if (typeof origin !== "string") return false;

    let responseOrigin;
    try {
      responseOrigin = new URL(origin);
    } catch {
      return false;
    }

    return (
      responseOrigin.protocol === "https:" &&
      responseOrigin.port === "" &&
      (responseOrigin.hostname === "script.google.com" ||
        responseOrigin.hostname.endsWith(".googleusercontent.com"))
    );
  };

  const setSubmitting = (submitting) => {
    submissionPending = submitting;
    contactForm.classList.toggle("is-submitting", submitting);
    contactForm.setAttribute("aria-busy", String(submitting));
    if (submitButton instanceof HTMLButtonElement) submitButton.disabled = submitting;
    if (submitLabel) submitLabel.textContent = submitting ? "Sending enquiry..." : defaultSubmitLabel;
  };

  const finishSubmission = (status) => {
    if (!submissionPending) return;
    window.clearTimeout(responseTimeout);
    setSubmitting(false);

    if (status === "success") {
      contactForm.reset();
      contactForm.querySelectorAll("[aria-invalid]").forEach((field) => {
        field.removeAttribute("aria-invalid");
      });
      formStatus.dataset.state = "success";
      formStatus.textContent =
        "Thank you. Your enquiry was submitted successfully. We'll review it and follow up.";
      return;
    }

    formStatus.dataset.state = "error";
    formStatus.textContent =
      "We couldn't submit your enquiry. Please try again in a moment.";
  };

  const validateEmail = () => {
    if (!emailInput) return;
    const value = emailInput.value.trim();
    emailInput.setCustomValidity(
      value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
        ? "Enter a valid email address, such as name@example.com."
        : ""
    );
  };

  const validatePhone = () => {
    if (!phoneInput) return;
    const value = phoneInput.value.trim();
    const normalized = value.replace(/[\s-]/g, "");
    const isIndianMobile =
      /^[6-9]\d{9}$/.test(normalized) || /^\+91[6-9]\d{9}$/.test(normalized);
    const isInternational = /^\+[1-9]\d{7,14}$/.test(normalized) && !normalized.startsWith("+91");
    const valid = isIndianMobile || isInternational;
    phoneInput.setCustomValidity(
      value && !valid
        ? "Enter a 10-digit Indian mobile number or a valid international number with its country code."
        : ""
    );
  };

  contactForm.addEventListener(
    "invalid",
    (event) => {
      const field = event.target;
      if (
        field instanceof HTMLInputElement ||
        field instanceof HTMLSelectElement ||
        field instanceof HTMLTextAreaElement
      ) {
        field.setAttribute("aria-invalid", "true");
      }
      formStatus.dataset.state = "validation";
      formStatus.textContent = "Please check the required fields and correct any highlighted details.";
    },
    true
  );

  contactForm.addEventListener("input", (event) => {
    const field = event.target;
    if (field instanceof HTMLInputElement || field instanceof HTMLSelectElement || field instanceof HTMLTextAreaElement) {
      if (field === emailInput) validateEmail();
      if (field === phoneInput) validatePhone();
      field.toggleAttribute("aria-invalid", !field.validity.valid);
    }
    if (
      formStatus.dataset.state === "validation" &&
      [...contactForm.querySelectorAll("input, select, textarea")].every((input) => input.validity.valid)
    ) {
      formStatus.textContent = "";
      formStatus.removeAttribute("data-state");
    }
  });

  window.addEventListener("message", (event) => {
    if (
      !responseFrame ||
      event.source !== responseFrame.contentWindow ||
      !isAllowedResponseOrigin(event.origin)
    ) {
      return;
    }

    const response = event.data;
    if (
      !response ||
      typeof response !== "object" ||
      response.source !== "FIKRAN_ENQUIRY" ||
      (response.status !== "success" && response.status !== "error")
    ) {
      return;
    }

    console.info("[FIKRAN enquiry] Received backend response.", {
      origin: event.origin,
      status: response.status,
    });
    finishSubmission(response.status);
  });

  contactForm.addEventListener("submit", (event) => {
    event.preventDefault();
    if (submissionPending) return;

    formStatus.textContent = "";
    formStatus.removeAttribute("data-state");
    validateEmail();
    validatePhone();
    if (!contactForm.reportValidity()) {
      formStatus.dataset.state = "validation";
      formStatus.textContent = "Please check the required fields and correct any highlighted details.";
      return;
    }

    if (honeypot?.value.trim()) {
      formStatus.dataset.state = "error";
      formStatus.textContent = "We couldn't submit your enquiry. Please try again.";
      return;
    }

    setSubmitting(true);
    formStatus.dataset.state = "pending";
    formStatus.textContent = "Sending your enquiry...";

    try {
      if (!responseFrame || contactForm.target !== responseFrame.name) {
        throw new Error("The Apps Script response iframe is missing or not configured as the form target.");
      }

      responseTimeout = window.setTimeout(() => {
        if (!submissionPending) return;
        console.error("[FIKRAN enquiry] Timed out waiting for Apps Script response.", {
          endpoint: contactForm.action,
          timeoutMs: responseTimeoutMs,
        });
        finishSubmission("error");
      }, responseTimeoutMs);

      console.info("[FIKRAN enquiry] Posting enquiry to Apps Script.", {
        endpoint: contactForm.action,
        method: contactForm.method.toUpperCase(),
        target: contactForm.target,
        fieldNames: [...new Set(new FormData(contactForm).keys())],
      });
      HTMLFormElement.prototype.submit.call(contactForm);
    } catch (error) {
      console.error("[FIKRAN enquiry] Could not submit enquiry to Apps Script.", {
        endpoint: contactForm.action,
        error: error instanceof Error ? `${error.name}: ${error.message}` : String(error),
      });
      finishSubmission("error");
    }
  });
}

const year = document.querySelector("#year");
if (year) year.textContent = String(new Date().getFullYear());
