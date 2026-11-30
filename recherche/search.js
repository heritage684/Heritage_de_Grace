const searchInput =
  document.getElementById('search-input');

const resultsContainer =
  document.getElementById('search-results');

fetch('../search-index.json')
  .then(response => response.json())
  .then(index => {

    function search(query) {

      query = query.toLowerCase();

      const matches = index.filter(item => {

        return (
          item.title.toLowerCase().includes(query) ||
          item.author.toLowerCase().includes(query) ||
          item.theme.toLowerCase().includes(query) ||
          item.verses.toLowerCase().includes(query) ||
          item.keywords.toLowerCase().includes(query)
        );
      });

      renderResults(matches);
    }

    function renderResults(matches) {

      if (!matches.length) {

        resultsContainer.innerHTML =
          '<p>Aucun résultat trouvé.</p>';

        return;
      }

      resultsContainer.innerHTML =
        matches.map(item => `

          <article class="book-card">

            <span class="card-number">
              ${item.type}
            </span>

            <h3>${item.title}</h3>

            <p class="card-meta">
              ${item.author}
            </p>

            <a class="text-link"
              href="${item.url}">
              Ouvrir →
            </a>

          </article>

        `).join('');
    }

    searchInput.addEventListener(
      'input',
      () => search(searchInput.value)
    );

    const urlQuery =
      new URLSearchParams(window.location.search)
        .get('q');

    if (urlQuery) {

      searchInput.value = urlQuery;

      search(urlQuery);
    }
  });
