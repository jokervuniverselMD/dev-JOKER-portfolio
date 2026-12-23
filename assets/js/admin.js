
(() => {
  "use strict";

  const config = window.JOKER_CONFIG || {};
  const statusLogin = document.getElementById("login-status");
  const statusAdmin = document.getElementById("admin-status");
  const loginPanel = document.getElementById("login-panel");
  const dashboard = document.getElementById("dashboard");

  if (!window.supabase || !config.SUPABASE_URL ||
      !config.SUPABASE_ANON_KEY ||
      config.SUPABASE_URL.includes("COLLE_ICI") ||
      config.SUPABASE_ANON_KEY.includes("COLLE_ICI")) {
    if (statusLogin) {
      statusLogin.textContent =
        "Configuration Supabase manquante. Complète assets/js/config.js.";
    }
    return;
  }

  const client = window.supabase.createClient(
    config.SUPABASE_URL,
    config.SUPABASE_ANON_KEY
  );

  let content = {
    profile: { name: "", title: "", bio: "", email: "" },
    skills: [],
    projects: [],
    socials: []
  };

  const say = (element, message) => {
    if (element) element.textContent = message;
  };

  async function isAdmin(user) {
    const { data, error } = await client
      .from("admin_users")
      .select("user_id")
      .eq("user_id", user.id)
      .maybeSingle();

    if (error) throw error;
    return Boolean(data);
  }

  function showDashboard() {
    loginPanel.classList.add("hidden");
    dashboard.classList.remove("hidden");
  }

  function showLogin() {
    dashboard.classList.add("hidden");
    loginPanel.classList.remove("hidden");
  }

  async function loadContent() {
    const { data, error } = await client
      .from("portfolio_content")
      .select("content")
      .eq("id", 1)
      .single();

    if (error) throw error;

    content = {
      profile: data.content?.profile || {},
      skills: data.content?.skills || [],
      projects: data.content?.projects || [],
      socials: data.content?.socials || []
    };

    fillForms();
    renderLists();
  }

  function fillForms() {
    document.getElementById("profile-name").value =
      content.profile.name || "";
    document.getElementById("profile-title").value =
      content.profile.title || "";
    document.getElementById("profile-bio").value =
      content.profile.bio || "";
    document.getElementById("profile-email").value =
      content.profile.email || "";
  }

  async function saveContent(message) {
    const { error } = await client
      .from("portfolio_content")
      .update({ content })
      .eq("id", 1);

    if (error) throw error;
    renderLists();
    say(statusAdmin, message || "Modifications enregistrées.");
  }

  function makeListItem(label, description, onDelete) {
    const wrapper = document.createElement("div");
    wrapper.style.cssText =
      "padding:12px;margin:10px 0;border:1px solid #263844;border-radius:9px;";

    const title = document.createElement("strong");
    title.textContent = label;

    const detail = document.createElement("p");
    detail.textContent = description || "";
    detail.style.cssText = "color:#91a5b2;margin-top:5px;";

    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "danger";
    remove.textContent = "Supprimer";
    remove.addEventListener("click", onDelete);

    wrapper.append(title, detail, remove);
    return wrapper;
  }

  function renderLists() {
    const skills = document.getElementById("skills-list");
    const projects = document.getElementById("projects-list");
    const socials = document.getElementById("socials-list");

    skills.replaceChildren();
    projects.replaceChildren();
    socials.replaceChildren();

    content.skills.forEach((item, index) => {
      skills.appendChild(makeListItem(
        item.name,
        "Niveau : " + item.level + " / 6",
        async () => {
          content.skills.splice(index, 1);
          await saveContent("Compétence supprimée.");
        }
      ));
    });

    content.projects.forEach((item, index) => {
      projects.appendChild(makeListItem(
        item.name,
        item.description,
        async () => {
          content.projects.splice(index, 1);
          await saveContent("Projet supprimé.");
        }
      ));
    });

    content.socials.forEach((item, index) => {
      socials.appendChild(makeListItem(
        item.name,
        item.url,
        async () => {
          content.socials.splice(index, 1);
          await saveContent("Réseau social supprimé.");
        }
      ));
    });
  }

  document.getElementById("login-form").addEventListener(
    "submit", async (event) => {
      event.preventDefault();
      say(statusLogin, "Connexion en cours...");

      const email = document.getElementById("admin-email").value.trim();
      const password =
        document.getElementById("admin-password").value;

      const { data, error } = await client.auth.signInWithPassword({
        email,
        password
      });

      if (error) {
        say(statusLogin, "Connexion refusée : " + error.message);
        return;
      }

      try {
        if (!await isAdmin(data.user)) {
          await client.auth.signOut();
          say(statusLogin,
            "Ce compte n'est pas autorisé à accéder à l'administration.");
          return;
        }

        await loadContent();
        showDashboard();
        say(statusAdmin, "Connexion administrateur réussie.");
      } catch (err) {
        say(statusLogin, "Erreur : " + err.message);
        await client.auth.signOut();
      }
    }
  );

  document.getElementById("logout-button").addEventListener(
    "click", async () => {
      await client.auth.signOut();
      showLogin();
      say(statusLogin, "Vous êtes déconnecté.");
    }
  );

  document.getElementById("profile-form").addEventListener(
    "submit", async (event) => {
      event.preventDefault();

      content.profile = {
        name: document.getElementById("profile-name").value.trim(),
        title: document.getElementById("profile-title").value.trim(),
        bio: document.getElementById("profile-bio").value.trim(),
        email: document.getElementById("profile-email").value.trim()
      };

      try {
        await saveContent("Profil mis à jour.");
      } catch (err) {
        say(statusAdmin, "Erreur : " + err.message);
      }
    }
  );

  document.getElementById("skill-form").addEventListener(
    "submit", async (event) => {
      event.preventDefault();

      content.skills.push({
        name: document.getElementById("skill-name").value.trim(),
        level: Number(document.getElementById("skill-level").value)
      });

      try {
        await saveContent("Compétence ajoutée.");
        event.target.reset();
      } catch (err) {
        say(statusAdmin, "Erreur : " + err.message);
      }
    }
  );

  document.getElementById("project-form").addEventListener(
    "submit", async (event) => {
      event.preventDefault();

      content.projects.push({
        name: document.getElementById("project-name").value.trim(),
        description:
          document.getElementById("project-description").value.trim(),
        link: document.getElementById("project-link").value.trim()
      });

      try {
        await saveContent("Projet ajouté.");
        event.target.reset();
      } catch (err) {
        say(statusAdmin, "Erreur : " + err.message);
      }
    }
  );

  document.getElementById("social-form").addEventListener(
    "submit", async (event) => {
      event.preventDefault();

      content.socials.push({
        name: document.getElementById("social-name").value.trim(),
        url: document.getElementById("social-link").value.trim()
      });

      try {
        await saveContent("Réseau social ajouté.");
        event.target.reset();
      } catch (err) {
        say(statusAdmin, "Erreur : " + err.message);
      }
    }
  );

  document.getElementById("password-form").addEventListener(
    "submit", async (event) => {
      event.preventDefault();

      const password = document.getElementById("new-password").value;

      if (password.length < 8) {
        say(statusAdmin, "Le mot de passe doit contenir au moins 8 caractères.");
        return;
      }

      const { error } = await client.auth.updateUser({
        password
      });

      if (error) {
        say(statusAdmin, "Erreur : " + error.message);
      } else {
        event.target.reset();
        say(statusAdmin, "Mot de passe modifié avec succès.");
      }
    }
  );

  async function restoreSession() {
    const { data } = await client.auth.getSession();
    const user = data.session?.user;

    if (!user) return;

    try {
      if (await isAdmin(user)) {
        await loadContent();
        showDashboard();
      } else {
        await client.auth.signOut();
      }
    } catch (err) {
      say(statusLogin, "Erreur : " + err.message);
    }
  }

  restoreSession();
})();
