// Set current year in footer
const yearEl = document.getElementById("year");
if (yearEl) {
  yearEl.textContent = String(new Date().getFullYear());
}

// Mobile navigation toggle
const navToggle = document.querySelector(".nav-toggle");
const siteNav = document.querySelector(".site-nav");

if (navToggle && siteNav) {
  navToggle.addEventListener("click", () => {
    const isOpen = siteNav.classList.toggle("open");
    navToggle.setAttribute("aria-expanded", String(isOpen));
  });

  siteNav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      siteNav.classList.remove("open");
      navToggle.setAttribute("aria-expanded", "false");
    });
  });
}

const themeToggle = document.getElementById("checkbox");
const rootEl = document.documentElement;
const savedTheme = localStorage.getItem("portfolio-theme");

if (savedTheme === "light" || savedTheme === "dark") {
  rootEl.setAttribute("data-theme", savedTheme);
}

function syncThemeSwitch() {
  if (!themeToggle) return;
  const isLight = rootEl.getAttribute("data-theme") === "light";
  themeToggle.checked = isLight;
}

syncThemeSwitch();

requestAnimationFrame(() => {
  requestAnimationFrame(() => {
    rootEl.classList.add("theme-ready");
  });
});

if (themeToggle) {
  themeToggle.addEventListener("change", () => {
    const nextTheme = themeToggle.checked ? "light" : "dark";
    rootEl.setAttribute("data-theme", nextTheme);
    localStorage.setItem("portfolio-theme", nextTheme);
  });
}

const contactForm = document.querySelector(".contact-form");
const formStatus = document.querySelector(".form-status");

if (contactForm && formStatus) {
  contactForm.addEventListener("submit", (event) => {
    event.preventDefault();
    formStatus.textContent = "Connect a Formspree/Web3Forms endpoint in action to receive submissions.";
  });
}
