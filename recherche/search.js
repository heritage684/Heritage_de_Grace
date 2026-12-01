const searchInput = document.getElementById("search-input");const searchInputTop =
  document.getElementById("search-input-top");
const resultsContainer = document.getElementById("search-results");

fetch("/Heritage_de_Grace/search-index.json")
  .then(response => response.json())
  .then(index => {
    console.log("JSON chargé :", index);

    function search(query) {

      query = query.toLowerCase().trim();

      if (!query) {
        resultsContainer.innerHTML = "";
        return;
      }

      const matches = index.filter(item => {

        const text = [
          item.title,
          item.author,
          item.theme,
          item.verses,
          item.keywords
        ].join(" ").toLowerCase();

        return text.includes(query);
      });

      display(matches);
    }

    function display(matches) {

      if (matches.length === 0) {
        resultsContainer.innerHTML =
          "<p>Aucun résultat trouvé.</p>";
        return;
      }

    resultsContainer.innerHTML = matches.map(item => `

<article class="book-card search-card">

  <span class="search-type">
    ${item.type === "article" ? "📄 Article" :
      item.type === "livre" ? "📖 Livre" :
      item.type === "auteur" ? "👤 Auteur" :
      item.type === "thème" ? "🏛️ Thème" :
      item.type}
  </span>

  <h3>${item.title}</h3>

  <div class="search-meta">

    <p>
      <strong>Auteur :</strong>
      ${item.author || "—"}
    </p>

    <p>
      <strong>Thème :</strong>
      ${item.theme || "—"}
    </p>

    <p>
      <strong>Références :</strong>
      ${item.verses || "—"}
    </p>

  </div>

  <a class="text-link" href="${item.url}">
    Consulter →
  </a>

</article>

`).join("");

    }

    searchInput.addEventListener("input", () => {

  if (searchInputTop) {
    searchInputTop.value = searchInput.value;
  }

  search(searchInput.value);
}); if (searchInputTop) {

  searchInputTop.addEventListener("input", () => {

    searchInput.value = searchInputTop.value;

    search(searchInputTop.value);

  });

}

    const q = new URLSearchParams(window.location.search).get("q");

    if (q) {
      searchInput.value = q;
      search(q);
    }

  });
