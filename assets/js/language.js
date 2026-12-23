
/* JOKERDEV — FR / EN / ES */

(() => {
  const translations = {
    fr: {
      home: "Accueil",
      about: "À propos",
      skills: "Compétences",
      projects: "Projets",
      contact: "Contact",
      hero_title: "Développeur • Éducateur • Technologie",
      hero_text: "Code • Apprendre • Enseigner • Construire",
      view_projects: "Voir mes projets",
      contact_me: "Me contacter"
    },
    en: {
      home: "Home",
      about: "About",
      skills: "Skills",
      projects: "Projects",
      contact: "Contact",
      hero_title: "Developer • Educator • Technology",
      hero_text: "Code • Learn • Teach • Build",
      view_projects: "View my projects",
      contact_me: "Contact me"
    },
    es: {
      home: "Inicio",
      about: "Sobre mí",
      skills: "Habilidades",
      projects: "Proyectos",
      contact: "Contacto",
      hero_title: "Desarrollador • Educador • Tecnología",
      hero_text: "Programar • Aprender • Enseñar • Crear",
      view_projects: "Ver mis proyectos",
      contact_me: "Contáctame"
    }
  };

  const selector = document.getElementById("language");
  const supported = ["fr", "en", "es"];

  function applyLanguage(language) {
    const lang = supported.includes(language) ? language : "fr";
    document.documentElement.lang = lang;

    document.querySelectorAll("[data-i18n]").forEach(element => {
      const key = element.getAttribute("data-i18n");
      const translation = translations[lang][key];

      if (translation) {
        element.textContent = translation;
      }
    });

    if (selector) selector.value = lang;

    try {
      localStorage.setItem("jokerdev-language", lang);
    } catch (_) {
      // Le site reste utilisable si le stockage est indisponible.
    }
  }

  let initialLanguage = "fr";

  try {
    const saved = localStorage.getItem("jokerdev-language");
    if (supported.includes(saved)) initialLanguage = saved;
  } catch (_) {}

  if (selector) {
    selector.addEventListener("change", () => {
      applyLanguage(selector.value);
    });
  }

  applyLanguage(initialLanguage);
})();
