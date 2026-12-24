// ==========================================
// CONFIGURATION DU PORTFOLIO
// ==========================================

let portfolioProjects = [];
let activeCategory = "Tous";

const categories = [
  "Tous",
  "DevOps",
  "Système",
  "Réseau",
  "Sécurité",
  "Intelligence artificielle",
  "Full Stack"
];


// ==========================================
// CHARGEMENT DES DONNÉES
// ==========================================

async function loadPortfolio() {
  const grid = document.getElementById("project-grid");

  try {
    const response = await fetch("data.json");

    if (!response.ok) {
      throw new Error("Impossible de charger data.json");
    }

    const data = await response.json();

    // Profil professionnel
    document.title =
      `${data.profile.name} | Full Stack & DevOps`;

    document.getElementById("intro").textContent =
      data.profile.intro;

    document.getElementById("about-description").textContent =
      data.profile.about;

    document.getElementById("contact-text").textContent =
      data.profile.contactText;

    document.getElementById("email-link").href =
      `mailto:${data.profile.email}`;

    // Statistiques
    document.getElementById("project-count").textContent =
      String(data.projects.length).padStart(2, "0");

    document.getElementById("skill-count").textContent =
      String(data.skills.length).padStart(2, "0");

    // Chargement des compétences
    renderSkills(data.skills);

    // Chargement et classification des projets
    portfolioProjects = data.projects.map((project, index) => ({
      ...project,
      category: project.category || getCategory(project.symbol),
      featured: project.featured ?? index < 2
    }));

    // Affichage des filtres
    renderFilters();

    // Affichage des projets
    renderProjects();

  } catch (error) {
    grid.innerHTML = `
      <p class="loading">
        Erreur de chargement : ${escapeHTML(error.message)}.
        Vérifie ton fichier data.json et ton serveur local.
      </p>
    `;

    console.error("Erreur Portfolio :", error);
  }
}


// ==========================================
// AFFICHAGE DES COMPÉTENCES
// ==========================================

function renderSkills(skills) {
  const tags = document.getElementById("skill-tags");
  const skillsList = document.getElementById("skills-list");

  tags.innerHTML = skills.map(skill => `
    <span>${escapeHTML(skill.name)}</span>
  `).join("");

  skillsList.innerHTML = skills.map(skill => {

    const level = Math.max(
      0,
      Math.min(100, Number(skill.level) || 0)
    );

    return `
      <div class="skill-row">

        <span>${escapeHTML(skill.name)}</span>

        <span>${level}%</span>

        <div class="skill-bar">
          <i style="width: ${level}%"></i>
        </div>

      </div>
    `;

  }).join("");
}


// ==========================================
// CLASSIFICATION DES PROJETS
// ==========================================

function getCategory(symbol) {

  const categoryMap = {
    "IaC": "DevOps",
    "AUT": "DevOps",
    "OPS": "DevOps",
    "SSH": "Sécurité",
    "SYS": "Système",
    "BAK": "Système",
    "NET": "Réseau",
    "AI": "Intelligence artificielle",
    "APP": "Full Stack",
    "API": "Full Stack",
    "SEC": "Sécurité",
    "WEB": "Full Stack",
    "DEV": "Full Stack"
  };

  return categoryMap[symbol] || "Full Stack";
}


// ==========================================
// FILTRES DES PROJETS
// ==========================================

function renderFilters() {

  const grid = document.getElementById("project-grid");

  let filterContainer =
    document.getElementById("project-filters");

  // Création automatique du conteneur
  if (!filterContainer) {

    filterContainer = document.createElement("div");

    filterContainer.id = "project-filters";
    filterContainer.className = "project-filters";

    grid.before(filterContainer);
  }

  filterContainer.innerHTML = categories.map(category => `

    <button
      type="button"
      class="filter-button ${category === activeCategory ? "active" : ""}"
      data-category="${escapeHTML(category)}"
      aria-pressed="${category === activeCategory}"
    >
      ${escapeHTML(category)}
    </button>

  `).join("");

  filterContainer.querySelectorAll(".filter-button")
    .forEach(button => {

      button.addEventListener("click", () => {

        activeCategory = button.dataset.category;

        renderFilters();
        renderProjects();

      });

    });
}


// ==========================================
// AFFICHAGE DES PROJETS
// ==========================================

function renderProjects() {

  const grid = document.getElementById("project-grid");

  const filteredProjects = portfolioProjects.filter(project => {

    return activeCategory === "Tous" ||
      project.category === activeCategory;

  });

  if (filteredProjects.length === 0) {

    grid.innerHTML = `
      <p class="loading">
        Aucun projet disponible dans cette catégorie.
      </p>
    `;

    return;
  }

  grid.innerHTML = filteredProjects
    .map(project => createProjectCard(project))
    .join("");
}


