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

// Sliding pill indicator for active section & header hover
if (siteNav) {
  const navLinks = Array.from(siteNav.querySelectorAll("a[href^='#']"));
  const sectionPairs = navLinks
    .map((link) => {
      const id = link.getAttribute("href")?.slice(1);
      const section = id ? document.getElementById(id) : null;
      return section ? { link, section } : null;
    })
    .filter(Boolean);

  let activeLink = navLinks[0] || null;
  let hoveredLink = null;
  let isClickScrolling = false;
  let scrollSettleTimer = null;
  let scrollMaxTimer = null;

  function unlockClickScroll() {
    isClickScrolling = false;
    clearTimeout(scrollSettleTimer);
    clearTimeout(scrollMaxTimer);
    scrollSettleTimer = null;
    scrollMaxTimer = null;
  }

  function lockClickScroll() {
    isClickScrolling = true;
    clearTimeout(scrollSettleTimer);
    clearTimeout(scrollMaxTimer);
    // Unlock once smooth scrolling finishes or after safety timeout
    scrollSettleTimer = setTimeout(unlockClickScroll, 180);
    scrollMaxTimer = setTimeout(unlockClickScroll, 1000);
  }

  function movePillTo(link) {
    if (!link) return;
    siteNav.style.setProperty("--pill-x", `${link.offsetLeft}px`);
    siteNav.style.setProperty("--pill-w", `${link.offsetWidth}px`);
    siteNav.style.setProperty("--pill-opacity", "1");
  }

  function setActiveLink(link) {
    if (!link) return;
    activeLink = link;
    navLinks.forEach((item) => {
      if (item === link) {
        item.setAttribute("aria-current", "page");
      } else {
        item.removeAttribute("aria-current");
      }
    });
    if (!hoveredLink) {
      movePillTo(activeLink);
    }
  }

  function updateActiveSectionFromScroll() {
    if (sectionPairs.length === 0) return;

    if (isClickScrolling) {
      clearTimeout(scrollSettleTimer);
      scrollSettleTimer = setTimeout(unlockClickScroll, 150);
      return;
    }

    const nearBottom =
      window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 40;
    if (nearBottom) {
      setActiveLink(sectionPairs[sectionPairs.length - 1].link);
      return;
    }

    const headerHeight = document.querySelector(".site-header")?.offsetHeight || 72;
    const probeY = window.scrollY + headerHeight + 80;
    let current = sectionPairs[0].link;

    for (const { link, section } of sectionPairs) {
      if (probeY >= section.offsetTop) {
        current = link;
      }
    }

    setActiveLink(current);
  }

  navLinks.forEach((link) => {
    link.addEventListener("mouseenter", () => {
      hoveredLink = link;
      movePillTo(link);
    });

    link.addEventListener("focus", () => {
      hoveredLink = link;
      movePillTo(link);
    });

    link.addEventListener("click", () => {
      lockClickScroll();
      setActiveLink(link);
      movePillTo(link);
    });
  });

  siteNav.addEventListener("mouseleave", () => {
    hoveredLink = null;
    movePillTo(activeLink);
  });

  siteNav.addEventListener("focusout", (event) => {
    if (!siteNav.contains(event.relatedTarget)) {
      hoveredLink = null;
      movePillTo(activeLink);
    }
  });

  window.addEventListener("scroll", updateActiveSectionFromScroll, { passive: true });
  window.addEventListener("scrollend", unlockClickScroll, { passive: true });
  window.addEventListener("resize", () => movePillTo(hoveredLink || activeLink));

  updateActiveSectionFromScroll();
}

// Seamless infinite skills marquee (builds all strips from single #skills-source list)
const skillsSource = document.getElementById("skills-source");
const skillsMarquees = Array.from(document.querySelectorAll(".skills-marquee"));

if (skillsSource && skillsMarquees.length > 0) {
  const baseItems = Array.from(skillsSource.children).map((item) => item.cloneNode(true));

  function buildMarquee(marquee) {
    if (marquee.dataset.built === "true" || marquee.offsetWidth === 0 || baseItems.length === 0) {
      return;
    }

    const track = marquee.querySelector(".skills-track");
    if (!track) return;

    const offset = Number(marquee.dataset.offset || 0) % baseItems.length;
    const rotated = [...baseItems.slice(offset), ...baseItems.slice(0, offset)];

    let list = track.querySelector(".skills-list");
    if (!list) {
      list = document.createElement("ul");
      list.className = "skills-list";
      rotated.forEach((item) => list.appendChild(item.cloneNode(true)));
      track.appendChild(list);
    }

    while (list.offsetWidth < marquee.offsetWidth) {
      rotated.forEach((item) => {
        const extra = item.cloneNode(true);
        extra.setAttribute("aria-hidden", "true");
        list.appendChild(extra);
      });
    }

    const trackClone = list.cloneNode(true);
    trackClone.setAttribute("aria-hidden", "true");
    track.appendChild(trackClone);
    marquee.dataset.built = "true";
  }

  function syncSkillsMarquees() {
    skillsMarquees.forEach(buildMarquee);
  }

  syncSkillsMarquees();
  window.addEventListener("resize", syncSkillsMarquees);
}

// Theme toggle switch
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

// Contact form placeholder handler
const contactForm = document.querySelector(".contact-form");
const formStatus = document.querySelector(".form-status");

if (contactForm && formStatus) {
  contactForm.addEventListener("submit", (event) => {
    event.preventDefault();
    formStatus.textContent = "Connect a Formspree/Web3Forms endpoint in action to receive submissions.";
  });
}
