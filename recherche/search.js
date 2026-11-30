const searchInput = document.getElementById("search-input");
const resultsContainer = document.getElementById("search-results");

fetch("../search-index.json")
  .then(response => response.json())
  .then(index => {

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
      search(searchInput.value);
    });

    const q = new URLSearchParams(window.location.search).get("q");

    if (q) {
      searchInput.value = q;
      search(q);
    }

  });,
{
  "title": "La souveraineté de Dieu",
  "type": "Livre",
  "author": "Arthur Pink",
  "theme": "Dieu",
  "verses": "Romains 8:28",
  "keywords": "souveraineté providence salut grâce décret élection",
  "url": "/Patrimoine_de_Grace/livres/souverainete-de-dieu/"
}
{
  "title": "Arthur W. Pink",
  "type": "Auteur",
  "author": "Arthur W. Pink",
  ...
}{
  "title": "Évangile",
  "type": "Thème",
  ...
}