// ==========================================
// CRÉATION D'UNE CARTE PROJET
// ==========================================

function createProjectCard(project) {

  const imageURL = safeURL(project.image, true);
  const githubURL = safeURL(project.github || project.link);
  const demoURL = safeURL(project.demo);
  const documentURL = safeURL(project.documentation, true);
  const architectureURL = safeURL(project.architecture, true);

  return `

    <article class="project-card ${project.featured ? "featured" : ""}">

      <div class="project-image">

        ${project.featured ? `
          <span class="featured-badge">
            ★ Projet récent
          </span>
        ` : ""}

        ${imageURL ? `

          <img
            src="${imageURL}"
            alt="${escapeHTML(project.title)}"
            loading="lazy"
          >

        ` : `

          <span class="image-code">
            ${escapeHTML(project.symbol || "</>")}
          </span>

        `}

      </div>

      <div class="project-content">

        <span class="project-category">
          ${escapeHTML(project.category)}
        </span>

        <h3>${escapeHTML(project.title)}</h3>

        <p>${escapeHTML(project.description)}</p>

        <div class="project-footer">

          <div class="project-tech">

            ${(project.technologies || []).map(tech => `

              <span>${escapeHTML(tech)}</span>

            `).join("")}

          </div>

          <div class="project-actions">

            ${githubURL ? `

              <a
                class="project-link"
                href="${githubURL}"
                target="_blank"
                rel="noopener noreferrer"
              >
                ${project.github ? "Code source" : "Voir le projet"} ↗
              </a>

            ` : ""}

            ${demoURL ? `

              <a
                class="project-link"
                href="${demoURL}"
                target="_blank"
                rel="noopener noreferrer"
              >
                Démonstration ↗
              </a>

            ` : ""}

            ${documentURL ? `

              <a
                class="project-link documentation-link"
                href="${documentURL}"
                target="_blank"
                rel="noopener noreferrer"
              >
                Guide technique ↗
              </a>

            ` : ""}

            ${architectureURL ? `

              <a
                class="project-link"
                href="${architectureURL}"
                target="_blank"
                rel="noopener noreferrer"
              >
                Architecture ↗
              </a>

            ` : ""}

          </div>

        </div>

      </div>

    </article>

  `;
}


// ==========================================
// SÉCURISATION DU CONTENU HTML
// ==========================================

function escapeHTML(value) {

  return String(value ?? "").replace(/[&<>"']/g, char => ({

    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"

  }[char]));

}


// ==========================================
// VALIDATION DES URL
// ==========================================

function safeURL(value, allowLocal = false) {

  if (!value) return "";

  const url = String(value).trim();

  // Autorisation des liens HTTP et HTTPS
  try {

    const parsedURL = new URL(url);

    if (["http:", "https:"].includes(parsedURL.protocol)) {
      return escapeHTML(parsedURL.href);
    }

  } catch {
    // Vérification éventuelle d'un chemin local
  }

  // Autorisation des ressources locales du portfolio
  if (
    allowLocal &&
    /^(\.\/)?assets\/[a-zA-Z0-9_./-]+$/.test(url) &&
    !url.includes("..")
  ) {
    return escapeHTML(url);
  }

  return "";
}

// ==========================================
// GESTION DU FORMULAIRE DE CONTACT
// ==========================================

function initContactForm() {
    const form = document.getElementById("contact-form");
    const status = document.getElementById("contact-status");
    const button = form.querySelector('button[type="submit"]');

    form.addEventListener("submit", async (event) => {
        event.preventDefault();
        button.disabled = true;
        status.textContent = "Envoi en cours...";

        try {

            const isOVH = [
    "portfolio.zaaine.com",
    "www.portfolio.zaaine.com"
].includes(window.location.hostname);

const endpoint = isOVH ? "/contact.php" : "/api/contact";

const response = await fetch(endpoint, {
    method: "POST",
    headers: {
        "X-Portfolio-TP": "1"
    }
});

            if (!response.ok) {
                throw new Error(`Erreur HTTP : ${response.status}`);
            }
            const result = await response.json();
            console.log(result);
            const group = result.messages?.[0]?.status?.groupName;
            if (!["PENDING", "DELIVERED"].includes(group)) {
                throw new Error("Demande SMS refusée");
            }
            status.textContent = "Demande SMS acceptée !";
            form.reset();
        } catch (error) {
            status.textContent = "Erreur : " + error.message;
        } finally {
            button.disabled = false;
        }
    });
}

// ==========================================
// INITIALISATION
// ==========================================

document.addEventListener("DOMContentLoaded", () => {

  document.getElementById("year").textContent =
    new Date().getFullYear();

  loadPortfolio();
   initContactForm();

});