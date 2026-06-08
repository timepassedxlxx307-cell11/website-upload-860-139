(function () {
  function ready(callback) {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", callback);
    } else {
      callback();
    }
  }

  ready(function () {
    setupMobileMenu();
    setupHeroCarousel();
    setupFilters();
    setupPlayers();
  });

  function setupMobileMenu() {
    var toggle = document.querySelector("[data-mobile-toggle]");
    var panel = document.querySelector("[data-mobile-panel]");
    if (!toggle || !panel) {
      return;
    }

    toggle.addEventListener("click", function () {
      panel.classList.toggle("is-open");
    });
  }

  function setupHeroCarousel() {
    var carousel = document.querySelector("[data-hero-carousel]");
    if (!carousel) {
      return;
    }

    var slides = Array.prototype.slice.call(carousel.querySelectorAll(".hero-slide"));
    var dots = Array.prototype.slice.call(document.querySelectorAll("[data-hero-dot]"));
    var current = 0;

    function showSlide(index) {
      current = (index + slides.length) % slides.length;
      slides.forEach(function (slide, slideIndex) {
        slide.classList.toggle("is-active", slideIndex === current);
      });
      dots.forEach(function (dot, dotIndex) {
        dot.classList.toggle("is-active", dotIndex === current);
      });
    }

    dots.forEach(function (dot, index) {
      dot.addEventListener("click", function () {
        showSlide(index);
      });
    });

    if (slides.length > 1) {
      window.setInterval(function () {
        showSlide(current + 1);
      }, 5200);
    }
  }

  function normalize(value) {
    return (value || "").toString().toLowerCase().trim();
  }

  function setupFilters() {
    var roots = Array.prototype.slice.call(document.querySelectorAll("[data-filter-root]"));
    roots.forEach(function (root) {
      var input = root.querySelector("[data-filter-input]");
      var selects = Array.prototype.slice.call(root.querySelectorAll("[data-filter-select]"));
      var chips = Array.prototype.slice.call(root.querySelectorAll("[data-filter-chip]"));
      var cards = Array.prototype.slice.call(root.querySelectorAll("[data-movie-card]"));
      var activeChip = "all";

      function applyFilters() {
        var keyword = normalize(input ? input.value : "");
        var values = selects.map(function (select) {
          return normalize(select.value);
        });

        cards.forEach(function (card) {
          var haystack = normalize([
            card.getAttribute("data-title"),
            card.getAttribute("data-genre"),
            card.getAttribute("data-region"),
            card.getAttribute("data-year"),
            card.getAttribute("data-tags"),
            card.getAttribute("data-channel")
          ].join(" "));

          var matchesKeyword = !keyword || haystack.indexOf(keyword) !== -1;
          var matchesSelects = values.every(function (value) {
            return !value || value === "all" || haystack.indexOf(value) !== -1;
          });
          var matchesChip = activeChip === "all" || haystack.indexOf(activeChip) !== -1;
          card.classList.toggle("hidden-card", !(matchesKeyword && matchesSelects && matchesChip));
        });
      }

      if (input) {
        input.addEventListener("input", applyFilters);
      }

      selects.forEach(function (select) {
        select.addEventListener("change", applyFilters);
      });

      chips.forEach(function (chip) {
        chip.addEventListener("click", function () {
          activeChip = normalize(chip.getAttribute("data-filter-chip"));
          chips.forEach(function (item) {
            item.classList.toggle("is-active", item === chip);
          });
          applyFilters();
        });
      });
    });
  }

  function setupPlayers() {
    var players = Array.prototype.slice.call(document.querySelectorAll("[data-player]"));
    players.forEach(function (player) {
      var video = player.querySelector("video");
      var cover = player.querySelector(".player-cover");
      var button = player.querySelector(".play-button");
      var videoUrl = player.getAttribute("data-video");

      function startPlayback() {
        if (!video || !videoUrl) {
          return;
        }

        if (video.getAttribute("data-ready") !== "true") {
          if (video.canPlayType("application/vnd.apple.mpegurl")) {
            video.src = videoUrl;
          } else if (window.Hls && window.Hls.isSupported()) {
            var hls = new window.Hls({
              enableWorker: true,
              lowLatencyMode: true,
              backBufferLength: 90
            });
            hls.loadSource(videoUrl);
            hls.attachMedia(video);
            video.hlsInstance = hls;
          } else {
            video.src = videoUrl;
          }
          video.setAttribute("data-ready", "true");
        }

        video.controls = true;
        if (cover) {
          cover.classList.add("is-hidden");
        }
        var promise = video.play();
        if (promise && typeof promise.catch === "function") {
          promise.catch(function () {});
        }
      }

      if (button) {
        button.addEventListener("click", startPlayback);
      }
      if (cover) {
        cover.addEventListener("click", startPlayback);
      }
      if (video) {
        video.addEventListener("click", function () {
          if (video.paused) {
            startPlayback();
          }
        });
      }
    });
  }
})();
