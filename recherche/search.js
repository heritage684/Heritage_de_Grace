const searchInput = document.getElementById("search-input");
const resultsContainer = document.getElementById("search-results");

const BASE = "/Heritage_de_Grace/";
// Ouverture et fermeture du panneau de filtres

const filtersButton = document.getElementById("toggle-filters");
const filtersPanel = document.getElementById("search-filters");

if (filtersButton && filtersPanel) {

  filtersButton.addEventListener("click", () => {

    const isOpen = !filtersPanel.hidden;

    filtersPanel.hidden = isOpen;

    filtersButton.setAttribute(
      "aria-expanded",
      String(!isOpen)
    );

  });

  // Ouvrir les filtres depuis la page d'accueil
  const params = new URLSearchParams(window.location.search);

if (params.get("filters") === "open") {

  filtersPanel.hidden = false;

  filtersButton.setAttribute(
    "aria-expanded",
    "true"
  );

}

}

// Normaliser les textes pour faciliter les recherches
function normalize(text) {
  return String(text || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

// Sécuriser les textes affichés dans le HTML
function escapeHTML(text) {
  return String(text ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[char]));
}

// Charger les deux index
Promise.all([
  fetch(BASE + "search-index.json"),
  fetch(BASE + "search-texts.json")
])
.then(async responses => {
  for (const response of responses) {
    if (!response.ok) {
      throw new Error("Impossible de charger un index.");
    }
  }

  return Promise.all(responses.map(response => response.json()));
})
.then(([index, texts]) => {
   // Récupérer la recherche et les filtres transmis depuis l'accueil

const params = new URLSearchParams(window.location.search);

const q = params.get("q") || "";

const selectedFilters = {
  type: params.get("type") || "",
  author: params.get("author") || "",
  category: params.get("category") || "",
  century: params.get("century") || "",
  subject: params.get("subject") || ""
};

searchInput.value = q;


    // Remplir automatiquement les filtres de la page Recherche

  function fillFilter(id, values) {

    const select = document.getElementById(id);

    if (!select) return;

    const uniqueValues = [...new Set(values.filter(Boolean))]
      .sort((a, b) => a.localeCompare(b, "fr"));

    uniqueValues.forEach(value => {

      const option = document.createElement("option");

      option.value = value;
      option.textContent = value;

      select.appendChild(option);

    });

  }

  fillFilter(
    "filter-author",
    index.map(item => item.author)
  );

  fillFilter(
    "filter-category",
    index.map(item => item.category)
  );

  fillFilter(
    "filter-century",
    index.map(item => item.century)
  );

  fillFilter(
    "filter-subject",
    index.flatMap(item =>
      Array.isArray(item.subjects) ? item.subjects : []
    )
  );

function search(query) {

  const normalizedQuery = normalize(query);

  // Récupérer les filtres choisis
  const filters = {
    type: selectedFilters.type,
    author: normalize(selectedFilters.author),
    category: normalize(selectedFilters.category),
    century: normalize(selectedFilters.century),
    subject: normalize(selectedFilters.subject)
  };

  const hasFilters = Object.values(filters).some(Boolean);

  // Si aucun mot et aucun filtre : ne rien afficher
  if (!normalizedQuery && !hasFilters) {
    resultsContainer.innerHTML = "";
    return;
  }

  // Vérifier les filtres d'un élément
  function matchesFilters(item) {

    if (filters.type && item.type !== filters.type) {
      return false;
    }

    if (filters.author &&
        normalize(item.author) !== filters.author) {
      return false;
    }

    if (filters.category &&
        normalize(item.category) !== filters.category) {
      return false;
    }

    if (filters.century &&
        normalize(item.century) !== filters.century) {
      return false;
    }

    if (filters.subject) {

      const subjects = Array.isArray(item.subjects)
        ? item.subjects.map(normalize)
        : [];

      if (!subjects.includes(filters.subject)) {
        return false;
      }
    }

    return true;
  }

  // Rechercher dans le catalogue
  const catalogMatches = index
    .filter(matchesFilters)
    .map(item => {

      const title = normalize(item.title);
      const author = normalize(item.author);
      const theme = normalize(item.theme);
      const category = normalize(item.category);
      const subjects = normalize(
        Array.isArray(item.subjects)
          ? item.subjects.join(" ")
          : item.subjects
      );
      const verses = normalize(item.verses);
      const keywords = normalize(item.keywords);

      let score = 0;

      if (!normalizedQuery) {
        score = 10;
      }
      else if (title === normalizedQuery) {
        score = 100;
      }
      else if (title.includes(normalizedQuery)) {
        score = 80;
      }
      else if (author.includes(normalizedQuery)) {
        score = 60;
      }
      else if (
        theme.includes(normalizedQuery) ||
        category.includes(normalizedQuery) ||
        subjects.includes(normalizedQuery)
      ) {
        score = 40;
      }
      else if (
        verses.includes(normalizedQuery) ||
        keywords.includes(normalizedQuery)
      ) {
        score = 20;
      }

      return { ...item, score };
    })
    .filter(item => item.score > 0)
    .sort((a, b) => b.score - a.score);

  // Rechercher dans le contenu des livres
  const textMatches = texts.filter(item => {

    if (filters.type && filters.type !== "livre") {
      return false;
    }

    if (filters.author &&
        normalize(item.author) !== filters.author) {
      return false;
    }

    const book = index.find(entry =>
      entry.type === "livre" &&
      normalize(entry.title) === normalize(item.title)
    );

    if (filters.category &&
        normalize(book?.category) !== filters.category) {
      return false;
    }

    if (filters.century &&
        normalize(book?.century) !== filters.century) {
      return false;
    }

    if (filters.subject) {

      const subjects = Array.isArray(book?.subjects)
        ? book.subjects.map(normalize)
        : [];

      if (!subjects.includes(filters.subject)) {
        return false;
      }
    }

    if (!normalizedQuery) {
      return true;
    }

    const content = [
      item.title,
      item.author,
      item.chapter,
      item.text
    ].join(" ");

    return normalize(content).includes(normalizedQuery);
  });

  display(catalogMatches, textMatches, normalizedQuery);
}

  function makeExcerpt(text, query) {

    const original = String(text || "");
    const normalized = normalize(original);

    const position = normalized.indexOf(query);

    if (position === -1) {
      return escapeHTML(original.slice(0, 180)) +
        (original.length > 180 ? "…" : "");
    }

    const start = Math.max(0, position - 70);
    const end = Math.min(original.length, position + query.length + 110);

    return (start > 0 ? "…" : "") +
      escapeHTML(original.slice(start, end)) +
      (end < original.length ? "…" : "");
  }

  function safeURL(url) {
    const value = String(url || "");

    return value.startsWith(BASE) &&
      !value.startsWith("//") &&
      !/[\s"'<>]/.test(value)
      ? escapeHTML(value)
      : "#";
  }

  function display(catalogMatches, textMatches, query) {

    if (catalogMatches.length === 0 && textMatches.length === 0) {
      resultsContainer.innerHTML = "<p>Aucun résultat trouvé.</p>";
      return;
    }

    let html = "";

    if (catalogMatches.length > 0) {

      html += "<h3>Dans la bibliothèque</h3>";

      html += catalogMatches.map(item => `
        <article class="book-card search-card">

          <span class="search-type">
            ${escapeHTML({
              article: "📄 Article",
              livre: "📖 Livre",
              auteur: "👤 Auteur",
              "thème": "🏛️ Thème"
            }[item.type] || item.type)}
          </span>

          <h3>${escapeHTML(item.title)}</h3>

          <div class="search-meta">
            <p><strong>Auteur :</strong> ${escapeHTML(item.author || "—")}</p>
            <p><strong>Thème :</strong> ${escapeHTML(item.theme || "—")}</p>
            <p><strong>Références :</strong> ${escapeHTML(item.verses || "—")}</p>
          </div>

                    <a class="text-link" href="${safeURL(item.url)}">
            Consulter →
          </a>

        </article>
      `).join("");
    }

    // Résultats trouvés dans les textes des livres
    if (textMatches.length > 0) {

      html += "<h3>Dans les textes</h3>";

      html += textMatches.map(item => `
        <article class="book-card search-card">

          <span class="search-type">📖 Passage</span>

          <h3>${escapeHTML(item.title)}</h3>

          <p>
            <strong>Auteur :</strong>
            ${escapeHTML(item.author)}
          </p>

          <p>
            <strong>Chapitre :</strong>
            ${escapeHTML(item.chapter)}
          </p>

          <p class="search-excerpt">
            ${makeExcerpt(item.text, query)}
          </p>

          <a class="text-link" href="${safeURL(item.url)}">
            Lire le chapitre →
          </a>

        </article>
      `).join("");
    }

    resultsContainer.innerHTML = html;
  }

  // Lancer la recherche lorsque le visiteur écrit
  searchInput.addEventListener("input", () => {
    search(searchInput.value);
  });
// Connecter les filtres de la page Recherche

const filterIds = {
  type: "filter-type",
  author: "filter-author",
  category: "filter-category",
  century: "filter-century",
  subject: "filter-subject"
};

// Retrouver les listes déroulantes
const filterElements = {};

Object.entries(filterIds).forEach(([key, id]) => {

  const select = document.getElementById(id);

  if (select) {
    filterElements[key] = select;
  }

});

// Appliquer les filtres provenant de l'accueil
Object.entries(filterElements).forEach(([key, select]) => {

  select.value = selectedFilters[key] || "";

});

// Mettre à jour les résultats lorsqu'un filtre change
Object.entries(filterElements).forEach(([key, select]) => {

  select.addEventListener("change", () => {

    selectedFilters[key] = select.value;

    search(searchInput.value);

  });

});

// Effacer les filtres
const resetFiltersButton = document.getElementById("reset-filters");

if (resetFiltersButton) {

  resetFiltersButton.addEventListener("click", () => {

    Object.entries(filterElements).forEach(([key, select]) => {

      select.value = "";
      selectedFilters[key] = "";

    });

    search(searchInput.value);

  });

}

// Lancer la recherche après initialisation des filtres

search(searchInput.value);
})
.catch(error => {

  console.error("Erreur de recherche :", error);

  resultsContainer.textContent =
    "La recherche est momentanément indisponible.";

});
