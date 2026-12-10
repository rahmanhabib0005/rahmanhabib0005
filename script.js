(() => {
  const body = document.body;
  const menuToggle = document.querySelector(".menu-toggle");
  const menuPanel = document.querySelector(".menu-panel");
  const topButton = document.querySelector(".top-btn");
  const themeToggle = document.querySelector(".theme-switch");
  const sections = [...document.querySelectorAll("[data-section]")];
  const navActions = [...document.querySelectorAll("[data-scroll-target]")];
  const typingText = document.querySelector(".typing-text");
  const contactForm = document.querySelector("#contact-form");
  const words = ["PHP Developer", "Laravel Developer", "CodeIgniter Developer", "Backend Engineer", "API Developer"];
  let wordIndex = 0;
  let scrollQueued = false;

  const setThemeIcon = () => {
    const icon = body.classList.contains("light-mode") ? "bi-sun-fill" : "bi-moon-stars-fill";
    themeToggle.innerHTML = `<i class="bi ${icon}" aria-hidden="true"></i>`;
  };

  const updateScrollState = () => {
    topButton.classList.toggle("is-visible", window.scrollY > 300);
    let current = "home";
    for (const section of sections) {
      if (window.scrollY >= section.offsetTop - 220) current = section.dataset.section;
    }
    for (const action of navActions) {
      action.classList.toggle("active", action.dataset.scrollTarget === current);
    }
    scrollQueued = false;
  };

  window.addEventListener("scroll", () => {
    if (!scrollQueued) {
      window.requestAnimationFrame(updateScrollState);
      scrollQueued = true;
    }
  }, { passive: true });

  navActions.forEach((action) => action.addEventListener("click", () => {
    const section = document.querySelector(`[data-section="${action.dataset.scrollTarget}"]`);
    section?.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    menuPanel.classList.remove("show");
    menuToggle.setAttribute("aria-expanded", "false");
  }));

  menuToggle.addEventListener("click", () => {
    const isOpen = !menuPanel.classList.contains("show");
    menuPanel.classList.toggle("show", isOpen);
    menuToggle.setAttribute("aria-expanded", String(isOpen));
  });

  topButton.addEventListener("click", () => window.scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }));

  try {
    if (localStorage.getItem("theme") === "light") body.classList.add("light-mode");
  } catch {}
  setThemeIcon();
  themeToggle.addEventListener("click", () => {
    body.classList.toggle("light-mode");
    try { localStorage.setItem("theme", body.classList.contains("light-mode") ? "light" : "dark"); } catch {}
    setThemeIcon();
  });

  contactForm?.addEventListener("submit", async (event) => {
    event.preventDefault();
    const status = contactForm.querySelector(".form-status");
    const submitButton = contactForm.querySelector('[type="submit"]');
    const originalLabel = submitButton.innerHTML;
    const formData = new FormData(contactForm);
    const payload = Object.fromEntries(formData.entries());
    status.textContent = "Sending your message…";
    status.classList.remove("is-error");
    submitButton.disabled = true;
    submitButton.textContent = "Sending…";

    try {
      payload._replyto = payload.email;
      const response = await fetch(contactForm.dataset.endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Accept": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = await response.json();
      if (!response.ok || result.success === "false" || result.success === false) {
        throw new Error(result.message || "Your message could not be sent. Please try again or email me directly.");
      }
      status.textContent = result.message || "Thanks! Your message has been sent.";
      contactForm.reset();
    } catch (error) {
      status.textContent = error instanceof TypeError || error instanceof SyntaxError
        ? "The message service could not be reached. Please email rahmanhabib0005@gmail.com."
        : error.message;
      status.classList.add("is-error");
    } finally {
      submitButton.disabled = false;
      submitButton.innerHTML = originalLabel;
    }
  });

  if (typingText) window.setInterval(() => {
    typingText.textContent = words[wordIndex];
    wordIndex = (wordIndex + 1) % words.length;
  }, 2400);

  if ("IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const revealItems = document.querySelectorAll(".section-title, .terminal-card, .stat-card, .skill-badge, .project-card, .contact-card");
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-revealed");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -24px 0px" });
    revealItems.forEach((item, index) => {
      item.classList.add("reveal-item");
      item.style.setProperty("--reveal-delay", `${Math.min(index % 4, 3) * 70}ms`);
      observer.observe(item);
    });
  }

  updateScrollState();
})();
