import { H as Hls } from "./hls-vendor-dru42stk.js";

const qs = (selector, scope = document) => scope.querySelector(selector);
const qsa = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));

function setupMobileMenu() {
  const button = qs("[data-menu-toggle]");
  const panel = qs("[data-mobile-panel]");

  if (!button || !panel) {
    return;
  }

  button.addEventListener("click", () => {
    panel.classList.toggle("is-open");
  });
}

function setupHero() {
  const hero = qs("[data-hero]");

  if (!hero) {
    return;
  }

  const slides = qsa("[data-hero-slide]", hero);
  const dots = qsa("[data-hero-dot]", hero);
  const prev = qs("[data-hero-prev]", hero);
  const next = qs("[data-hero-next]", hero);
  let current = 0;
  let timer = null;

  const show = (index) => {
    if (!slides.length) {
      return;
    }

    current = (index + slides.length) % slides.length;

    slides.forEach((slide, slideIndex) => {
      slide.classList.toggle("is-active", slideIndex === current);
    });

    dots.forEach((dot, dotIndex) => {
      dot.classList.toggle("is-active", dotIndex === current);
    });
  };

  const start = () => {
    stop();
    timer = window.setInterval(() => show(current + 1), 5000);
  };

  const stop = () => {
    if (timer) {
      window.clearInterval(timer);
      timer = null;
    }
  };

  prev?.addEventListener("click", () => {
    show(current - 1);
    start();
  });

  next?.addEventListener("click", () => {
    show(current + 1);
    start();
  });

  dots.forEach((dot) => {
    dot.addEventListener("click", () => {
      show(Number(dot.dataset.heroDot || 0));
      start();
    });
  });

  hero.addEventListener("mouseenter", stop);
  hero.addEventListener("mouseleave", start);
  start();
}

function setupLocalFilters() {
  const panel = qs("[data-filter-panel]");

  if (!panel) {
    return;
  }

  const input = qs("[data-filter-input]", panel);
  const category = qs("[data-filter-category]", panel);
  const type = qs("[data-filter-type]", panel);
  const clear = qs("[data-filter-clear]", panel);
  const cards = qsa("[data-filter-card]");
  const count = qs("[data-filter-count]");

  const apply = () => {
    const keyword = (input?.value || "").trim().toLowerCase();
    const categoryValue = category?.value || "all";
    const typeValue = type?.value || "all";
    let visible = 0;

    cards.forEach((card) => {
      const text = (card.dataset.title || "").toLowerCase();
      const cardCategory = card.dataset.category || "";
      const cardType = card.dataset.type || "";
      const matchesKeyword = !keyword || text.includes(keyword);
      const matchesCategory = categoryValue === "all" || cardCategory === categoryValue;
      const matchesType = typeValue === "all" || cardType === typeValue;
      const show = matchesKeyword && matchesCategory && matchesType;

      card.classList.toggle("is-hidden", !show);
      if (show) {
        visible += 1;
      }
    });

    if (count) {
      count.textContent = `当前显示 ${visible} 部影片`;
    }
  };

  input?.addEventListener("input", apply);
  category?.addEventListener("change", apply);
  type?.addEventListener("change", apply);
  clear?.addEventListener("click", () => {
    if (input) {
      input.value = "";
    }
    if (category) {
      category.value = "all";
    }
    if (type) {
      type.value = "all";
    }
    apply();
  });
}

function setupPlayers() {
  qsa(".js-hls-player").forEach((video) => {
    const src = video.dataset.src;

    if (!src) {
      return;
    }

    if (video.canPlayType("application/vnd.apple.mpegurl")) {
      video.src = src;
      return;
    }

    if (Hls && Hls.isSupported()) {
      const hls = new Hls({
        enableWorker: true,
        lowLatencyMode: false
      });

      hls.loadSource(src);
      hls.attachMedia(video);
      hls.on(Hls.Events.ERROR, (_, data) => {
        if (data?.fatal) {
          console.warn("HLS playback error", data);
        }
      });
      return;
    }

    video.insertAdjacentHTML(
      "afterend",
      '<p class="player-error">当前浏览器不支持 HLS 播放，请更换现代浏览器访问。</p>'
    );
  });
}

function renderMovieCard(movie) {
  const tags = (movie.tags || [])
    .slice(0, 4)
    .map((tag) => `<span>${escapeHtml(tag)}</span>`)
    .join("");

  return `
    <article class="movie-card is-compact">
      <a class="card-poster" href="./video/${movie.id}.html" aria-label="查看 ${escapeHtml(movie.title)}">
        <img src="./${movie.cover}" alt="${escapeHtml(movie.title)}" loading="lazy">
        <span class="poster-badge">${escapeHtml(movie.type)}</span>
        <span class="poster-play">▶</span>
      </a>
      <div class="card-body">
        <div class="card-meta">
          <span>${escapeHtml(movie.year)}</span>
          <span>${escapeHtml(movie.region)}</span>
          <span>${escapeHtml(movie.category)}</span>
        </div>
        <h2><a href="./video/${movie.id}.html">${escapeHtml(movie.title)}</a></h2>
        <p>${escapeHtml(movie.oneLine)}</p>
        <div class="tag-row">${tags}</div>
      </div>
    </article>
  `;
}

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function setupSearchPage() {
  const results = qs("[data-search-results]");

  if (!results || !window.MOVIE_DATA) {
    return;
  }

  const form = qs("[data-search-form]");
  const input = qs("[data-search-input]");
  const category = qs("[data-search-category]");
  const type = qs("[data-search-type]");
  const count = qs("[data-search-count]");
  const params = new URLSearchParams(window.location.search);
  const initialQuery = params.get("q") || "";

  if (input) {
    input.value = initialQuery;
  }

  const apply = () => {
    const keyword = (input?.value || "").trim().toLowerCase();
    const categoryValue = category?.value || "all";
    const typeValue = type?.value || "all";

    const filtered = window.MOVIE_DATA.filter((movie) => {
      const text = [
        movie.title,
        movie.region,
        movie.type,
        movie.year,
        movie.genre,
        movie.category,
        movie.oneLine,
        ...(movie.tags || [])
      ].join(" ").toLowerCase();

      const matchesKeyword = !keyword || text.includes(keyword);
      const matchesCategory = categoryValue === "all" || movie.categorySlug === categoryValue;
      const matchesType = typeValue === "all" || movie.type === typeValue;

      return matchesKeyword && matchesCategory && matchesType;
    });

    results.innerHTML = filtered.slice(0, 300).map(renderMovieCard).join("");

    if (count) {
      const suffix = filtered.length > 300 ? "，已显示前 300 条" : "";
      count.textContent = `找到 ${filtered.length} 部影片${suffix}`;
    }
  };

  form?.addEventListener("submit", (event) => {
    event.preventDefault();
    const query = input?.value || "";
    const url = new URL(window.location.href);
    url.searchParams.set("q", query);
    window.history.replaceState({}, "", url);
    apply();
  });

  input?.addEventListener("input", apply);
  category?.addEventListener("change", apply);
  type?.addEventListener("change", apply);
  apply();
}

setupMobileMenu();
setupHero();
setupLocalFilters();
setupPlayers();
setupSearchPage();
