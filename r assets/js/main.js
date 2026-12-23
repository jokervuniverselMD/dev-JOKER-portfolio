
/* ==========================================
   JOKERDEV V2 — INTERACTIVE ENGINE
   DEV KLINTHON
========================================== */

"use strict";

// 1. SCROLL REVEAL
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add("visible");
      revealObserver.unobserve(entry.target);
    }
  });
}, {
  threshold: 0.12
});

document.querySelectorAll(
  ".reveal, .card, .project-card, .skill-card"
).forEach(element => {
  element.classList.add("reveal");
  revealObserver.observe(element);
});

// 2. INTERACTIVE 3D CARDS
const cards = document.querySelectorAll(
  ".card, .project-card, .skill-card"
);

cards.forEach(card => {
  card.addEventListener("pointermove", event => {
    if (event.pointerType === "touch") return;

    const rect = card.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;

    const rotateY = (x - 0.5) * 12;
    const rotateX = (0.5 - y) * 12;

    card.style.transform =
      `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-5px)`;
  });

  card.addEventListener("pointerleave", () => {
    card.style.transform = "";
  });
});

// 3. MOBILE MENU
const menuButton = document.querySelector(
  "[data-menu-toggle]"
);

const navigation = document.querySelector(
  "[data-navigation]"
);

if (menuButton && navigation) {
  menuButton.addEventListener("click", () => {
    const isOpen = navigation.classList.toggle("menu-open");

    menuButton.setAttribute(
      "aria-expanded",
      String(isOpen)
    );
  });

  navigation.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", () => {
      navigation.classList.remove("menu-open");
      menuButton.setAttribute("aria-expanded", "false");
    });
  });
}

// 4. ACTIVE NAVIGATION
document.querySelectorAll(".nav-links a").forEach(link => {
  link.addEventListener("click", () => {
    document.querySelectorAll(".nav-links a")
      .forEach(item => item.classList.remove("active"));

    link.classList.add("active");
  });
});

// 5. CURRENT YEAR
document.querySelectorAll("[data-year]").forEach(element => {
  element.textContent = new Date().getFullYear();
});

// 6. PAGE LOADING
window.addEventListener("load", () => {
  document.body.classList.add("page-loaded");
});

// 7. THEME SWITCH
const themeButton = document.querySelector(
  "[data-theme-toggle]"
);

if (themeButton) {
  themeButton.addEventListener("click", () => {
    const light = document.body.classList.toggle("light-theme");

    themeButton.setAttribute(
      "aria-pressed",
      String(light)
    );
  });
}

// 8. BACK TO TOP
const topButton = document.querySelector(
  "[data-back-to-top]"
);

if (topButton) {
  window.addEventListener("scroll", () => {
    topButton.hidden = window.scrollY < 400;
  });

  topButton.addEventListener("click", () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  });
}

console.log(
  "%c JOKERDEV SYSTEM ONLINE ",
  "background:#07131e;color:#39f58b;font-size:16px;font-weight:bold;padding:12px"
);
