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
  const phoneInput = contactForm.querySelector("[name='phone']");
  const emailInput = contactForm.querySelector("[name='email']");
  const submitButton = contactForm.querySelector("[type='submit']");
  const submitLabel = contactForm.querySelector(".submit-label");
  const honeypot = contactForm.querySelector("[name='bot-field']");
  const netlifyFormNameInput = contactForm.querySelector("[name='form-name']");
  const defaultSubmitLabel = submitLabel?.textContent || "Send Enquiry";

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
    const digits = value.replace(/\D/g, "");
    const valid = /^\+[1-9][0-9\s-]*$/.test(value) && digits.length >= 8 && digits.length <= 15;
    phoneInput.setCustomValidity(
      value && !valid
        ? "Enter a valid international phone number, including your country code."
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

  contactForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    formStatus.textContent = "";
    formStatus.removeAttribute("data-state");
    validateEmail();
    validatePhone();
    if (!contactForm.reportValidity()) {
      formStatus.dataset.state = "error";
      formStatus.textContent = "Please check the required fields and correct any highlighted details.";
      return;
    }

    if (honeypot?.value.trim()) {
      formStatus.dataset.state = "error";
      formStatus.textContent = "We couldn't submit your enquiry. Please try again.";
      return;
    }

    const formName = contactForm.getAttribute("name");
    const hiddenFormName = netlifyFormNameInput?.value;
    const netlifyMarkerStillPresent =
      window.location.protocol === "https:" && contactForm.hasAttribute("data-netlify");
    if (formName !== "fikran-enquiry" || hiddenFormName !== "fikran-enquiry" || netlifyMarkerStillPresent) {
      console.error("[FIKRAN enquiry] Netlify form detection/configuration is not active for this deployment.", {
        pageUrl: window.location.href,
        formName,
        hiddenFormName,
        netlifyMarkerStillPresent,
      });
      formStatus.dataset.state = "error";
      formStatus.textContent =
        "The enquiry service is not active on this deployment. Please try again later.";
      return;
    }

    const setSubmitting = (submitting) => {
      contactForm.classList.toggle("is-submitting", submitting);
      contactForm.setAttribute("aria-busy", String(submitting));
      if (submitButton instanceof HTMLButtonElement) submitButton.disabled = submitting;
      if (submitLabel) submitLabel.textContent = submitting ? "Sending enquiry..." : defaultSubmitLabel;
    };

    const formData = new FormData(contactForm);
    const requestUrl = new URL(contactForm.action, window.location.href);
    const requestDetails = {
      formName,
      method: "POST",
      requestUrl: requestUrl.href,
      contentType: "application/x-www-form-urlencoded",
      fieldNames: [...new Set(formData.keys())],
    };
    const requestBody = new URLSearchParams(formData).toString();
    console.info("[FIKRAN enquiry] Submitting Netlify form.", requestDetails);

    setSubmitting(true);
    formStatus.dataset.state = "pending";
    formStatus.textContent = "Sending your enquiry...";

    try {
      const response = await fetch(requestUrl.href, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: requestBody,
        redirect: "follow",
      });
      const responseBody = await response.text();
      const responseUrl = new URL(response.url);
      const redirectedAwayFromEndpoint =
        response.redirected &&
        (responseUrl.origin !== requestUrl.origin || responseUrl.pathname !== requestUrl.pathname);
      let safeResponseBody = responseBody;
      for (const value of formData.values()) {
        if (typeof value !== "string" || !value) continue;
        for (const representation of [value, encodeURIComponent(value)]) {
          if (representation) {
            safeResponseBody = safeResponseBody.replaceAll(representation, "[redacted]");
          }
        }
      }
      const responseContentType = response.headers.get("content-type");
      const responseLooksLikeNotFound =
        response.status === 404 ||
        (/text\/html/i.test(responseContentType || "") &&
          /(?:<title[^>]*>\s*(?:404\s*[-|:]?\s*)?page not found|>\s*page not found\s*<)/i.test(
            responseBody
          ));
      const responseDetails = {
        ...requestDetails,
        status: response.status,
        statusText: response.statusText,
        redirected: response.redirected,
        responseUrl: response.url,
        contentType: responseContentType,
        netlifyRequestId: response.headers.get("x-nf-request-id"),
        responseBody: safeResponseBody.slice(0, 1200),
      };

      if (!response.ok || redirectedAwayFromEndpoint || responseLooksLikeNotFound) {
        console.error("[FIKRAN enquiry] Netlify did not confirm the submission.", responseDetails);
        throw new Error(
          !response.ok
            ? `Netlify returned HTTP ${response.status}.`
            : redirectedAwayFromEndpoint
              ? "The form POST was redirected to a different endpoint."
              : "Netlify returned a not-found page instead of accepting the form."
        );
      }

      console.info("[FIKRAN enquiry] Netlify accepted the form POST.", {
        ...responseDetails,
        responseBody: safeResponseBody.slice(0, 300),
      });
      contactForm.reset();
      contactForm.querySelectorAll("[aria-invalid]").forEach((field) => {
        field.removeAttribute("aria-invalid");
      });
      formStatus.dataset.state = "success";
      formStatus.textContent =
        "Thank you. Your enquiry was submitted successfully. We'll review it and follow up.";
    } catch (error) {
      console.error("[FIKRAN enquiry] Submission could not be confirmed.", {
        ...requestDetails,
        error: error instanceof Error ? `${error.name}: ${error.message}` : String(error),
      });
      formStatus.dataset.state = "error";
      formStatus.textContent =
        "We couldn't confirm that your enquiry was submitted. Please try again in a moment.";
    } finally {
      setSubmitting(false);
    }
  });
}

const year = document.querySelector("#year");
if (year) year.textContent = String(new Date().getFullYear());
