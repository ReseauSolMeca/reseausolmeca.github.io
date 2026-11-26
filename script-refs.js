// Chargement des références bibliographiques depuis articles.csv
// Colonnes attendues : thematique;tags;titre;meta;resume;lien;texte_lien
Papa.parse("articles.csv", {
  download: true,
  header: true,
  delimiter: ";",
  skipEmptyLines: true,
  complete: function(results) {
    const articles = results.data.filter(
      article => article.thematique && article.thematique.trim()
    );
    const tagsByTheme = {};

    articles.forEach(article => {
      const themeId = article.thematique.trim();
      const section = document.getElementById(themeId);

      if (!tagsByTheme[themeId]) {
        tagsByTheme[themeId] = new Set();
      }

      const parsedTags = article.tags
        ? article.tags.split(",").map(t => t.trim()).filter(Boolean)
        : [];

      parsedTags.forEach(tag => tagsByTheme[themeId].add(tag));

      if (section) {
        const grid = section.querySelector(".document-grid");
        if (grid) {
          const tagsHtml = parsedTags
            .map(tag => `<span class="doc-tag">${tag}</span>`)
            .join("");

          const card = document.createElement("div");
          card.className = "document-card";
          card.dataset.tags = parsedTags.map(t => t.toLowerCase()).join("|");

          card.innerHTML = `
            ${tagsHtml ? `<div class="doc-tags">${tagsHtml}</div>` : ""}
            <h3>${article.titre || ""}</h3>
            <p class="doc-meta">${article.meta || ""}</p>
            <p>${article.resume || ""}</p>
            <a href="${article.lien || "#"}" class="doc-link" target="_blank" rel="noopener noreferrer">${article.texte_lien || "Consulter"}</a>
          `;

          grid.appendChild(card);
        }
      }
    });

    // Génération des filtres par mots-clés et du compteur par thématique
    Object.entries(tagsByTheme).forEach(([themeId, uniqueTags]) => {
      const section = document.getElementById(themeId);
      if (!section) return;

      const filtersContainer = section.querySelector(".filters");
      const grid = section.querySelector(".document-grid");
      if (!filtersContainer || !grid) return;

      const activeTags = new Set();
      filtersContainer.innerHTML = "";

      const countEl = document.createElement("span");
      countEl.className = "filter-count";
      countEl.setAttribute("aria-live", "polite");

      const updateCountText = (visibleCount) => {
        countEl.textContent =
          visibleCount <= 1
            ? `${visibleCount} article affiché`
            : `${visibleCount} articles affichés`;
      };

      const applyFilter = () => {
        const cards = grid.querySelectorAll(".document-card");
        let visibleCount = 0;

        cards.forEach(card => {
          if (activeTags.size === 0) {
            card.style.display = "";
            visibleCount++;
            return;
          }

          const cardTags = (card.dataset.tags || "").split("|").filter(Boolean);
          const matchesAny = Array.from(activeTags).some(selectedTag =>
            cardTags.includes(selectedTag)
          );

          if (matchesAny) {
            card.style.display = "";
            visibleCount++;
          } else {
            card.style.display = "none";
          }
        });

        updateCountText(visibleCount);
      };

      uniqueTags.forEach(tag => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "filter-tag";
        btn.textContent = tag;
        btn.setAttribute("aria-pressed", "false");

        btn.addEventListener("click", () => {
          const normalized = tag.toLowerCase();

          if (activeTags.has(normalized)) {
            activeTags.delete(normalized);
            btn.classList.remove("active");
            btn.setAttribute("aria-pressed", "false");
          } else {
            activeTags.add(normalized);
            btn.classList.add("active");
            btn.setAttribute("aria-pressed", "true");
          }

          applyFilter();
        });

        filtersContainer.appendChild(btn);
      });

      filtersContainer.appendChild(countEl);
      applyFilter();
    });
  },
  error: function(err) {
    console.error("Erreur lors du chargement du CSV :", err);
  }
});