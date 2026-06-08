(function () {
  function selectAll(selector, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(selector));
  }

  function initMenu() {
    var button = document.querySelector('[data-menu-button]');
    var nav = document.querySelector('[data-mobile-nav]');
    if (!button || !nav) {
      return;
    }
    button.addEventListener('click', function () {
      nav.classList.toggle('open');
    });
  }

  function initHero() {
    var hero = document.querySelector('[data-hero]');
    if (!hero) {
      return;
    }
    var slides = selectAll('[data-hero-slide]', hero);
    var dots = selectAll('[data-hero-dot]', hero);
    if (slides.length <= 1) {
      return;
    }
    var current = 0;
    var timer = null;
    function show(index) {
      current = (index + slides.length) % slides.length;
      slides.forEach(function (slide, slideIndex) {
        slide.classList.toggle('active', slideIndex === current);
      });
      dots.forEach(function (dot, dotIndex) {
        dot.classList.toggle('active', dotIndex === current);
      });
    }
    function start() {
      stop();
      timer = window.setInterval(function () {
        show(current + 1);
      }, 4800);
    }
    function stop() {
      if (timer) {
        window.clearInterval(timer);
        timer = null;
      }
    }
    dots.forEach(function (dot) {
      dot.addEventListener('click', function () {
        show(Number(dot.getAttribute('data-hero-dot')) || 0);
        start();
      });
    });
    hero.addEventListener('mouseenter', stop);
    hero.addEventListener('mouseleave', start);
    start();
  }

  function normalize(value) {
    return String(value || '').toLowerCase().trim();
  }

  function escapeHtml(value) {
    return String(value || '').replace(/[&<>"']/g, function (char) {
      return {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
      }[char];
    });
  }

  function initLocalSearch() {
    var input = document.querySelector('[data-local-search]');
    if (!input) {
      return;
    }
    var cards = selectAll('[data-card-title]');
    input.addEventListener('input', function () {
      var keyword = normalize(input.value);
      cards.forEach(function (card) {
        var source = normalize(card.getAttribute('data-card-title') + ' ' + card.getAttribute('data-card-meta'));
        card.classList.toggle('hidden-by-search', keyword && source.indexOf(keyword) === -1);
      });
    });
  }

  function movieResultTemplate(item) {
    var title = escapeHtml(item.title);
    var href = escapeHtml(item.href);
    var cover = escapeHtml(item.cover);
    var year = escapeHtml(item.year);
    var region = escapeHtml(item.region);
    var type = escapeHtml(item.type);
    var genre = escapeHtml(item.genre);
    var category = escapeHtml(item.category);
    var oneLine = escapeHtml(item.oneLine);
    return [
      '<article class="movie-card">',
      '<a class="movie-poster" href="' + href + '">',
      '<img src="' + cover + '" alt="' + title + '" loading="lazy">',
      '<span class="movie-badge">' + category + '</span>',
      '<span class="movie-duration">' + year + '</span>',
      '<span class="movie-hover">立即观看</span>',
      '</a>',
      '<div class="movie-card-body">',
      '<h3><a href="' + href + '">' + title + '</a></h3>',
      '<div class="movie-meta"><span>' + year + '</span><span>' + region + '</span><span>' + type + '</span></div>',
      '<p>' + oneLine + '</p>',
      '<div class="movie-card-tags"><span>' + genre + '</span></div>',
      '</div>',
      '</article>'
    ].join('');
  }

  function initGlobalSearch() {
    var input = document.querySelector('[data-global-search]');
    var results = document.querySelector('[data-search-results]');
    if (!input || !results || !window.SEARCH_ITEMS) {
      return;
    }
    function render() {
      var keyword = normalize(input.value);
      var items = window.SEARCH_ITEMS.filter(function (item) {
        var source = normalize([item.title, item.year, item.region, item.type, item.genre, item.category, item.oneLine].join(' '));
        return !keyword || source.indexOf(keyword) !== -1;
      }).slice(0, 96);
      if (!items.length) {
        results.innerHTML = '<div class="no-result">没有找到匹配影片</div>';
        return;
      }
      results.innerHTML = items.map(movieResultTemplate).join('');
    }
    input.addEventListener('input', render);
    render();
  }

  function initPlayers() {
    selectAll('[data-player]').forEach(function (box) {
      var video = box.querySelector('video');
      var cover = box.querySelector('.player-cover');
      var source = box.getAttribute('data-stream') || (video && video.getAttribute('data-stream'));
      var attached = false;
      var hlsInstance = null;
      if (!video || !source) {
        return;
      }
      function attachSource() {
        if (attached) {
          return;
        }
        attached = true;
        if (video.canPlayType('application/vnd.apple.mpegurl')) {
          video.src = source;
          return;
        }
        if (window.Hls && window.Hls.isSupported()) {
          hlsInstance = new window.Hls({
            enableWorker: true,
            lowLatencyMode: true
          });
          hlsInstance.loadSource(source);
          hlsInstance.attachMedia(video);
          return;
        }
        video.src = source;
      }
      function startPlayer() {
        attachSource();
        box.classList.add('is-playing');
        var playPromise = video.play();
        if (playPromise && typeof playPromise.catch === 'function') {
          playPromise.catch(function () {});
        }
      }
      if (cover) {
        cover.addEventListener('click', startPlayer);
      }
      video.addEventListener('click', function () {
        if (video.paused) {
          startPlayer();
        }
      });
      video.addEventListener('play', function () {
        box.classList.add('is-playing');
      });
      video.addEventListener('ended', function () {
        if (hlsInstance && typeof hlsInstance.stopLoad === 'function') {
          hlsInstance.stopLoad();
        }
      });
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    initMenu();
    initHero();
    initLocalSearch();
    initGlobalSearch();
    initPlayers();
  });
})();
