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
        <article class="book-card">

          <span class="card-number">
            ${item.type}
          </span>

          <h3>${item.title}</h3>

          <p class="card-meta">
            ${item.author}
          </p>

          <a class="text-link" href="${item.url}">
            Ouvrir →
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
