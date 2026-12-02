/* مَنْطِقُ التَّفَاعُلِ لِمَوْقِعِ الشَّيْخِ العَلَّامَةِ مُحَمَّدٍ أَمَانَ الجَامِيِّ رَحِمَهُ اللَّهُ */

(function () {
  const data = window.AL_JAMI_DATA;
  if (!data) return;

  const state = {
    bookCategory: "الكُلُّ",
    pearlTheme: "الكُلُّ",
    highlightedPearlId: null
  };

  const toArabicDigits = (n) =>
    String(n).replace(/\d/g, (d) => "٠١٢٣٤٥٦٧٨٩"[Number(d)]);

  const stripHarakat = (s) =>
    String(s)
      .replace(/[\u064B-\u065F\u0670\u0640]/g, "")
      .replace(/[أإآ]/g, "ا")
      .replace(/ة/g, "ه")
      .replace(/ى/g, "ي")
      .toLowerCase();

  const escapeHtml = (str) =>
    String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");

  /* ---------- Theme Toggle ---------- */
  const themeBtn = document.getElementById("theme-switch");
  const savedTheme = localStorage.getItem("al-jami-theme");
  if (savedTheme === "dark" || savedTheme === "light") {
    document.documentElement.setAttribute("data-theme", savedTheme);
    themeBtn.setAttribute("aria-pressed", String(savedTheme === "dark"));
  }

  themeBtn.addEventListener("click", () => {
    const next =
      document.documentElement.getAttribute("data-theme") === "dark"
        ? "light"
        : "dark";
    document.documentElement.setAttribute("data-theme", next);
    themeBtn.setAttribute("aria-pressed", String(next === "dark"));
    localStorage.setItem("al-jami-theme", next);
  });

  /* ---------- Mobile Menu ---------- */
  const masthead = document.querySelector(".masthead");
  const navToggle = document.getElementById("nav-toggle");
  navToggle.addEventListener("click", () => {
    const open = masthead.classList.toggle("is-menu-open");
    navToggle.setAttribute("aria-expanded", String(open));
  });

  document.querySelectorAll(".navbar__menu a").forEach((a) => {
    a.addEventListener("click", () => {
      masthead.classList.remove("is-menu-open");
      navToggle.setAttribute("aria-expanded", "false");
      document
        .querySelectorAll(".navbar__item")
        .forEach((li) => li.classList.remove("is-active"));
      const item = a.closest(".navbar__item");
      if (item) item.classList.add("is-active");
    });
  });

  /* ---------- Toast ---------- */
  const toastEl = document.getElementById("toast");
  let toastTimer = null;
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.removeAttribute("hidden");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.setAttribute("hidden", ""), 2200);
  }

  /* ---------- Modal ---------- */
  const modal = document.getElementById("reader-modal");
  const modalTitle = document.getElementById("modal-title");
  const modalBody = document.getElementById("modal-body");
  const modalClose = document.getElementById("modal-close");

  function openModal(title, html) {
    modalTitle.textContent = title;
    modalBody.innerHTML = html;
    modal.removeAttribute("hidden");
    document.body.style.overflow = "hidden";
    modalClose.focus();
  }

  function closeModal() {
    modal.setAttribute("hidden", "");
    document.body.style.overflow = "";
  }

  modalClose.addEventListener("click", closeModal);
  modal.addEventListener("click", (e) => {
    if (e.target === modal) closeModal();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !modal.hasAttribute("hidden")) closeModal();
  });

  function openBookModal(book) {
    openModal(
      book.title,
      `
        <div class="meta" style="margin-bottom:10px">
          <span class="badge">${escapeHtml(book.category)}</span>
          <span>${escapeHtml(book.volumes)}</span>
        </div>
        <p style="margin:0 0 12px">${escapeHtml(book.summary)}</p>
        <div class="modal__quote">
          <p class="modal__quote-label">مُقْتَطَفٌ مِنْ مَضْمُونِ الكِتَابِ</p>
          <p class="modal__quote-text">${escapeHtml(book.excerpt)}</p>
        </div>
      `
    );
  }

  document.getElementById("open-full-bio").addEventListener("click", () => {
    openModal(
      "التَّرْجَمَةُ الكَامِلَةُ لِلشَّيْخِ العَلَّامَةِ مُحَمَّدٍ أَمَانَ الجَامِيِّ رَحِمَهُ اللَّهُ",
      data.fullBiography
        .map((p) => `<p style="margin:0 0 12px;text-align:justify">${escapeHtml(p)}</p>`)
        .join("")
    );
  });

  document.getElementById("featured-book-btn").addEventListener("click", () => {
    const featured = data.works.find((w) => w.id === "al-sifat-al-ilahiyyah");
    if (featured) openBookModal(featured);
  });

  /* ---------- Works Tabs & List ---------- */
  const worksTabsEl = document.getElementById("works-tabs");
  const booksListEl = document.getElementById("books-list");

  function renderWorkTabs() {
    worksTabsEl.innerHTML = data.categories
      .map(
        (cat) => `
        <button
          type="button"
          role="tab"
          aria-selected="${state.bookCategory === cat}"
          class="${state.bookCategory === cat ? "is-active" : ""}"
          data-cat="${escapeHtml(cat)}"
        >${escapeHtml(cat)}</button>`
      )
      .join("");

    worksTabsEl.querySelectorAll("button").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.bookCategory = btn.dataset.cat;
        renderWorkTabs();
        renderBooks();
      });
    });
  }

  function renderBooks() {
    const items = data.works.filter(
      (w) => state.bookCategory === "الكُلُّ" || w.category === state.bookCategory
    );

    booksListEl.innerHTML = items
      .map(
        (w) => `
        <li>
          <button type="button" class="books__row" data-book-id="${escapeHtml(w.id)}">
            <span class="books__icon" aria-hidden="true">
              <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>
            </span>
            <span class="books__info">
              <span class="books__name">${escapeHtml(w.title)}</span>
              <span class="books__sub">${escapeHtml(w.summary)}</span>
            </span>
            <span class="books__n">${escapeHtml(w.volumes)}</span>
            <span class="books__go" aria-hidden="true">←</span>
          </button>
        </li>`
      )
      .join("");

    booksListEl.querySelectorAll(".books__row").forEach((row) => {
      row.addEventListener("click", () => {
        const book = data.works.find((w) => w.id === row.dataset.bookId);
        if (book) openBookModal(book);
      });
    });
  }

  /* ---------- Pearls ---------- */
  const pearlsFiltersEl = document.getElementById("pearls-filters");
  const pearlsListEl = document.getElementById("pearls-list");

  function renderPearlFilters() {
    pearlsFiltersEl.innerHTML = data.pearlThemes
      .map(
        (t) => `
        <button
          type="button"
          role="tab"
          aria-selected="${state.pearlTheme === t}"
          class="badge ${state.pearlTheme === t ? "is-active" : ""}"
          data-theme="${escapeHtml(t)}"
        >${escapeHtml(t)}</button>`
      )
      .join("");

    pearlsFiltersEl.querySelectorAll("button").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.pearlTheme = btn.dataset.theme;
        state.highlightedPearlId = null;
        renderPearlFilters();
        renderPearls();
      });
    });
  }

  function renderPearls() {
    const items = data.pearls.filter(
      (p) => state.pearlTheme === "الكُلُّ" || p.theme === state.pearlTheme
    );

    pearlsListEl.innerHTML = items
      .map(
        (p) => `
        <article class="pearl ${state.highlightedPearlId === p.id ? "is-highlighted" : ""}" id="${escapeHtml(p.id)}">
          <span class="pearl__title">${escapeHtml(p.title)}</span>
          <p class="pearl__text">${escapeHtml(p.text)}</p>
          <div class="pearl__foot">
            <span class="meta"><span>المَصْدَرُ: ${escapeHtml(p.source)}</span><span>•</span><span>${escapeHtml(p.theme)}</span></span>
            <button type="button" class="btn btn--soft btn--sm copy-pearl-btn" data-pearl-id="${escapeHtml(p.id)}">نَسْخُ الفَائِدَةِ</button>
          </div>
        </article>`
      )
      .join("");

    pearlsListEl.querySelectorAll(".copy-pearl-btn").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const pearl = data.pearls.find((p) => p.id === btn.dataset.pearlId);
        if (!pearl) return;
        const text = `${pearl.text}\n— الشَّيْخُ العَلَّامَةُ مُحَمَّدُ أَمَانُ الجَامِيُّ رَحِمَهُ اللَّهُ (${pearl.source})`;
        try {
          await navigator.clipboard.writeText(text);
          showToast("تَمَّ نَسْخُ الفَائِدَةِ إِلَى الحَافِظَةِ");
        } catch {
          showToast("تَعَذَّرَ النَّسْخُ فِي هَٰذَا المُتَصَفِّحِ");
        }
      });
    });
  }

  document.getElementById("random-pearl-btn").addEventListener("click", () => {
    const pool = data.pearls.filter(
      (p) => state.pearlTheme === "الكُلُّ" || p.theme === state.pearlTheme
    );
    if (!pool.length) return;
    const candidates =
      pool.length > 1
        ? pool.filter((p) => p.id !== state.highlightedPearlId)
        : pool;
    const chosen = candidates[Math.floor(Math.random() * candidates.length)];
    state.highlightedPearlId = chosen.id;
    renderPearls();
    const el = document.getElementById(chosen.id);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
  });

  /* ---------- Scholars' Praise ---------- */
  const praiseListEl = document.getElementById("praise-list");
  praiseListEl.innerHTML = data.praise
    .map(
      (item) => `
      <article class="pearl" id="${escapeHtml(item.id)}">
        <span class="pearl__title">${escapeHtml(item.scholar)}</span>
        <p class="pearl__text">${escapeHtml(item.text)}</p>
        <div class="pearl__foot">
          <span class="meta"><span>المَصْدَرُ: ${escapeHtml(item.source)}</span></span>
          <button type="button" class="btn btn--soft btn--sm copy-praise-btn" data-praise-id="${escapeHtml(item.id)}">نَسْخُ التَّزْكِيَةِ</button>
        </div>
      </article>`
    )
    .join("");

  praiseListEl.querySelectorAll(".copy-praise-btn").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const item = data.praise.find((p) => p.id === btn.dataset.praiseId);
      if (!item) return;
      const text = `${item.text}\n— ${item.scholar} (${item.source})`;
      try {
        await navigator.clipboard.writeText(text);
        showToast("تَمَّ نَسْخُ التَّزْكِيَةِ إِلَى الحَافِظَةِ");
      } catch {
        showToast("تَعَذَّرَ النَّسْخُ فِي هَٰذَا المُتَصَفِّحِ");
      }
    });
  });

  /* ---------- Manhaj ---------- */
  document.getElementById("manhaj-list").innerHTML = data.manhaj
    .map(
      (m) => `
      <li class="plist__item">
        <span class="plist__bullet" aria-hidden="true">◆</span>
        <div class="plist__main">
          <h3 class="plist__title">${escapeHtml(m.title)}</h3>
          <p class="plist__excerpt">${escapeHtml(m.text)}</p>
        </div>
      </li>`
    )
    .join("");

  /* ---------- Right Sidebar (Sections, Topics, Stats) ---------- */
  const sectionsNav = [
    { name: "السِّيرَةُ وَالتَّرْجَمَةُ", href: "#biography", count: 1 },
    { name: "المُؤَلَّفَاتُ وَالشُّرُوحَاتُ", href: "#works", count: data.works.length },
    { name: "الفَوَائِدُ وَالدُّرَرُ", href: "#pearls", count: data.pearls.length },
    { name: "ثَنَاءُ كِبَارِ العُلَمَاءِ", href: "#praise", count: data.praise.length },
    { name: "مَعَالِمُ المَنْهَجِ", href: "#manhaj", count: data.manhaj.length },
    { name: "الشُّيُوخُ وَالتَّلَامِيذُ", href: "#lineage", count: data.teachers.length + data.students.length },
    { name: "مَحَطَّاتُ حَيَاتِهِ", href: "#timeline", count: data.timeline.length }
  ];

  document.getElementById("sections-nav-list").innerHTML = sectionsNav
    .map(
      (s) => `
      <li>
        <a href="${s.href}">
          <span>${escapeHtml(s.name)}</span>
          <span class="count">${toArabicDigits(s.count)}</span>
        </a>
      </li>`
    )
    .join("");

  const topicsListEl = document.getElementById("topics-nav-list");
  topicsListEl.innerHTML = data.categories
    .filter((c) => c !== "الكُلُّ")
    .map((cat) => {
      const count = data.works.filter((w) => w.category === cat).length;
      return `
        <li>
          <button type="button" data-topic="${escapeHtml(cat)}">
            <span>${escapeHtml(cat)}</span>
            <span class="count">${toArabicDigits(count)}</span>
          </button>
        </li>`;
    })
    .join("");

  topicsListEl.querySelectorAll("button").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.bookCategory = btn.dataset.topic;
      renderWorkTabs();
      renderBooks();
      document.getElementById("works").scrollIntoView({ behavior: "smooth" });
    });
  });

  document.getElementById("statgrid").innerHTML = `
    <a href="#works"><b>${toArabicDigits(data.works.length)}</b><span>مُؤَلَّفًا وَشَرْحًا</span></a>
    <a href="#pearls"><b>${toArabicDigits(data.pearls.length)}</b><span>دُرَرٍ وَفَوَائِدَ</span></a>
    <a href="#praise"><b>${toArabicDigits(data.praise.length)}</b><span>تَزْكِيَاتِ العُلَمَاءِ</span></a>
    <a href="#lineage"><b>${toArabicDigits(data.teachers.length + data.students.length)}</b><span>شُيُوخٍ وَتَلَامِيذَ</span></a>
  `;

  /* ---------- Left Sidebar (Teachers, Students, Timeline) ---------- */
  document.getElementById("teachers-list").innerHTML = data.teachers
    .map(
      (t) => `
      <li>
        <span class="titles__name">${escapeHtml(t.name)}</span>
        <span class="titles__sub">${escapeHtml(t.sub)}</span>
      </li>`
    )
    .join("");

  document.getElementById("students-list").innerHTML = data.students
    .map(
      (s) => `
      <li>
        <span class="titles__name">${escapeHtml(s.name)}</span>
        <span class="titles__sub">${escapeHtml(s.sub)}</span>
      </li>`
    )
    .join("");

  document.getElementById("timeline-list").innerHTML = data.timeline
    .map(
      (t) => `
      <li>
        <span class="titles__name">${escapeHtml(t.year)}</span>
        <span class="titles__sub">${escapeHtml(t.text)}</span>
      </li>`
    )
    .join("");

  /* ---------- Search ---------- */
  const searchForm = document.getElementById("search-form");
  const searchInput = document.getElementById("site-search");
  const resultsBox = document.getElementById("search-results-box");
  const resultsTitle = document.getElementById("search-results-title");
  const resultsBody = document.getElementById("search-results-body");
  const clearSearchBtn = document.getElementById("clear-search-btn");

  function runSearch(query) {
    const q = stripHarakat(query.trim());
    if (!q) {
      resultsBox.setAttribute("hidden", "");
      return;
    }

    const matchedBooks = data.works.filter((w) =>
      stripHarakat(`${w.title} ${w.category} ${w.summary} ${w.excerpt}`).includes(q)
    );
    const matchedPearls = data.pearls.filter((p) =>
      stripHarakat(`${p.title} ${p.text} ${p.source} ${p.theme}`).includes(q)
    );
    const matchedPraise = data.praise.filter((p) =>
      stripHarakat(`${p.scholar} ${p.title} ${p.text} ${p.source}`).includes(q)
    );
    const total = matchedBooks.length + matchedPearls.length + matchedPraise.length;
    resultsTitle.textContent = `نَتَائِجُ البَحْثِ (${toArabicDigits(total)})`;

    if (total === 0) {
      resultsBody.innerHTML = `<p style="margin:8px 0;color:var(--muted)">لَمْ يُعْثَرْ عَلَى نَتَائِجَ مُطَابِقَةٍ لِـ «${escapeHtml(query.trim())}».</p>`;
    } else {
      const bookHtml = matchedBooks
        .map(
          (w) => `
          <li class="plist__item">
            <span class="plist__bullet" aria-hidden="true">◆</span>
            <div class="plist__main">
              <button type="button" class="box__more" style="padding:0;font-size:17px" data-search-book="${escapeHtml(w.id)}">${escapeHtml(w.title)}</button>
              <p class="plist__excerpt">${escapeHtml(w.summary)}</p>
            </div>
          </li>`
        )
        .join("");

      const pearlHtml = matchedPearls
        .map(
          (p) => `
          <li class="plist__item">
            <span class="plist__bullet" aria-hidden="true">◆</span>
            <div class="plist__main">
              <h3 class="plist__title">${escapeHtml(p.title)} (${escapeHtml(p.source)})</h3>
              <p class="plist__excerpt">${escapeHtml(p.text)}</p>
            </div>
          </li>`
        )
        .join("");

      const praiseHtml = matchedPraise
        .map(
          (p) => `
          <li class="plist__item">
            <span class="plist__bullet" aria-hidden="true">◆</span>
            <div class="plist__main">
              <h3 class="plist__title">${escapeHtml(p.scholar)}</h3>
              <p class="plist__excerpt">${escapeHtml(p.text)}</p>
            </div>
          </li>`
        )
        .join("");

      resultsBody.innerHTML = `<ul class="plist">${bookHtml}${pearlHtml}${praiseHtml}</ul>`;
      resultsBody.querySelectorAll("[data-search-book]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const book = data.works.find((w) => w.id === btn.dataset.searchBook);
          if (book) openBookModal(book);
        });
      });
    }

    resultsBox.removeAttribute("hidden");
    resultsBox.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  searchForm.addEventListener("submit", (e) => {
    e.preventDefault();
    runSearch(searchInput.value);
  });

  clearSearchBtn.addEventListener("click", () => {
    searchInput.value = "";
    resultsBox.setAttribute("hidden", "");
  });

  /* ---------- Ticker Rotation ---------- */
  const tickerLink = document.getElementById("ticker-link");
  let tickerIndex = 0;
  setInterval(() => {
    tickerIndex = (tickerIndex + 1) % data.pearls.length;
    const p = data.pearls[tickerIndex];
    tickerLink.textContent = p.text;
    tickerLink.href = `#${p.id}`;
  }, 8000);

  renderWorkTabs();
  renderBooks();
  renderPearlFilters();
  renderPearls();
})();
