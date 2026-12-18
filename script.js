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
  // Extract skill name from <title> / data-name / text for instant CSS hover labels
  Array.from(skillsSource.children).forEach((item) => {
    const titleEl = item.querySelector("svg title");
    const name =
      item.getAttribute("data-name") ||
      titleEl?.textContent?.trim() ||
      item.textContent.trim();

    if (name) {
      item.setAttribute("data-name", name);
      item.setAttribute("aria-label", name);
    }
    if (titleEl) {
      titleEl.remove();
    }
  });

  const baseItems = Array.from(skillsSource.children).map((item) => item.cloneNode(true));
  let cloneUid = 0;

  // Ensure cloned inline SVGs with internal <mask>/<filter>/<gradient> IDs stay unique
  function cloneSkillItem(item) {
    const clone = item.cloneNode(true);
    const idNodes = clone.querySelectorAll("[id]");
    if (idNodes.length === 0) return clone;

    cloneUid += 1;
    const suffix = `-c${cloneUid}`;
    const idMap = new Map();

    idNodes.forEach((node) => {
      const oldId = node.getAttribute("id");
      if (oldId) {
        const newId = `${oldId}${suffix}`;
        idMap.set(oldId, newId);
        node.setAttribute("id", newId);
      }
    });

    clone.querySelectorAll("*").forEach((el) => {
      for (const attr of Array.from(el.attributes)) {
        if (!attr.value.includes("url(#")) continue;
        let updated = attr.value;
        idMap.forEach((newId, oldId) => {
          updated = updated.replaceAll(`url(#${oldId})`, `url(#${newId})`);
        });
        if (updated !== attr.value) {
          el.setAttribute(attr.name, updated);
        }
      }
    });

    return clone;
  }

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
      rotated.forEach((item) => list.appendChild(cloneSkillItem(item)));
      track.appendChild(list);
    }

    while (list.offsetWidth < marquee.offsetWidth) {
      rotated.forEach((item) => {
        const extra = cloneSkillItem(item);
        extra.setAttribute("aria-hidden", "true");
        list.appendChild(extra);
      });
    }

    const trackClone = list.cloneNode(true);
    trackClone.setAttribute("aria-hidden", "true");
    trackClone.querySelectorAll("li").forEach((li) => {
      const fresh = cloneSkillItem(li);
      li.replaceWith(fresh);
    });
    track.appendChild(trackClone);
    marquee.dataset.built = "true";

    // Explicit hover handlers so pausing and name label work across all rows & browsers
    track.querySelectorAll("li").forEach((li) => {
      li.addEventListener("mouseenter", () => {
        track.classList.add("is-paused");
        marquee.classList.add("is-active");
        li.classList.add("is-hovered");
      });

      li.addEventListener("mouseleave", () => {
        track.classList.remove("is-paused");
        marquee.classList.remove("is-active");
        li.classList.remove("is-hovered");
      });
    });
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
