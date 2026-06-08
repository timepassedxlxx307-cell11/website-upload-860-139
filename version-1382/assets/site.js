(function () {
  function ready(fn) {
    if (document.readyState !== "loading") {
      fn();
    } else {
      document.addEventListener("DOMContentLoaded", fn);
    }
  }

  function normalize(value) {
    return String(value || "").toLowerCase().trim();
  }

  function initMenu() {
    var toggle = document.querySelector(".menu-toggle");
    var menu = document.querySelector(".mobile-nav");
    if (!toggle || !menu) {
      return;
    }
    toggle.addEventListener("click", function () {
      var open = menu.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }

  function initHero() {
    var slider = document.querySelector(".hero-slider");
    if (!slider) {
      return;
    }
    var slides = Array.prototype.slice.call(slider.querySelectorAll(".hero-slide"));
    var dots = Array.prototype.slice.call(slider.querySelectorAll("[data-hero-dot]"));
    if (!slides.length) {
      return;
    }
    var index = 0;
    var timer = null;

    function show(next) {
      index = (next + slides.length) % slides.length;
      slides.forEach(function (slide, slideIndex) {
        slide.classList.toggle("is-active", slideIndex === index);
      });
      dots.forEach(function (dot, dotIndex) {
        dot.classList.toggle("is-active", dotIndex === index);
      });
    }

    function start() {
      stop();
      timer = window.setInterval(function () {
        show(index + 1);
      }, 5600);
    }

    function stop() {
      if (timer) {
        window.clearInterval(timer);
        timer = null;
      }
    }

    dots.forEach(function (dot) {
      dot.addEventListener("click", function () {
        show(Number(dot.getAttribute("data-hero-dot") || 0));
        start();
      });
    });

    slider.addEventListener("mouseenter", stop);
    slider.addEventListener("mouseleave", start);
    show(0);
    start();
  }

  function initCardFilters() {
    var scopes = Array.prototype.slice.call(document.querySelectorAll("[data-filter-scope]"));
    scopes.forEach(function (scope) {
      var section = scope.closest("section") || document;
      var cards = Array.prototype.slice.call(section.querySelectorAll(".movie-card"));
      var empty = section.querySelector(".empty-state");
      var search = scope.querySelector("[data-card-search]");
      var type = scope.querySelector("[data-card-type]");
      var year = scope.querySelector("[data-card-year]");
      var region = scope.querySelector("[data-card-region]");

      function passYear(cardYear, selectedYear) {
        if (!selectedYear) {
          return true;
        }
        if (selectedYear === "2000") {
          var numericYear = Number(String(cardYear || "").replace(/[^0-9]/g, "").slice(0, 4));
          return numericYear >= 2000 && numericYear < 2010;
        }
        return String(cardYear || "").indexOf(selectedYear) !== -1;
      }

      function apply() {
        var keyword = normalize(search && search.value);
        var selectedType = normalize(type && type.value);
        var selectedYear = normalize(year && year.value);
        var selectedRegion = normalize(region && region.value);
        var visible = 0;
        cards.forEach(function (card) {
          var haystack = normalize(card.getAttribute("data-search"));
          var cardType = normalize(card.getAttribute("data-type"));
          var cardYear = normalize(card.getAttribute("data-year"));
          var cardRegion = normalize(card.getAttribute("data-region"));
          var ok = true;
          ok = ok && (!keyword || haystack.indexOf(keyword) !== -1);
          ok = ok && (!selectedType || cardType.indexOf(selectedType) !== -1);
          ok = ok && passYear(cardYear, selectedYear);
          ok = ok && (!selectedRegion || cardRegion.indexOf(selectedRegion) !== -1);
          card.style.display = ok ? "" : "none";
          if (ok) {
            visible += 1;
          }
        });
        if (empty) {
          empty.style.display = visible ? "none" : "block";
        }
      }

      [search, type, year, region].forEach(function (control) {
        if (!control) {
          return;
        }
        control.addEventListener("input", apply);
        control.addEventListener("change", apply);
      });
    });
  }

  function createResultCard(movie) {
    var article = document.createElement("article");
    article.className = "movie-card";
    article.innerHTML = [
      '<a class="poster-link" href="./' + movie.url + '" aria-label="观看 ' + escapeHtml(movie.title) + '">',
      '<img src="' + movie.cover + '" alt="' + escapeHtml(movie.title) + '" loading="lazy">',
      '<span class="poster-badge">' + escapeHtml(movie.type) + '</span>',
      '</a>',
      '<div class="movie-card-body">',
      '<div class="movie-meta-line"><span>' + escapeHtml(movie.region) + '</span><span>' + escapeHtml(movie.year) + '</span></div>',
      '<h3><a href="./' + movie.url + '">' + escapeHtml(movie.title) + '</a></h3>',
      '<p>' + escapeHtml(movie.oneLine) + '</p>',
      '<div class="tag-row">' + movie.tags.slice(0, 3).map(function (tag) {
        return '<span>' + escapeHtml(tag) + '</span>';
      }).join("") + '</div>',
      '</div>'
    ].join("");
    return article;
  }

  function escapeHtml(value) {
    return String(value || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  function initSearchPage() {
    var form = document.querySelector("[data-global-search]");
    var results = document.querySelector("[data-search-results]");
    if (!form || !results || !window.__MOVIES__) {
      return;
    }
    var keywordInput = form.querySelector("[data-search-keyword]");
    var typeInput = form.querySelector("[data-search-type]");
    var regionInput = form.querySelector("[data-search-region]");
    var yearInput = form.querySelector("[data-search-year]");

    function render() {
      var keyword = normalize(keywordInput.value);
      var type = normalize(typeInput.value);
      var region = normalize(regionInput.value);
      var year = normalize(yearInput.value);
      var list = window.__MOVIES__.filter(function (movie) {
        var haystack = normalize([movie.title, movie.region, movie.type, movie.year, movie.genre, movie.tags.join(" "), movie.oneLine].join(" "));
        var numericYear = Number(String(movie.year || "").replace(/[^0-9]/g, "").slice(0, 4));
        var ok = true;
        ok = ok && (!keyword || haystack.indexOf(keyword) !== -1);
        ok = ok && (!type || normalize(movie.type).indexOf(type) !== -1);
        ok = ok && (!region || normalize(movie.region).indexOf(region) !== -1);
        ok = ok && (!year || (year === "2000" ? numericYear >= 2000 && numericYear < 2010 : String(movie.year || "").indexOf(year) !== -1));
        return ok;
      }).slice(0, 96);
      results.innerHTML = "";
      list.forEach(function (movie) {
        results.appendChild(createResultCard(movie));
      });
      if (!list.length) {
        results.innerHTML = '<div class="empty-state" style="display:block">没有找到符合条件的影片</div>';
      }
    }

    [keywordInput, typeInput, regionInput, yearInput].forEach(function (control) {
      control.addEventListener("input", render);
      control.addEventListener("change", render);
    });
    render();
  }

  window.initMoviePlayer = function (source) {
    var box = document.querySelector("[data-player]");
    if (!box) {
      return;
    }
    var video = box.querySelector("video");
    var layer = box.querySelector(".play-layer");
    var button = box.querySelector(".play-button");
    var loaded = false;

    function attach() {
      if (loaded || !video) {
        return;
      }
      loaded = true;
      if (video.canPlayType("application/vnd.apple.mpegurl")) {
        video.src = source;
      } else if (window.Hls && window.Hls.isSupported()) {
        var hls = new window.Hls({
          enableWorker: true,
          lowLatencyMode: true
        });
        hls.loadSource(source);
        hls.attachMedia(video);
      } else {
        video.src = source;
      }
    }

    function play() {
      attach();
      if (layer) {
        layer.classList.add("is-hidden");
      }
      var promise = video.play();
      if (promise && typeof promise.catch === "function") {
        promise.catch(function () {});
      }
    }

    if (button) {
      button.addEventListener("click", play);
    }
    if (layer) {
      layer.addEventListener("click", play);
    }
    video.addEventListener("click", function () {
      if (video.paused) {
        play();
      }
    });
  };

  ready(function () {
    initMenu();
    initHero();
    initCardFilters();
    initSearchPage();
  });
}());
